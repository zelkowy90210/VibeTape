import { useState } from 'react';
import { ACOUSTIC_PL, SPEED_PL, VOCAL_PL, describePosition, moodLabel, positionOfMood } from '../lib/moods';

const SOURCE = {
  langflow: 'Langflow (AI)',
  manual: 'Ustawione ręcznie',
};

function Segment({ legend, value, onChange, options }) {
  return (
    <div>
      <p className="label mb-1.5" id={`seg-${legend}`}>{legend}</p>
      <div className="seg" role="radiogroup" aria-labelledby={`seg-${legend}`}>
        {options.map(([val, text]) => (
          <button key={val} type="button" role="radio" aria-checked={value === val} onClick={() => onChange(val)}>{text}</button>
        ))}
      </div>
    </div>
  );
}

export default function Readout({ analysis, prompt, busy, onTune }) {
  const [vocal, setVocal] = useState(analysis.vocalinstrumental ?? '');
  const [acoustic, setAcoustic] = useState(analysis.acousticelectric ?? '');
  const [speed, setSpeed] = useState(analysis.speed ?? '');
  const pos = positionOfMood(analysis.mood);

  return (
    <section className="panel p-5" aria-label="Odczyt emocji">
      <p className="label">Odczyt emocji</p>
      <p className="mt-2 font-display text-4xl font-bold leading-none text-laser">{moodLabel(analysis.mood)}</p>
      <p className="mt-1 font-mono text-xs text-mute">tag: {analysis.mood}</p>

      {prompt && <blockquote className="mt-4 border-l-2 border-signal pl-3 text-sm text-data">{prompt}</blockquote>}

      <dl className="mt-4 text-sm">
        {[
          ['Gatunek', analysis.genre],
          ['Wokal', VOCAL_PL[analysis.vocalinstrumental]],
          ['Brzmienie', ACOUSTIC_PL[analysis.acousticelectric]],
          ['Tempo', SPEED_PL[analysis.speed]],
          ['Charakter', pos ? describePosition(pos) : null],
        ].filter(([, v]) => v).map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-line py-2 last:border-0">
            <dt className="text-mute">{label}</dt>
            <dd className="text-right font-mono text-[13px]">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 space-y-4 border-t border-line pt-4">
        <p className="font-display text-base font-bold">Dostrój wyniki</p>
        <Segment legend="Wokal" value={vocal} onChange={setVocal}
          options={[['', 'Dowolny'], ['vocal', 'Z wokalem'], ['instrumental', 'Instrumentalny']]} />
        <Segment legend="Brzmienie" value={acoustic} onChange={setAcoustic}
          options={[['', 'Dowolne'], ['acoustic', 'Akustyczne'], ['electric', 'Elektroniczne']]} />
        <Segment legend="Tempo" value={speed} onChange={setSpeed}
          options={[['', 'Dowolne'], ['low', 'Wolne'], ['medium', 'Średnie'], ['high', 'Szybkie']]} />
        <button type="button" className="btn-primary w-full" disabled={busy}
          onClick={() => onTune({ ...analysis, vocalinstrumental: vocal, acousticelectric: acoustic, speed })}>
          Dostrój i szukaj ponownie
        </button>
      </div>
    </section>
  );
}
