import { test } from 'node:test';
import assert from 'node:assert/strict';
import { completeCommand, resolveCommand } from '../src/commands.ts';
import { projects as catalog } from '../src/projects.ts';

test('portfolio numbers and IDs open the same entries and public links', () => {
  for (const [index, project] of catalog.entries()) {
    for (const key of [index + 1, project.id]) {
      assert.equal(resolveCommand(`open ${key}`, catalog).projectId, project.id);
      assert.equal(resolveCommand(`open ${key} --source`, catalog).url, project.repository);
    }
  }
  assert.equal(resolveCommand('open eventapp --tutorial', catalog).url, 'https://youtu.be/ERZadn9artM');
});

const projects = [
  { id: 'rt-chat', name: 'RT Chat', repository: 'https://github.com/JoelJokyu/rt-chat' },
  { id: 'private-project', name: 'Private project' },
  { id: 'eventapp', name: 'EventApp', tutorial: 'https://youtu.be/ERZadn9artM' },
];
test('playful commands remain local and validate guesses', () => {
  for (const command of ['hello', 'bye', 'ping', 'coffee', 'fortune', 'ip']) assert.equal(resolveCommand(command, projects).type, 'message');
  assert.equal(resolveCommand('time', projects).type, 'clock');
  assert.deepEqual(resolveCommand('game', projects), { type: 'game' });
  assert.deepEqual(resolveCommand('guess 50', projects), { type: 'game', guess: 50 });
  assert.deepEqual(resolveCommand('game stop', projects), { type: 'game', stop: true });
  for (const command of ['guess 0', 'guess 101', 'guess -1', 'guess 1.5', 'guess NaN', 'guess 2 extra']) assert.equal(resolveCommand(command, projects).type, 'message');
});
test('source flags and IDs resolve only curated links', () => {
  for (const command of ['open 1 -source', 'OPEN RT-CHAT --SOURCE']) {
    assert.equal(resolveCommand(command, projects).url, projects[0].repository);
  }
  assert.equal(resolveCommand('open 3 --tutorial', projects).url, projects[2].tutorial);
});
test('private projects never expose a source URL', () => {
  const result = resolveCommand('open 2 --source', projects);
  assert.equal(result.type, 'message');
  assert.match(result.message, /not public/);
});
test('malformed commands and arbitrary URLs cannot launch links', () => {
  for (const command of ['open 1 --bad', 'open 1 --source extra', 'open https://example.com --source', 'open', '__proto__', 'constructor', 'cat __proto__']) {
    assert.equal(resolveCommand(command, projects).type, 'message');
  }
});
test('navigation aliases and portfolio files work', () => {
  assert.deepEqual(resolveCommand(' ls -la ', projects), { type: 'view', view: 'projects' });
  assert.deepEqual(resolveCommand('cat skills.txt', projects), { type: 'view', view: 'about' });
  assert.deepEqual(resolveCommand('open 1', projects), { type: 'view', view: 'projects', projectId: 'rt-chat' });
  assert.equal(resolveCommand('history', projects).type, 'history');
});

test('Tab completes project IDs and releases focus when already complete or ambiguous', () => {
  assert.equal(completeCommand('open obs', catalog), 'open observatory');
  assert.equal(completeCommand('OPEN W', catalog), 'open workflow-studio');
  assert.equal(completeCommand('proje', catalog), 'projects');
  for (const input of ['projects', 'open observatory', 'open ', 'h', '']) {
    assert.equal(completeCommand(input, catalog), undefined);
  }
});

test('resume commands distinguish viewing and downloading', () => {
  assert.deepEqual(resolveCommand('resume', catalog), { type: 'resume', download: false });
  assert.deepEqual(resolveCommand('resume --download', catalog), { type: 'resume', download: true });
  assert.equal(resolveCommand('resume https://example.com', catalog).type, 'message');
});
