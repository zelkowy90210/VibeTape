# VibeTape
Opisz nastrój zdaniem, a VibeTape odczyta emocję i dobierze muzykę z Jamendo.

## Uruchomienie
Backend (`backend/`): skopiuj `.env.example` do `.env`, uzupełnij klucze, potem `npm install && npm run dev` (lub `node server.js`).
Analiza emocji działa wyłącznie przez AI (Langflow), więc `LANGFLOW_API_URL` i `LANGFLOW_API_KEY` są wymagane.

Frontend (`frontend/VibeTapeWebsite/`): `npm install && npm run dev`. Adres backendu: `VITE_API_URL` (domyślnie `http://localhost:5000`).

## Funkcje
- Odczyt emocji (Langflow) i dostrajanie wyników: wokal, brzmienie, tempo.
- Karta utworu po kliknięciu: tagi, tempo, licencja, statystyki Jamendo, tekst, pobieranie, linki.
- Mapa nastroju: Twoje zdanie i utwory na osi walencja-energia; kliknięcie nastroju szuka w tym klimacie.
- Kaseta z szpulami zależnymi od postępu i prawdziwa fala dźwięku Jamendo (przewijanie kliknięciem).
- "Podobne utwory", "Więcej od artysty", Moja taśma (zapis lokalny + eksport .m3u), historia, skróty klawiszowe, Media Session.
