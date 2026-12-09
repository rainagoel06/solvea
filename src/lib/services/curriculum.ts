import { AcademicStream, Board, Difficulty, Subject, SubjectProgress, Topic } from "@/lib/types";

// ---------------------------------------------------------------------------
// Official Grade & Stream Curriculum Database
// CBSE 2026-27 Reference Standards
// ---------------------------------------------------------------------------

function gradeBand(grade: number): "primary" | "middle" | "secondary" | "senior" {
  if (grade <= 5) return "primary";
  if (grade <= 8) return "middle";
  if (grade <= 10) return "secondary";
  return "senior";
}

const SUBJECTS_BY_BAND: Record<string, Subject[]> = {
  primary: ["Mathematics", "Science", "English", "Social Studies"],
  middle: ["Mathematics", "Science", "English", "Social Studies", "Computer Science"],
  secondary: [
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biology",
    "English",
    "Computer Science",
  ],
  senior: ["Physics", "Chemistry", "Mathematics", "Computer Science", "English"],
};

export const SUBJECTS_BY_STREAM: Record<string, Subject[]> = {
  "Science with Computer Science": ["Physics", "Chemistry", "Mathematics", "Computer Science", "English"],
  "Medical (PCB)": ["Physics", "Chemistry", "Biology", "English", "Mathematics"],
  Commerce: ["Accountancy", "Business Studies", "Economics", "English", "Mathematics"],
  "Arts / Humanities": ["History", "Political Science", "Geography", "Psychology", "Sociology", "English"],
  "General Science": ["Physics", "Chemistry", "Biology", "Mathematics", "Computer Science", "English"],
};

interface RawTopic {
  name: string;
  difficulty: Difficulty;
  minutes: number;
}

