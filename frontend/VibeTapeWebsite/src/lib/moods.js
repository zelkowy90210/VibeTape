

export const MOOD_POSITIONS = {
  happy: [0.8, 0.4], uplifting: [0.7, 0.5], positive: [0.75, 0.35], fun: [0.8, 0.55],
  funny: [0.8, 0.4], party: [0.65, 0.85], upbeat: [0.7, 0.7], energetic: [0.5, 0.85],
  motivational: [0.6, 0.75], powerful: [0.15, 0.85], epic: [-0.1, 0.7], heavy: [-0.45, 0.8],
  dramatic: [-0.25, 0.55], aggressive: [-0.75, 0.8], angry: [-0.8, 0.75], tense: [-0.5, 0.55],
  dark: [-0.8, 0.05], mysterious: [-0.35, 0.05], sad: [-0.8, -0.7], melancholic: [-0.55, -0.4],
  sentimental: [-0.15, -0.35], nostalgic: [-0.1, -0.3], emotional: [-0.2, -0.1],
  romantic: [0.6, -0.15], dreamy: [0.05, -0.5], hopeful: [0.45, -0.05], inspiring: [0.5, 0.3],
  groovy: [0.5, 0.25], cool: [0.35, -0.05], cinematic: [0.0, 0.4], soft: [0.3, -0.6],
  chill: [0.3, -0.55], calm: [0.4, -0.7], peaceful: [0.5, -0.78], relaxing: [0.68, -0.88],
  ambient: [0.0, -0.8], sleep: [0.1, -0.95], meditative: [0.2, -0.85],
};


export const MAP_ANCHORS = [
  'energetic', 'epic', 'aggressive', 'happy', 'dark', 'romantic',
  'melancholic', 'sad', 'dreamy', 'calm', 'relaxing', 'groovy',
];

export const MOOD_PL = {
  happy: 'radosny', uplifting: 'podnoszący', positive: 'pozytywny', fun: 'zabawny', funny: 'śmieszny',
  party: 'imprezowy', upbeat: 'żywy', energetic: 'energetyczny', motivational: 'motywujący',
  powerful: 'potężny', epic: 'epicki', heavy: 'ciężki', dramatic: 'dramatyczny', aggressive: 'agresywny',
  angry: 'gniewny', tense: 'napięty', dark: 'mroczny', mysterious: 'tajemniczy', sad: 'smutny',
  melancholic: 'melancholijny', sentimental: 'sentymentalny', nostalgic: 'nostalgiczny',
  emotional: 'wzruszający', romantic: 'romantyczny', dreamy: 'rozmarzony', hopeful: 'pełen nadziei',
  inspiring: 'inspirujący', groovy: 'groove', cool: 'cool', cinematic: 'filmowy', soft: 'łagodny',
  chill: 'wyluzowany', calm: 'spokojny', peaceful: 'kojący', relaxing: 'relaksujący',
  ambient: 'ambientowy', sleep: 'usypiający', meditative: 'medytacyjny',
};

const SPEED_ENERGY = { verylow: -0.8, low: -0.4, medium: 0, high: 0.4, veryhigh: 0.8 };

export const SPEED_PL = { verylow: 'bardzo wolne', low: 'wolne', medium: 'średnie', high: 'szybkie', veryhigh: 'bardzo szybkie' };
export const VOCAL_PL = { vocal: 'z wokalem', instrumental: 'instrumentalny' };
export const ACOUSTIC_PL = { acoustic: 'akustyczne', electric: 'elektroniczne' };

export function moodLabel(mood) {
  return MOOD_PL[mood] ?? mood;
}

export function positionOfMood(mood) {
  const p = MOOD_POSITIONS[String(mood).toLowerCase()];
  return p ? { x: p[0], y: p[1] } : null;
}


export function positionOfTrack(track) {
  const known = (track.tags?.moods ?? [])
    .map((t) => MOOD_POSITIONS[String(t).toLowerCase()])
    .filter(Boolean);
  if (known.length === 0) return null;

  let x = known.reduce((s, p) => s + p[0], 0) / known.length;
  let y = known.reduce((s, p) => s + p[1], 0) / known.length;
  const speed = SPEED_ENERGY[track.speed];
  if (speed !== undefined) y = y * 0.7 + speed * 0.3;
  return { x: clamp(x), y: clamp(y) };
}

function clamp(v) {
  return Math.max(-0.95, Math.min(0.95, v));
}

export function describePosition({ x, y }) {
  const valence = x > 0.35 ? 'pogodny' : x < -0.35 ? 'ponury' : 'stonowany';
  const energy = y > 0.35 ? 'wysoka energia' : y < -0.35 ? 'niska energia' : 'średnia energia';
  return `${valence}, ${energy}`;
}
