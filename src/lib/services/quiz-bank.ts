import { Difficulty, QuizQuestion, Subject } from "@/lib/types";

export interface RawQuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty?: Difficulty;
}

// ---------------------------------------------------------------------------
// Official Syllabus Question Bank (Class 12 & General)
// ---------------------------------------------------------------------------
const QUESTION_BANK: Record<string, Record<Difficulty, RawQuizQuestion[]>> = {
  // --- Class 12 Physics ---
  "Electric Charges and Fields": {
    Easy: [
      {
        prompt: "What is the SI unit of electric charge?",
        options: ["Coulomb (C)", "Ampere (A)", "Volt (V)", "Farad (F)"],
        correctIndex: 0,
        explanation: "The SI unit of electric charge is the Coulomb (C), defined as 1 Ampere-second.",
      },
    ],
    Medium: [
      {
        prompt: "According to Coulomb's Law, how does the electrostatic force between two point charges change if the distance between them is doubled?",
        options: ["Decreases to one-fourth (F/4)", "Halves (F/2)", "Doubles (2F)", "Quadruples (4F)"],
        correctIndex: 0,
        explanation: "Coulomb's Law follows an inverse-square relationship (F ∝ 1/r²). Doubling distance reduces force to (1/2)² = 1/4th.",
      },
    ],
    Hard: [
      {
        prompt: "What is the total electric flux passing through a closed Gaussian surface enclosing an electric dipole of charge +q and -q?",
        options: ["Zero", "q / ε₀", "2q / ε₀", "2q ε₀"],
        correctIndex: 0,
        explanation: "By Gauss's Law, net enclosed charge Q_net = +q + (-q) = 0. Therefore, net electric flux = Q_net / ε₀ = 0.",
      },
    ],
  },

  "Current Electricity": {
    Easy: [
      {
        prompt: "What is the mathematical expression for Ohm's Law?",
        options: ["V = I × R", "V = I / R", "I = V × R", "R = V × I"],
        correctIndex: 0,
        explanation: "Ohm's Law states that potential difference V is directly proportional to current I, given by V = IR.",
      },
    ],
    Medium: [
      {
        prompt: "How does the resistance of a metallic conductor change when its temperature increases?",
        options: ["Increases", "Decreases", "Remains unchanged", "Becomes zero"],
        correctIndex: 0,
        explanation: "Increasing temperature causes increased thermal vibrations of metal ions, increasing collision frequency and resistance.",
      },
    ],
    Hard: [
      {
        prompt: "In a Wheatstone Bridge circuit, what is the condition for the bridge to be balanced?",
        options: ["P / Q = R / S", "P × Q = R × S", "P + Q = R + S", "P - Q = R - S"],
        correctIndex: 0,
        explanation: "A Wheatstone bridge is balanced when the ratio of adjacent resistances P/Q equals R/S, resulting in zero current through the galvanometer.",
      },
    ],
  },

  // --- Class 12 Chemistry ---
  Solutions: {
    Easy: [
      {
        prompt: "What is Henry's Law constant unit when solubility is expressed in mol/L and pressure in bar?",
        options: ["mol L⁻¹ bar⁻¹", "bar L mol⁻¹", "mol bar", "Dimensionless"],
        correctIndex: 0,
        explanation: "Henry's Law S = K_H × P gives K_H = S/P, which has units mol L⁻¹ bar⁻¹.",
      },
    ],
    Medium: [
      {
        prompt: "Which of the following is a colligative property of a solution?",
        options: ["Osmotic Pressure", "Refractive Index", "Density", "Viscosity"],
        correctIndex: 0,
        explanation: "Osmotic pressure depends strictly on the number of solute particles, making it a colligative property.",
      },
    ],
    Hard: [
      {
        prompt: "What is the Van't Hoff factor (i) for a completely dissociated aqueous solution of K₂SO₄?",
        options: ["3", "2", "1", "4"],
        correctIndex: 0,
        explanation: "K₂SO₄ dissociates into 2 K⁺ ions and 1 SO₄²⁻ ion (total 3 ions), so i = 3.",
      },
    ],
  },

  // --- Class 12 Mathematics ---
  Matrices: {
    Easy: [
      {
        prompt: "If a matrix A has order 3 × 2, how many elements does matrix A contain?",
        options: ["6 elements", "5 elements", "9 elements", "4 elements"],
        correctIndex: 0,
        explanation: "A matrix of order m × n contains m × n elements. 3 × 2 = 6 elements.",
      },
    ],
    Medium: [
      {
        prompt: "If A is a square matrix such that Aᵀ = -A, what type of matrix is A?",
        options: ["Skew-Symmetric Matrix", "Symmetric Matrix", "Identity Matrix", "Diagonal Matrix"],
        correctIndex: 0,
        explanation: "A matrix A is skew-symmetric if its transpose equals negative A (Aᵀ = -A).",
      },
    ],
    Hard: [
      {
        prompt: "If A is a non-singular matrix of order n × n, what is the determinant of Adj(A)?",
        options: ["|A|^(n-1)", "|A|^n", "|A|^(n+1)", "|A|"],
        correctIndex: 0,
        explanation: "The determinant of the adjoint of a matrix A of order n is |Adj(A)| = |A|^(n-1).",
      },
    ],
  },

  Integrals: {
    Easy: [
      {
        prompt: "What is the indefinite integral of xⁿ with respect to x (n ≠ -1)?",
        options: ["(x^(n+1)) / (n+1) + C", "n · x^(n-1) + C", "x^n + C", "(x^n) / n + C"],
        correctIndex: 0,
        explanation: "By the power rule of integration, ∫ xⁿ dx = (x^(n+1)) / (n+1) + C.",
      },
    ],
    Medium: [
      {
        prompt: "What is the value of the definite integral ∫₀^(π/2) sin(x) dx?",
        options: ["1", "0", "π/2", "2"],
        correctIndex: 0,
        explanation: "∫ sin(x) dx = -cos(x). Evaluating from 0 to π/2: -cos(π/2) - (-cos(0)) = 0 - (-1) = 1.",
      },
    ],
    Hard: [
      {
        prompt: "Using Integration by Parts (∫ u dv = u v - ∫ v du), what is ∫ x · e^x dx?",
        options: ["(x - 1)e^x + C", "x e^x + C", "(x + 1)e^x + C", "x² e^x / 2 + C"],
        correctIndex: 0,
        explanation: "Set u = x (du = dx) and dv = e^x dx (v = e^x). ∫ x e^x dx = x e^x - ∫ e^x dx = (x - 1)e^x + C.",
      },
    ],
  },

  // --- Class 12 Computer Science ---
  "Python Revision Tour & Functions": {
    Easy: [
      {
        prompt: "Which keyword is used to define a user-defined function in Python?",
        options: ["def", "function", "func", "define"],
        correctIndex: 0,
        explanation: "In Python, user-defined functions are declared using the `def` keyword.",
      },
    ],
    Medium: [
      {
        prompt: "What is the data type of the value returned by default if a Python function has no return statement?",
        options: ["NoneType (None)", "int (0)", "bool (False)", "str ('')"],
        correctIndex: 0,
        explanation: "If a Python function executes without encountering an explicit return statement, it implicitly returns `None`.",
      },
    ],
    Hard: [
      {
        prompt: "What happens if a global variable is modified inside a Python function without using the `global` keyword?",
        options: ["UnboundLocalError or local variable creation", "Global variable updates automatically", "SyntaxError", "System crash"],
        correctIndex: 0,
        explanation: "Assigning to a variable inside a function creates a local variable unless explicitly declared `global`.",
      },
    ],
  },

  "Data Structures (Stacks & Queues)": {
    Easy: [
      {
        prompt: "Which operations principle governs a Stack data structure?",
        options: ["LIFO (Last In, First Out)", "FIFO (First In, First Out)", "LILO (Last In, Last Out)", "Random Access"],
        correctIndex: 0,
        explanation: "A Stack follows Last-In, First-Out (LIFO) where the most recently inserted element is removed first.",
      },
    ],
    Medium: [
      {
        prompt: "Which Python list method is used to implement the Push operation for a Stack?",
        options: ["append()", "pop()", "insert(0)", "extend()"],
        correctIndex: 0,
        explanation: "`append()` adds an element to the end of a list, acting as the Push operation for a LIFO stack.",
      },
    ],
    Hard: [
      {
        prompt: "What condition is triggered when an attempt is made to pop an element from an empty Stack?",
        options: ["Underflow", "Overflow", "Segmentation Fault", "Null Pointer Exception"],
        correctIndex: 0,
        explanation: "Attempting to delete or pop from an empty data structure causes Stack Underflow.",
      },
    ],
  },

  // --- Class 12 Biology ---
  "Sexual Reproduction in Flowering Plants": {
    Easy: [
      {
        prompt: "What is the female reproductive organ of a flower called?",
        options: ["Pistil / Carpel", "Stamen", "Anther", "Petal"],
        correctIndex: 0,
        explanation: "The pistil (or carpel) comprises the stigma, style, and ovary, forming the female organ.",
      },
    ],
    Medium: [
      {
        prompt: "What process in angiosperms involves two fertilisations occurring simultaneously in the embryo sac?",
        options: ["Double Fertilisation", "Apomixis", "Parthenocarpy", "Polyembryony"],
        correctIndex: 0,
        explanation: "Double fertilisation involves syngamy (egg + male gamete) and triple fusion (polar nuclei + male gamete).",
      },
    ],
    Hard: [
      {
        prompt: "What is the ploidy level of the Primary Endosperm Nucleus (PEN) in angiosperms after triple fusion?",
        options: ["Triploid (3n)", "Haploid (n)", "Diploid (2n)", "Tetraploid (4n)"],
        correctIndex: 0,
        explanation: "Triple fusion combines two haploid polar nuclei (n + n) with one haploid male gamete (n) to form a 3n PEN.",
      },
    ],
  },

  // --- Class 5 (Standard V) NCERT / CBSE ---
  "The Fish Tale (Numbers & Operations)": {
    Easy: [
      {
        prompt: "How many zeroes are there in one Lakh (1,00,000) according to the Indian Number System?",
        options: ["5 zeroes", "4 zeroes", "6 zeroes", "7 zeroes"],
        correctIndex: 0,
        explanation: "In the Indian Number System, 1 Lakh is written as 1,00,000 which contains 5 zeroes.",
      },
    ],
    Medium: [
      {
        prompt: "A motorboat travels at a speed of 20 km per hour. How far will it travel in 3.5 hours?",
        options: ["70 km", "60 km", "80 km", "50 km"],
        correctIndex: 0,
        explanation: "Distance = Speed × Time = 20 km/h × 3.5 h = 70 km.",
      },
    ],
    Hard: [
      {
        prompt: "A fisherwoman buys 100 kg of fresh fish at ₹15 per kg and dries it. Dried fish weighs 1/3 of fresh fish. If she sells dried fish at ₹80 per kg, what is her profit?",
        options: ["₹1,166.67", "₹1,500.00", "₹2,000.00", "₹800.00"],
        correctIndex: 0,
        explanation: "Cost Price = 100 × 15 = ₹1500. Weight of dried fish = 100/3 kg. Selling Price = (100/3) × 80 = ₹2666.67. Profit = ₹2666.67 - ₹1500 = ₹1166.67.",
      },
    ],
  },

  "Super Senses (Animal Senses & Behavior)": {
    Easy: [
      {
        prompt: "Which animal uses smell to recognize its fellow members and follow a trail in a line?",
        options: ["Ants", "Eagles", "Frogs", "Owls"],
        correctIndex: 0,
        explanation: "Ants leave behind a scent (pheromone) on the ground as they move, allowing other ants to follow the trail.",
      },
    ],
    Medium: [
      {
        prompt: "Why can an eagle spot a small roti on the ground from a height of 2 km?",
        options: ["Eagles have sight 4 times sharper than humans", "Eagles smell food from far away", "Eagles use echolocation", "Eagles see in night-vision red light"],
        correctIndex: 0,
        explanation: "Birds of prey like eagles, kites, and falcons can see four times as far as humans can.",
      },
    ],
    Hard: [
      {
        prompt: "How do male silk moths find their female partners even from several kilometers away?",
        options: ["By smelling the female moth's unique scent", "By hearing ultrasound calls", "By seeing glowing infrared lights", "By detecting ground vibrations"],
        correctIndex: 0,
        explanation: "Male silk moths possess highly sensitive antennae that can detect the specific female scent (pheromone) over long distances.",
      },
    ],
  },

  "From Tasting to Digesting (Human Digestive System)": {
    Easy: [
      {
        prompt: "Which part of our mouth helps us taste different food flavors like sweet, sour, salty, and bitter?",
        options: ["Tongue", "Teeth", "Lips", "Uvula"],
        correctIndex: 0,
        explanation: "The tongue contains taste buds that detect sweet, sour, salty, and bitter tastes.",
      },
    ],
    Medium: [
      {
        prompt: "What is given to a patient suffering from severe vomiting and diarrhea to immediately restore energy and liquid levels?",
        options: ["Glucose drip / ORS solution", "Cold water", "Vitamin pills", "Protein powder"],
        correctIndex: 0,
        explanation: "Oral Rehydration Solution (ORS) or a Glucose drip directly provides essential salts and simple sugar to the bloodstream for instant recovery.",
      },
    ],
    Hard: [
      {
        prompt: "In Dr. Beaumont's famous stomach experiments, what key function of gastric digestive juices was discovered?",
        options: ["Digestive juices in the stomach are acidic and digest food faster inside the body at body temperature", "Stomach juices are basic and store food without digesting", "Digestion happens only in the mouth", "Water dissolves all food instantly"],
        correctIndex: 0,
        explanation: "Dr. Beaumont proved that gastric juice is acidic and digests food effectively inside the stomach at body temperature (~30°C).",
      },
    ],
  },
};

