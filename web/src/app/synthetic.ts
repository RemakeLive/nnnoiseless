// Mono procedural scenes. All times are in seconds, all frequencies in Hz.
import type { Scene } from './scenes';

export const rate = 48000;
const step = 2 * Math.PI / rate;

// Give event timing, texture and modulation separate streams. Rendering more
// samples of a noise bed must never change the events over the first seconds.
function stream(seed: number, layer = 0) {
  let state = (Math.imul(seed, 0x9e3779b1) ^ Math.imul(layer, 0x85ebca6b)) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function drift(random: () => number, seconds: number) {
  let a = random(), b = random(), phase = 0;
  return () => {
    phase += 1 / (seconds * rate);
    if (phase >= 1) {
      phase -= 1;
      a = b;
      b = random();
    }
    return 2 * (a + (b - a) * phase * phase * (3 - 2 * phase)) - 1;
  };
}

// Two-pole bandpass, normalized for unit RMS with uniform [-.5, .5] input.
// Increasing Q narrows the band without changing its total noise power.
function band(hz: number, q: number) {
  const w = step * hz;
  const alpha = Math.sin(w) / (2 * q);
  const b = Math.sqrt(12 * alpha / (1 + alpha));
  const a1 = 2 * Math.cos(w) / (1 + alpha);
  const a2 = (alpha - 1) / (1 + alpha);
  let z1 = 0, z2 = 0;
  return (input: number) => {
    const x = input * b;
    const y = x + z1;
    z1 = a1 * y + z2;
    z2 = a2 * y - x;
    return y;
  };
}

// Roll off the top of a whole layer, e.g. a car heard from inside a building.
function lowpass(out: Float32Array, cutoff: number) {
  const k = Math.tan(step * cutoff / 2);
  const scale = 1 / (1 + Math.SQRT2 * k + k * k);
  const b = k * k * scale;
  const a1 = 2 * (1 - k * k) * scale;
  const a2 = 1 - 2 * Math.SQRT2 * k * scale;
  let z1 = 0, z2 = 0;
  for (let i = 0; i < out.length; i++) {
    const x = b * out[i];
    const y = x + z1;
    z1 = 2 * x + a1 * y + z2;
    z2 = x - a2 * y;
    out[i] = y;
  }
}

function fan(out: Float32Array, seed: number) {
  const desk = seed % 2;
  const random = stream(seed);
  const rpm = drift(stream(seed, 1), 1.9), gust = drift(stream(seed, 2), .34);
  const rotation = (desk ? 41 : 66) * (.96 + .08 * random());
  const body = band(desk ? 136 : 207, desk ? 1.5 : .84);
  const blades = band(desk ? 630 : 2600, desk ? 1.2 : .87);
  const air = band(desk ? 1560 : 5200, 1.3);
  const bearings = band(rotation * 2, 23);
  const vibration = stream(seed, 3);
  let phase = random() * 2 * Math.PI;
  let wobble = phase;
  for (let i = 0; i < out.length; i++) {
    const speed = rpm();
    phase += step * rotation * (1 + .018 * speed + .002 * gust());
    const rumble = body(random() - .5);
    const wash = blades(random() - .5);
    const hiss = air(random() - .5);
    const load = 1 + (desk ? .16 : .09) * speed;
    if (desk) {
      // Shaft, blade passage and cabinet vibration share one moving phase.
      wobble += step * (2.1 + .3 * speed);
      const shaft = Math.sin(phase);
      // Belt and bearing vibration spread energy around the blade tone.
      const hum = .48 * shaft + 1.13 * Math.sin(2 * phase) + .085 * bearings(vibration() - .5)
        + .37 * Math.sin(4 * phase + .6) + .10 * Math.sin(6 * phase);
      const rattle = .14 * Math.sin(4 * phase + wobble) + .087 * Math.sin(16 * phase);
      const flutter = 1 + .26 * shaft + .22 * Math.sin(wobble);
      out[i] = load * (hum + rattle + .25 * rumble + flutter * (.18 * wash + .069 * hiss));
    } else {
      const whine = .17 * Math.sin(41 * phase) + .09 * Math.sin(3 * phase) + .08 * Math.sin(phase);
      out[i] = load * (whine + .41 * rumble + .73 * wash + .52 * hiss);
    }
  }
  lowpass(out, desk ? 10500 : 7050);
}

function typing(out: Float32Array, seed: number) {
  const tactile = seed % 2;
  const random = stream(seed), floor = stream(seed, 1);
  const room = band(310, .7);
  for (let i = 0; i < out.length; i++) out[i] = .0013 * room(floor() - .5);

  // Each impact has its own excitation, including overlapping releases.
  let impact = 1;
  function strike(at: number, pitch: number, force: number, wide: boolean, up: boolean) {
    const texture = stream(seed, ++impact);
    const cap = band((up ? 3030 : tactile ? 2870 : 2620) * pitch, 8);
    const spring = band((up ? 2230 : 1980) * pitch, 10);
    const plate = band((wide ? 1120 : 1490) * pitch, 7);
    const tick = band(10600 * pitch, 4.2);
    const thud = band(wide ? 103 : 169, wide ? 1.6 : 1.34);
    const caseRing = band(425 * pitch, .85);
    const desktop = band((tactile ? 48 : 84) * pitch, 2.5);
    const snap = (tactile ? .495 : 1.0) * (up ? 1.3 : 1);
    const start = Math.round(at * rate);
    // A switch can click just before bottoming out.
    const travel = up || wide ? 0 : Math.round(rate * (.002 + texture() * (tactile ? .003 : .012)));
    const decay = Math.exp(-1 / (rate * (wide ? .008 : .004)));
    let envelope = 1, tail = 1, click = 1;
    const damping = Math.exp(-1 / (rate * .034));
    for (let i = start; i < Math.min(out.length, start + .14 * rate); i++) {
      const excitation = texture() - .5;
      out[i] += force * snap * tick(excitation * click);
      click *= decay * decay;
      if (i - start < travel) continue;
      const x = excitation * envelope;
      // The spring and the plastic key cap decay at different rates.
      const clack = cap(x) + .41 * spring(x) + (tactile || wide ? .79 : .56) * plate(x);
      const body = thud(x) * (wide ? .8 : .34) + .104 * caseRing(excitation * tail)
        + .137 * desktop(x);
      out[i] += force * (clack + body);
      envelope *= decay;
      tail *= damping;
    }
  }

  let at = .04 + .04 * random();
  while (at * rate < out.length) {
    const count = 3 + Math.floor(random() * (tactile ? 10 : 6));
    const pace = (tactile ? .088 : .118) + .04 * random();
    for (let j = 0; j < count && at * rate < out.length; j++) {
      const wide = j === count - 1;
      const force = .58 + .5 * random();
      const pitch = (.93 + .17 * random()) * (wide ? .92 : 1);
      strike(at, pitch, force, wide, false);
      strike(at + .04 + .057 * random(), pitch, force * (wide ? .88 : .48), wide, true);
      at += pace * (.68 + .8 * random());
    }
    at += .22 + random() * .51;
  }
  // Quiet, early desk reflections fill the space between the switch and
  // key-up. Traverse backwards so the taps never feed into each other.
  for (let i = out.length - 1; i >= 619; i--) {
    out[i] += .18 * out[i - 138] - .115 * out[i - 339] + .062 * out[i - 619];
  }
  // Overlapping impacts can otherwise turn down the whole speech mix.
  // Soften only the rare peaks above ~24 dB over the keyboard's typical RMS.
  for (let i = 0; i < out.length; i++) {
    const level = Math.abs(out[i]);
    if (level > 3) out[i] = Math.sign(out[i]) * (3 + Math.tanh(level - 3));
  }
  lowpass(out, 15100);
}

function rain(out: Float32Array, seed: number) {
  const outside = seed % 2;
  const random = stream(seed), texture = stream(seed, 1);
  const front = drift(stream(seed, 2), 1.5), gust = drift(stream(seed, 3), .28);
  const wash = band(outside ? 299 : 345, .8);
  const spray = band(outside ? 3490 : 1280, .95);
  const hiss = band(outside ? 5880 : 9600, 2.3);
  for (let i = 0; i < out.length; i++) {
    const level = 1 + .29 * front() + .14 * gust();
    out[i] = level * ((outside ? .44 : .65) * wash(texture() - .5)
      + (outside ? .68 : .46) * spray(texture() - .5)
      + (outside ? .34 : .48) * hiss(texture() - .5));
  }

  // A drop excites the surface and throws a shorter, brighter spray.
  // Random arrivals include clusters and gaps even during steady rain.
  let drop = 3;
  for (let at = random() * .04; at * rate < out.length;) {
    const impact = stream(seed, ++drop);
    const close = random() < .088;
    const pitch = .72 + .66 * random();
    const knock = band((close ? 42 : 580 + 2700 * random()) * pitch, close ? 4 : 1.8);
    const splash = band((close ? 338 : 5480) * pitch, 1.7);
    const strength = close ? (.58 + .50 * random()) * (outside ? .84 : 1.82) : .33 + 1.3 * random() ** 3;
    const decay = Math.exp(-1 / (rate * (close ? .036 : .003) * pitch));
    const start = Math.round(at * rate);
    const end = Math.min(out.length, start + (close ? .26 : .027) * rate);
    let envelope = 1;
    for (let i = start; i < end; i++) {
      const x = (impact() - .5) * envelope;
      out[i] += strength * (knock(x) + (close ? .96 : 1.18) * splash(x * envelope));
      envelope *= decay;
    }
    at += .001 - Math.log(1 - random()) * (outside ? .012 : .016);
  }
  lowpass(out, outside ? 14500 : 12500);
}

function traffic(out: Float32Array, seed: number) {
  const fast = seed % 2;
  const random = stream(seed), road = stream(seed, 1);
  const distant = band(73, .86), street = band(295, .96), tires = band(850, 1.2);
  const flow = drift(stream(seed, 2), 1.2);
  for (let i = 0; i < out.length; i++) {
    out[i] = (1 + .12 * flow()) * (.66 * distant(road() - .5)
      + .6 * street(road() - .5) + .29 * tires(road() - .5));
  }

  // Nearer cars pass quickly. A slower vehicle exposes more engine and
  // less tire hiss. Integrate the Doppler-shifted pitch through each pass.
  const surface = new Float32Array(out.length);
  const brakes: number[] = [];
  let center = (fast ? 1.36 : 2.45) + .87 * random();
  const reach = fast ? 2 : 5;
  let car = 3;
  while (center < out.length / rate + reach) {
    const vehicle = stream(seed, ++car);
    if (random() < .55) brakes.push(center + (fast ? .44 : 1.1) + .32 * random());
    const width = (fast ? .24 : 1.83) * (.86 + .32 * random());
    const motor = (fast ? 100 : 70) * (.96 + .14 * random());
    const level = (fast ? 4.6 : 4.0) * (.82 + .36 * random());
    const rumble = band(fast ? 210 : 407, 1.9);
    const rubber = band(fast ? 1070 : 590, 1.5);
    const air = band(fast ? 1740 : 890, 1.4);
    const contact = band(fast ? 5810 : 5750, 5);
    const grit = stream(seed, 100 + car);
    let phase = random() * 2 * Math.PI;
    const start = Math.max(0, Math.ceil((center - reach) * rate));
    const end = Math.min(out.length, Math.ceil((center + reach) * rate));
    for (let i = start; i < end; i++) {
      const t = i / rate - center;
      const distance = t / width;
      const direction = distance / Math.sqrt(1 + distance * distance);
      const fade = Math.min(1, (reach - Math.abs(t)) * 2);
      const gain = level * fade / (1 + distance * distance);
      phase += step * motor * (1 - (fast ? .082 : .045) * direction);
      const engine = Math.sin(phase) + .42 * Math.sin(phase * 2)
        + .20 * Math.sin(phase * 4) + .14 * Math.sin(phase * 6);
      // High-frequency tread detail is clearest on approach and falls
      // away behind the wheel arch. Keep it out of the low-passed motor.
      surface[i] += contact(grit() - .5) * gain * (fast ? .067 : .034) * (1 - .62 * direction);
      const body = rumble(vehicle() - .5);
      const roll = rubber(vehicle() - .5);
      const wind = air(vehicle() - .5);
      out[i] += gain * (fast
        ? .28 * engine + .35 * body + .69 * roll + (.47 - .21 * direction) * wind
        : (.88 - .2 * direction) * engine + .55 * body + .28 * roll + .069 * wind);
    }
    center += (fast ? 3.35 : 6.2) + 1.65 * random();
  }
  lowpass(out, fast ? 3600 : 1370);

  // Faint tire spray and occasional brake chatter remain audible above
  // the muffled engines. Keep the brake tone short and well below the pass.
  const spray = stream(seed, 3);
  const hiss = band(8420, 1.6);
  for (let i = 0; i < out.length; i++) out[i] += surface[i] + (fast ? .069 : .058) * hiss(spray() - .5);
  const brake = stream(seed, -1);
  for (const at of brakes) {
    const squeak = band(5600 + 900 * brake(), 28);
    const start = Math.round(at * rate);
    for (let i = start; i < Math.min(out.length, start + rate * .38); i++) {
      const t = (i - start) / rate;
      out[i] += .29 * Math.sin(Math.PI * t / .38) ** 2 * squeak(brake() - .5);
    }
  }
}

const generators = { fan, typing, rain, traffic };

export function syntheticNoise(scene: Scene, length: number, seed: number) {
  const noise = new Float32Array(length);
  if (scene !== 'clean') generators[scene](noise, seed);
  return noise;
}
