// Publish only the built files, without switching branches or touching the
// developer's index. The push is fast-forward only, including on repeat runs.
import { execFileSync } from 'node:child_process';
import { accessSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('./dist/', import.meta.url));
for (const file of ['.nojekyll', 'index.html', 'comparison.html', 'models/hush.bin', 'models/tono9.onnx']) {
  accessSync(join(dist, file));
}
const { clips } = JSON.parse(readFileSync(join(dist, 'noise/credits.json'), 'utf8'));
for (const [name, { sha256 }] of Object.entries(clips)) {
  const audio = readFileSync(join(dist, 'noise', name + '.flac'));
  if (createHash('sha256').update(audio).digest('hex') !== sha256) throw Error('Invalid recording: ' + name);
}
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const branch = 'refs/heads/gh-pages';
const parent = git('ls-remote', '--heads', 'origin', branch).split('\t')[0];
if (parent) git('fetch', '--no-tags', 'origin', branch);

const temp = mkdtempSync(join(tmpdir(), 'nnnoiseless-pages-'));
try {
  process.env.GIT_INDEX_FILE = join(temp, 'index');
  const stage = ['--git-dir=' + git('rev-parse', '--absolute-git-dir'), '--work-tree=' + dist, '-C', dist];
  git(...stage, 'add', '--force', '--all', '.');
  const tree = git(...stage, 'write-tree');
  if (parent && git('rev-parse', parent + '^{tree}') === tree) {
    console.log('GitHub Pages is already up to date.');
  } else {
    const message = 'Publish web/dist from ' + git('rev-parse', '--short', 'HEAD');
    const commit = git('commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', message);
    git('push', 'origin', commit + ':' + branch);
    console.log('Published gh-pages commit ' + commit);
  }
} finally {
  rmSync(temp, { recursive: true });
}