// ---------------------------------------------------------------------------
// Official Grade 12 CBSE Syllabus Database (2026-27 Reference)
// ---------------------------------------------------------------------------
const GRADE_12_TOPICS: Record<string, RawTopic[]> = {
  Physics: [
    { name: "Electric Charges and Fields", difficulty: "Hard", minutes: 30 },
    { name: "Electrostatic Potential and Capacitance", difficulty: "Hard", minutes: 30 },
    { name: "Current Electricity", difficulty: "Medium", minutes: 25 },
    { name: "Moving Charges and Magnetism", difficulty: "Hard", minutes: 30 },
    { name: "Magnetism and Matter", difficulty: "Medium", minutes: 20 },
    { name: "Electromagnetic Induction", difficulty: "Medium", minutes: 25 },
    { name: "Alternating Currents", difficulty: "Hard", minutes: 25 },
    { name: "Electromagnetic Waves", difficulty: "Easy", minutes: 20 },
    { name: "Ray Optics and Optical Instruments", difficulty: "Hard", minutes: 35 },
    { name: "Wave Optics", difficulty: "Hard", minutes: 30 },
    { name: "Dual Nature of Radiation and Matter", difficulty: "Medium", minutes: 25 },
    { name: "Atoms", difficulty: "Medium", minutes: 20 },
    { name: "Nuclei", difficulty: "Medium", minutes: 20 },
    { name: "Semiconductor Electronics", difficulty: "Hard", minutes: 30 },
  ],
  Chemistry: [
    { name: "Solutions", difficulty: "Medium", minutes: 25 },
    { name: "Electrochemistry", difficulty: "Hard", minutes: 30 },
    { name: "Chemical Kinetics", difficulty: "Hard", minutes: 30 },
    { name: "The d- and f- Block Elements", difficulty: "Medium", minutes: 25 },
    { name: "Coordination Compounds", difficulty: "Hard", minutes: 30 },
    { name: "Haloalkanes and Haloarenes", difficulty: "Medium", minutes: 25 },
    { name: "Alcohols, Phenols and Ethers", difficulty: "Medium", minutes: 25 },
    { name: "Aldehydes, Ketones and Carboxylic Acids", difficulty: "Hard", minutes: 30 },
    { name: "Amines", difficulty: "Medium", minutes: 20 },
    { name: "Biomolecules", difficulty: "Easy", minutes: 20 },
  ],
  Mathematics: [
    { name: "Relations and Functions", difficulty: "Medium", minutes: 25 },
    { name: "Inverse Trigonometric Functions", difficulty: "Medium", minutes: 20 },
    { name: "Matrices", difficulty: "Easy", minutes: 20 },
    { name: "Determinants", difficulty: "Medium", minutes: 25 },
    { name: "Continuity and Differentiability", difficulty: "Hard", minutes: 30 },
    { name: "Application of Derivatives", difficulty: "Hard", minutes: 30 },
    { name: "Integrals", difficulty: "Hard", minutes: 35 },
    { name: "Application of Integrals", difficulty: "Hard", minutes: 30 },
    { name: "Differential Equations", difficulty: "Hard", minutes: 30 },
    { name: "Vector Algebra", difficulty: "Medium", minutes: 25 },
    { name: "Three Dimensional Geometry", difficulty: "Hard", minutes: 30 },
    { name: "Linear Programming", difficulty: "Easy", minutes: 20 },
    { name: "Probability", difficulty: "Hard", minutes: 30 },
  ],
  "Computer Science": [
    { name: "Python Revision Tour & Functions", difficulty: "Medium", minutes: 25 },
    { name: "Data Structures (Stacks & Queues)", difficulty: "Hard", minutes: 30 },
    { name: "Computer Networks", difficulty: "Medium", minutes: 25 },
    { name: "Database Concepts & SQL", difficulty: "Medium", minutes: 25 },
    { name: "Interface of Python with SQL", difficulty: "Hard", minutes: 25 },
  ],
  Biology: [
    { name: "Sexual Reproduction in Flowering Plants", difficulty: "Medium", minutes: 25 },
    { name: "Human Reproduction", difficulty: "Medium", minutes: 25 },
    { name: "Reproductive Health", difficulty: "Easy", minutes: 20 },
    { name: "Principles of Inheritance and Variation", difficulty: "Hard", minutes: 30 },
    { name: "Molecular Basis of Inheritance", difficulty: "Hard", minutes: 35 },
    { name: "Evolution", difficulty: "Medium", minutes: 25 },
    { name: "Human Health and Diseases", difficulty: "Medium", minutes: 25 },
    { name: "Microbes in Human Welfare", difficulty: "Easy", minutes: 20 },
    { name: "Biotechnology: Principles and Processes", difficulty: "Hard", minutes: 30 },
    { name: "Biotechnology and Its Applications", difficulty: "Medium", minutes: 25 },
    { name: "Organisms and Populations", difficulty: "Medium", minutes: 20 },
    { name: "Ecosystem", difficulty: "Easy", minutes: 20 },
    { name: "Biodiversity and Conservation", difficulty: "Easy", minutes: 20 },
  ],
  Accountancy: [
    { name: "Accounting for Partnership Firms - Fundamentals", difficulty: "Medium", minutes: 25 },
    { name: "Change in Profit Sharing Ratio & Admission", difficulty: "Hard", minutes: 30 },
    { name: "Retirement, Death & Dissolution of Partner", difficulty: "Hard", minutes: 30 },
    { name: "Accounting for Share Capital", difficulty: "Hard", minutes: 30 },
    { name: "Issue and Redemption of Debentures", difficulty: "Medium", minutes: 25 },
    { name: "Financial Statements Analysis", difficulty: "Medium", minutes: 20 },
    { name: "Accounting Ratios & Cash Flow Statement", difficulty: "Hard", minutes: 30 },
  ],
  "Business Studies": [
    { name: "Nature and Significance of Management", difficulty: "Easy", minutes: 20 },
    { name: "Principles of Management & Environment", difficulty: "Medium", minutes: 25 },
    { name: "Planning & Organising", difficulty: "Medium", minutes: 25 },
    { name: "Staffing, Directing & Controlling", difficulty: "Hard", minutes: 25 },
    { name: "Financial Management & Markets", difficulty: "Hard", minutes: 30 },
    { name: "Marketing Management & Consumer Protection", difficulty: "Medium", minutes: 25 },
  ],
  Economics: [
    { name: "National Income and Related Aggregates", difficulty: "Hard", minutes: 35 },
    { name: "Money and Banking", difficulty: "Medium", minutes: 20 },
    { name: "Determination of Income and Employment", difficulty: "Hard", minutes: 30 },
    { name: "Government Budget and the Economy", difficulty: "Medium", minutes: 20 },
    { name: "Balance of Payments & Foreign Exchange", difficulty: "Medium", minutes: 25 },
    { name: "Indian Economy on Eve of Independence", difficulty: "Easy", minutes: 20 },
    { name: "Current Challenges Facing Indian Economy", difficulty: "Medium", minutes: 25 },
  ],
  English: [
    { name: "Flamingo: The Last Lesson & Lost Spring", difficulty: "Easy", minutes: 20 },
    { name: "Flamingo: Deep Water & The Rattrap", difficulty: "Medium", minutes: 20 },
    { name: "Flamingo: Indigo & Poets and Pancakes", difficulty: "Medium", minutes: 20 },
    { name: "Poetry: My Mother at Sixty-Six & Keeping Quiet", difficulty: "Easy", minutes: 15 },
    { name: "Vistas: The Third Level & The Tiger King", difficulty: "Medium", minutes: 20 },
    { name: "Vistas: Journey to End of Earth & The Enemy", difficulty: "Medium", minutes: 20 },
    { name: "Reading Comprehension & Advanced Writing", difficulty: "Hard", minutes: 25 },
  ],
  History: [
    { name: "Bricks, Beads and Bones (Harappan Civilisation)", difficulty: "Medium", minutes: 25 },
    { name: "Kings, Farmers and Towns (Early States)", difficulty: "Medium", minutes: 25 },
    { name: "Kinship, Caste and Class (Early Societies)", difficulty: "Easy", minutes: 20 },
    { name: "Thinkers, Beliefs and Buildings", difficulty: "Medium", minutes: 25 },
    { name: "Through the Eyes of Travellers & Bhakti-Sufi", difficulty: "Hard", minutes: 30 },
    { name: "An Imperial Capital: Vijayanagara", difficulty: "Medium", minutes: 25 },
    { name: "Rebels and the Raj (1857 Revolt)", difficulty: "Medium", minutes: 25 },
    { name: "Mahatma Gandhi and Nationalist Movement", difficulty: "Hard", minutes: 30 },
  ],
  "Political Science": [
    { name: "The End of Bipolarity", difficulty: "Medium", minutes: 25 },
    { name: "Contemporary Centres of Power & South Asia", difficulty: "Medium", minutes: 25 },
    { name: "International Organisations & Security", difficulty: "Hard", minutes: 25 },
    { name: "Environment, Natural Resources & Globalisation", difficulty: "Easy", minutes: 20 },
    { name: "Challenges of Nation Building", difficulty: "Medium", minutes: 25 },
    { name: "Era of One-Party Dominance & Planned Dev", difficulty: "Medium", minutes: 20 },
    { name: "Democratic Resurgence & Recent Indian Politics", difficulty: "Hard", minutes: 30 },
  ],
  Geography: [
    { name: "Human Geography: Nature and Scope", difficulty: "Easy", minutes: 20 },
    { name: "World Population: Density, Growth & Composition", difficulty: "Medium", minutes: 20 },
    { name: "Human Development & Economic Activities", difficulty: "Medium", minutes: 25 },
    { name: "Transport, Communication & Trade", difficulty: "Medium", minutes: 25 },
    { name: "India: People, Resources & Development", difficulty: "Hard", minutes: 25 },
  ],
  Psychology: [
    { name: "Variations in Psychological Attributes", difficulty: "Medium", minutes: 25 },
    { name: "Self and Personality", difficulty: "Medium", minutes: 25 },
    { name: "Meeting Life Challenges (Stress & Coping)", difficulty: "Easy", minutes: 20 },
    { name: "Psychological Disorders", difficulty: "Hard", minutes: 30 },
    { name: "Therapeutic Approaches", difficulty: "Hard", minutes: 25 },
    { name: "Attitude and Social Cognition", difficulty: "Medium", minutes: 20 },
  ],
  Sociology: [
    { name: "Demographic Structure of Indian Society", difficulty: "Medium", minutes: 20 },
    { name: "Social Institutions: Continuity and Change", difficulty: "Medium", minutes: 25 },
    { name: "Patterns of Social Inequality and Exclusion", difficulty: "Hard", minutes: 25 },
    { name: "Cultural Diversity & Social Change", difficulty: "Medium", minutes: 25 },
    { name: "Social Movements in Contemporary India", difficulty: "Hard", minutes: 30 },
  ],
};