function generateProceduralQuestion(
  subject: Subject,
  topic: string,
  difficulty: Difficulty,
  index: number
): RawQuizQuestion {
  const seed = Math.floor(Math.random() * 1000) + index + Date.now() % 100;
  
  if (subject === "Physics") {
    const qTypes = [
      {
        prompt: `[Physics · ${topic}] What is the primary factor affecting the magnitude of force in this ${difficulty.toLowerCase()} level phenomenon?`,
        options: ["Distance between charges / masses", "Ambient room temperature", "Color of the object", "Atmospheric pressure"],
        correctIndex: 0,
        explanation: "Fundamental physical forces (Coulombic, Gravitational) depend directly on magnitude and inverse-square distance.",
      },
      {
        prompt: `[Physics · ${topic}] In a standard Class 12 experiment on ${topic}, if the field intensity is doubled, what happens to the force on a unit test charge?`,
        options: ["It doubles (2F)", "It stays identical (F)", "It quadruples (4F)", "It halves (F/2)"],
        correctIndex: 0,
        explanation: "Electrostatic/magnetic force F = qE is linearly proportional to field intensity E.",
      },
      {
        prompt: `[Physics · ${topic}] Calculate the dimensional formula for electrical permittivity of free space (ε₀).`,
        options: ["[M⁻¹ L⁻³ T⁴ A²]", "[M L T⁻²]", "[M L² T⁻³ A⁻¹]", "[M⁰ L⁰ T⁰]"],
        correctIndex: 0,
        explanation: "From Coulomb's Law F = (1/4πε₀)(q₁q₂/r²), unit of ε₀ is C²/(N·m²), giving [M⁻¹ L⁻³ T⁴ A²].",
      },
    ];
    return { ...qTypes[seed % qTypes.length], difficulty };
  }

  if (subject === "Chemistry") {
    const qTypes = [
      {
        prompt: `[Chemistry · ${topic}] Which of the following best describes the reaction behavior under ${difficulty.toLowerCase()} conditions for ${topic}?`,
        options: ["Follows first-order reaction kinetics", "Zero activation energy required", "Reversible without catalysts", "Complete immediate precipitation"],
        correctIndex: 0,
        explanation: "Most fundamental chemical rate processes follow first-order exponential kinetics where Rate = k[A].",
      },
      {
        prompt: `[Chemistry · ${topic}] How does adding an inert gas at constant volume affect the equilibrium state of ${topic}?`,
        options: ["No effect on equilibrium state", "Shifts equilibrium toward reactants", "Shifts equilibrium toward products", "Doubles equilibrium constant K_c"],
        correctIndex: 0,
        explanation: "Adding inert gas at constant volume does not alter the partial pressures of reacting species, so equilibrium is unaffected.",
      },
    ];
    return { ...qTypes[seed % qTypes.length], difficulty };
  }

  if (subject === "Mathematics") {
    const v1 = (seed % 7) + 2;
    const v2 = (seed % 5) + 3;
    const ans = v1 * v2 + (difficulty === "Hard" ? 10 : 0);
    return {
      prompt: `[Mathematics · ${topic}] Evaluate the ${difficulty.toLowerCase()} expression for ${topic}: f(${v1}, ${v2}) = ${v1} × ${v2}${difficulty === "Hard" ? " + 10" : ""}.`,
      options: [`${ans}`, `${ans + 4}`, `${ans - 3}`, `${ans + 12}`],
      correctIndex: 0,
      explanation: `Evaluating the mathematical function for ${topic} gives ${v1} × ${v2} = ${v1 * v2}${difficulty === "Hard" ? " + 10 = " + ans : ""}.`,
      difficulty,
    };
  }

  if (subject === "Biology") {
    const qTypes = [
      {
        prompt: `[Biology · ${topic}] Which biological component plays a key role during cellular mechanisms in ${topic}?`,
        options: ["Enzymatic catalysts & RNA/DNA polymerases", "Cellulose cell wall breakdown", "Inorganic sodium crystals", "Synthetic lipids"],
        correctIndex: 0,
        explanation: "Biological processes rely on specific enzymatic proteins to lower activation energy and regulate metabolic pathways.",
      },
      {
        prompt: `[Biology · ${topic}] What is the primary genetic or cellular outcome of ${topic}?`,
        options: ["Maintenance of genetic integrity & cellular function", "Complete cell decay", "Random gene deletion", "Chloroplast destruction"],
        correctIndex: 0,
        explanation: "Core biological processes evolve to preserve genetic homeostasis and sustain metabolic activity.",
      },
    ];
    return { ...qTypes[seed % qTypes.length], difficulty };
  }

  if (subject === "Computer Science") {
    const qTypes = [
      {
        prompt: `[Computer Science · ${topic}] What is the time complexity of searching/processing in ${topic} using optimal algorithms?`,
        options: ["O(log n) or O(n)", "O(2ⁿ)", "O(n³)", "O(1/n)"],
        correctIndex: 0,
        explanation: "Efficient data structure algorithms operate in logarithmic O(log n) or linear O(n) time.",
      },
      {
        prompt: `[Computer Science · ${topic}] In Python, which built-in function or data structure handles ${topic} efficiently?`,
        options: ["Dictionaries & Lists (Hash maps & Arrays)", "eval() functions only", "Pointers in C syntax", "Raw memory addresses"],
        correctIndex: 0,
        explanation: "Python handles structured data primarily using built-in dictionaries (hash tables) and lists.",
      },
    ];
    return { ...qTypes[seed % qTypes.length], difficulty };
  }

  // Fallback for English, Social Studies, Humanities, Commerce, etc.
  return {
    prompt: `[${subject} · ${topic}] Which fundamental concept is essential when analyzing ${topic} at ${difficulty.toLowerCase()} level?`,
    options: [
      `Core principle & theoretical foundation of ${topic}`,
      "Arbitrary assumption without evidence",
      "Outdated 18th-century misconception",
      "Unrelated secondary factor",
    ],
    correctIndex: 0,
    explanation: `Understanding the core theoretical foundation of ${topic} is critical for answering Class 12 board exam questions accurately.`,
    difficulty,
  };
}

