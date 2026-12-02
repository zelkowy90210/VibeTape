import { BookmarkIcon, CloseIcon } from './Icons';
import { formatCount, formatDate, formatTime, licenseName } from '../lib/format';
import {
  ACOUSTIC_PL, SPEED_PL, VOCAL_PL, describePosition, moodLabel, positionOfTrack,
} from '../lib/moods';

function Row({ label, children }) {
  if (children === null || children === undefined || children === false) return null;
  return (
    <div className="flex justify-between gap-4 border-b border-line py-2 text-sm last:border-0">
      <dt className="text-mute">{label}</dt>
      <dd className="text-right font-mono text-[13px]">{children}</dd>
    </div>
  );
}

function ChipGroup({ title, items, hot }) {
  if (!items?.length) return null;
  return (
    <div>
      <p className="label mb-1.5">{title}</p>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <li key={item} className={`chip ${hot ? 'chip-hot' : ''}`}>{hot ? moodLabel(item) : item}</li>
        ))}
      </ul>
    </div>
  );
}

export default function TrackDetails({ track, isSaved, onToggleSaved, onSimilar, onArtist, onClose, busy }) {
  if (!track) {
    return (
      <section className="panel p-5" aria-label="Szczegóły utworu">
        <p className="label mb-2">Karta utworu</p>
        <p className="text-sm text-mute">Kliknij utwór na liście lub punkt na mapie nastroju, aby zobaczyć jego szczegóły.</p>
      </section>
    );
  }

  const pos = positionOfTrack(track);
  const license = licenseName(track.licenseUrl);

  return (
    <section className="panel drop-in" aria-label={`Szczegóły utworu: ${track.name}`} key={track.id}>
      <div className="flex gap-4 border-b border-line p-4 sm:p-5">
        {track.image && <img src={track.image} alt={`Okładka: ${track.name}`} className="h-24 w-24 shrink-0 rounded object-cover sm:h-28 sm:w-28" />}
        <div className="min-w-0 flex-1">
          <p className="label">Karta utworu</p>
          <h2 className="mt-1 break-words text-xl leading-tight sm:text-2xl">{track.name}</h2>
          <p className="mt-1 text-sm text-mute">{track.artist}{track.album ? ` · ${track.album}` : ''}</p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Zamknij kartę utworu" className="h-fit rounded p-1.5 text-mute hover:bg-line hover:text-data">
            <CloseIcon />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-line p-4 sm:px-5">
        <button type="button" className="btn" onClick={() => onToggleSaved(track)} aria-pressed={isSaved}>
          <BookmarkIcon filled={isSaved} /> {isSaved ? 'Na Twojej taśmie' : 'Zapisz na taśmie'}
        </button>
        <button type="button" className="btn" disabled={busy} onClick={() => onSimilar(track)}>Podobne utwory</button>
        <button type="button" className="btn" disabled={busy} onClick={() => onArtist(track.artist)}>Więcej od artysty</button>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <ChipGroup title="Nastrój" items={track.tags.moods} hot />
        <ChipGroup title="Gatunki" items={track.tags.genres} />
        <ChipGroup title="Instrumenty" items={track.tags.instruments} />

        <dl>
          <Row label="Czas trwania">{track.duration ? formatTime(track.duration) : null}</Row>
          <Row label="Data wydania">{formatDate(track.releaseDate)}</Row>
          <Row label="Tempo">{SPEED_PL[track.speed]}</Row>
          <Row label="Wokal">{VOCAL_PL[track.vocalinstrumental]}</Row>
          <Row label="Brzmienie">{ACOUSTIC_PL[track.acousticelectric]}</Row>
          <Row label="Język tekstu">{track.lang && track.lang !== 'none' ? track.lang.toUpperCase() : null}</Row>
          <Row label="Odsłuchania w Jamendo">{formatCount(track.stats?.listened)}</Row>
          <Row label="Polubienia w Jamendo">{formatCount(track.stats?.favorited)}</Row>
          <Row label="Pozycja na mapie nastroju">{pos ? describePosition(pos) : null}</Row>
          <Row label="Licencja">
            {license && track.licenseUrl
              ? <a className="text-laser underline underline-offset-2" href={track.licenseUrl} target="_blank" rel="noreferrer">{license}</a>
              : null}
          </Row>
        </dl>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {track.shareUrl && <a className="text-laser underline underline-offset-2" href={track.shareUrl} target="_blank" rel="noreferrer">Otwórz w Jamendo</a>}
          {track.downloadUrl && <a className="text-laser underline underline-offset-2" href={track.downloadUrl} target="_blank" rel="noreferrer">Pobierz utwór</a>}
        </div>

        {track.lyrics && (
          <details className="rounded border border-line">
            <summary className="cursor-pointer select-none px-3 py-2 text-sm font-medium hover:bg-raised">Tekst utworu</summary>
            <p className="max-h-64 overflow-y-auto whitespace-pre-line border-t border-line px-3 py-3 text-sm leading-relaxed text-mute">{track.lyrics}</p>
          </details>
        )}
      </div>
    </section>
  );
}
