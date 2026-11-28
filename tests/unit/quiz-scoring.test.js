/**
 * Unit tests for the FlowType quiz scoring algorithm.
 *
 * The calculateResults() function is private to the IIFE in src/main.js, so
 * we replicate the identical logic and data structures here and test them
 * directly as pure functions.
 */

// ─── Data (mirrored from main.js) ────────────────────────────────────────────

const FLOW_TYPE_KEYS = [
  'pathfinder', 'current-reader', 'cartographer', 'explorer',
  'guardian', 'depth-diver', 'connector', 'rhythm-keeper',
];

// Only profiles are needed for scoring; question text is irrelevant here.
const QUESTIONS = [
  { profiles: ['pathfinder', 'depth-diver'] },    // q0
  { profiles: ['pathfinder'] },                    // q1
  { profiles: ['pathfinder', 'rhythm-keeper'] },   // q2
  { profiles: ['current-reader', 'connector'] },   // q3
  { profiles: ['current-reader'] },                // q4
  { profiles: ['current-reader', 'guardian'] },    // q5
  { profiles: ['cartographer', 'connector'] },     // q6
  { profiles: ['cartographer'] },                  // q7
  { profiles: ['cartographer'] },                  // q8
  { profiles: ['explorer'] },                      // q9
  { profiles: ['explorer'] },                      // q10
  { profiles: ['explorer'] },                      // q11
  { profiles: ['guardian'] },                      // q12
  { profiles: ['guardian'] },                      // q13
  { profiles: ['depth-diver'] },                   // q14
  { profiles: ['depth-diver', 'pathfinder'] },     // q15
  { profiles: ['depth-diver'] },                   // q16
  { profiles: ['connector'] },                     // q17
  { profiles: ['rhythm-keeper'] },                 // q18
  { profiles: ['rhythm-keeper', 'current-reader'] }, // q19
];

// ─── Logic (mirrored from main.js initFlowTypeQuiz → calculateResults) ───────

function calculateResults(answers) {
  const scores = {};
  FLOW_TYPE_KEYS.forEach((key) => { scores[key] = 0; });

  QUESTIONS.forEach((q, i) => {
    // answers[i] || 3 : falsy (undefined or 0) defaults to 3 (neutral)
    const answer = answers[i] || 3;
    q.profiles.forEach((profile) => {
      scores[profile] += answer;
    });
  });

  // Normalise to 0–100
  FLOW_TYPE_KEYS.forEach((key) => {
    const maxPossible =
      QUESTIONS.filter((q) => q.profiles.includes(key)).length * 5;
    scores[key] = Math.round((scores[key] / maxPossible) * 100);
  });

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  return {
    primary: sorted[0][0],
    secondary: sorted[1][0],
    primaryScore: sorted[0][1],
    secondaryScore: sorted[1][1],
    allScores: scores,
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Build an answers array of length 20 filled with a single value. */
const uniformAnswers = (val) => Array(20).fill(val);

/** Build answers array with `high` for the given question indices, `low` for others. */
function selectiveAnswers(highIndices, high = 5, low = 1) {
  return Array.from({ length: 20 }, (_, i) =>
    highIndices.includes(i) ? high : low
  );
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('Quiz scoring — calculateResults', () => {
  describe('score normalisation', () => {
    test('all answers = 5 (max) → every profile scores 100', () => {
      const { allScores } = calculateResults(uniformAnswers(5));
      FLOW_TYPE_KEYS.forEach((key) => {
        expect(allScores[key]).toBe(100);
      });
    });

    test('all answers = 1 (min) → every profile scores 20', () => {
      const { allScores } = calculateResults(uniformAnswers(1));
      FLOW_TYPE_KEYS.forEach((key) => {
        expect(allScores[key]).toBe(20);
      });
    });

    test('neutral answers (3) → every profile scores 60', () => {
      const { allScores } = calculateResults(uniformAnswers(3));
      FLOW_TYPE_KEYS.forEach((key) => {
        expect(allScores[key]).toBe(60);
      });
    });

    test('scores are always in the 0–100 range', () => {
      const { allScores } = calculateResults(uniformAnswers(5));
      Object.values(allScores).forEach((score) => {
        expect(score).toBeGreaterThanOrEqual(0);
        expect(score).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('primary profile selection', () => {
    test('max on explorer questions → explorer is primary', () => {
      // Explorer: q9, q10, q11
      const answers = selectiveAnswers([9, 10, 11]);
      const { primary, primaryScore } = calculateResults(answers);
      expect(primary).toBe('explorer');
      expect(primaryScore).toBe(100);
    });

    test('max on pathfinder questions → pathfinder is primary', () => {
      // Pathfinder: q0, q1, q2, q15
      const answers = selectiveAnswers([0, 1, 2, 15]);
      const { primary } = calculateResults(answers);
      expect(primary).toBe('pathfinder');
    });

    test('max on cartographer questions → cartographer is primary', () => {
      // Cartographer: q6, q7, q8
      const answers = selectiveAnswers([6, 7, 8]);
      const { primary } = calculateResults(answers);
      expect(primary).toBe('cartographer');
    });

    test('primaryScore is always >= secondaryScore', () => {
      const answers = selectiveAnswers([9, 10, 11]);
      const { primaryScore, secondaryScore } = calculateResults(answers);
      expect(primaryScore).toBeGreaterThanOrEqual(secondaryScore);
    });
  });

  describe('unanswered questions', () => {
    test('undefined answers default to 3 (neutral)', () => {
      // Sparse array — all undefined → same as uniformAnswers(3)
      const { allScores: sparse } = calculateResults([]);
      const { allScores: neutral } = calculateResults(uniformAnswers(3));
      FLOW_TYPE_KEYS.forEach((key) => {
        expect(sparse[key]).toBe(neutral[key]);
      });
    });
  });
});