export function shuffleQuestionOptions(raw: RawQuizQuestion, questionId: string): QuizQuestion {
  const optionObjects = raw.options.map((opt, idx) => ({
    text: opt,
    isCorrect: idx === raw.correctIndex,
  }));

  for (let i = optionObjects.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [optionObjects[i], optionObjects[j]] = [optionObjects[j], optionObjects[i]];
  }

  const shuffledOptions = optionObjects.map((o) => o.text);
  const newCorrectIndex = optionObjects.findIndex((o) => o.isCorrect);

  return {
    id: questionId,
    prompt: raw.prompt,
    options: shuffledOptions,
    correctIndex: newCorrectIndex,
    explanation: raw.explanation,
  };
}

export async function getQuizQuestionsAsync(
  subject: Subject,
  topic: string,
  difficulty: Difficulty,
  count: number,
  context?: {
    board?: string | null;
    state?: string | null;
    grade?: number | null;
    stream?: string | null;
    quizType?: string | null;
    excludedQuestions?: string[];
  }
): Promise<QuizQuestion[]> {
  try {
    const res = await fetch("/api/groq", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "quiz",
        subject,
        topic,
        difficulty,
        count,
        quizType: context?.quizType ?? "Quick Quiz",
        board: context?.board ?? "CBSE",
        state: context?.state,
        grade: context?.grade ?? 12,
        stream: context?.stream,
        excludedQuestions: context?.excludedQuestions ?? [],
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.questions && Array.isArray(data.questions) && data.questions.length > 0) {
        return data.questions.map((q: RawQuizQuestion, idx: number) =>
          shuffleQuestionOptions(q, `groq-quiz-${topic}-${idx}`)
        );
      }
    }
  } catch {
    // Fall back to difficulty-based local pool
  }

  return getQuizQuestions(subject, topic, difficulty, count);
}

export function getQuizQuestions(
  subject: Subject,
  topic: string,
  difficulty: Difficulty,
  count: number
): QuizQuestion[] {
  const topicBank = QUESTION_BANK[topic] ?? QUESTION_BANK[subject];
  const diffPool = topicBank ? topicBank[difficulty] ?? [] : [];

  const questions: QuizQuestion[] = [];
  const available = [...diffPool];

  for (let i = 0; i < count; i++) {
    const qId = `quiz-${topic}-${difficulty}-${i + 1}`.toLowerCase().replace(/[^a-zA-Z0-9]/g, "-");
    let raw: RawQuizQuestion;

    if (i < available.length) {
      raw = available[i];
    } else {
      raw = generateProceduralQuestion(subject, topic, difficulty, i);
    }

    const shuffled = shuffleQuestionOptions(raw, qId);
    questions.push(shuffled);
  }

  return questions;
}