// ---------------------------------------------------------------------------
// Official Grade 11 CBSE Syllabus Database
// ---------------------------------------------------------------------------
const GRADE_11_TOPICS: Record<string, RawTopic[]> = {
  Physics: [
    { name: "Units and Measurements", difficulty: "Easy", minutes: 20 },
    { name: "Motion in a Straight Line", difficulty: "Medium", minutes: 25 },
    { name: "Motion in a Plane (Vectors & Projectiles)", difficulty: "Hard", minutes: 30 },
    { name: "Laws of Motion & Friction", difficulty: "Hard", minutes: 30 },
    { name: "Work, Energy and Power", difficulty: "Medium", minutes: 25 },
    { name: "System of Particles and Rotational Motion", difficulty: "Hard", minutes: 35 },
    { name: "Gravitation", difficulty: "Medium", minutes: 25 },
    { name: "Mechanical Properties of Solids and Fluids", difficulty: "Medium", minutes: 25 },
    { name: "Thermodynamics & Kinetic Theory", difficulty: "Hard", minutes: 30 },
    { name: "Oscillations and Waves", difficulty: "Hard", minutes: 30 },
  ],
  Chemistry: [
    { name: "Some Basic Concepts of Chemistry (Mole Concept)", difficulty: "Medium", minutes: 25 },
    { name: "Structure of Atom", difficulty: "Hard", minutes: 30 },
    { name: "Classification of Elements & Periodicity", difficulty: "Easy", minutes: 20 },
    { name: "Chemical Bonding and Molecular Structure", difficulty: "Hard", minutes: 35 },
    { name: "Chemical Thermodynamics", difficulty: "Hard", minutes: 30 },
    { name: "Equilibrium (Physical & Ionic)", difficulty: "Hard", minutes: 35 },
    { name: "Redox Reactions", difficulty: "Medium", minutes: 20 },
    { name: "Organic Chemistry: Basic Principles & Techniques", difficulty: "Hard", minutes: 35 },
    { name: "Hydrocarbons (Alkanes, Alkenes, Alkynes, Arenes)", difficulty: "Hard", minutes: 30 },
  ],
  Mathematics: [
    { name: "Sets and Functions", difficulty: "Medium", minutes: 20 },
    { name: "Trigonometric Functions", difficulty: "Hard", minutes: 30 },
    { name: "Complex Numbers and Quadratic Equations", difficulty: "Medium", minutes: 25 },
    { name: "Linear Inequalities", difficulty: "Easy", minutes: 20 },
    { name: "Permutations and Combinations", difficulty: "Hard", minutes: 30 },
    { name: "Binomial Theorem", difficulty: "Medium", minutes: 25 },
    { name: "Sequences and Series (AP & GP)", difficulty: "Medium", minutes: 25 },
    { name: "Straight Lines & Conic Sections", difficulty: "Hard", minutes: 30 },
    { name: "Limits and Derivatives Intro", difficulty: "Hard", minutes: 30 },
    { name: "Statistics and Probability Intro", difficulty: "Medium", minutes: 25 },
  ],
  "Computer Science": [
    { name: "Computer Systems and Organisation", difficulty: "Easy", minutes: 20 },
    { name: "Computational Thinking and Python Programming", difficulty: "Medium", minutes: 25 },
    { name: "Control Statements & Loops in Python", difficulty: "Medium", minutes: 25 },
    { name: "Strings, Lists, Tuples & Dictionaries in Python", difficulty: "Hard", minutes: 30 },
    { name: "Society, Law and Ethics", difficulty: "Easy", minutes: 15 },
  ],
  Biology: [
    { name: "The Living World & Biological Classification", difficulty: "Easy", minutes: 20 },
    { name: "Plant & Animal Kingdom", difficulty: "Medium", minutes: 25 },
    { name: "Morphology & Anatomy of Flowering Plants", difficulty: "Medium", minutes: 25 },
    { name: "Structural Organisation in Animals", difficulty: "Medium", minutes: 20 },
    { name: "Cell: The Unit of Life & Biomolecules", difficulty: "Hard", minutes: 30 },
    { name: "Cell Cycle and Cell Division", difficulty: "Medium", minutes: 25 },
    { name: "Photosynthesis & Respiration in Plants", difficulty: "Hard", minutes: 30 },
    { name: "Human Physiology: Digestion, Circulation, Breathing", difficulty: "Hard", minutes: 35 },
  ],
};

