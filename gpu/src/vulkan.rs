use crate::rnn::RnnModel;
use wgpu::{util::DeviceExt, Buffer, BufferUsages as Usage};

pub struct Gpu {
    device: wgpu::Device,
    queue: wgpu::Queue,
    pipeline: wgpu::ComputePipeline,
    weights: Buffer,
    state_len: usize,
}

impl Gpu {
    pub fn new(model: &RnnModel) -> Self {
        let instance = wgpu::Instance::new(&wgpu::InstanceDescriptor {
            backends: wgpu::Backends::VULKAN,
            ..Default::default()
        });
        let adapter = instance
            .enumerate_adapters(wgpu::Backends::VULKAN)
            .into_iter()
            .find(|a| a.get_info().device_type == wgpu::DeviceType::DiscreteGpu)
            .expect("no discrete Vulkan GPU (software fallback disabled)");
        println!("# {:?}", adapter.get_info());
        for (label, limits) in [
            ("adapter", adapter.limits()),
            ("requested", wgpu::Limits::default()),
        ] {
            println!("# {label} invocations={} shared_bytes={} storage_binding_bytes={} groups_per_dim={}",
                limits.max_compute_invocations_per_workgroup, limits.max_compute_workgroup_storage_size,
                limits.max_storage_buffer_binding_size, limits.max_compute_workgroups_per_dimension);
        }
        let (device, queue) =
            pollster::block_on(adapter.request_device(&Default::default())).unwrap();
        let (source, data, state_len) = model.pack();
        let module = device.create_shader_module(wgpu::ShaderModuleDescriptor {
            label: Some("RNNoise"),
            source: wgpu::ShaderSource::Wgsl(source.into()),
        });
        let pipeline = device.create_compute_pipeline(&wgpu::ComputePipelineDescriptor {
            label: None,
            layout: None,
            module: &module,
            entry_point: Some("main"),
            compilation_options: Default::default(),
            cache: None,
        });
        let weights = device.create_buffer_init(&wgpu::util::BufferInitDescriptor {
            label: Some("weights"),
            contents: bytemuck::cast_slice(&data),
            usage: Usage::STORAGE,
        });
        Self {
            device,
            queue,
            pipeline,
            weights,
            state_len,
        }
    }

    pub fn batch(&self, streams: usize, frames: usize) -> Batch<'_> {
        let buffer = |len: usize, usage| {
            self.device.create_buffer(&wgpu::BufferDescriptor {
                label: None,
                size: (len * 4) as u64,
                usage,
                mapped_at_creation: false,
            })
        };
        let rows = streams * frames;
        let input = buffer(rows * 42, Usage::STORAGE | Usage::COPY_DST);
        let output = buffer(rows * 23, Usage::STORAGE | Usage::COPY_SRC);
        let readback = buffer(rows * 23, Usage::MAP_READ | Usage::COPY_DST);
        let states = buffer(streams * self.state_len, Usage::STORAGE | Usage::COPY_DST);
        let count = self
            .device
            .create_buffer_init(&wgpu::util::BufferInitDescriptor {
                label: Some("frames"),
                contents: &(frames as u32).to_le_bytes(),
                usage: Usage::UNIFORM,
            });
        let bindings = [&self.weights, &input, &output, &states, &count];
        let entries: Vec<_> = bindings
            .iter()
            .enumerate()
            .map(|(i, b)| wgpu::BindGroupEntry {
                binding: i as u32,
                resource: b.as_entire_binding(),
            })
            .collect();
        let group = self.device.create_bind_group(&wgpu::BindGroupDescriptor {
            label: None,
            layout: &self.pipeline.get_bind_group_layout(0),
            entries: &entries,
        });
        Batch {
            gpu: self,
            streams: streams as u32,
            group,
            input,
            output,
            readback,
            states,
        }
    }
}

pub struct Batch<'a> {
    gpu: &'a Gpu,
    streams: u32,
    group: wgpu::BindGroup,
    input: Buffer,
    output: Buffer,
    readback: Buffer,
    states: Buffer,
}

impl Batch<'_> {
    pub fn run(&self, input: &[f32], output: &mut [f32], reset: bool) {
        let gpu = self.gpu;
        assert_eq!(self.input.size(), std::mem::size_of_val(input) as u64);
        gpu.queue
            .write_buffer(&self.input, 0, bytemuck::cast_slice(input));
        let mut encoder = gpu.device.create_command_encoder(&Default::default());
        if reset {
            encoder.clear_buffer(&self.states, 0, None);
        }
        {
            let mut pass = encoder.begin_compute_pass(&Default::default());
            pass.set_pipeline(&gpu.pipeline);
            pass.set_bind_group(0, &self.group, &[]);
            pass.dispatch_workgroups(self.streams, 1, 1);
        }
        encoder.copy_buffer_to_buffer(&self.output, 0, &self.readback, 0, self.output.size());
        gpu.queue.submit([encoder.finish()]);
        let slice = self.readback.slice(..);
        slice.map_async(wgpu::MapMode::Read, |result| result.expect("GPU readback"));
        gpu.device.poll(wgpu::PollType::Wait).unwrap();
        output.copy_from_slice(bytemuck::cast_slice(&slice.get_mapped_range()));
        self.readback.unmap();
    }
}
