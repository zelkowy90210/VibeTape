import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import {
    attachLyrics,
    extractAIParams,
    findByArtist,
    findTracks,
    normalizeParams,
} from './lib/jamendo.js';

const app = express();
const PORT = process.env.PORT || 5000;
const LANGFLOW_API_URL = process.env.LANGFLOW_API_URL;
const LANGFLOW_API_KEY = process.env.LANGFLOW_API_KEY;
const RESULT_COUNT = 8;
const MAX_PROMPT_LENGTH = 500;

app.use(cors());
app.use(express.json({ limit: '20kb' }));

const hits = new Map();
function rateLimit(req, res, next) {
    const now = Date.now();
    const windowMs = 60_000;
    const max = 30;
    const recent = (hits.get(req.ip) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
        return res.status(429).json({ error: 'Zbyt wiele zapytań. Odczekaj chwilę.' });
    }
    recent.push(now);
    hits.set(req.ip, recent);
    next();
}
setInterval(() => {
    const now = Date.now();
    for (const [ip, list] of hits) {
        if (list.every((t) => now - t > 60_000)) hits.delete(ip);
    }
}, 5 * 60_000).unref();

app.use('/api', rateLimit);

async function askLangflow(userPrompt) {
    if (!LANGFLOW_API_URL) throw new Error('Brak LANGFLOW_API_URL');

    const response = await fetch(LANGFLOW_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': LANGFLOW_API_KEY },
        body: JSON.stringify({ output_type: 'chat', input_type: 'chat', input_value: userPrompt }),
        signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) throw new Error(`Langflow: ${response.status} ${response.statusText}`);

    const data = await response.json();
    const message = data?.outputs?.[0]?.outputs?.[0]?.results?.message;
    const text = message?.data?.text ?? message?.text;
    if (!text) throw new Error('Langflow: nieoczekiwany format odpowiedzi');
    return text;
}

function toAnalysis(params, source, extra = {}) {

    return {
        genre: params.genre,
        mood: params.mood,
        vocalinstrumental: params.strictVocal ? params.vocalinstrumental : null,
        acousticelectric: params.strictAcoustic ? params.acousticelectric : null,
        speed: params.speed,
        source,
        ...extra,
    };
}

app.post('/api/recommend', async (req, res) => {
    try {
        const userPrompt = typeof req.body?.userPrompt === 'string' ? req.body.userPrompt.trim() : '';
        if (!userPrompt) return res.status(400).json({ error: 'Brak opisu nastroju.' });
        if (userPrompt.length > MAX_PROMPT_LENGTH) {
            return res.status(400).json({ error: `Opis może mieć maksymalnie ${MAX_PROMPT_LENGTH} znaków.` });
        }

        let params;
        const source = 'langflow';
        try {
            console.log(`[1/3] Analiza emocji (AI): "${userPrompt}"`);
            params = extractAIParams(await askLangflow(userPrompt));
        } catch (error) {
            console.error('Błąd analizy AI (Langflow):', error.message);
            return res.status(502).json({ error: 'Analiza AI jest niedostępna. Sprawdź konfigurację Langflow w backendzie.' });
        }
        console.log('[2/3] Parametry:', params);

        const tracks = await attachLyrics(await findTracks(params, { count: RESULT_COUNT }));
        console.log(`[3/3] Zwracam ${tracks.length} utworów.`);
        if (tracks.length === 0) {
            return res.status(404).json({ error: 'Nie znaleziono pasujących utworów w bazie Jamendo.' });
        }

        res.json({ analysis: toAnalysis(params, source), tracks });
    } catch (error) {
        console.error('Błąd /api/recommend:', error.message);
        res.status(500).json({ error: 'Wystąpił błąd podczas przetwarzania żądania.', details: error.message });
    }
});

app.post('/api/tune', async (req, res) => {
    try {
        if (!req.body?.mood) return res.status(400).json({ error: 'Brak nastroju.' });

        const params = normalizeParams(req.body);
        const excludeIds = Array.isArray(req.body.excludeIds) ? req.body.excludeIds.slice(0, 50) : [];
        const tracks = await attachLyrics(await findTracks(params, { count: RESULT_COUNT, excludeIds }));
        if (tracks.length === 0) {
            return res.status(404).json({ error: 'Brak utworów dla takich ustawień. Poluzuj filtry.' });
        }

        res.json({ analysis: toAnalysis(params, 'manual'), tracks });
    } catch (error) {
        console.error('Błąd /api/tune:', error.message);
        res.status(500).json({ error: 'Nie udało się dostroić wyników.', details: error.message });
    }
});

app.post('/api/artist', async (req, res) => {
    try {
        const artistName = typeof req.body?.artistName === 'string' ? req.body.artistName.trim() : '';
        if (!artistName) return res.status(400).json({ error: 'Nazwa artysty jest pusta' });

        const tracks = await attachLyrics(await findByArtist(artistName.slice(0, 100)));
        if (tracks.length === 0) {
            return res.status(404).json({ error: 'Nie znaleziono utworów dla podanego artysty' });
        }
        res.json({ tracks });
    } catch (error) {
        console.error('Błąd /api/artist:', error.message);
        res.status(500).json({ error: 'Błąd pobierania artysty', details: error.message });
    }
});

app.get('/', (req, res) => {
    res.send(`Backend VibeTape działa na porcie: ${PORT}`);
});

app.listen(PORT, () => {
    console.log(`Serwer uruchomiony, sprawdź http://localhost:${PORT}`);
});