// ---------------------------------------------------------------------------
// Grade 10 & Middle School Syllabus Database
// ---------------------------------------------------------------------------
const GRADE_10_TOPICS: Record<string, RawTopic[]> = {
  Mathematics: [
    { name: "Real Numbers", difficulty: "Easy", minutes: 20 },
    { name: "Polynomials", difficulty: "Medium", minutes: 20 },
    { name: "Pair of Linear Equations in Two Variables", difficulty: "Medium", minutes: 25 },
    { name: "Quadratic Equations", difficulty: "Hard", minutes: 25 },
    { name: "Arithmetic Progressions", difficulty: "Medium", minutes: 25 },
    { name: "Triangles & Coordinate Geometry", difficulty: "Hard", minutes: 30 },
    { name: "Introduction to Trigonometry & Applications", difficulty: "Hard", minutes: 30 },
    { name: "Circles & Areas Related to Circles", difficulty: "Medium", minutes: 25 },
    { name: "Surface Areas and Volumes", difficulty: "Hard", minutes: 30 },
    { name: "Statistics and Probability", difficulty: "Easy", minutes: 20 },
  ],
  Science: [
    { name: "Chemical Reactions and Equations", difficulty: "Medium", minutes: 25 },
    { name: "Acids, Bases and Salts", difficulty: "Medium", minutes: 20 },
    { name: "Metals and Non-metals", difficulty: "Medium", minutes: 25 },
    { name: "Carbon and Its Compounds", difficulty: "Hard", minutes: 30 },
    { name: "Life Processes", difficulty: "Hard", minutes: 30 },
    { name: "Control and Coordination", difficulty: "Medium", minutes: 25 },
    { name: "How do Organisms Reproduce?", difficulty: "Medium", minutes: 25 },
    { name: "Heredity and Evolution", difficulty: "Hard", minutes: 25 },
    { name: "Light: Reflection and Refraction", difficulty: "Hard", minutes: 30 },
    { name: "Human Eye and Colourful World", difficulty: "Medium", minutes: 20 },
    { name: "Electricity & Magnetic Effects of Electric Current", difficulty: "Hard", minutes: 30 },
  ],
  English: [
    { name: "Reading Comprehension & Discursives", difficulty: "Easy", minutes: 20 },
    { name: "Formal Letters & Analytical Paragraphs", difficulty: "Medium", minutes: 20 },
    { name: "Grammar: Tenses, Modals, Reported Speech", difficulty: "Medium", minutes: 20 },
    { name: "First Flight: Prose & Poetry", difficulty: "Easy", minutes: 20 },
    { name: "Footprints Without Feet", difficulty: "Easy", minutes: 20 },
  ],
  "Computer Science": [
    { name: "Networking & Internet Basics", difficulty: "Easy", minutes: 20 },
    { name: "HTML & CSS Web Design", difficulty: "Medium", minutes: 25 },
    { name: "Cyber Ethics & Digital Footprints", difficulty: "Easy", minutes: 15 },
    { name: "Python Basics & Algorithms", difficulty: "Medium", minutes: 25 },
  ],
};

