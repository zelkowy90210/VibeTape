

export const VOCAL = ['vocal', 'instrumental'];
export const ACOUSTIC = ['acoustic', 'electric'];
export const SPEED = ['verylow', 'low', 'medium', 'high', 'veryhigh'];

const WAVEFORM_BARS = 96;

const CONFLICTING_TAGS = {
    sad: ['happy', 'party', 'dance', 'fun', 'upbeat', 'festive', 'energetic', 'joy'],
    calm: ['aggressive', 'hard', 'metal', 'heavy', 'fast', 'action', 'epic', 'punchy'],
    relaxing: ['screaming', 'loud', 'heavy', 'metal', 'distorted', 'angry', 'hardcore'],
    melancholic: ['happy', 'party', 'dance', 'club', 'celebration', 'summer'],
    chill: ['fast', 'hard', 'heavy', 'intense', 'screaming'],
    energetic: ['sleep', 'lullaby', 'slow', 'sad', 'meditation', 'depressive'],
    dark: ['happy', 'cute', 'cheerful', 'bright', 'sweet', 'sunshine', 'kids'],
    happy: ['sad', 'dark', 'melancholic', 'depressive', 'gloomy'],
    romantic: ['aggressive', 'angry', 'screaming', 'hardcore'],
};

function cfg() {
    return {
        base: process.env.JAMENDO_API_BASE || 'https://api.jamendo.com/v3.0',
        clientId: process.env.JAMENDO_CLIENT_ID,
    };
}

function cleanTag(value, fallback) {
    const cleaned = String(value ?? '')
        .toLowerCase()
        .replace(/[^a-z0-9 &-]/g, '')
        .trim()
        .slice(0, 30);
    return cleaned || fallback;
}

function oneOf(value, allowed) {
    const v = String(value ?? '').toLowerCase().trim();
    return allowed.includes(v) ? v : null;
}

const SPEED_ALIASES = {
    slow: 'low', fast: 'high', wolno: 'low', wolne: 'low', szybko: 'high', szybkie: 'high',
    mid: 'medium', moderate: 'medium', srednio: 'medium',
};

function toSpeed(value) {
    const v = String(value ?? '').toLowerCase().trim();
    return oneOf(SPEED_ALIASES[v] ?? v, SPEED);
}

export function normalizeParams(raw = {}) {
    return {
        genre: cleanTag(raw.genre, 'indie'),
        mood: cleanTag(raw.mood, 'chill'),
        vocalinstrumental: oneOf(raw.vocalinstrumental, VOCAL) ?? 'vocal',
        acousticelectric: oneOf(raw.acousticelectric, ACOUSTIC) ?? 'electric',
        speed: toSpeed(raw.speed ?? raw.tempo),

        strictVocal: oneOf(raw.vocalinstrumental, VOCAL) !== null,
        strictAcoustic: oneOf(raw.acousticelectric, ACOUSTIC) !== null,
    };
}

export function extractAIParams(rawInput) {
    if (rawInput && typeof rawInput === 'object') return normalizeParams(rawInput);

    const text = String(rawInput ?? '');
    const block = text.match(/\{[\s\S]*\}/);
    if (block) {
        try {
            return normalizeParams(JSON.parse(block[0]));
        } catch {

        }
    }

    const pick = (key) => text.match(new RegExp(`"${key}"\\s*:\\s*"([^"\\r\\n]+)"`, 'i'))?.[1];
    return normalizeParams({
        genre: pick('genre'),
        mood: pick('mood'),
        vocalinstrumental: pick('vocalinstrumental'),
        acousticelectric: pick('acousticelectric'),
        speed: pick('speed') ?? pick('tempo'),
    });
}

async function callJamendo(query) {
    const { base, clientId } = cfg();
    if (!clientId) throw new Error('Brak JAMENDO_CLIENT_ID w konfiguracji backendu.');

    const merged = {
        client_id: clientId,
        format: 'json',
        audioformat: 'mp32',
        imagesize: '300',
        ...query,
    };
   
    const MULTI = new Set(['include', 'id', 'fuzzytags', 'tags', 'speed']);
    const qs = Object.entries(merged)
        .map(([key, value]) => {
            const parts = MULTI.has(key) ? String(value).split('+') : [String(value)];
            return `${key}=${parts.map(encodeURIComponent).join('+')}`;
        })
        .join('&');

    const response = await fetch(`${base}/tracks/?${qs}`, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`Jamendo odpowiedziało statusem ${response.status}`);

    const data = await response.json();
    if (data?.headers?.status === 'failed') {
        throw new Error(data.headers.error_message || 'Jamendo zwróciło błąd.');
    }
    return data?.results ?? [];
}

function downsample(peaks, bars = WAVEFORM_BARS) {
    const size = peaks.length / bars;
    const out = [];
    for (let i = 0; i < bars; i++) {
        const from = Math.floor(i * size);
        const to = Math.max(from + 1, Math.floor((i + 1) * size));
        let sum = 0;
        for (let j = from; j < to; j++) sum += Number(peaks[j]) || 0;
        out.push(sum / (to - from));
    }
    const max = Math.max(...out) || 1;
    return out.map((v) => Math.round((v / max) * 100) / 100);
}

