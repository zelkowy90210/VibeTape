import { MAP_ANCHORS, MOOD_POSITIONS, moodLabel, positionOfMood, positionOfTrack } from '../lib/moods';

const toPct = ({ x, y }) => ({ left: `${((x + 1) / 2) * 100}%`, top: `${((1 - y) / 2) * 100}%` });

export default function MoodMap({ promptMood, tracks, activeId, onSelectTrack, onPickMood, busy }) {
  const origin = promptMood ? positionOfMood(promptMood) : null;
  const plotted = tracks
    .map((track, index) => ({ track, index, pos: positionOfTrack(track) }))
    .filter((item) => item.pos);
  const hidden = tracks.length - plotted.length;
  const path = plotted.map(({ pos }) => `${((pos.x + 1) * 50).toFixed(1)},${((1 - pos.y) * 50).toFixed(1)}`).join(' ');
  const labelLeft = origin && origin.x > 0.3;

  return (
    <div>
      <div className="relative aspect-square w-full rounded border border-line bg-chassis">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <line x1="50" y1="0" x2="50" y2="100" stroke="#22272E" vectorEffect="non-scaling-stroke" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="#22272E" vectorEffect="non-scaling-stroke" />
          {plotted.length > 1 && (
            <polyline points={path} fill="none" stroke="#5E6773" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
          )}
        </svg>

        <span className="label absolute left-1/2 top-1.5 -translate-x-1/2 !text-[10px]" aria-hidden="true">wysoka energia</span>
        <span className="label absolute bottom-1.5 left-1/2 -translate-x-1/2 !text-[10px]" aria-hidden="true">niska energia</span>
        <span className="label absolute left-1.5 top-1/2 -translate-y-1/2 !text-[10px] [writing-mode:vertical-rl] rotate-180" aria-hidden="true">ponuro</span>
        <span className="label absolute right-1.5 top-1/2 -translate-y-1/2 !text-[10px] [writing-mode:vertical-rl]" aria-hidden="true">pogodnie</span>

        {MAP_ANCHORS.map((mood) => {
          const [x, y] = MOOD_POSITIONS[mood];
          const current = mood === promptMood;
          return (
            <button key={mood} type="button" disabled={busy}
              onClick={() => onPickMood(mood)}
              title={`Szukaj nastroju: ${moodLabel(mood)}`}
              aria-label={`Szukaj nastroju: ${moodLabel(mood)}`}
              style={toPct({ x: x * 0.82, y: y * 0.82 })}
              className={`absolute -translate-x-1/2 ${current ? 'translate-y-2' : '-translate-y-1/2'} rounded border px-1.5 py-0.5 font-mono text-[11px] transition-colors disabled:opacity-50 ${
                current ? 'border-signal text-signal' : 'border-transparent text-mute hover:border-line hover:text-laser'
              }`}>
              {moodLabel(mood)}
            </button>
          );
        })}

        {origin && (
          <div className="pointer-events-none absolute z-10" style={toPct({ x: origin.x * 0.82, y: origin.y * 0.82 })}>
            <span className="absolute -left-2.5 -top-2.5 grid h-5 w-5 place-items-center rounded border-2 border-signal">
              <span className="h-1.5 w-1.5 bg-signal" />
            </span>
            <span className={`absolute -top-7 whitespace-nowrap font-mono text-[10px] text-signal ${labelLeft ? 'right-0' : 'left-0'}`}>
              twoje zdanie
            </span>
          </div>
        )}

        {plotted.map(({ track, index, pos }) => {
          const active = track.id === activeId;
          return (
            <button key={track.id} type="button" onClick={() => onSelectTrack(index)}
              title={`${index + 1}. ${track.name} - ${track.artist}`}
              aria-label={`Utwór ${index + 1}: ${track.name}, ${track.artist}`}
              aria-current={active ? 'true' : undefined}
              style={toPct({ x: pos.x * 0.82, y: pos.y * 0.82 })}
              className={`absolute z-20 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded border-2 font-mono text-[10px] font-bold transition-all ${
                active ? 'h-7 w-7 border-data bg-laser text-chassis' : 'h-5 w-5 border-chassis bg-laser/90 text-chassis hover:h-6 hover:w-6'
              }`}>
              {index + 1}
            </button>
          );
        })}
      </div>

      <p className="mt-2 text-xs leading-relaxed text-mute">
        Kliknij nastrój, żeby wyszukać w tym klimacie. Numery odpowiadają utworom z listy, a linia pokazuje ich kolejność.
        Pozycje są szacowane na podstawie modelu kołowego Russela (walencja x energia). {plotted.length} z {tracks.length} utworów ma tagi nastroju i jest widocznych na mapie.
        {hidden > 0 && ` ${hidden} z ${tracks.length} utworów nie ma tagów nastroju, więc nie widać ich na mapie.`}
      </p>
    </div>
  );
}