// ---------------------------------------------------------------------------
// Grade 5 (Standard V) CBSE / NCERT Syllabus Database
// ---------------------------------------------------------------------------
const GRADE_5_TOPICS: Record<string, RawTopic[]> = {
  Mathematics: [
    { name: "The Fish Tale (Numbers & Operations)", difficulty: "Easy", minutes: 20 },
    { name: "Shapes and Angles", difficulty: "Easy", minutes: 20 },
    { name: "How Many Squares? (Area & Perimeter)", difficulty: "Medium", minutes: 25 },
    { name: "Parts and Wholes (Fractions)", difficulty: "Medium", minutes: 25 },
    { name: "Does it Look the Same? (Symmetry)", difficulty: "Easy", minutes: 20 },
    { name: "Be My Multiple, I'll be Your Factor", difficulty: "Medium", minutes: 25 },
    { name: "Can You See the Pattern? (Patterns & Coding)", difficulty: "Medium", minutes: 25 },
    { name: "Mapping Your Way (Maps & Grids)", difficulty: "Easy", minutes: 20 },
    { name: "Boxes and Sketches (3D Shapes & Nets)", difficulty: "Medium", minutes: 20 },
    { name: "Tenths and Hundredths (Decimals)", difficulty: "Medium", minutes: 25 },
    { name: "Area and its Boundary", difficulty: "Hard", minutes: 25 },
    { name: "Smart Charts (Data Handling & Graphs)", difficulty: "Easy", minutes: 20 },
  ],
  Science: [
    { name: "Super Senses (Animal Senses & Behavior)", difficulty: "Easy", minutes: 20 },
    { name: "A Snake Charmer's Story (Animal Care & Habitats)", difficulty: "Easy", minutes: 15 },
    { name: "From Tasting to Digesting (Human Digestive System)", difficulty: "Medium", minutes: 20 },
    { name: "Mangoes Round the Year (Food Preservation & Hygiene)", difficulty: "Easy", minutes: 15 },
    { name: "Seeds and Seeds (Germination & Dispersal)", difficulty: "Medium", minutes: 20 },
    { name: "Every Drop Counts (Water Resources & Rainwater)", difficulty: "Easy", minutes: 20 },
    { name: "Experiments with Water (Floating, Sinking & Solubility)", difficulty: "Medium", minutes: 20 },
    { name: "A Treat for Mosquitoes (Diseases & Hygiene)", difficulty: "Medium", minutes: 20 },
    { name: "Up You Go! (Mountains, Trekking & Fitness)", difficulty: "Easy", minutes: 15 },
    { name: "Walls Tell Stories (Forts, Monuments & Heritage)", difficulty: "Easy", minutes: 20 },
    { name: "Sunita in Space (Earth, Gravity & Space)", difficulty: "Medium", minutes: 20 },
    { name: "What if it Finishes...? (Fuels & Conservation)", difficulty: "Medium", minutes: 20 },
  ],
  "Social Studies": [
    { name: "Globes and Maps (Latitudes, Longitudes & Continents)", difficulty: "Easy", minutes: 20 },
    { name: "Weather and Climate Zones", difficulty: "Medium", minutes: 20 },
    { name: "Equatorial & Forest Regions", difficulty: "Medium", minutes: 20 },
    { name: "Environmental Pollution and Conservation", difficulty: "Easy", minutes: 20 },
    { name: "Caring for the Environment (3 Rs)", difficulty: "Easy", minutes: 15 },
    { name: "Indian Freedom Movement (1857 to 1947)", difficulty: "Medium", minutes: 25 },
    { name: "The United Nations and World Peace", difficulty: "Medium", minutes: 20 },
    { name: "Inventions that Changed the World", difficulty: "Easy", minutes: 20 },
  ],
  English: [
    { name: "Ice-Cream Man & Wonderful Waste", difficulty: "Easy", minutes: 15 },
    { name: "Teamwork & Flying Together", difficulty: "Easy", minutes: 15 },
    { name: "My Shadow & Robinson Crusoe", difficulty: "Medium", minutes: 20 },
    { name: "Crying & My Elder Brother", difficulty: "Medium", minutes: 20 },
    { name: "Nouns, Pronouns, Verbs & Adjectives", difficulty: "Medium", minutes: 20 },
    { name: "Paragraph & Letter Writing", difficulty: "Medium", minutes: 20 },
  ],
};

