import { formatTime } from '../lib/format';

// Kaseta: szpule kręcą się podczas odtwarzania, a ilość taśmy na każdej z nich
// wynika z postępu utworu (zachowana powierzchnia zwoju taśmy).
const HUB = 14;
const FULL = 30;
const packRadius = (share) => Math.sqrt(HUB * HUB + (FULL * FULL - HUB * HUB) * share);

export default function Cassette({ track, isPlaying, progress, busy, currentTime, duration }) {
  const p = Math.min(1, Math.max(0, progress));
  const rl = packRadius(1 - p);
  const rr = packRadius(p);
  const running = isPlaying || busy;

  return (
    <div className="relative mx-auto aspect-[360/230] w-full max-w-[440px]" role="img"
      aria-label={track ? `Kaseta: ${track.name}, ${track.artist}` : 'Pusta kaseta'}>
      <svg viewBox="0 0 360 230" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <rect x="1" y="1" width="358" height="228" rx="6" fill="#14171A" stroke="#2c333c" strokeWidth="2" />
        <rect x="18" y="16" width="324" height="96" rx="6" fill="#D8DEE9" />
        <path d="M30 96h300" stroke="#8A94A3" strokeWidth="1" />
        <rect x="60" y="124" width="240" height="72" rx="6" fill="#0B0C0E" stroke="#22272E" strokeWidth="2" />

        <path d={`M120 ${160 + rl} L240 ${160 + rr}`} stroke="#3a322c" strokeWidth="2" />
        <circle cx="120" cy="160" r={rl} fill="#2A2420" stroke="#3a322c" />
        <circle cx="240" cy="160" r={rr} fill="#2A2420" stroke="#3a322c" />
        <path d="M86 229 L102 204 L258 204 L274 229 Z" fill="#1A1E23" stroke="#22272E" strokeWidth="2" />
        <rect x="124" y="212" width="12" height="8" rx="3" fill="#0B0C0E" />
        <rect x="224" y="212" width="12" height="8" rx="3" fill="#0B0C0E" />
        {[[10, 10], [350, 10], [10, 220], [350, 220]].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="3.5" fill="#22272E" />
        ))}
      </svg>

      <div className="absolute flex items-center gap-3 overflow-hidden text-chassis"
        style={{ left: '8%', top: '10%', width: '84%', height: '33%' }}>
        {track?.image ? (
          <img src={track.image} alt="" className="h-full max-h-[64px] aspect-square shrink-0 rounded object-cover" />
        ) : (
          <div className="grid h-full max-h-[64px] aspect-square shrink-0 place-items-center rounded border border-chassis/30 font-mono text-[10px] uppercase tracking-widest">A</div>
        )}
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-chassis/70">VibeTape / strona A</p>
          <p className="truncate font-display text-base font-bold leading-tight">{track ? track.name : 'Pusta taśma'}</p>
          <p className="truncate font-mono text-xs text-chassis/80">
            {track ? track.artist : 'Opisz nastrój, aby ją nagrać'}
          </p>
        </div>
      </div>

      <p className="absolute bottom-[1.5%] left-0 right-0 text-center font-mono text-[10px] text-mute" aria-hidden="true">
        {track ? `${formatTime(currentTime)} / ${formatTime(duration)}` : ''}
      </p>
    </div>
  );
}
