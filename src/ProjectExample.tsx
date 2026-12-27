import { useState } from 'react';
import './examples.css';

const examples: Record<string, {
  title: string;
  action: string;
  rows: [string, string, string][];
  captions: [string, string];
}> = {
  'workflow-studio': {
    title: 'Parallel exports',
    action: 'Retry CSV',
    rows: [['PDF', 'Complete', 'Complete'], ['CSV', 'Failed', 'Complete']],
    captions: ['One export failed. The PDF is ready.', 'Only the CSV ran again. The original PDF was kept.'],
  },
  observatory: {
    title: 'CPU monitoring',
    action: 'Simulate a gap',
    rows: [['CPU sample', 'Above limit', 'Unknown'], ['Alert', 'Active', 'Active']],
    captions: ['Sustained high CPU triggered an alert.', 'Missing data keeps the alert open until a reading confirms recovery.'],
  },
  'rt-chat': {
    title: 'Message delivery',
    action: 'Reconnect & fetch',
    rows: [['PostgreSQL', 'Saved', 'Saved'], ['Client', 'Offline', 'Received']],
    captions: ['The offline client missed a live event.', 'The client fetched the message from history. Redis didn’t replay it.'],
  },
};

export function ProjectExample({ id }: { id: string }) {
  const [changed, setChanged] = useState(false);
  const example = examples[id];
  if (!example) return <span className="project-symbol" aria-hidden="true">{id === 'authentication' ? '[ ✓ ]' : '{ … }'}</span>;

  return <div className="architecture example" role="group" aria-label={example.title + ' illustration'}>
    <div className="diagram-caption"><span className="diagram-dot" /> EXAMPLE / {example.title.toUpperCase()}</div>
    <div aria-live="polite" aria-atomic="true">
      <dl>
        {example.rows.map(([label, before, after]) =>
          <div key={label}>
            <dt>{label}</dt>
            <dd className={changed && before !== after ? 'updated' : ''}>{changed ? after : before}</dd>
          </div>
        )}
      </dl>
      <p>{example.captions[changed ? 1 : 0]}</p>
    </div>
    <button type="button" onClick={() => setChanged(!changed)}>
      {changed ? 'Reset example' : example.action} <span aria-hidden="true">{changed ? '↺' : '→'}</span>
    </button>
  </div>;
}
