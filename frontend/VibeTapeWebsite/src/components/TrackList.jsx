import { BookmarkIcon } from './Icons';
import { formatTime } from '../lib/format';

function Equalizer() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-label="Odtwarzane" role="img" className="text-laser">
      {[0, 5, 10].map((x, i) => (
        <rect key={x} className="eq-bar" x={x} y="1" width="3" height="12" fill="currentColor" style={{ animationDelay: `${i * 0.18}s` }} />
      ))}
    </svg>
  );
}

export default function TrackList({
  tab, onTab, results, saved, queueLabel, activeId, isPlaying, savedIds, onPlay, onToggleSaved, onExport,
}) {
  const list = tab === 'saved' ? saved : results;

  return (
    <section className="panel" aria-label="Lista utworów">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 pt-3">
        <div role="tablist" className="flex gap-1">
          {[['results', `Wyniki (${results.length})`], ['saved', `Moja taśma (${saved.length})`]].map(([id, text]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => onTab(id)}
              className={`-mb-px border-b-2 px-3 pb-2.5 pt-1 text-sm font-medium transition-colors ${
                tab === id ? 'border-laser text-data' : 'border-transparent text-mute hover:text-data'
              }`}>
              {text}
            </button>
          ))}
        </div>
        {tab === 'saved' && saved.length > 0 && (
          <button type="button" className="btn !py-1 text-xs" onClick={onExport}>Pobierz .m3u</button>
        )}
        {tab === 'results' && queueLabel && (
          <p className="truncate pb-2 font-mono text-[11px] text-mute">{queueLabel}</p>
        )}
      </div>

      {list.length === 0 ? (
        <p className="px-4 py-8 text-sm text-mute">
          {tab === 'saved'
            ? 'Twoja taśma jest pusta. Użyj zakładki przy utworze, aby go tu zapisać. Lista zostaje w tej przeglądarce.'
            : 'Tu pojawią się utwory dopasowane do Twojego nastroju.'}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {list.map((track, index) => {
            const active = track.id === activeId;
            const isSaved = savedIds.has(track.id);
            return (
              <li key={track.id} className={`drop-in flex items-center gap-1 pr-2 ${active ? 'bg-raised' : ''}`}
                style={{ animationDelay: `${index * 30}ms` }}>
                <button type="button" onClick={() => onPlay(list, index, tab)}
                  aria-current={active ? 'true' : undefined}
                  className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-raised">
                  <span className="grid w-5 shrink-0 place-items-center font-mono text-xs text-mute">
                    {active && isPlaying ? <Equalizer /> : index + 1}
                  </span>
                  {track.image
                    ? <img src={track.image} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded object-cover" />
                    : <span className="h-11 w-11 shrink-0 rounded bg-line" />}
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm font-medium ${active ? 'text-laser' : ''}`}>{track.name}</span>
                    <span className="block truncate font-mono text-xs text-mute">{track.artist}</span>
                  </span>
                  <span className="shrink-0 font-mono text-xs text-mute">{formatTime(track.duration)}</span>
                </button>
                <button type="button" onClick={() => onToggleSaved(track)}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? `Usuń z Mojej taśmy: ${track.name}` : `Zapisz na Mojej taśmie: ${track.name}`}
                  title={isSaved ? 'Usuń z Mojej taśmy' : 'Zapisz na Mojej taśmie'}
                  className={`rounded p-2 transition-colors hover:bg-line ${isSaved ? 'text-laser' : 'text-mute hover:text-data'}`}>
                  <BookmarkIcon filled={isSaved} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