function parseWaveform(value) {
    if (!value) return null;
    try {
        const parsed = typeof value === 'string' ? JSON.parse(value) : value;
        const peaks = Array.isArray(parsed) ? parsed : parsed?.peaks;
        if (!Array.isArray(peaks) || peaks.length < 8) return null;
        return downsample(peaks);
    } catch {
        return null;
    }
}

function numberOrNull(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
}

export function mapTrack(track) {
    const info = track.musicinfo ?? {};
    const tags = info.tags ?? {};
    const stats = track.stats ?? {};
    const lyrics = typeof track.lyrics === 'string' ? track.lyrics.trim() : '';

    return {
        id: String(track.id),
        name: track.name,
        artist: track.artist_name,
        artistId: track.artist_id ?? null,
        album: track.album_name || null,
        releaseDate: track.releasedate || null,
        duration: numberOrNull(track.duration),
        audio: track.audio,
        image: track.image || track.album_image || null,
        shareUrl: track.shareurl || null,
        downloadUrl: track.audiodownload_allowed ? track.audiodownload || null : null,
        licenseUrl: track.license_ccurl || null,
        waveform: parseWaveform(track.waveform),
        tags: {
            genres: tags.genres ?? [],
            moods: tags.vartags ?? [],
            instruments: tags.instruments ?? [],
        },
        speed: info.speed || null,
        vocalinstrumental: info.vocalinstrumental || null,
        acousticelectric: info.acousticelectric || null,
        lang: info.lang || null,
        gender: info.gender || null,
        stats: {
            listened: numberOrNull(stats.rate_listened_total ?? stats.listened_total),
            favorited: numberOrNull(stats.favorited ?? stats.favorited_total),
        },
        lyrics: lyrics || null,
    };
}

export function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function scoreTrack(track, params, blacklist) {
    const info = track.musicinfo ?? {};
    const trackTags = [
        ...(info.tags?.genres ?? []),
        ...(info.tags?.vartags ?? []),
        ...(info.tags?.instruments ?? []),
    ].map((t) => String(t).toLowerCase());

    let score = 0;
    if (trackTags.includes(params.mood)) score += 5;
    if (trackTags.includes(params.genre)) score += 3;
    if (params.strictAcoustic && info.acousticelectric === params.acousticelectric) score += 2;
    if (params.strictVocal && info.vocalinstrumental === params.vocalinstrumental) score += 2;
    if (params.speed && info.speed === params.speed) score += 2;
    if (blacklist.some((tag) => trackTags.includes(tag))) score -= 15;
    return score;
}

const COMMON = { limit: '40', include: 'musicinfo+stats', boost: 'popularity_month' };


export async function findTracks(params, { count = 8, excludeIds = [] } = {}) {
    const tags = `${params.genre}+${params.mood}`;
    const strict = {};
    if (params.strictVocal) strict.vocalinstrumental = params.vocalinstrumental;
    if (params.strictAcoustic) strict.acousticelectric = params.acousticelectric;
    if (params.speed) strict.speed = params.speed;

    const attempts = [
        { ...COMMON, fuzzytags: tags, ...strict },
        { ...COMMON, fuzzytags: tags },
        { ...COMMON, fuzzytags: params.mood },
    ].filter((query, i, all) => all.findIndex((q) => JSON.stringify(q) === JSON.stringify(query)) === i);

    const excluded = new Set(excludeIds.map(String));
    let rawResults = [];
    for (const query of attempts) {
        rawResults = (await callJamendo(query)).filter((t) => !excluded.has(String(t.id)));
        if (rawResults.length > 0) break;
    }
    if (rawResults.length === 0) return [];

    const blacklist = CONFLICTING_TAGS[params.mood] ?? [];
    const valid = rawResults
        .map((track) => ({ track, score: scoreTrack(track, params, blacklist) }))
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((item) => item.track);

    const pool = valid.length >= count ? valid : rawResults;
    const picked = shuffle(pool.slice(0, Math.max(count * 2, 15))).slice(0, count);
    return picked.map(mapTrack);
}

export async function findByArtist(artistName, { count = 10, excludeIds = [] } = {}) {
    const results = await callJamendo({
        limit: '50',
        artist_name: artistName,
        include: 'musicinfo+stats',
        order: 'popularity_total',
    });
    const excluded = new Set(excludeIds.map(String));
    return results.filter((t) => !excluded.has(String(t.id))).slice(0, count).map(mapTrack);
}

export async function attachLyrics(tracks) {
    if (tracks.length === 0) return tracks;
    try {
        const results = await callJamendo({
            id: tracks.map((t) => t.id).join('+'),
            include: 'lyrics',
            limit: String(tracks.length),
        });
        const lyricsById = new Map(results.map((t) => [String(t.id), typeof t.lyrics === 'string' ? t.lyrics.trim() : '']));
        return tracks.map((t) => ({ ...t, lyrics: lyricsById.get(t.id) || null }));
    } catch (error) {
        console.warn('Nie udało się pobrać tekstów:', error.message);
        return tracks;
    }
}
