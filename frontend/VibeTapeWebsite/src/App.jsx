import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Cassette from './components/Cassette';
import { NextIcon, PauseIcon, PlayIcon, PrevIcon, VolumeIcon } from './components/Icons';
import MoodMap from './components/MoodMap';
import Readout from './components/Readout';
import TrackDetails from './components/TrackDetails';
import TrackList from './components/TrackList';
import Waveform from './components/Waveform';
import { useLocalStorage } from './hooks/useLocalStorage';
import { byArtist, errorMessage, recommend, tune } from './lib/api';
import { downloadM3U } from './lib/export';
import { formatTime } from './lib/format';
import { MOOD_POSITIONS, moodLabel } from './lib/moods';

const EXAMPLES = [
  'Wieczór z książką i herbatą, za oknem deszcz',
  'Trening po pracy, potrzebuję energii',
  'Tęsknię za latem i starymi znajomymi',
];

const isTypingTarget = (el) =>
  el instanceof HTMLElement && (el.closest('input, textarea, select, button, a, summary, [role="radio"], [role="tab"]') !== null);

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [submittedPrompt, setSubmittedPrompt] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [results, setResults] = useState([]);
  const [resultsLabel, setResultsLabel] = useState('');
  const [queue, setQueue] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [tab, setTab] = useState('results');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [audioError, setAudioError] = useState(false);
  const [dismissedId, setDismissedId] = useState(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  const [saved, setSaved] = useLocalStorage('vibetape.saved', []);
  const [history, setHistory] = useLocalStorage('vibetape.history', []);
  const [volume, setVolume] = useLocalStorage('vibetape.volume', 0.8);

  const audioRef = useRef(null);
  const promptRef = useRef(null);

  const activeTrack = queue[activeIndex] ?? null;
  const duration = audioDuration || activeTrack?.duration || 0;
  const progress = duration ? Math.min(1, currentTime / duration) : 0;
  const savedIds = useMemo(() => new Set(saved.map((t) => t.id)), [saved]);

  // ---------- wyszukiwanie ----------

  const showResults = useCallback((tracks, label = '') => {
    setResults(tracks);
    setResultsLabel(label);
    setQueue(tracks);
    setActiveIndex(0);
    setTab('results');
    setDismissedId(null);
    setCurrentTime(0);
    setAudioDuration(0);
  }, []);

  async function search(text) {
    const value = text.trim();
    if (!value || busy) return;
    setBusy(true);
    setError('');
    try {
      const data = await recommend(value);
      setAnalysis(data.analysis);
      setSubmittedPrompt(value);
      showResults(data.tracks);
      setHistory((prev) => [
        { prompt: value, mood: data.analysis.mood },
        ...prev.filter((h) => h.prompt !== value),
      ].slice(0, 8));
    } catch (e) {
      console.error(e);
      setError(errorMessage(e, 'Nie udało się pobrać muzyki. Sprawdź, czy backend działa.'));
    } finally {
      setBusy(false);
    }
  }

  async function retune(params, label = '') {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const exclude = results.map((t) => t.id);
      const data = await tune({ ...params, excludeIds: exclude });
      setAnalysis(data.analysis);
      showResults(data.tracks, label);
    } catch (e) {
      console.error(e);
      setError(errorMessage(e, 'Nie udało się dostroić wyników.'));
    } finally {
      setBusy(false);
    }
  }

  function findSimilar(track) {
    const knownMood = track.tags.moods.find((m) => MOOD_POSITIONS[m.toLowerCase()]) ?? analysis?.mood ?? 'chill';
    const genre = track.tags.genres[0] ?? analysis?.genre ?? 'pop';
    retune(
      { genre, mood: knownMood.toLowerCase(), vocalinstrumental: '', acousticelectric: '', speed: '' },
      `Podobne do: ${track.name}`,
    );
  }

  async function showArtist(name) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const data = await byArtist(name);
      showResults(data.tracks, `Artysta: ${name}`);
    } catch (e) {
      console.error(e);
      setError(errorMessage(e, 'Nie udało się pobrać utworów artysty.'));
    } finally {
      setBusy(false);
    }
  }

  // ---------- odtwarzanie ----------

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    if (audio.paused) audio.play().catch(() => setIsPlaying(false));
    else audio.pause();
  }, [activeTrack]);

  const next = useCallback(() => {
    setActiveIndex((i) => (i < queue.length - 1 ? i + 1 : i));
  }, [queue.length]);

  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) audio.currentTime = 0;
    else setActiveIndex((i) => Math.max(0, i - 1));
  }, []);

  function playFrom(list, index) {
    const track = list[index];
    if (track.id === activeTrack?.id) {
      togglePlay();
      return;
    }
    setQueue(list);
    setActiveIndex(index);
    setDismissedId(null);
  }

  function playResult(index) {
    playFrom(results, index);
    setTab('results');
  }

  function seek(fraction) {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = fraction * duration;
    setCurrentTime(audio.currentTime);
  }

  function toggleSaved(track) {
    setSaved((prevSaved) =>
      prevSaved.some((t) => t.id === track.id) ? prevSaved.filter((t) => t.id !== track.id) : [...prevSaved, track],
    );
  }

  // autoodtwarzanie po zmianie utworu
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    audio.play().catch(() => setIsPlaying(false));
  }, [activeTrack?.id]); 

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume, activeTrack?.id]);

  // systemowe przyciski multimediów
  useEffect(() => {
    if (!('mediaSession' in navigator) || !activeTrack) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: activeTrack.name,
      artist: activeTrack.artist,
      album: activeTrack.album ?? '',
      artwork: activeTrack.image ? [{ src: activeTrack.image }] : [],
    });
    navigator.mediaSession.setActionHandler('play', togglePlay);
    navigator.mediaSession.setActionHandler('pause', togglePlay);
    navigator.mediaSession.setActionHandler('previoustrack', prev);
    navigator.mediaSession.setActionHandler('nexttrack', next);
  }, [activeTrack, togglePlay, prev, next]);

  // skróty klawiszowe
  useEffect(() => {
    function onKey(e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/' && !isTypingTarget(e.target)) {
        e.preventDefault();
        promptRef.current?.focus();
        return;
      }
      if (isTypingTarget(e.target)) return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      else if (e.key === 'n') next();
      else if (e.key === 'p') prev();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay, next, prev]);

  const status = busy
    ? 'Szukam muzyki…'
    : activeTrack && isPlaying
      ? `Gramy: ${activeTrack.name} - ${activeTrack.artist}`
      : activeTrack ? 'Pauza' : 'Gotowy';

  const detailsTrack = activeTrack && dismissedId !== activeTrack.id ? activeTrack : null;

  return (
    <div className="min-h-screen bg-chassis px-4 py-6 text-data sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-4xl leading-none sm:text-5xl">Vibe<span className="text-laser">Tape</span></h1>
              <p className="label mt-1.5">Muzyka dopasowana do Twoich emocji</p>
            </div>
          </div>
          <p className="max-w-full truncate font-mono text-xs text-mute" role="status" aria-live="polite">{status}</p>
        </header>

        <main className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
          <div className="contents lg:block lg:space-y-6">
            <form onSubmit={(e) => { e.preventDefault(); search(prompt); }} className="panel order-1 p-5 lg:order-none">
              <label htmlFor="mood" className="mb-2 block font-display text-lg font-bold">Jak się dziś czujesz?</label>
              <textarea
                id="mood" ref={promptRef} value={prompt} rows={4} maxLength={500}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); search(prompt); } }}
                placeholder="Opisz nastrój zdaniem, np. spokojna muzyka na wieczór przy książce…"
                className="w-full resize-y rounded border border-line bg-chassis p-3 text-sm text-data placeholder:text-dim focus:border-laser focus:outline-none"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-mute">
                <span>Ctrl+Enter - wyślij, / - wróć do pola</span>
                <span>{prompt.length}/500</span>
              </div>

              <button type="submit" disabled={busy || !prompt.trim()} className="btn-primary mt-3 w-full">
                {busy ? 'Szukam…' : 'Znajdź muzykę'}
              </button>

              {error && <p className="mt-3 text-sm text-alert" role="alert">{error}</p>}

              {!analysis && (
                <div className="mt-4 border-t border-line pt-3">
                  <p className="label mb-2">Na start</p>
                  <ul className="flex flex-col gap-1.5">
                    {EXAMPLES.map((text) => (
                      <li key={text}>
                        <button type="button" onClick={() => { setPrompt(text); promptRef.current?.focus(); }}
                          className="w-full rounded border border-line px-3 py-2 text-left text-sm text-mute transition-colors hover:border-dim hover:text-data">
                          {text}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </form>

            {analysis && (
              <div className="order-2 lg:order-none">
                <Readout key={`${analysis.mood}|${analysis.genre}|${analysis.vocalinstrumental}|${analysis.acousticelectric}|${analysis.speed}`}
                  analysis={analysis} prompt={submittedPrompt} busy={busy} onTune={(p) => retune(p)} />
              </div>
            )}

            {analysis && (
              <section className="panel order-6 p-5 lg:order-none" aria-label="Mapa nastroju">
                <h2 className="mb-1 text-lg">Mapa nastroju</h2>
                <p className="mb-3 text-sm text-mute">Gdzie leży Twoje zdanie, a gdzie znalezione utwory.</p>
                <MoodMap promptMood={analysis.mood} tracks={results} activeId={activeTrack?.id} busy={busy}
                  onSelectTrack={playResult}
                  onPickMood={(mood) => retune({ ...analysis, mood }, `Nastrój z mapy: ${moodLabel(mood)}`)} />
              </section>
            )}

            {history.length > 0 && (
              <section className="panel order-7 p-5 lg:order-none" aria-label="Poprzednie zapytania">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-lg">Poprzednie taśmy</h2>
                  <button type="button" className="font-mono text-[11px] text-mute underline underline-offset-2 hover:text-data"
                    onClick={() => setHistory([])}>wyczyść</button>
                </div>
                <ul className="space-y-1.5">
                  {history.map((h) => (
                    <li key={h.prompt}>
                      <button type="button" disabled={busy} onClick={() => { setPrompt(h.prompt); search(h.prompt); }}
                        className="flex w-full items-center justify-between gap-3 rounded border border-line px-3 py-2 text-left text-sm transition-colors hover:border-dim disabled:opacity-50">
                        <span className="truncate">{h.prompt}</span>
                        <span className="chip shrink-0">{moodLabel(h.mood)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* prawa kolumna */}
          <div className="contents lg:block lg:space-y-6">
            <section className="panel order-3 p-4 sm:p-6 lg:order-none" aria-label="Odtwarzacz">
              <audio
                ref={audioRef}
                src={activeTrack?.audio}
                preload="auto"
                onLoadStart={() => { setCurrentTime(0); setAudioDuration(0); setAudioError(false); }}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setAudioDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onError={() => { setAudioError(true); setIsPlaying(false); }}
                onEnded={() => { if (activeIndex < queue.length - 1) next(); else setIsPlaying(false); }}
              />

              <Cassette track={activeTrack} isPlaying={isPlaying} busy={busy}
                progress={progress} currentTime={currentTime} duration={duration} />

              <div className="mt-5">
                <Waveform peaks={activeTrack?.waveform} progress={progress} onSeek={seek} disabled={!activeTrack || !duration} />
                {activeTrack && !activeTrack.waveform && (
                  <p className="mt-1 font-mono text-[11px] text-dim">Jamendo nie udostępnia fali dźwięku dla tego utworu.</p>
                )}
              </div>

              {audioError && (
                <p className="mt-3 text-sm text-alert" role="alert">Nie udało się wczytać tego utworu. Spróbuj następnego.</p>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button type="button" className="btn !px-3" onClick={prev} disabled={!activeTrack} aria-label="Poprzedni utwór"><PrevIcon /></button>
                  <button type="button" className="btn-primary !px-5" onClick={togglePlay} disabled={!activeTrack}
                    aria-label={isPlaying ? 'Pauza' : 'Odtwórz'}>
                    {isPlaying ? <PauseIcon /> : <PlayIcon />} {isPlaying ? 'Pauza' : 'Odtwórz'}
                  </button>
                  <button type="button" className="btn !px-3" onClick={next} disabled={!activeTrack || activeIndex >= queue.length - 1} aria-label="Następny utwór"><NextIcon /></button>
                </div>
                <label className="flex items-center gap-2 text-mute">
                  <VolumeIcon />
                  <span className="sr-only">Głośność</span>
                  <input type="range" className="vol w-28" min="0" max="1" step="0.01" value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))} />
                </label>
              </div>
              <p className="mt-3 font-mono text-[11px] text-dim">Skróty: spacja - odtwórz/pauza, N - następny, P - poprzedni</p>
              {activeTrack && <span className="sr-only">{formatTime(currentTime)} z {formatTime(duration)}</span>}
            </section>

            <div className="order-4 lg:order-none">
              <TrackList tab={tab} onTab={setTab} results={results} saved={saved} queueLabel={resultsLabel}
                activeId={activeTrack?.id} isPlaying={isPlaying} savedIds={savedIds}
                onPlay={(list, index) => playFrom(list, index)} onToggleSaved={toggleSaved}
                onExport={() => downloadM3U(saved)} />
            </div>

            <div className="order-5 lg:order-none">
              <TrackDetails track={detailsTrack} isSaved={detailsTrack ? savedIds.has(detailsTrack.id) : false}
                busy={busy} onToggleSaved={toggleSaved} onSimilar={findSimilar} onArtist={showArtist}
                onClose={() => setDismissedId(activeTrack?.id)} />
            </div>
          </div>
        </main>

        <footer className="mt-10 border-t border-line pt-4 text-center font-mono text-xs text-dim">
          elozelo <br/> Muzyka z Jamendo, utwory na licencjach Creative Commons.
        </footer>
      </div>
    </div>
  );
}
