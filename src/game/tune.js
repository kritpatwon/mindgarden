// A lofi tune in numbers: no sound is made here, so a test can check it.
// The music is a short loop of soft seventh chords, a slow bass and a few
// melody notes, around 66 to 80 beats a minute.

/** Concert A is MIDI 69. */
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// Chords to wander through, as steps from the key note: I, ii, IV, V, vi.
const PROGRESSIONS = [
  [0, 5, 9, 7],
  [9, 5, 0, 7],
  [0, 9, 5, 7],
  [0, 7, 9, 5],
  [5, 0, 9, 7],
  [2, 7, 0, 5]
];

// The third, fifth and seventh above each chord's root. Lofi leans on the
// seventh, and a flat seventh on the fifth chord keeps it from sounding sweet.
const SEVENTH = {
  0: [4, 7, 11], // I   major seventh
  2: [3, 7, 10], // ii  minor seventh
  5: [4, 7, 11], // IV  major seventh
  7: [4, 7, 10], // V   seventh
  9: [3, 7, 10] // vi  minor seventh
};

const pick = (random, list) => list[Math.floor(random() * list.length)];

/**
 * A fresh tune. `random` is Math.random unless a test wants the same tune twice.
 * Give it the tune playing now as `keep` to stay in the same key and tempo.
 */
export function makeTune(random = Math.random, keep = null) {
  const tonic = keep?.tonic ?? 48 + Math.floor(random() * 12); // C3 up to B3
  const bpm = keep?.bpm ?? 66 + Math.round(random() * 14);
  const swing = keep?.swing ?? 0.03 + random() * 0.05;
  const progression = pick(random, PROGRESSIONS);
  const bars = [];
  for (let i = 0; i < 8; i++) {
    const degree = progression[i % progression.length];
    const root = 60 + ((tonic + degree) % 12); // the chord sits near middle C
    const notes = [root, ...SEVENTH[degree].map((n) => root + n)];
    // The melody may play, or rest, on each of the eight eighth notes of a bar.
    const pool = [root + 12, root + 12 + SEVENTH[degree][0], root + 19, root + 14];
    const melody = [];
    for (let s = 0; s < 8; s++) melody.push(random() < 0.22 ? pick(random, pool) : null);
    bars.push({ degree, root, bass: root - 12, notes, melody });
  }
  return { tonic, bpm, swing, bars };
}