// Deterministic pseudo-progress algorithm
function seededProgress(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return 35 + (hash % 56); // Range: 35% - 90% realistic progress
}

export function subjectsForGrade(
  grade: number,
  stream?: AcademicStream | null,
  board?: Board | null
): Subject[] {
  // Senior Secondary (11 & 12) depends on Stream
  if (grade >= 11) {
    if (stream && SUBJECTS_BY_STREAM[stream]) {
      return SUBJECTS_BY_STREAM[stream];
    }
    return SUBJECTS_BY_STREAM["Science with Computer Science"];
  }

  // Secondary (9 & 10)
  if (grade >= 9) {
    if (board === "ICSE / ISC") {
      return ["Mathematics", "Physics", "Chemistry", "Biology", "English", "Computer Science", "History", "Geography"];
    }
    return ["Mathematics", "Physics", "Chemistry", "Biology", "English", "Computer Science"];
  }

  // Middle & Primary (1 to 8)
  return SUBJECTS_BY_BAND[gradeBand(grade)] ?? SUBJECTS_BY_BAND.middle;
}

export function subjectsForStream(stream?: AcademicStream | null, grade: number = 12, board?: Board | null): Subject[] {
  return subjectsForGrade(grade, stream, board);
}

export function topicsForSubject(
  subject: Subject,
  grade: number,
  board?: Board | null,
  completedTopicIds: string[] = [],
  quizResults: { topic: string; score: number; total: number }[] = [],
  history: { analysis?: { topic: string } }[] = []
): Topic[] {
  let rawList: RawTopic[] | undefined;

  if (grade === 12) {
    rawList = GRADE_12_TOPICS[subject];
  } else if (grade === 11) {
    rawList = GRADE_11_TOPICS[subject];
  } else if (grade === 10) {
    rawList = GRADE_10_TOPICS[subject];
  } else if (grade <= 5) {
    rawList = GRADE_5_TOPICS[subject];
  }

  if (!rawList || rawList.length === 0) {
    rawList = GRADE_12_TOPICS[subject] || GRADE_10_TOPICS[subject] || [
      { name: `${subject} Fundamentals`, difficulty: "Easy", minutes: 20 },
      { name: `Advanced ${subject} Concepts`, difficulty: "Medium", minutes: 25 },
      { name: `${subject} Problem Solving`, difficulty: "Hard", minutes: 30 },
    ];
  }

  const boardPrefix = board ? `${board}-` : "";

  return rawList.map((t) => {
    const topicId = `${boardPrefix}${subject}-${t.name}`.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase();
    const isCompleted = completedTopicIds.includes(topicId);

    const topicQuizzes = quizResults.filter((q) => q.topic && q.topic.toLowerCase() === t.name.toLowerCase());
    const topicHistory = history.filter((h) => h.analysis?.topic && h.analysis.topic.toLowerCase() === t.name.toLowerCase());

    let progress = 0;
    if (isCompleted) {
      progress = 100;
    } else if (topicQuizzes.length > 0) {
      progress = Math.round(
        (topicQuizzes.reduce((sum, q) => sum + q.score / q.total, 0) / topicQuizzes.length) * 100
      );
    } else if (topicHistory.length > 0) {
      progress = Math.min(100, topicHistory.length * 25);
    }

    return {
      id: topicId,
      name: t.name,
      subject,
      progress,
      difficulty: t.difficulty,
      estMinutes: t.minutes,
      completed: progress >= 95 || isCompleted,
    };
  });
}

export function subjectProgressForGrade(
  grade: number,
  subjects?: Subject[],
  stream?: AcademicStream | null,
  board?: Board | null,
  completedTopicIds: string[] = [],
  quizResults: { topic: string; score: number; total: number }[] = [],
  history: { analysis?: { topic: string } }[] = []
): SubjectProgress[] {
  const list = (subjects && subjects.length > 0)
    ? subjects
    : subjectsForGrade(grade, stream, board);

  return list.map((subject) => {
    const topics = topicsForSubject(subject, grade, board, completedTopicIds, quizResults, history);
    const progress = Math.round(
      topics.reduce((sum, t) => sum + t.progress, 0) / (topics.length || 1)
    );
    return { subject, progress, topics };
  });
}
