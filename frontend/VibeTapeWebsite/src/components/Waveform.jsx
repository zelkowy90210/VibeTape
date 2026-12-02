// Prawdziwa fala dźwięku z Jamendo (jeśli utwór ją udostępnia) + przewijanie kliknięciem/przeciąganiem.
export default function Waveform({ peaks, progress, onSeek, disabled }) {
  const n = peaks?.length ?? 0;

  return (
    <div className="relative h-12 min-w-0 overflow-hidden rounded has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-laser">
      {n > 0 ? (
        <svg viewBox={`0 0 ${n * 4} 48`} preserveAspectRatio="none" className="block h-full w-full" aria-hidden="true">
          {peaks.map((peak, i) => {
            const h = Math.max(3, peak * 44);
            return (
              <rect key={i} x={i * 4} y={24 - h / 2} width="3" height={h}
                fill={(i + 0.5) / n <= progress ? '#00FFA3' : '#2c333c'} />
            );
          })}
        </svg>
      ) : (
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded bg-line" aria-hidden="true">
          <div className="h-full rounded bg-laser" style={{ width: `${progress * 100}%` }} />
        </div>
      )}
      <input
        type="range" min="0" max="1000" step="1" disabled={disabled}
        value={Math.round(progress * 1000)}
        onChange={(e) => onSeek(Number(e.target.value) / 1000)}
        aria-label="Pozycja w utworze"
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
    </div>
  );
}
