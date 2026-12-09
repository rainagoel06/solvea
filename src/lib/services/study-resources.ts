import { Subject } from "@/lib/types";

export interface ResourceItem {
  id: string;
  subject: Subject;
  title: string;
  category: "Formula Sheet" | "Key Concept Note" | "Exam Cheat Sheet" | "Revision Summary";
  description: string;
  content: string[];
  tags: string[];
}

export const STUDY_RESOURCES: ResourceItem[] = [
  // Mathematics
  {
    id: "math-quadratic-calc",
    subject: "Mathematics",
    title: "Quadratic Equations & Discriminant Formulas",
    category: "Formula Sheet",
    description: "Standard form ax² + bx + c = 0, Roots formula, Discriminant (D = b² - 4ac), and sum/product of roots.",
    content: [
      "Standard Quadratic Equation: ax² + bx + c = 0 (a ≠ 0)",
      "Quadratic Formula: x = (-b ± √(b² - 4ac)) / (2a)",
      "Discriminant D = b² - 4ac",
      "  • D > 0: Two distinct real roots",
      "  • D = 0: Two equal real roots (x = -b / 2a)",
      "  • D < 0: Two complex/imaginary conjugate roots",
      "Sum of roots (α + β) = -b / a",
      "Product of roots (α · β) = c / a",
      "Equation from roots: x² - (α + β)x + (α · β) = 0",
    ],
    tags: ["Algebra", "Quadratic", "Formulas", "Grade 10-12"],
  },
  {
    id: "math-calculus-derivatives",
    subject: "Mathematics",
    title: "Calculus Derivatives & Integrals Reference",
    category: "Formula Sheet",
    description: "Standard derivatives, product rule, quotient rule, chain rule, and fundamental integration formulas.",
    content: [
      "d/dx (xⁿ) = n·xⁿ⁻¹",
      "d/dx (eˣ) = eˣ  |  d/dx (ln x) = 1/x",
      "d/dx (sin x) = cos x  |  d/dx (cos x) = -sin x  |  d/dx (tan x) = sec² x",
      "Product Rule: d/dx (u·v) = u'v + uv'",
      "Quotient Rule: d/dx (u/v) = (u'v - uv') / v²",
      "Chain Rule: d/dx f(g(x)) = f'(g(x)) · g'(x)",
      "∫ xⁿ dx = (xⁿ⁺¹)/(n+1) + C (n ≠ -1)",
      "∫ (1/x) dx = ln|x| + C  |  ∫ eˣ dx = eˣ + C",
      "∫ sin x dx = -cos x + C  |  ∫ cos x dx = sin x + C",
    ],
    tags: ["Calculus", "Derivatives", "Integration", "Grade 11-12"],
  },

  // Physics
  {
    id: "physics-kinematics-laws",
    subject: "Physics",
    title: "Newton's Laws & Motion Equations",
    category: "Key Concept Note",
    description: "Equations of uniform acceleration, Newton's 3 Laws of Motion, Momentum, and Work-Energy theorem.",
    content: [
      "First Equation of Motion: v = u + at",
      "Second Equation of Motion: s = ut + ½at²",
      "Third Equation of Motion: v² = u² + 2as",
      "Newton's 1st Law (Inertia): Body remains at rest or uniform motion unless acted on by net external force.",
      "Newton's 2nd Law (Force): F_net = m·a = dp/dt",
      "Newton's 3rd Law (Action-Reaction): For every action force, there is an equal and opposite reaction force.",
      "Linear Momentum: p = m·v",
      "Work Done: W = F · d · cos(θ)",
      "Work-Energy Theorem: W_net = ΔK = ½mv² - ½mu²",
    ],
    tags: ["Mechanics", "Motion", "Newton", "Physics"],
  },
  {
    id: "physics-electricity-magnetism",
    subject: "Physics",
    title: "Current Electricity & Electromagnetic Induction",
    category: "Formula Sheet",
    description: "Ohm's Law, Kirchhoff's Laws, Capacitance, Magnetic Force, and Faraday's Law.",
    content: [
      "Ohm's Law: V = I · R  |  Resistance R = ρ·L / A",
      "Electric Power: P = V·I = I²R = V²/R",
      "Resistors in Series: R_eq = R₁ + R₂ + R₃",
      "Resistors in Parallel: 1/R_eq = 1/R₁ + 1/R₂ + 1/R₃",
      "Kirchhoff's Current Law (KCL): Σ I_in = Σ I_out (Conservation of Charge)",
      "Kirchhoff's Voltage Law (KVL): Σ V in closed loop = 0 (Conservation of Energy)",
      "Magnetic Force on Moving Charge: F = q(v × B) = qvB sin(θ)",
      "Faraday's Law of Induction: ε = -N (dΦ_B / dt)",
    ],
    tags: ["Electricity", "Circuits", "Magnetism", "Grade 10-12"],
  },

  // Chemistry
  {
    id: "chem-mole-solutions",
    subject: "Chemistry",
    title: "Mole Concept, Stoichiometry & Concentration Terms",
    category: "Exam Cheat Sheet",
    description: "Moles calculation, Molarity, Molality, Mole Fraction, and Ideal Gas Law.",
    content: [
      "Moles (n) = Mass (g) / Molar Mass (g/mol)",
      "Moles (n) = Volume of gas at STP (L) / 22.4 L",
      "Moles (n) = Number of particles / Avogadro's Constant (N_A = 6.022 × 10²³)",
      "Molarity (M) = Moles of solute / Volume of solution in Liters (mol/L)",
      "Molality (m) = Moles of solute / Mass of solvent in kg (mol/kg)",
      "Mole Fraction (χ_A) = n_A / (n_A + n_B)",
      "Dilution Formula: M₁V₁ = M₂V₂",
      "Ideal Gas Law: P·V = n·R·T  (R = 0.0821 L·atm/mol·K = 8.314 J/mol·K)",
    ],
    tags: ["Physical Chemistry", "Mole Concept", "Solutions", "Grade 11-12"],
  },
  {
    id: "chem-organic-reactions",
    subject: "Chemistry",
    title: "Organic Chemistry Named Reactions & Mechanisms",
    category: "Revision Summary",
    description: "Key named reactions: Wurtz, Aldol, Cannizzaro, Reimer-Tiemann, and Grignard reagents.",
    content: [
      "Wurtz Reaction: 2R-X + 2Na (dry ether) → R-R + 2NaX (Symmetrical Alkanes)",
      "Friedel-Crafts Alkylation: Ar-H + R-X (anhyd. AlCl₃) → Ar-R + HX",
      "Aldol Condensation: Aldehydes/Ketones with α-hydrogen + dil. NaOH → β-hydroxyaldehyde → α,β-unsaturated aldehyde",
      "Cannizzaro Reaction: Aldehydes WITHOUT α-hydrogen + conc. KOH → Alcohol + Carboxylate salt (Disproportionation)",
      "Reimer-Tiemann Reaction: Phenol + CHCl₃ + KOH (aq) → Salicylaldehyde",
      "Grignard Reagent: R-MgX + H₂O → R-H + Mg(OH)X",
    ],
    tags: ["Organic Chemistry", "Named Reactions", "Mechanisms", "Grade 11-12"],
  },

  // Computer Science
  {
    id: "cs-python-data-structures",
    subject: "Computer Science",
    title: "Python Data Structures & Complexity Cheat Sheet",
    category: "Exam Cheat Sheet",
    description: "Lists, Tuples, Dictionaries, Sets, Stack/Queue operations, and Time Complexities.",
    content: [
      "List (Mutable, Ordered): my_list = [1, 2, 3] | append(), pop(), sort(), slice [start:stop:step]",
      "Tuple (Immutable, Ordered): my_tuple = (1, 2, 3) | Fast lookup, read-only sequence",
      "Dictionary (Key-Value, Unique Keys): my_dict = {'a': 1} | get(), keys(), values(), items()",
      "Stack (LIFO - Last In First Out): push -> append(), pop -> pop()",
      "Queue (FIFO - First In First Out): enqueue -> append(), dequeue -> pop(0) or deque.popleft()",
      "Big-O Time Complexities:",
      "  • Array/List Index Access: O(1)",
      "  • Linear Search: O(n)  |  Binary Search (Sorted): O(log n)",
      "  • Bubble / Selection / Insertion Sort: O(n²)",
      "  • Merge Sort / Quick Sort (avg): O(n log n)",
    ],
    tags: ["Python", "Data Structures", "Big-O", "Computer Science"],
  },

  // Biology
  {
    id: "bio-genetics-dna",
    subject: "Biology",
    title: "Mendelian Genetics & DNA Molecular Replication",
    category: "Key Concept Note",
    description: "Mendel's Laws, Punnett Squares, Monohybrid/Dihybrid Ratios, DNA Structure, and Central Dogma.",
    content: [
      "Mendel's 1st Law (Dominance): In heterozygous pair, dominant allele expresses over recessive allele.",
      "Mendel's 2nd Law (Segregation): Alleles segregate independently during gamete formation (1:2:1 Genotype ratio).",
      "Monohybrid Cross F₂ Phenotypic Ratio: 3 : 1",
      "Dihybrid Cross F₂ Phenotypic Ratio: 9 : 3 : 3 : 1",
      "Central Dogma of Molecular Biology: DNA —(Transcription)→ RNA —(Translation)→ Protein",
      "DNA Base Pairing: Adenine (A) = Thymine (T) [2 Hydrogen bonds], Guanine (G) ≡ Cytosine (C) [3 Hydrogen bonds]",
    ],
    tags: ["Genetics", "DNA", "Biology", "Grade 10-12"],
  },
];

export function getResourcesForSubject(subject?: Subject | "All"): ResourceItem[] {
  if (!subject || subject === "All") return STUDY_RESOURCES;
  return STUDY_RESOURCES.filter((r) => r.subject === subject);
}
