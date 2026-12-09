import { Subject } from "@/lib/types";

export interface SubjectPromptQuestion {
  id: string;
  question: string;
  topicHint: string;
  difficulty: "Easy" | "Medium" | "Hard";
}

const PROMPT_DATABASE: Record<string, Record<string, SubjectPromptQuestion[]>> = {
  // ---------------------------------------------------------------------------
  // MATHEMATICS
  // ---------------------------------------------------------------------------
  Mathematics: {
    senior: [
      {
        id: "math-s-1",
        question: "How do you find the inverse of a 3×3 matrix using the adjoint formula A⁻¹ = (1/|A|) adj(A)?",
        topicHint: "Matrices & Determinants",
        difficulty: "Medium",
      },
      {
        id: "math-s-2",
        question: "Explain the conditions for a function f(x) to be continuous and differentiable at a point x = c.",
        topicHint: "Continuity & Differentiability",
        difficulty: "Hard",
      },
      {
        id: "math-s-3",
        question: "How do you evaluate definite integrals using Integration by Parts: ∫ u dv = u v - ∫ v du?",
        topicHint: "Integrals",
        difficulty: "Hard",
      },
      {
        id: "math-s-4",
        question: "What is the formula for the shortest distance between two skew lines in 3D vector space?",
        topicHint: "Three Dimensional Geometry",
        difficulty: "Medium",
      },
      {
        id: "math-s-5",
        question: "State Bayes' Theorem and solve a problem on calculating conditional probability.",
        topicHint: "Probability",
        difficulty: "Hard",
      },
    ],
    secondary: [
      {
        id: "math-sec-1",
        question: "State the Fundamental Theorem of Arithmetic and find the HCF & LCM of 96 and 404.",
        topicHint: "Real Numbers",
        difficulty: "Easy",
      },
      {
        id: "math-sec-2",
        question: "How do you solve a quadratic equation ax² + bx + c = 0 using the quadratic formula?",
        topicHint: "Quadratic Equations",
        difficulty: "Medium",
      },
      {
        id: "math-sec-3",
        question: "Prove the fundamental trigonometric identity sin²θ + cos²θ = 1 using a right-angled triangle.",
        topicHint: "Trigonometry",
        difficulty: "Medium",
      },
      {
        id: "math-sec-4",
        question: "Derive the section formula for finding the coordinates of a point dividing a line segment in ratio m:n.",
        topicHint: "Coordinate Geometry",
        difficulty: "Hard",
      },
      {
        id: "math-sec-5",
        question: "How do you calculate the volume and total surface area of a cone combined with a hemisphere?",
        topicHint: "Surface Areas and Volumes",
        difficulty: "Hard",
      },
    ],
    middle: [
      {
        id: "math-mid-1",
        question: "Explain how to solve linear equations in one variable with variables on both sides.",
        topicHint: "Linear Equations",
        difficulty: "Easy",
      },
      {
        id: "math-mid-2",
        question: "What is the Pythagoras Theorem and how is it used to find the hypotenuse of a right triangle?",
        topicHint: "Triangles",
        difficulty: "Easy",
      },
      {
        id: "math-mid-3",
        question: "How do you calculate percentage profit or loss on cost price and selling price?",
        topicHint: "Comparing Quantities",
        difficulty: "Medium",
      },
      {
        id: "math-mid-4",
        question: "Explain the algebraic identities: (a + b)², (a - b)², and (a + b)(a - b).",
        topicHint: "Algebraic Expressions",
        difficulty: "Medium",
      },
      {
        id: "math-mid-5",
        question: "How do you find the area and perimeter of a circle and sector of a circle?",
        topicHint: "Mensuration",
        difficulty: "Medium",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // PHYSICS
  // ---------------------------------------------------------------------------
  Physics: {
    senior: [
      {
        id: "phy-s-1",
        question: "State Gauss's Law in electrostatics and derive the electric field intensity due to an infinitely long straight charged wire.",
        topicHint: "Electric Charges and Fields",
        difficulty: "Hard",
      },
      {
        id: "phy-s-2",
        question: "State Ohm's Law and explain how resistivity of conductors vs semiconductors changes with temperature.",
        topicHint: "Current Electricity",
        difficulty: "Medium",
      },
      {
        id: "phy-s-3",
        question: "State Faraday's Law of Electromagnetic Induction and Lenz's Law for direction of induced EMF.",
        topicHint: "Electromagnetic Induction",
        difficulty: "Medium",
      },
      {
        id: "phy-s-4",
        question: "Derive the Lens Maker's Formula 1/f = (μ - 1)(1/R₁ - 1/R₂) for a thin convex lens.",
        topicHint: "Ray Optics",
        difficulty: "Hard",
      },
      {
        id: "phy-s-5",
        question: "State Newton's second law of motion and derive the formula F = ma.",
        topicHint: "Laws of Motion",
        difficulty: "Easy",
      },
    ],
    secondary: [
      {
        id: "phy-sec-1",
        question: "Explain the laws of reflection of light and draw ray diagrams for a concave mirror.",
        topicHint: "Light Reflection and Refraction",
        difficulty: "Easy",
      },
      {
        id: "phy-sec-2",
        question: "State Ohm's Law V = IR and calculate equivalent resistance of resistors in series and parallel.",
        topicHint: "Electricity",
        difficulty: "Medium",
      },
      {
        id: "phy-sec-3",
        question: "Explain Fleming's Right-Hand Rule and the working principle of an Electric Generator.",
        topicHint: "Magnetic Effects of Current",
        difficulty: "Hard",
      },
      {
        id: "phy-sec-4",
        question: "Why does the sun appear reddish at sunrise and sunset? Explain atmospheric refraction.",
        topicHint: "Human Eye & Colourful World",
        difficulty: "Easy",
      },
      {
        id: "phy-sec-5",
        question: "What is Joules Law of Heating? Calculate heat produced in a resistor H = I²Rt.",
        topicHint: "Heating Effect of Current",
        difficulty: "Medium",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHEMISTRY
  // ---------------------------------------------------------------------------
  Chemistry: {
    senior: [
      {
        id: "chem-s-1",
        question: "State Raoult's Law for volatile liquids and explain non-ideal solutions with positive and negative deviations.",
        topicHint: "Solutions",
        difficulty: "Medium",
      },
      {
        id: "chem-s-2",
        question: "Derive the integrated rate equation and half-life expression for a first-order chemical reaction.",
        topicHint: "Chemical Kinetics",
        difficulty: "Hard",
      },
      {
        id: "chem-s-3",
        question: "Explain SN1 and SN2 nucleophilic substitution mechanisms with stereochemical inversions and retention.",
        topicHint: "Haloalkanes and Haloarenes",
        difficulty: "Hard",
      },
      {
        id: "chem-s-4",
        question: "Explain Werner's Coordination Theory and calculate oxidation state and coordination number of central metal ions.",
        topicHint: "Coordination Compounds",
        difficulty: "Medium",
      },
      {
        id: "chem-s-5",
        question: "State Le Chatelier's Principle and explain the effect of temperature and pressure on chemical equilibrium.",
        topicHint: "Chemical Equilibrium",
        difficulty: "Easy",
      },
    ],
    secondary: [
      {
        id: "chem-sec-1",
        question: "How do you balance a chemical equation step by step? Balance Fe + H₂O → Fe₃O₄ + H₂.",
        topicHint: "Chemical Reactions",
        difficulty: "Easy",
      },
      {
        id: "chem-sec-2",
        question: "What are acids, bases, and salts? Explain pH scale and neutralisation reaction with examples.",
        topicHint: "Acids, Bases and Salts",
        difficulty: "Easy",
      },
      {
        id: "chem-sec-3",
        question: "Explain the covalent bonding in Carbon and describe homologous series of Hydrocarbons.",
        topicHint: "Carbon and Its Compounds",
        difficulty: "Medium",
      },
      {
        id: "chem-sec-4",
        question: "What is the reactivity series of metals? Explain extraction of metals by reduction.",
        topicHint: "Metals and Non-metals",
        difficulty: "Medium",
      },
      {
        id: "chem-sec-5",
        question: "Explain esterification and saponification reactions with chemical equations.",
        topicHint: "Organic Reactions",
        difficulty: "Hard",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // BIOLOGY
  // ---------------------------------------------------------------------------
  Biology: {
    senior: [
      {
        id: "bio-s-1",
        question: "Explain the process of double fertilisation in angiosperms with a labelled diagram of an embryo sac.",
        topicHint: "Sexual Reproduction in Plants",
        difficulty: "Medium",
      },
      {
        id: "bio-s-2",
        question: "Explain Mendel's Law of Independent Assortment with a dihybrid cross ratio 9:3:3:1.",
        topicHint: "Genetics & Inheritance",
        difficulty: "Hard",
      },
      {
        id: "bio-s-3",
        question: "Describe the double helix structure of DNA as proposed by Watson and Crick.",
        topicHint: "Molecular Basis of Inheritance",
        difficulty: "Hard",
      },
      {
        id: "bio-s-4",
        question: "Explain the steps involved in Recombinant DNA Technology and gene cloning using restriction enzymes.",
        topicHint: "Biotechnology Principles",
        difficulty: "Hard",
      },
      {
        id: "bio-s-5",
        question: "Describe the phases of human menstrual cycle and the hormonal feedback loop (FSH, LH, Estrogen, Progesterone).",
        topicHint: "Human Reproduction",
        difficulty: "Medium",
      },
    ],
    secondary: [
      {
        id: "bio-sec-1",
        question: "Describe the process of photosynthesis: light reaction vs dark reaction in green plants.",
        topicHint: "Life Processes",
        difficulty: "Medium",
      },
      {
        id: "bio-sec-2",
        question: "Explain the structure of a neuron and how nerve impulses travel across a synapse.",
        topicHint: "Control and Coordination",
        difficulty: "Medium",
      },
      {
        id: "bio-sec-3",
        question: "What is the difference between asexual and sexual reproduction? Give examples of fission, budding, and fragmentation.",
        topicHint: "How Organisms Reproduce",
        difficulty: "Easy",
      },
      {
        id: "bio-sec-4",
        question: "Explain sex determination in human human beings (XX vs XY chromosomes).",
        topicHint: "Heredity & Evolution",
        difficulty: "Easy",
      },
      {
        id: "bio-sec-5",
        question: "Describe the human digestive system and the role of stomach acid, bile, and pancreatic enzymes.",
        topicHint: "Nutrition & Digestion",
        difficulty: "Medium",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // COMPUTER SCIENCE
  // ---------------------------------------------------------------------------
  "Computer Science": {
    senior: [
      {
        id: "cs-s-1",
        question: "Explain positional, default, and keyword arguments in Python user-defined functions with code examples.",
        topicHint: "Python Functions",
        difficulty: "Easy",
      },
      {
        id: "cs-s-2",
        question: "How do you implement a LIFO Stack data structure using Python lists (push, pop, peek operations)?",
        topicHint: "Stacks & Queues",
        difficulty: "Medium",
      },
      {
        id: "cs-s-3",
        question: "Write SQL queries demonstrating SELECT, WHERE, GROUP BY, HAVING, and ORDER BY clauses.",
        topicHint: "Database & SQL",
        difficulty: "Medium",
      },
      {
        id: "cs-s-4",
        question: "What is the difference between text files and binary files in Python file handling (`open()`, `read()`, `pickle`)?",
        topicHint: "File Handling",
        difficulty: "Hard",
      },
      {
        id: "cs-s-5",
        question: "Explain recursion in Python and trace the call stack for a recursive factorial function.",
        topicHint: "Recursion",
        difficulty: "Hard",
      },
    ],
    secondary: [
      {
        id: "cs-sec-1",
        question: "Explain the basic structure of an HTML5 document and key semantic tags (header, nav, main, footer).",
        topicHint: "HTML Web Design",
        difficulty: "Easy",
      },
      {
        id: "cs-sec-2",
        question: "What is a network topology? Compare Star, Bus, and Ring network topologies.",
        topicHint: "Networking Basics",
        difficulty: "Easy",
      },
      {
        id: "cs-sec-3",
        question: "Explain `for` loops vs `while` loops in Python with simple code examples.",
        topicHint: "Control Statements",
        difficulty: "Medium",
      },
      {
        id: "cs-sec-4",
        question: "What are Lists and Dictionaries in Python? Show how to create and access elements.",
        topicHint: "Python Data Types",
        difficulty: "Medium",
      },
      {
        id: "cs-sec-5",
        question: "What is cyber security, digital footprint, and open-source software licenses?",
        topicHint: "Cyber Ethics",
        difficulty: "Easy",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // ACCOUNTANCY
  // ---------------------------------------------------------------------------
  Accountancy: {
    senior: [
      {
        id: "acc-s-1",
        question: "Explain the Profit and Loss Appropriation Account and fixed vs fluctuating capital accounts in partnership fundamentals.",
        topicHint: "Partnership Fundamentals",
        difficulty: "Medium",
      },
      {
        id: "acc-s-2",
        question: "How is Goodwill evaluated using Average Profit, Super Profit, and Capitalisation methods?",
        topicHint: "Goodwill Valuation",
        difficulty: "Hard",
      },
      {
        id: "acc-s-3",
        question: "Explain the accounting treatment for revaluation of assets and reassessment of liabilities upon admission of a partner.",
        topicHint: "Admission of a Partner",
        difficulty: "Hard",
      },
      {
        id: "acc-s-4",
        question: "What are the accounting journal entries for forfeiture and re-issue of forfeited shares at a discount?",
        topicHint: "Accounting for Share Capital",
        difficulty: "Hard",
      },
      {
        id: "acc-s-5",
        question: "Explain the preparation of Cash Flow Statement under Operating, Investing, and Financing activities (AS-3).",
        topicHint: "Cash Flow Statement",
        difficulty: "Hard",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // BUSINESS STUDIES
  // ---------------------------------------------------------------------------
  "Business Studies": {
    senior: [
      {
        id: "bst-s-1",
        question: "Explain Henri Fayols 14 Principles of Management with real-world corporate examples.",
        topicHint: "Principles of Management",
        difficulty: "Medium",
      },
      {
        id: "bst-s-2",
        question: "Explain the steps involved in the Planning Process in business management.",
        topicHint: "Planning",
        difficulty: "Medium",
      },
      {
        id: "bst-s-3",
        question: "Differentiate between Formal and Informal Organisation structures.",
        topicHint: "Organising",
        difficulty: "Easy",
      },
      {
        id: "bst-s-4",
        question: "Explain Financial Management decisions: Investment (Capital Budgeting), Financing, and Dividend decisions.",
        topicHint: "Financial Management",
        difficulty: "Hard",
      },
      {
        id: "bst-s-5",
        question: "Describe the 4 Ps of Marketing Mix: Product, Price, Place, and Promotion.",
        topicHint: "Marketing Management",
        difficulty: "Medium",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // ECONOMICS
  // ---------------------------------------------------------------------------
  Economics: {
    senior: [
      {
        id: "eco-s-1",
        question: "Explain the circular flow of income in a two-sector economy with household and firm sector diagrams.",
        topicHint: "National Income",
        difficulty: "Easy",
      },
      {
        id: "eco-s-2",
        question: "How is National Income calculated using Value Added Method, Income Method, and Expenditure Method?",
        topicHint: "National Income Accounting",
        difficulty: "Hard",
      },
      {
        id: "eco-s-3",
        question: "Explain the monetary policy tools of the Reserve Bank of India (RBI): Repo Rate, Reverse Repo, CRR, and SLR.",
        topicHint: "Money and Banking",
        difficulty: "Medium",
      },
      {
        id: "eco-s-4",
        question: "What is Aggregate Demand and Aggregate Supply? Explain Inflationary Gap (Excess Demand) vs Deflationary Gap.",
        topicHint: "Income and Employment",
        difficulty: "Hard",
      },
      {
        id: "eco-s-5",
        question: "Differentiate between Revenue Budget vs Capital Budget and Fiscal Deficit vs Primary Deficit.",
        topicHint: "Government Budget",
        difficulty: "Medium",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // HISTORY
  // ---------------------------------------------------------------------------
  History: {
    senior: [
      {
        id: "hist-s-1",
        question: "Describe the main features of Harappan (Indus Valley Civilisation) town planning, citadel, and drainage system.",
        topicHint: "Harappan Civilisation",
        difficulty: "Medium",
      },
      {
        id: "hist-s-2",
        question: "Explain the administrative and architectural features of the Vijayanagara Empire (Imperial Capital).",
        topicHint: "Vijayanagara Empire",
        difficulty: "Medium",
      },
      {
        id: "hist-s-3",
        question: "Analyze the causes, leadership, and reasons for failure of the Revolt of 1857 in India.",
        topicHint: "Revolt of 1857",
        difficulty: "Hard",
      },
      {
        id: "hist-s-4",
        question: "Describe Mahatma Gandhis role in the Non-Cooperation Movement, Salt March (Dandi), and Quit India Movement.",
        topicHint: "Indian National Movement",
        difficulty: "Medium",
      },
      {
        id: "hist-s-5",
        question: "Explain the Bhakti and Sufi traditions in medieval India and their impact on society.",
        topicHint: "Bhakti-Sufi Traditions",
        difficulty: "Easy",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // POLITICAL SCIENCE
  // ---------------------------------------------------------------------------
  "Political Science": {
    senior: [
      {
        id: "pol-s-1",
        question: "Explain the causes and consequences of the disintegration of the Soviet Union (End of Bipolarity in 1991).",
        topicHint: "End of Bipolarity",
        difficulty: "Hard",
      },
      {
        id: "pol-s-2",
        question: "Analyze the role and structural composition of the United Nations (UN) Security Council and General Assembly.",
        topicHint: "International Organisations",
        difficulty: "Medium",
      },
      {
        id: "pol-s-3",
        question: "Describe the major challenges faced by India immediately after independence during Nation Building (Partition & Princely States).",
        topicHint: "Nation Building",
        difficulty: "Medium",
      },
      {
        id: "pol-s-4",
        question: "Explain the Emergency imposed in India in 1975: causes, constitutional provisions, and lessons learned.",
        topicHint: "Democratic Resurgence",
        difficulty: "Hard",
      },
      {
        id: "pol-s-5",
        question: "Discuss the rise of regional political parties and coalition era in post-1989 Indian politics.",
        topicHint: "Recent Indian Politics",
        difficulty: "Medium",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // ENGLISH
  // ---------------------------------------------------------------------------
  English: {
    senior: [
      {
        id: "eng-s-1",
        question: "Analyze the central themes of patriotism and linguistic chauvinism in 'The Last Lesson' by Alphonse Daudet.",
        topicHint: "Flamingo Prose",
        difficulty: "Easy",
      },
      {
        id: "eng-s-2",
        question: "Explain the imagery and poetic devices used in 'My Mother at Sixty-Six' by Kamala Das.",
        topicHint: "Flamingo Poetry",
        difficulty: "Easy",
      },
      {
        id: "eng-s-3",
        question: "How do you structure a formal analytical paragraph based on given chart data or survey reports?",
        topicHint: "Advanced Writing",
        difficulty: "Medium",
      },
      {
        id: "eng-s-4",
        question: "Explain the official format and key components of a formal Letter to the Editor.",
        topicHint: "Formal Letters",
        difficulty: "Easy",
      },
      {
        id: "eng-s-5",
        question: "Discuss the character transformation of the peddler in 'The Rattrap' through Edlas kindness.",
        topicHint: "Flamingo Prose",
        difficulty: "Medium",
      },
    ],
  },
};

export function getSubjectPromptQuestions(subject: Subject | string, grade: number = 12): SubjectPromptQuestion[] {
  const subjectKey = subject in PROMPT_DATABASE ? subject : "Mathematics";
  const band = grade >= 11 ? "senior" : grade >= 9 ? "secondary" : "middle";

  const pool = PROMPT_DATABASE[subjectKey]?.[band] || PROMPT_DATABASE[subjectKey]?.senior || PROMPT_DATABASE["Mathematics"].senior;

  return pool.slice(0, 5);
}
