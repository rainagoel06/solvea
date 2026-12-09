import { Difficulty, Puzzle, PuzzleType, Subject } from "@/lib/types";

// Helper function to shuffle choices array
export function shuffleChoices(choices: string[], rng?: () => number): string[] {
  const result = [...choices];
  const getRandom = rng ?? Math.random;
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(getRandom() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// ---------------------------------------------------------------------------
// 24-Hour Real-Time Daily Reset Helpers & Seeded PRNG
// ---------------------------------------------------------------------------
export interface DailyResetTime {
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
}

/**
 * Calculates remaining hours, minutes, and seconds until the next 24-hour reset (midnight).
 */
export function getDailyResetCountdown(nowDate = new Date()): DailyResetTime {
  const now = nowDate.getTime();
  const nextReset = new Date(nowDate);
  nextReset.setHours(24, 0, 0, 0); // Next midnight boundary
  const diffSec = Math.max(0, Math.floor((nextReset.getTime() - now) / 1000));

  const hours = Math.floor(diffSec / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;

  const pad = (n: number) => n.toString().padStart(2, "0");
  const formatted = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  return { hours, minutes, seconds, formatted };
}

/**
 * Gets unique integer day index for the current 24-hour period.
 */
export function getDayIndex(date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0).getTime();
  const diff = date.getTime() - start;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay) + date.getFullYear() * 366;
}

/**
 * Simple Lehmer pseudo-random number generator for deterministic 24-hour seeding.
 */
export function createSeededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ---------------------------------------------------------------------------
// Word Bank for Word Puzzles
// ---------------------------------------------------------------------------
const VOCAB_BANK = [
  "ALGORITHM",
  "DATABASE",
  "EQUATION",
  "PHOTOSYNTHESIS",
  "GEOMETRY",
  "GRAVITY",
  "VARIABLES",
  "RECURSION",
  "BIOLOGY",
  "CHEMISTRY",
  "POLYGON",
  "SPECTRUM",
  "ELECTRON",
  "FRACTION",
  "NUCLEUS",
  "FUNCTION",
  "QUADRATIC",
  "TRIANGLE",
  "DERIVATIVE",
  "MOLECULE",
];

function scrambleWord(word: string, rng?: () => number): string {
  const getRandom = rng ?? Math.random;
  let scrambled = word;
  let attempts = 0;
  while (scrambled === word && attempts < 10) {
    const arr = word.split("");
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(getRandom() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    scrambled = arr.join("");
    attempts++;
  }
  return scrambled;
}

// ---------------------------------------------------------------------------
// Real-Time Dynamic Generators per Puzzle Type
// ---------------------------------------------------------------------------
export function generateFreshPuzzle(
  preferredType?: PuzzleType,
  preferredSubject?: Subject | "All",
  seed?: number
): Puzzle {
  const getRandom = seed !== undefined ? createSeededRandom(seed) : Math.random;

  const allTypes: PuzzleType[] = [
    "Number Pattern",
    "Missing Number",
    "Equation Puzzle",
    "Match the Concept",
    "Sequence the Process",
    "Predict the Output",
    "Debug the Code",
    "Word Puzzle",
    "Sentence Arrangement",
  ];

  const type = preferredType ?? allTypes[Math.floor(getRandom() * allTypes.length)];
  const id = `puzzle-${type.toLowerCase().replace(/\s+/g, "-")}-${seed ?? Date.now()}-${Math.floor(
    getRandom() * 10000
  )}`;

  let subject: Subject = "Mathematics";
  let prompt = "";
  let answer = "";
  let rawChoices: string[] = [];
  let hint = "";
  let difficulty: Difficulty = "Medium";
  let xp = 15;

  switch (type) {
    case "Number Pattern": {
      subject = "Mathematics";
      const patternKind = Math.floor(getRandom() * 4);
      if (patternKind === 0) {
        const a = Math.floor(getRandom() * 4) + 2;
        const r = Math.floor(getRandom() * 3) + 2;
        const seq = [a, a * r, a * r * r, a * r * r * r];
        const nextVal = a * Math.pow(r, 4);
        prompt = `What comes next in the geometric pattern? ${seq.join(", ")}, __`;
        answer = `${nextVal}`;
        rawChoices = [answer, `${nextVal + r}`, `${nextVal - a}`, `${seq[3] + r}`];
        hint = `Multiply each number by ${r} to get the next term.`;
      } else if (patternKind === 1) {
        const a = Math.floor(getRandom() * 15) + 3;
        const d = Math.floor(getRandom() * 7) + 3;
        const seq = [a, a + d, a + 2 * d, a + 3 * d];
        const nextVal = a + 4 * d;
        prompt = `What comes next in the sequence? ${seq.join(", ")}, __`;
        answer = `${nextVal}`;
        rawChoices = [answer, `${nextVal + 2}`, `${nextVal - 3}`, `${nextVal + d + 1}`];
        hint = `Add ${d} to each number to find the next one.`;
      } else if (patternKind === 2) {
        const start = Math.floor(getRandom() * 3) + 1;
        const seq = [
          Math.pow(start, 2),
          Math.pow(start + 1, 2),
          Math.pow(start + 2, 2),
          Math.pow(start + 3, 2),
        ];
        const nextVal = Math.pow(start + 4, 2);
        prompt = `Find the next square number: ${seq.join(", ")}, __`;
        answer = `${nextVal}`;
        rawChoices = [answer, `${nextVal + 5}`, `${nextVal - 4}`, `${Math.pow(start + 5, 2)}`];
        hint = `These are consecutive square numbers (${start + 4}²).`;
      } else {
        const x = Math.floor(getRandom() * 4) + 1;
        const y = Math.floor(getRandom() * 4) + 2;
        const seq = [x, y, x + y, x + 2 * y, 2 * x + 3 * y];
        const nextVal = 3 * x + 5 * y;
        prompt = `What comes next in the Fibonacci-like pattern? ${seq.join(", ")}, __`;
        answer = `${nextVal}`;
        rawChoices = [answer, `${nextVal + 2}`, `${nextVal - 3}`, `${nextVal + 5}`];
        hint = `Each number is the sum of the two numbers before it.`;
      }
      break;
    }

    case "Missing Number": {
      subject = "Mathematics";
      difficulty = "Easy";
      xp = 10;
      const opKind = Math.floor(getRandom() * 3);
      if (opKind === 0) {
        const a = Math.floor(getRandom() * 25) + 5;
        const xVal = Math.floor(getRandom() * 20) + 4;
        const b = a + xVal;
        prompt = `Find the missing number: ${a} + __ = ${b}`;
        answer = `${xVal}`;
        rawChoices = [answer, `${xVal + 1}`, `${xVal - 2}`, `${xVal + 5}`];
        hint = `Subtract ${a} from ${b}.`;
      } else if (opKind === 1) {
        const xVal = Math.floor(getRandom() * 15) + 5;
        const a = Math.floor(getRandom() * 20) + 10;
        const b = a + xVal;
        prompt = `Find the missing number: ${b} − __ = ${a}`;
        answer = `${xVal}`;
        rawChoices = [answer, `${xVal + 2}`, `${xVal - 1}`, `${xVal + 4}`];
        hint = `Subtract ${a} from ${b}.`;
      } else {
        const xVal = Math.floor(getRandom() * 9) + 3;
        const a = Math.floor(getRandom() * 8) + 2;
        const b = a * xVal;
        prompt = `Find the missing number: ${a} × __ = ${b}`;
        answer = `${xVal}`;
        rawChoices = [answer, `${xVal + 1}`, `${xVal - 1}`, `${xVal + 3}`];
        hint = `Divide ${b} by ${a}.`;
      }
      break;
    }

    case "Equation Puzzle": {
      subject = "Mathematics";
      difficulty = "Medium";
      xp = 15;
      const xVal = Math.floor(getRandom() * 10) + 2;
      const a = Math.floor(getRandom() * 5) + 2;
      const b = Math.floor(getRandom() * 12) + 3;
      const c = a * xVal - b;
      prompt = `Solve for x: ${a}x − ${b} = ${c}`;
      answer = `${xVal}`;
      rawChoices = [answer, `${xVal + 1}`, `${xVal - 1}`, `${xVal + 2}`];
      hint = `Add ${b} to both sides, then divide by ${a}.`;
      break;
    }

    case "Predict the Output": {
      subject = "Computer Science";
      difficulty = "Medium";
      xp = 15;
      const kinds = Math.floor(getRandom() * 3);
      if (kinds === 0) {
        const limit = Math.floor(getRandom() * 3) + 3;
        const items = Array.from({ length: limit }, (_, i) => i).join(" ");
        prompt = `What does this print? for (let i = 0; i < ${limit}; i++) { console.log(i); }`;
        answer = items;
        rawChoices = [
          answer,
          Array.from({ length: limit }, (_, i) => i + 1).join(" "),
          Array.from({ length: limit + 1 }, (_, i) => i).join(" "),
          Array.from({ length: limit }, (_, i) => limit - i).join(" "),
        ];
        hint = `The loop initializes at 0 and stops before reaching ${limit}.`;
      } else if (kinds === 1) {
        const n1 = Math.floor(getRandom() * 10) + 5;
        const n2 = Math.floor(getRandom() * 10) + 2;
        const mult = n1 * n2;
        prompt = `What is the output? console.log(${n1} * ${n2} + 5);`;
        answer = `${mult + 5}`;
        rawChoices = [answer, `${n1 * (n2 + 5)}`, `${mult}`, `${mult - 5}`];
        hint = `Multiplication takes precedence over addition.`;
      } else {
        const strVal = Math.floor(getRandom() * 80) + 10;
        prompt = `What does this return? typeof "${strVal}";`;
        answer = `"string"`;
        rawChoices = [answer, `"number"`, `"undefined"`, `"boolean"`];
        hint = `Quoted values are string primitive types.`;
      }
      break;
    }

    case "Debug the Code": {
      subject = "Computer Science";
      difficulty = "Easy";
      xp = 10;
      const bugs = [
        {
          code: `function multiply(a, b) { return a + b; }`,
          target: "should return the product of a and b",
          ans: "It uses + instead of *",
          wrong: ["Missing a return statement", "The parameters are invalid", "Syntax error in function name"],
          h: "Check the arithmetic operator inside the return statement.",
        },
        {
          code: `function isEven(num) { return num % 2 = 0; }`,
          target: "should check if num is even",
          ans: "It uses single = instead of == or ===",
          wrong: ["It uses % instead of /", "Missing parameter num", "Functions cannot return booleans"],
          h: "Single `=` is assignment; double `==` or triple `===` is comparison.",
        },
        {
          code: `function getFirst(arr) { return arr[1]; }`,
          target: "should return the first element of an array",
          ans: "Arrays are 0-indexed, so it should be arr[0]",
          wrong: ["Arrays start at index 1", "arr[1] returns null", "Missing array length"],
          h: "Remember that array indexing starts at 0.",
        },
      ];
      const selectedBug = bugs[Math.floor(getRandom() * bugs.length)];
      prompt = `This code ${selectedBug.target}: \`${selectedBug.code}\`. What's the bug?`;
      answer = selectedBug.ans;
      rawChoices = [answer, ...selectedBug.wrong];
      hint = selectedBug.h;
      break;
    }

    case "Word Puzzle": {
      subject = "English";
      difficulty = "Easy";
      xp = 10;
      const targetWord = VOCAB_BANK[Math.floor(getRandom() * VOCAB_BANK.length)];
      const scrambled = scrambleWord(targetWord, getRandom);
      prompt = `Unscramble the word: ${scrambled}`;
      answer = targetWord;
      const distractors = VOCAB_BANK.filter((w) => w !== targetWord);
      const shuffledDistractors = shuffleChoices(distractors, getRandom).slice(0, 3);
      rawChoices = [answer, ...shuffledDistractors];
      hint = `This term relates to STEM or general learning concepts (${targetWord.length} letters).`;
      break;
    }

    case "Sentence Arrangement": {
      subject = "English";
      difficulty = "Easy";
      xp = 10;
      const sentences = [
        {
          parts: "'library / to / going / the / am / I'",
          ans: "I am going to the library",
          wrong: ["Library the to going am I", "Going I am the library to", "To the library going I am"],
          h: "Start with the subject pronoun 'I'.",
        },
        {
          parts: "'sun / in / rises / the / East / the'",
          ans: "The sun rises in the East",
          wrong: ["Rises the sun East the in", "In East the sun rises the", "The East in rises sun the"],
          h: "Start with the subject 'The sun'.",
        },
        {
          parts: "'science / favorite / my / is / subject'",
          ans: "My favorite subject is science",
          wrong: ["Science subject favorite my is", "Is my favorite science subject", "Favorite science is subject my"],
          h: "Start with possessive adjective 'My'.",
        },
      ];
      const s = sentences[Math.floor(getRandom() * sentences.length)];
      prompt = `Arrange into a correct sentence: ${s.parts}`;
      answer = s.ans;
      rawChoices = [answer, ...s.wrong];
      hint = s.h;
      break;
    }

    case "Match the Concept": {
      subject = preferredSubject && preferredSubject !== "All" ? preferredSubject : "Science";
      difficulty = "Easy";
      xp = 10;
      const concepts = [
        {
          sub: "Science" as Subject,
          q: "Which organ pumps blood throughout the human body?",
          a: "Heart",
          w: ["Lungs", "Kidney", "Liver"],
          h: "It beats continuously to deliver oxygenated blood.",
        },
        {
          sub: "Science" as Subject,
          q: "What force pulls objects toward the center of the Earth?",
          a: "Gravity",
          w: ["Friction", "Magnetism", "Tension"],
          h: "Discovered mathematically by Isaac Newton.",
        },
        {
          sub: "Science" as Subject,
          q: "Which green pigment captures light during plant photosynthesis?",
          a: "Chlorophyll",
          w: ["Hemoglobin", "Carotene", "Melanin"],
          h: "It gives leaves their characteristic green color.",
        },
        {
          sub: "Computer Science" as Subject,
          q: "Which data structure follows a First-In, First-Out (FIFO) access order?",
          a: "Queue",
          w: ["Stack", "Tree", "Graph"],
          h: "Think of a line of people waiting for a bus.",
        },
        {
          sub: "Mathematics" as Subject,
          q: "What is the perimeter of a square with side length 6 cm?",
          a: "24 cm",
          w: ["36 cm", "12 cm", "18 cm"],
          h: "Perimeter is the sum of all 4 equal sides.",
        },
      ];

      const filtered =
        preferredSubject && preferredSubject !== "All"
          ? concepts.filter((c) => c.sub === preferredSubject)
          : concepts;
      const selected = (filtered.length ? filtered : concepts)[
        Math.floor(getRandom() * (filtered.length || concepts.length))
      ];

      subject = selected.sub;
      prompt = selected.q;
      answer = selected.a;
      rawChoices = [answer, ...selected.w];
      hint = selected.h;
      break;
    }

    case "Sequence the Process": {
      subject = "Science";
      difficulty = "Easy";
      xp = 10;
      const processes = [
        {
          q: "What is the initial stage of the water cycle where liquid water turns into vapor?",
          a: "Evaporation",
          w: ["Condensation", "Precipitation", "Collection"],
          h: "Heat from the sun causes liquid water on Earth to vaporize.",
        },
        {
          q: "In plant cell mitosis, what is the first phase of nuclear division?",
          a: "Prophase",
          w: ["Metaphase", "Anaphase", "Telophase"],
          h: "Chromosomes condense and become visible in this first stage.",
        },
        {
          q: "What is the first step when executing a compiled C/C++ program?",
          a: "Preprocessing",
          w: ["Linking", "Assembly", "Execution"],
          h: "Directives like #include and #define are processed first.",
        },
      ];
      const selected = processes[Math.floor(getRandom() * processes.length)];
      prompt = selected.q;
      answer = selected.a;
      rawChoices = [answer, ...selected.w];
      hint = selected.h;
      break;
    }
  }

  const finalChoices = shuffleChoices(rawChoices, getRandom);

  return {
    id,
    subject,
    type,
    difficulty,
    prompt,
    choices: finalChoices,
    answer,
    hint,
    xp,
  };
}

// ---------------------------------------------------------------------------
// Deterministic 24-Hour Daily Puzzle Set Generator with Attempt Filtering
// ---------------------------------------------------------------------------
export function get24HourDailyPuzzleGrid(
  subject: Subject | "All" = "All",
  date = new Date(),
  attemptedPuzzleIds: string[] = [],
  savedPuzzleIds: string[] = []
): Puzzle[] {
  const dayIndex = getDayIndex(date);
  const types: PuzzleType[] = [
    "Number Pattern",
    "Missing Number",
    "Equation Puzzle",
    "Match the Concept",
    "Sequence the Process",
    "Predict the Output",
    "Debug the Code",
    "Word Puzzle",
    "Sentence Arrangement",
    "Number Pattern",
  ];

  const attemptedSet = new Set(attemptedPuzzleIds);
  const savedSet = new Set(savedPuzzleIds);

  return types
    .map((t, idx) => {
      let offset = 0;
      let cardSeed = dayIndex * 1000 + idx * 37 + (subject === "All" ? 0 : subject.length * 13);
      let puzzle = generateFreshPuzzle(t, subject, cardSeed);

      // Do not repeat previously attempted puzzles unless saved in My Library
      while (
        (attemptedSet.has(puzzle.id) || attemptedSet.has(puzzle.prompt)) &&
        !savedSet.has(puzzle.id) &&
        !savedSet.has(puzzle.prompt) &&
        offset < 10
      ) {
        offset++;
        cardSeed += offset * 777;
        puzzle = generateFreshPuzzle(t, subject, cardSeed);
      }

      return puzzle;
    })
    .filter((p) => subject === "All" || p.subject === subject);
}

export function generatePuzzleGrid(
  subject: Subject | "All" = "All",
  attemptedIds: string[] = [],
  savedIds: string[] = []
): Puzzle[] {
  return get24HourDailyPuzzleGrid(subject, new Date(), attemptedIds, savedIds);
}

// Legacy helpers for backwards compatibility
export function puzzlesForSubject(subject: Subject | "All"): Puzzle[] {
  return get24HourDailyPuzzleGrid(subject);
}

export function allPuzzleSubjects(): Subject[] {
  return ["Mathematics", "Science", "Computer Science", "English"];
}

export function dailyChallengeFor(
  date = new Date(),
  attemptedIds: string[] = [],
  savedIds: string[] = []
): Puzzle {
  const dayIndex = getDayIndex(date);
  let offset = 0;
  let p = generateFreshPuzzle("Equation Puzzle", "Mathematics", dayIndex * 999);
  p.id = `daily-challenge-${date.toISOString().slice(0, 10)}`;

  const attemptedSet = new Set(attemptedIds);
  const savedSet = new Set(savedIds);

  while (
    (attemptedSet.has(p.id) || attemptedSet.has(p.prompt)) &&
    !savedSet.has(p.id) &&
    !savedSet.has(p.prompt) &&
    offset < 10
  ) {
    offset++;
    p = generateFreshPuzzle("Equation Puzzle", "Mathematics", dayIndex * 999 + offset * 123);
    p.id = `daily-challenge-${date.toISOString().slice(0, 10)}-var-${offset}`;
  }

  return p;
}
