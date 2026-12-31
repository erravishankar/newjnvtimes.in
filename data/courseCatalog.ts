/* ==========================================================================
   Canonical Course Curriculum & Lesson Seeds (/data/courseCatalog.ts)
   - Used by `scripts/seed-courses.ts` to populate `courses/{id}` and
     `courses/{id}/lessons/{lessonId}` in Firestore.
   - Also serves as zero-read static fallback on /courses/[slug]/learn.
   ========================================================================== */

export interface CourseQuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface CourseLessonSeed {
  id: string;
  order: number;
  title: string;
  moduleTitle: string;
  type: 'article' | 'video' | 'pdf';
  durationMinutes: number;
  isPreview: boolean;
  videoUrl?: string;
  pdfUrl?: string;
  contentMarkdown: string;
  quizQuestions: CourseQuizQuestion[];
}

export interface CourseSeed {
  id: string;
  slug: string;
  title: string;
  category: string;
  price: number;
  mrp: number;
  level: 'Beginner' | 'Intermediate' | 'Exam Ready';
  language: string;
  summary: string;
  outcomes: string[];
  thumbnailUrl: string;
  lessonsCount: number;
  durationMinutes: number;
  active: boolean;
  lessons: CourseLessonSeed[];
}

export const jnvstClass6Course: CourseSeed = {
  id: 'jnvst-class-6',
  slug: 'jnvst-class-6',
  title: 'JNVST Class 6 Complete Mastery',
  category: 'jnvst',
  price: 299,
  mrp: 999,
  level: 'Exam Ready',
  language: 'Hindi + English',
  summary:
    'Complete Jawahar Navodaya Vidyalaya Selection Test (Class 6) preparation covering Mental Ability (50 marks), Arithmetic (25 marks), Language Test (25 marks), and OMR exam strategy.',
  outcomes: [
    'Master all 10 Mental Ability Test (MAT) figure types with zero guesswork',
    'Solve Arithmetic word problems quickly using shortcut formulas',
    'Score 22+ out of 25 in Language comprehension passages',
    'Avoid common OMR bubbling errors and manage 120 minutes efficiently'
  ],
  thumbnailUrl: 'https://jnvtimes.in/assets/og-image.svg',
  lessonsCount: 10,
  durationMinutes: 235,
  active: true,
  lessons: [
    {
      id: 'mat-01-odd-man-out-matching',
      order: 1,
      title: 'Odd-Man Out & Figure Matching',
      moduleTitle: 'Module 1: Mental Ability Test (MAT)',
      type: 'article',
      durationMinutes: 20,
      isPreview: true,
      contentMarkdown: `## Odd-Man Out (Asangat Chhatna)
In this section, **4 figures** are given. Three share a common property (shape, sides, rotation, shading, or line count), and **1 is different**.

### Quick Checklist
1. **Count elements:** Sides of polygon, dots, arrows, or lines inside the shape.
2. **Check rotation:** Are 3 figures rotated versions of the same base figure while the 4th is a mirror image?
3. **Check shading/openings:** Closed vs open figures, shaded vs unshaded quadrants.
4. **Symmetry:** Horizontal/vertical lines or intersection angles.

## Figure Matching (Samrup Aakriti)
Find the exact identical copy of the problem figure among options A, B, C, and D. **Do not rotate or flip**—match corner-by-corner, dot position, and line thickness.`,
      quizQuestions: [
        {
          id: 'q-mat-1-1',
          question: 'Out of Square, Rectangle, Rhombus, and Circle, which is the odd one out?',
          options: ['Square', 'Rectangle', 'Rhombus', 'Circle'],
          correctIndex: 3,
          explanation:
            'Square, Rectangle, and Rhombus are all 4-sided polygons made of straight lines, whereas a Circle has a curved boundary.'
        },
        {
          id: 'q-mat-1-2',
          question: 'While solving Figure Matching questions, what should you check FIRST?',
          options: [
            'Mirror image of the shape',
            'Exact orientation, corner marks, and shading',
            'Color brightness only',
            'Alphabetical order of options'
          ],
          correctIndex: 1,
          explanation:
            'Figure matching requires an exact copy with identical orientation and internal marks—no rotation or reflection is allowed.'
        }
      ]
    },
    {
      id: 'mat-02-pattern-series-analogy',
      order: 2,
      title: 'Pattern Completion, Figure Series & Analogy',
      moduleTitle: 'Module 1: Mental Ability Test (MAT)',
      type: 'article',
      durationMinutes: 25,
      isPreview: true,
      contentMarkdown: `## Pattern Completion
A 2x2 grid has one quadrant missing. Extend the diagonal, border, and inner curve lines directly with your pencil (lightly) to visualize the missing piece.

## Figure Series Completion
Track how the figure changes from Box 1 → Box 2 → Box 3:
- **Clockwise (CW) vs Anti-Clockwise (ACW) rotation:** Usually 45°, 90°, or 180° per step.
- **Addition/Removal of elements:** +1 line, +1 dot, or shifting shading one block forward.

## Analogy (Sadrishyata)
Figure 1 has a rule connecting it to Figure 2. Apply the **exact same rule** to Figure 3 to find Figure 4 (e.g., Triangle → 3 lines inside; Square → 4 lines inside).`,
      quizQuestions: [
        {
          id: 'q-mat-2-1',
          question:
            'An arrow points North in Box 1, East in Box 2, and South in Box 3. Where will it point in Box 4?',
          options: ['North', 'East', 'West', 'South-West'],
          correctIndex: 2,
          explanation:
            'The arrow is rotating 90° clockwise each step: North → East → South → West.'
        },
        {
          id: 'q-mat-2-2',
          question: 'Analogy: Circle : 1 curved line :: Triangle : ?',
          options: ['2 straight lines', '3 straight lines', '4 straight lines', '1 curved line'],
          correctIndex: 1,
          explanation: 'A Triangle is formed by 3 straight line segments.'
        }
      ]
    },
    {
      id: 'mat-03-mirror-paper-folding',
      order: 3,
      title: 'Mirror Imaging & Paper Folding/Cutting',
      moduleTitle: 'Module 1: Mental Ability Test (MAT)',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Mirror Imaging (Darpan Pratibimb)
When a vertical mirror is placed on the **right** of a figure:
- **Left becomes Right**, and **Right becomes Left**.
- **Top stays Top**, and **Bottom stays Bottom**.
- Symmetric letters (unchanged in vertical mirror): **A, H, I, M, O, T, U, V, W, X, Y**.

## Paper Folding & Cutting
1. Always **unfold backwards** (reverse the last fold first).
2. Each fold doubles the cut holes across the crease line like a mirror reflection.
3. A corner punch on a square folded into 4 quarters produces **4 symmetric holes** when opened.`,
      quizQuestions: [
        {
          id: 'q-mat-3-1',
          question: 'Which capital English letter looks identical in a vertical mirror?',
          options: ['B', 'F', 'M', 'R'],
          correctIndex: 2,
          explanation: "The letter 'M' is vertically symmetric, so its left-right reflection looks unchanged."
        },
        {
          id: 'q-mat-3-2',
          question:
            'A square sheet is folded in half twice (4 layers) and 1 circular hole is punched in the center. How many holes appear when unfolded?',
          options: ['1', '2', '4', '8'],
          correctIndex: 2,
          explanation:
            'With 4 overlapping layers and 1 hole punched away from the crease, unfolding produces 4 holes.'
        }
      ]
    },
    {
      id: 'mat-04-embedded-space-visual',
      order: 4,
      title: 'Geometrical Completion, Space Visualisation & Embedded Figures',
      moduleTitle: 'Module 1: Mental Ability Test (MAT)',
      type: 'article',
      durationMinutes: 20,
      isPreview: false,
      contentMarkdown: `## Geometrical Figure Completion
Complete a broken **Square, Triangle, or Circle**. Focus on matching the exact angle of the notch (sharp corner vs curved arc).

## Space Visualisation (Piece Joining)
Count the exact number of cut pieces first (e.g., 3 triangles + 1 square). Eliminate any option that has fewer or extra pieces.

## Embedded Figure (Chhupi Hui Aakriti)
Trace the problem figure inside options A, B, C, and D without changing its size or orientation. Keep an eye on diagonal intersections.`,
      quizQuestions: [
        {
          id: 'q-mat-4-1',
          question: 'What is the fastest way to eliminate wrong options in Space Visualisation?',
          options: [
            'Guess option C',
            'Count the total number of cut pieces first',
            'Check the largest option only',
            'Ignore shapes and focus on corners'
          ],
          correctIndex: 1,
          explanation:
            'Counting the exact number and type of pieces instantly removes options with extra or missing parts.'
        }
      ]
    },
    {
      id: 'math-01-number-system-lcm-hcf',
      order: 5,
      title: 'Number System, Divisibility & LCM / HCF',
      moduleTitle: 'Module 2: Arithmetic Test',
      type: 'article',
      durationMinutes: 30,
      isPreview: false,
      contentMarkdown: `## Core Number System Rules
- **Smallest prime number:** 2 (also the only even prime).
- **Largest 4-digit number:** 9999 | **Smallest 4-digit number:** 1000.
- **Place Value vs Face Value:** In 5432, place value of 4 is **400**; face value is **4**.

## Key LCM & HCF Formula
Product of two numbers = LCM × HCF
- Use **HCF** for *"maximum length / greatest number dividing exactly"*.
- Use **LCM** for *"bells ringing together again / smallest number divisible by all"*.`,
      quizQuestions: [
        {
          id: 'q-math-1-1',
          question:
            'The HCF of two numbers is 6 and their LCM is 72. If one number is 18, find the other number.',
          options: ['12', '24', '36', '48'],
          correctIndex: 1,
          explanation: 'Other number = (LCM × HCF) ÷ First number = (72 × 6) ÷ 18 = 24.'
        },
        {
          id: 'q-math-1-2',
          question: 'Which of the following is the smallest prime number?',
          options: ['0', '1', '2', '3'],
          correctIndex: 2,
          explanation: '1 is neither prime nor composite. 2 is the smallest and only even prime number.'
        }
      ]
    },
    {
      id: 'math-02-fractions-decimals-bodmas',
      order: 6,
      title: 'Fractions, Decimals & BODMAS Simplification',
      moduleTitle: 'Module 2: Arithmetic Test',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## BODMAS Order of Operations
1. **B** – Brackets: () then {} then []
2. **O** – Of (multiplication)
3. **D** – Division
4. **M** – Multiplication
5. **A** – Addition
6. **S** – Subtraction

## Fractions & Decimals Shortcuts
- **0.5 = 1/2**, **0.25 = 1/4**, **0.75 = 3/4**, **0.2 = 1/5**.
- To divide by a fraction, multiply by its **reciprocal**: (a/b) ÷ (c/d) = (a/b) × (d/c).`,
      quizQuestions: [
        {
          id: 'q-math-2-1',
          question: 'Simplify: 12 + 8 ÷ 4 × 2',
          options: ['10', '13', '16', '20'],
          correctIndex: 2,
          explanation: 'By BODMAS: 8 ÷ 4 = 2; then 2 × 2 = 4; then 12 + 4 = 16.'
        },
        {
          id: 'q-math-2-2',
          question: 'What is 0.75 expressed as a fraction in simplest form?',
          options: ['1/4', '2/3', '3/4', '7/10'],
          correctIndex: 2,
          explanation: '0.75 = 75/100 = 3/4 after dividing numerator and denominator by 25.'
        }
      ]
    },
    {
      id: 'math-03-percentage-profit-loss-si',
      order: 7,
      title: 'Percentage, Profit & Loss, and Simple Interest',
      moduleTitle: 'Module 2: Arithmetic Test',
      type: 'article',
      durationMinutes: 30,
      isPreview: false,
      contentMarkdown: `## Percentage
Percentage = (Part / Total) × 100

## Profit & Loss
- **Profit** = SP − CP | **Profit %** = (Profit / CP) × 100
- **Loss** = CP − SP | **Loss %** = (Loss / CP) × 100

## Simple Interest (SI)
SI = (P × R × T) / 100
- **Total Amount (A)** = P + SI`,
      quizQuestions: [
        {
          id: 'q-math-3-1',
          question: 'A book bought for ₹200 is sold for ₹250. What is the profit percentage?',
          options: ['20%', '25%', '30%', '50%'],
          correctIndex: 1,
          explanation: 'Profit = ₹250 − ₹200 = ₹50. Profit % = (50/200) × 100 = 25%.'
        },
        {
          id: 'q-math-3-2',
          question: 'Find the Simple Interest on ₹1,000 at 5% per annum for 2 years.',
          options: ['₹50', '₹100', '₹150', '₹200'],
          correctIndex: 1,
          explanation: 'SI = (1000 × 5 × 2) / 100 = ₹100.'
        }
      ]
    },
    {
      id: 'math-04-speed-time-perimeter-area',
      order: 8,
      title: 'Speed-Time-Distance, Perimeter, Area & Volume',
      moduleTitle: 'Module 2: Arithmetic Test',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Speed, Time & Distance
Speed = Distance / Time
- **km/h to m/s:** multiply by **5/18**.
- **m/s to km/h:** multiply by **18/5**.

## Mensuration Formulas
- **Square:** Perimeter = 4a, Area = a²
- **Rectangle:** Perimeter = 2(l + b), Area = l × b
- **Cuboid Volume:** l × b × h`,
      quizQuestions: [
        {
          id: 'q-math-4-1',
          question: 'Convert a speed of 36 km/h into m/s.',
          options: ['5 m/s', '10 m/s', '12 m/s', '18 m/s'],
          correctIndex: 1,
          explanation: '36 × (5/18) = 2 × 5 = 10 m/s.'
        },
        {
          id: 'q-math-4-2',
          question: 'What is the area of a rectangular park of length 15 m and breadth 8 m?',
          options: ['46 m²', '92 m²', '120 m²', '140 m²'],
          correctIndex: 2,
          explanation: 'Area = l × b = 15 × 8 = 120 m².'
        }
      ]
    },
    {
      id: 'lang-01-comprehension-vocab',
      order: 9,
      title: 'Comprehension Passage Strategy, Synonyms & Antonyms',
      moduleTitle: 'Module 3: Language Test',
      type: 'article',
      durationMinutes: 20,
      isPreview: false,
      contentMarkdown: `## 3-Step Passage Technique
1. **Read the 5 questions first** so your brain knows what to look for.
2. **Read the passage slowly once**, underlining dates, names, and cause-effect lines.
3. **Match exact meaning** from the passage—never assume outside facts.

## Common Vocabulary Patterns
- **Synonym (Samanarthi):** Word with similar meaning (e.g., *Brave* → *Courageous*).
- **Antonym (Vilom):** Word with opposite meaning (e.g., *Ancient* → *Modern*).`,
      quizQuestions: [
        {
          id: 'q-lang-1-1',
          question: "Which is the best antonym for the word 'Ancient'?",
          options: ['Old', 'Modern', 'Huge', 'Silent'],
          correctIndex: 1,
          explanation: "'Ancient' means very old; its opposite is 'Modern'."
        },
        {
          id: 'q-lang-1-2',
          question: 'While answering a comprehension question, what should your answer be based on?',
          options: [
            'Your personal opinion',
            'Only the information given in the passage',
            'The longest option available',
            'Previous mock test answers'
          ],
          correctIndex: 1,
          explanation:
            'JNVST passage questions strictly test facts and inferences stated within the passage.'
        }
      ]
    },
    {
      id: 'strat-01-omr-time-management',
      order: 10,
      title: '120-Minute Exam Strategy & OMR Bubbling Rules',
      moduleTitle: 'Module 4: Mock Strategy & OMR Tips',
      type: 'article',
      durationMinutes: 15,
      isPreview: false,
      contentMarkdown: `## Ideal 120-Minute Time Split (80 Questions | 100 Marks)
- **Mental Ability (40 Qs):** 45 minutes
- **Arithmetic (20 Qs):** 40 minutes
- **Language Test (20 Qs):** 20 minutes
- **OMR Double-Check & Review:** 15 minutes

## Zero-Mistake OMR Rules
- Use **Blue or Black Ballpoint Pen only** (never gel pen or pencil).
- Bubble **section-by-section** (not all 80 at the last minute).
- **No negative marking:** Attempt all 80 questions before submitting your OMR sheet.`,
      quizQuestions: [
        {
          id: 'q-strat-1-1',
          question: 'Is there negative marking in the JNVST Class 6 exam?',
          options: [
            'Yes, -0.25 per wrong answer',
            'Yes, -1 per wrong answer',
            'No negative marking',
            'Only in the Arithmetic section'
          ],
          correctIndex: 2,
          explanation:
            'JNVST Class 6 has zero negative marking, so students should attempt every single question.'
        }
      ]
    }
  ]
};

export const jnvstClass9Course: CourseSeed = {
  id: 'jnvst-class-9',
  slug: 'jnvst-class-9',
  title: 'JNVST Class 9 Lateral Entry Mastery',
  category: 'jnvst',
  price: 399,
  mrp: 1299,
  level: 'Exam Ready',
  language: 'Hindi + English',
  summary:
    'Complete JNVST Class 9 Lateral Entry preparation covering Class 8 NCERT Mathematics (35 marks), General Science (35 marks), English (15 marks), Hindi (15 marks), and OMR strategy.',
  outcomes: [
    'Master high-weightage Class 8 NCERT Mathematics formulas and algebraic identities',
    'Cover Physics, Chemistry, and Biology concepts asked in the 35-mark Science section',
    'Boost accuracy in English & Hindi grammar, idioms, and comprehension passages',
    'Execute a 150-minute zero-negative-marking OMR strategy on exam day'
  ],
  thumbnailUrl: 'https://jnvtimes.in/images/courses/jnvst-class-9.jpg',
  lessonsCount: 10,
  durationMinutes: 255,
  active: true,
  lessons: [
    // =========================================================
    // MODULE 1: MATHEMATICS — 35 Qs | 35 Marks
    // =========================================================
    {
      id: 'math-01-rational-exponents-squares',
      order: 1,
      title: 'Rational Numbers, Exponents, Squares & Cubes',
      moduleTitle: 'Module 1: Mathematics (35 Marks)',
      type: 'article',
      durationMinutes: 30,
      isPreview: true,
      contentMarkdown: `## Rational Numbers
A number of the form $p/q$ where $p, q$ are integers and $q \\neq 0$.
- **Additive Inverse** of $a/b$ is $-a/b$.
- **Multiplicative Inverse (Reciprocal)** of $a/b$ is $b/a$.

## Laws of Exponents
- $a^m \\times a^n = a^{m+n}$
- $a^m \\div a^n = a^{m-n}$
- $(a^m)^n = a^{mn}$
- $a^0 = 1$ (for $a \\neq 0$)
- $a^{-m} = \\frac{1}{a^m}$

## Squares & Cubes Tips
- A perfect square never ends in **2, 3, 7, or 8**.
- Cube root of a negative number is always negative (e.g., $\\sqrt[3]{-27} = -3$).`,
      quizQuestions: [
        {
          id: 'q-c9-math-1-1',
          question: 'What is the value of (5⁰ + 3⁻¹) × 3²?',
          options: ['9', '12', '15', '18'],
          correctIndex: 1,
          explanation: '5⁰ = 1 and 3⁻¹ = 1/3. So (1 + 1/3) × 9 = (4/3) × 9 = 12.'
        },
        {
          id: 'q-c9-math-1-2',
          question:
            'Which digit can NEVER be at the units place of a perfect square number?',
          options: ['1', '4', '6', '7'],
          correctIndex: 3,
          explanation:
            'Perfect squares only end in 0, 1, 4, 5, 6, or 9—never in 2, 3, 7, or 8.'
        }
      ]
    },
    {
      id: 'math-02-algebra-linear-equations',
      order: 2,
      title: 'Algebraic Identities, Factorisation & Linear Equations',
      moduleTitle: 'Module 1: Mathematics (35 Marks)',
      type: 'article',
      durationMinutes: 30,
      isPreview: true,
      contentMarkdown: `## Must-Know Algebraic Identities
- $(a + b)^2 = a^2 + 2ab + b^2$
- $(a - b)^2 = a^2 - 2ab + b^2$
- $a^2 - b^2 = (a + b)(a - b)$
- $(x + a)(x + b) = x^2 + (a + b)x + ab$

## Linear Equations in One Variable
Keep variable terms on the LHS and constants on the RHS. Always reverse the sign when transposing across \`=\`.

## Direct & Inverse Proportion
- **Direct:** $x_1 / y_1 = x_2 / y_2$ (e.g., more goods → more cost)
- **Inverse:** $x_1 \\times y_1 = x_2 \\times y_2$ (e.g., more workers → fewer days)`,
      quizQuestions: [
        {
          id: 'q-c9-math-2-1',
          question: 'Evaluate using identity: 99² − 1²',
          options: ['9700', '9800', '9802', '9900'],
          correctIndex: 1,
          explanation: 'a² − b² = (a + b)(a − b) = (99 + 1)(99 − 1) = 100 × 98 = 9800.'
        },
        {
          id: 'q-c9-math-2-2',
          question:
            'If 12 workers can finish a wall in 10 days, how many days will 15 workers take?',
          options: ['6 days', '8 days', '9 days', '12.5 days'],
          correctIndex: 1,
          explanation: 'Inverse proportion: 12 × 10 = 15 × d → d = 120 ÷ 15 = 8 days.'
        }
      ]
    },
    {
      id: 'math-03-comparing-quantities-mensuration',
      order: 3,
      title: 'Compound Interest, Discount & 3D Mensuration',
      moduleTitle: 'Module 1: Mathematics (35 Marks)',
      type: 'article',
      durationMinutes: 30,
      isPreview: false,
      contentMarkdown: `## Comparing Quantities
- **Discount** = Marked Price (MP) − Selling Price (SP)
- **Compound Interest Amount:** $A = P\\left(1 + \\frac{R}{100}\\right)^n$, $\\text{CI} = A - P$

## 3D Mensuration Formulas
- **Cube:** TSA = $6a^2$, Volume = $a^3$
- **Cuboid:** TSA = $2(lb + bh + hl)$, Volume = $l \\times b \\times h$
- **Cylinder:** CSA = $2\\pi rh$, TSA = $2\\pi r(r + h)$, Volume = $\\pi r^2 h$`,
      quizQuestions: [
        {
          id: 'q-c9-math-3-1',
          question:
            'Find the volume of a cube whose side length is 5 cm.',
          options: ['25 cm³', '100 cm³', '125 cm³', '150 cm³'],
          correctIndex: 2,
          explanation: 'Volume of cube = a³ = 5³ = 125 cm³.'
        },
        {
          id: 'q-c9-math-3-2',
          question:
            'An item with Marked Price ₹500 is sold at a 20% discount. What is the Selling Price?',
          options: ['₹350', '₹400', '₹420', '₹480'],
          correctIndex: 1,
          explanation: 'Discount = 20% of ₹500 = ₹100. SP = ₹500 − ₹100 = ₹400.'
        }
      ]
    },
    {
      id: 'math-04-quadrilaterals-data-handling',
      order: 4,
      title: 'Quadrilaterals, Angles & Data Handling (Probability)',
      moduleTitle: 'Module 1: Mathematics (35 Marks)',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Polygon Angle Rules
- Sum of interior angles of an $n$-sided polygon = $(n - 2) \\times 180^\\circ$.
- Sum of **exterior angles** of **any** convex polygon = **$360^\\circ$**.
- In a parallelogram, opposite sides and opposite angles are equal; diagonals bisect each other.

## Data Handling & Probability
$$\\text{Probability} = \\frac{\\text{Number of favourable outcomes}}{\\text{Total possible outcomes}}$$
- Range of probability: $0 \\le P(E) \\le 1$.`,
      quizQuestions: [
        {
          id: 'q-c9-math-4-1',
          question: 'What is the sum of interior angles of a pentagon (5 sides)?',
          options: ['360°', '450°', '540°', '720°'],
          correctIndex: 2,
          explanation: '(n − 2) × 180° = (5 − 2) × 180° = 3 × 180° = 540°.'
        },
        {
          id: 'q-c9-math-4-2',
          question: 'A fair die is rolled once. What is the probability of getting an even number?',
          options: ['1/6', '1/3', '1/2', '2/3'],
          correctIndex: 2,
          explanation: 'Even outcomes are {2, 4, 6} = 3 out of 6 total outcomes → 3/6 = 1/2.'
        }
      ]
    },

    // =========================================================
    // MODULE 2: GENERAL SCIENCE — 35 Qs | 35 Marks
    // =========================================================
    {
      id: 'sci-01-crop-microorganisms',
      order: 5,
      title: 'Crop Production & Microorganisms (Biology)',
      moduleTitle: 'Module 2: General Science (35 Marks)',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Crop Production & Management
- **Kharif Crops (Rainy season, June–Sept):** Paddy, Maize, Cotton, Soyabean.
- **Rabi Crops (Winter season, Oct–March):** Wheat, Gram, Pea, Mustard.

## Microorganisms: Friend & Foe
- **Rhizobium** bacteria fix atmospheric nitrogen in root nodules of leguminous plants.
- **Yeast** is used in baking and alcohol fermentation.
- **Antibiotics** (e.g., Penicillin) kill bacteria—**not** viruses.
- **Vectors:** Female *Anopheles* mosquito spreads **Malaria**; Female *Aedes* mosquito spreads **Dengue**.`,
      quizQuestions: [
        {
          id: 'q-c9-sci-1-1',
          question: 'Which of the following is a Rabi crop?',
          options: ['Paddy', 'Maize', 'Wheat', 'Cotton'],
          correctIndex: 2,
          explanation: 'Wheat is sown in winter (October–March), making it a Rabi crop.'
        },
        {
          id: 'q-c9-sci-1-2',
          question: 'Which mosquito acts as a carrier for Malaria?',
          options: [
            'Male Anopheles',
            'Female Anopheles',
            'Female Aedes',
            'Housefly'
          ],
          correctIndex: 1,
          explanation: 'The female Anopheles mosquito carries the protozoan Plasmodium causing Malaria.'
        }
      ]
    },
    {
      id: 'sci-02-force-pressure-friction-sound',
      order: 6,
      title: 'Force, Pressure, Friction & Sound (Physics)',
      moduleTitle: 'Module 2: General Science (35 Marks)',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Force & Pressure
$$\\text{Pressure} = \\frac{\\text{Force}}{\\text{Area}}$$
- SI unit of Force: **Newton (N)** | SI unit of Pressure: **Pascal (Pa)**.
- Smaller contact area → higher pressure (why knife edges are sharp).

## Friction & Sound
- **Rolling friction < Sliding friction < Static friction**.
- Sound needs a **medium** to travel (cannot travel through vacuum).
- Audible human range: **20 Hz to 20,000 Hz** (20 kHz).`,
      quizQuestions: [
        {
          id: 'q-c9-sci-2-1',
          question: 'Through which medium can sound NOT travel?',
          options: ['Solid', 'Liquid', 'Gas', 'Vacuum'],
          correctIndex: 3,
          explanation: 'Sound is a mechanical wave and requires particles of a medium; it cannot travel in vacuum.'
        },
        {
          id: 'q-c9-sci-2-2',
          question: 'Which type of friction is the smallest?',
          options: ['Static friction', 'Sliding friction', 'Rolling friction', 'Fluid friction'],
          correctIndex: 2,
          explanation: 'Rolling friction is much smaller than sliding or static friction, which is why wheels are used.'
        }
      ]
    },
    {
      id: 'sci-03-light-electricity-combustion',
      order: 7,
      title: 'Light, Chemical Effects of Current & Combustion',
      moduleTitle: 'Module 2: General Science (35 Marks)',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Light & Reflection
- **Laws of Reflection:** Angle of incidence ($i$) = Angle of reflection ($r$).
- A plane mirror forms a **virtual, erect, laterally inverted** image of the same size.
- **Electroplating:** Depositing a thin layer of a desired metal (like Chromium) using electric current.

## Combustion & Flame
- Essential conditions for fire: **Fuel + Oxygen + Ignition Temperature**.
- **Outer zone (blue):** Hottest, complete combustion.
- **Innermost zone (black):** Least hot, unburnt wax vapours.`,
      quizQuestions: [
        {
          id: 'q-c9-sci-3-1',
          question: 'Which zone of a candle flame is the hottest?',
          options: [
            'Innermost black zone',
            'Middle yellow zone',
            'Outer non-luminous blue zone',
            'Base near the wick'
          ],
          correctIndex: 2,
          explanation: 'The outermost blue zone receives full oxygen for complete combustion and is the hottest.'
        },
        {
          id: 'q-c9-sci-3-2',
          question:
            'If the angle of incidence on a plane mirror is 35°, what is the angle of reflection?',
          options: ['35°', '55°', '70°', '90°'],
          correctIndex: 0,
          explanation: 'By the law of reflection, angle of incidence equals angle of reflection (35°).'
        }
      ]
    },

    // =========================================================
    // MODULE 3: ENGLISH & HINDI — 30 Qs | 30 Marks
    // =========================================================
    {
      id: 'eng-01-grammar-tenses-voice',
      order: 8,
      title: 'English: Tenses, Active-Passive Voice & Indirect Speech',
      moduleTitle: 'Module 3: English & Hindi (30 Marks)',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Active to Passive Voice Shortcuts
- **Present Simple:** \`writes\` → \`is/are written\`
- **Past Simple:** \`wrote\` → \`was/were written\`
- **Future Simple:** \`will write\` → \`will be written\`

## Direct to Indirect Speech Rules
- Remove quotation marks; use **that** for statements.
- Shift present tense to corresponding past tense (*is → was*, *can → could*, *will → would*).
- *today → that day*, *tomorrow → the next day*, *yesterday → the previous day*.`,
      quizQuestions: [
        {
          id: 'q-c9-eng-1-1',
          question: "Choose the passive voice of: 'She writes a letter.'",
          options: [
            'A letter was written by her.',
            'A letter is written by her.',
            'A letter is being written by her.',
            'A letter has been written by her.'
          ],
          correctIndex: 1,
          explanation: "Simple present active ('writes') becomes 'is/are + past participle' ('is written')."
        }
      ]
    },
    {
      id: 'hin-01-vyakaran-muhavare-sandhi',
      order: 9,
      title: 'Hindi Vyakaran: Sandhi, Samas, Muhavare & Shuddh Vartani',
      moduleTitle: 'Module 3: English & Hindi (30 Marks)',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Sandhi (संधि) Quick Types
- **Swar Sandhi:** स्वर + स्वर (e.g., *विद्या + आलय = विद्यालय*).
- **Vyanjan Sandhi:** व्यंजन + स्वर/व्यंजन (e.g., *सत् + जन = सज्जन*).
- **Visarg Sandhi:** विसर्ग (\`:\`) + स्वर/व्यंजन (e.g., *निः + बल = निर्बल*).

## Important Exam Areas
- **Paryayvachi & Vilom Shabd** (Synonyms & Antonyms)
- **Muhavare & Lokoktiyan** (Idioms in sentence context)
- **Anek Shabdon ke liye Ek Shabd** (One-word substitution)`,
      quizQuestions: [
        {
          id: 'q-c9-hin-1-1',
          question: '‘विद्यालय’ शब्द का सही संधि-विच्छेद क्या है?',
          options: [
            'विद्य + आलय',
            'विद्या + आलय',
            'विद + यालय',
            'विद्या + लय'
          ],
          correctIndex: 1,
          explanation: 'दीर्घ स्वर संधि के अनुसार ‘विद्या + आलय = विद्यालय’ होता है।'
        }
      ]
    },

    // =========================================================
    // MODULE 4: EXAM STRATEGY & OMR MASTERY
    // =========================================================
    {
      id: 'strat-01-c9-omr-time-plan',
      order: 10,
      title: '150-Minute Time Split & Zero-Error OMR Strategy',
      moduleTitle: 'Module 4: Mock Strategy & OMR Tips',
      type: 'article',
      durationMinutes: 15,
      isPreview: false,
      contentMarkdown: `## Ideal 150-Minute Time Split (100 Questions | 100 Marks)
- **English (15 Qs):** 15 minutes
- **Hindi (15 Qs):** 15 minutes
- **General Science (35 Qs):** 40 minutes
- **Mathematics (35 Qs):** 65 minutes
- **OMR Double-Check & Unattempted Sweep:** 15 minutes

## Key Exam-Day Rules
- **No negative marking:** Attempt all 100 questions.
- Solve **Language + Science first** to bank 65 easy marks quickly and keep a calm mind for Mathematics calculations.`,
      quizQuestions: [
        {
          id: 'q-c9-strat-1-1',
          question: 'What is the total duration of the JNVST Class 9 Lateral Entry exam?',
          options: ['90 minutes', '120 minutes', '150 minutes', '180 minutes'],
          correctIndex: 2,
          explanation: 'JNVST Class 9 is a 2.5-hour (150-minute) exam with 100 questions for 100 marks.'
        }
      ]
    }
  ]
};

export const sscCglFoundationCourse: CourseSeed = {
  id: 'ssc-cgl-foundation',
  slug: 'ssc-cgl-foundation',
  title: 'SSC CGL Tier 1 + Tier 2 Foundation',
  category: 'ssc-cgl',
  price: 499,
  mrp: 1999,
  level: 'Intermediate',
  language: 'Hindi + English',
  summary:
    'Complete SSC CGL Tier 1 & Tier 2 foundation course covering Quantitative Aptitude, General Intelligence & Reasoning, English Comprehension, General Awareness, and time-management blueprints.',
  outcomes: [
    'Build fast calculation speed with SSC-specific percentage, ratio, and geometry shortcuts',
    'Solve Reasoning series, coding-decoding, syllogism, and analogy questions in under 35 seconds',
    'Master high-frequency English grammar rules, error spotting, idioms, and cloze tests',
    'Follow a balanced 60-minute Tier-1 attempt order minimizing negative marking'
  ],
  thumbnailUrl: 'https://jnvtimes.in/images/courses/ssc-cgl-foundation.jpg',
  lessonsCount: 10,
  durationMinutes: 265,
  active: true,
  lessons: [
    // =========================================================
    // MODULE 1: QUANTITATIVE APTITUDE
    // =========================================================
    {
      id: 'quant-01-percentage-ratio-proportion',
      order: 1,
      title: 'Percentage Fractions, Ratio & Proportion Shortcuts',
      moduleTitle: 'Module 1: Quantitative Aptitude',
      type: 'article',
      durationMinutes: 30,
      isPreview: true,
      contentMarkdown: `## Must-Memorize Fraction-to-Percentage Table
- $1/2 = 50\\%$, $1/3 = 33.33\\%$, $1/4 = 25\\%$, $1/5 = 20\\%$
- $1/6 = 16.67\\%$, $1/7 = 14.28\\%$, $1/8 = 12.5\\%$, $1/9 = 11.11\\%$
- $1/11 = 9.09\\%$, $1/12 = 8.33\\%$, $3/8 = 37.5\\%$, $5/8 = 62.5\\%$

## Successive Percentage Change
$$\\text{Net Change \\%} = a + b + \\frac{ab}{100}$$

## Ratio Linking Trick
If $A:B = 2:3$ and $B:C = 4:5$, multiply to equalize $B$:
- $A:B:C = (2 \\times 4) : (3 \\times 4) : (3 \\times 5) = 8:12:15$.`,
      quizQuestions: [
        {
          id: 'q-ssc-quant-1-1',
          question:
            'A price is increased by 20% and then decreased by 20%. What is the net percentage change?',
          options: ['0% (no change)', '4% increase', '4% decrease', '2% decrease'],
          correctIndex: 2,
          explanation: 'Net % = 20 + (−20) + (20 × −20)/100 = −4%, i.e., 4% decrease.'
        },
        {
          id: 'q-ssc-quant-1-2',
          question: 'If A : B = 3 : 4 and B : C = 2 : 5, what is A : B : C?',
          options: ['3 : 4 : 5', '3 : 4 : 10', '6 : 8 : 15', '3 : 8 : 20'],
          correctIndex: 1,
          explanation: 'Multiply B : C by 2 to make B = 4 → B : C = 4 : 10. So A : B : C = 3 : 4 : 10.'
        }
      ]
    },
    {
      id: 'quant-02-profit-loss-time-work',
      order: 2,
      title: 'Profit & Loss, Time & Work, and Pipes & Cisterns',
      moduleTitle: 'Module 1: Quantitative Aptitude',
      type: 'article',
      durationMinutes: 30,
      isPreview: true,
      contentMarkdown: `## Profit, Loss & Marked Price Relation
$$\\frac{\\text{CP}}{\\text{MP}} = \\frac{100 - \\text{Discount \\%}}{100 + \\text{Profit \\%}}$$

## Time & Work (LCM Efficiency Method)
1. Assume Total Work = **LCM of days**.
2. Efficiency = $\\text{Total Work} \\div \\text{Days}$.
3. Combined Days = $\\text{Total Work} \\div (E_A + E_B)$.

*Pipes emptying a tank carry **negative efficiency**.*`,
      quizQuestions: [
        {
          id: 'q-ssc-quant-2-1',
          question:
            'A can finish a job in 12 days and B in 24 days. Working together, in how many days will they finish it?',
          options: ['6 days', '8 days', '9 days', '10 days'],
          correctIndex: 1,
          explanation: 'LCM(12, 24) = 24 units. Efficiency: A = 2, B = 1. Together = 24 ÷ (2 + 1) = 8 days.'
        },
        {
          id: 'q-ssc-quant-2-2',
          question:
            'A shopkeeper marks goods above CP and offers a 10% discount to still make a 26% profit. What is CP : MP?',
          options: ['5 : 7', '4 : 5', '3 : 4', '9 : 14'],
          correctIndex: 0,
          explanation: 'CP / MP = (100 − 10) / (100 + 26) = 90 / 126 = 5 / 7.'
        }
      ]
    },
    {
      id: 'quant-03-geometry-trigonometry-algebra',
      order: 3,
      title: 'Advance Maths: Algebra, Trigonometry & Geometry Essentials',
      moduleTitle: 'Module 1: Quantitative Aptitude',
      type: 'article',
      durationMinutes: 35,
      isPreview: false,
      contentMarkdown: `## Algebra Quick Identities
- If $x + \\frac{1}{x} = k$, then:
  - $x^2 + \\frac{1}{x^2} = k^2 - 2$
  - $x^3 + \\frac{1}{x^3} = k^3 - 3k$

## Trigonometry Identities
- $\\sin^2\\theta + \\cos^2\\theta = 1$
- $1 + \\tan^2\\theta = \\sec^2\\theta$
- $1 + \\cot^2\\theta = \\csc^2\\theta$

## Geometry High-Frequency Theorems
- Angle subtended by an arc at the **centre** is **double** the angle at the remaining circle.
- Tangents drawn from an external point to a circle are **equal in length**.`,
      quizQuestions: [
        {
          id: 'q-ssc-quant-3-1',
          question: 'If x + 1/x = 4, find the value of x² + 1/x².',
          options: ['12', '14', '16', '18'],
          correctIndex: 1,
          explanation: 'x² + 1/x² = k² − 2 = 4² − 2 = 16 − 2 = 14.'
        },
        {
          id: 'q-ssc-quant-3-2',
          question:
            'What is the angle in a semicircle (subtended by a diameter)?',
          options: ['45°', '60°', '90°', '180°'],
          correctIndex: 2,
          explanation: 'The angle subtended by a diameter at any point on the circumference is always 90°.'
        }
      ]
    },

    // =========================================================
    // MODULE 2: GENERAL INTELLIGENCE & REASONING
    // =========================================================
    {
      id: 'reas-01-series-coding-decoding',
      order: 4,
      title: 'Number Series, Alphabet Positions & Coding-Decoding',
      moduleTitle: 'Module 2: General Intelligence & Reasoning',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Alphabet Position Shortcut: EJOTY
- **E = 5, J = 10, O = 15, T = 20, Y = 25**
- Opposite letter pair rule: sum of positions = **27** (e.g., A(1) ↔ Z(26), B(2) ↔ Y(25), M(13) ↔ N(14)).

## Number Series Attack Order
1. Check **difference** (and difference of difference).
2. Check **multiplication/division** (if numbers jump rapidly).
3. Check **squares/cubes ± n** ($n^2 + 1$, $n^3 - 1$).
4. Check **alternate series** (odd vs even terms).`,
      quizQuestions: [
        {
          id: 'q-ssc-reas-1-1',
          question: 'Find the next number in the series: 2, 6, 12, 20, 30, ?',
          options: ['38', '40', '42', '44'],
          correctIndex: 2,
          explanation: 'Differences are +4, +6, +8, +10, so next is +12 → 30 + 12 = 42 (or n² + n for n=6).'
        },
        {
          id: 'q-ssc-reas-1-2',
          question: "Which letter is opposite to 'D' (position 4) in the English alphabet?",
          options: ['V', 'W', 'X', 'Y'],
          correctIndex: 1,
          explanation: '27 − 4 = 23, and the 23rd letter is W.'
        }
      ]
    },
    {
      id: 'reas-02-syllogism-blood-relations',
      order: 5,
      title: 'Syllogism (Venn Diagrams) & Blood Relations',
      moduleTitle: 'Module 2: General Intelligence & Reasoning',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Syllogism Rules
- Draw the **minimum overlapping Venn diagram** first.
- A **definite conclusion** must hold true in **all** possible diagrams.
- **Either-Or pair:** Complementary statements (*Some + No* or *Some + Some Not*) with the same subject & predicate when both are individually false.

## Blood Relations Diagram Symbols
- Use \`+\` for male, \`−\` for female.
- Use \`=\` for married couple, horizontal \`—\` for siblings, vertical \`|\` for generation gap.`,
      quizQuestions: [
        {
          id: 'q-ssc-reas-2-1',
          question:
            'Statements: All A are B. All B are C. Conclusion: All A are C.',
          options: [
            'Definitely True',
            'Definitely False',
            'Uncertain',
            'Cannot be determined'
          ],
          correctIndex: 0,
          explanation: 'Since circle A lies entirely inside B, and B lies inside C, all A must be C.'
        }
      ]
    },
    {
      id: 'reas-03-analogy-nonverbal',
      order: 6,
      title: 'Analogy, Odd-One-Out & Mirror/Dice Reasoning',
      moduleTitle: 'Module 2: General Intelligence & Reasoning',
      type: 'article',
      durationMinutes: 20,
      isPreview: false,
      contentMarkdown: `## Dice Shortcut Rule
- **One Common Face Rule:** Rotate clockwise from the common face in both views; matching positions are opposite each other.
- **Two Common Faces Rule:** The remaining two unshared faces are opposite each other.

## Standard vs General Dice
- **Standard Dice:** Opposite faces always sum to **7** (1↔6, 2↔5, 3↔4).`,
      quizQuestions: [
        {
          id: 'q-ssc-reas-3-1',
          question: 'In a standard die, which number is opposite to 3?',
          options: ['1', '2', '4', '5'],
          correctIndex: 2,
          explanation: 'In a standard die, opposite faces sum to 7: 7 − 3 = 4.'
        }
      ]
    },

    // =========================================================
    // MODULE 3: ENGLISH COMPREHENSION
    // =========================================================
    {
      id: 'eng-01-subject-verb-error-spotting',
      order: 7,
      title: 'Subject-Verb Agreement & Top Error Spotting Rules',
      moduleTitle: 'Module 3: English Comprehension',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## High-Frequency Subject-Verb Agreement Rules
- **Either / Neither / Each / Everyone** take a **singular** verb (e.g., *Each of the boys **has** a pen*).
- With **Neither...nor / Either...or / Not only...but also**, the verb agrees with the **nearest** subject.
- **As well as / Along with / Together with:** The verb agrees with the **first** subject.
- **A number of** + plural noun → **plural** verb; **The number of** + plural noun → **singular** verb.

## Preposition & Tense Traps
- \`Scarcely / Hardly\` is followed by **when**; \`No sooner\` is followed by **than**.
- \`Since\` takes a point of time (2020, Monday); \`For\` takes a duration (5 years, 2 hours).`,
      quizQuestions: [
        {
          id: 'q-ssc-eng-1-1',
          question: 'Neither the teacher nor the students ____ present in the hall.',
          options: ['was', 'were', 'is', 'has been'],
          correctIndex: 1,
          explanation: 'With neither...nor, the verb agrees with the nearest subject ("students", plural) → were.'
        },
        {
          id: 'q-ssc-eng-1-2',
          question: 'No sooner did the bell ring ____ the students rushed out.',
          options: ['when', 'then', 'than', 'that'],
          correctIndex: 2,
          explanation: '"No sooner" always pairs with "than".'
        }
      ]
    },
    {
      id: 'eng-02-idioms-cloze-comprehension',
      order: 8,
      title: 'Idioms, One-Word Substitution & Cloze Test Strategy',
      moduleTitle: 'Module 3: English Comprehension',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Cloze Test 3-Step Method
1. **Skim the entire passage** once without filling blanks to catch the tone (positive, critical, historical).
2. Check **collocations & fixed prepositions** right after the blank (*comply with*, *abide by*, *adept at*).
3. Eliminate options that break **tense consistency** or **part-of-speech** fit.

## High-Yield SSC Idioms
- **At the eleventh hour:** At the very last moment.
- **Burn the midnight oil:** Work or study late into the night.
- **Hit the nail on the head:** Say or do something exactly right.`,
      quizQuestions: [
        {
          id: 'q-ssc-eng-2-1',
          question: 'What does the idiom "at the eleventh hour" mean?',
          options: [
            'Early in the morning',
            'At the last possible moment',
            'Without any planning',
            'After the deadline'
          ],
          correctIndex: 1,
          explanation: '"At the eleventh hour" means right before it is too late (at the last moment).'
        }
      ]
    },

    // =========================================================
    // MODULE 4: GENERAL AWARENESS & EXAM STRATEGY
    // =========================================================
    {
      id: 'ga-01-polity-history-static-gk',
      order: 9,
      title: 'Polity Articles, Modern History & Static GK Must-Knows',
      moduleTitle: 'Module 4: General Awareness & Strategy',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Indian Polity High-Frequency Articles
- **Art. 14–18:** Right to Equality (Art. 17 = Abolition of Untouchability)
- **Art. 21:** Protection of Life & Personal Liberty; **Art. 21A:** Right to Education
- **Art. 32:** Constitutional Remedies (Dr. Ambedkar: *"Heart and soul of the Constitution"*)
- **Art. 51A:** Fundamental Duties (42nd Amendment, 1976)

## Static GK Quick Hits
- Classical Dances (8): Bharatanatyam (TN), Kathak (UP), Kathakali & Mohiniyattam (Kerala), Kuchipudi (AP), Odissi (Odisha), Manipuri, Sattriya (Assam).
- **Five-Year Plans, RBI Governors, Census 2011 & Padma/Sports Awards** appear in nearly every SSC shift.`,
      quizQuestions: [
        {
          id: 'q-ssc-ga-1-1',
          question: 'Which Article of the Indian Constitution abolishes Untouchability?',
          options: ['Article 14', 'Article 17', 'Article 21', 'Article 32'],
          correctIndex: 1,
          explanation: 'Article 17 abolishes untouchability and forbids its practice in any form.'
        }
      ]
    },
    {
      id: 'strat-01-tier1-tier2-attempt-blueprint',
      order: 10,
      title: '60-Minute Tier-1 Attempt Order & Negative Marking Control',
      moduleTitle: 'Module 4: General Awareness & Strategy',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Ideal 60-Minute Tier-1 Attempt Order (100 Qs | 200 Marks)
- **1. General Awareness (25 Qs):** **6–7 minutes** (pure recall; do not overthink).
- **2. English Comprehension (25 Qs):** **10–12 minutes** (bank quick marks in vocab & grammar).
- **3. General Intelligence & Reasoning (25 Qs):** **16–18 minutes** (skip any 45+ sec puzzle on first pass).
- **4. Quantitative Aptitude (25 Qs):** **23–25 minutes** (solve Arithmetic/Algebra one-liners first, DI & heavy Geometry last).

## Negative Marking Rule (−0.50 per wrong answer)
- Never blind-guess in GA or Quant; use **50-50 elimination** only when you have ruled out 2 options confidently.`,
      quizQuestions: [
        {
          id: 'q-ssc-strat-1-1',
          question: 'What is the negative marking penalty per wrong answer in SSC CGL Tier-1?',
          options: ['0.25 marks', '0.50 marks', '1.00 mark', 'No negative marking'],
          correctIndex: 1,
          explanation: 'Each correct answer carries +2 marks and each wrong answer deducts 0.50 marks (1/4th).'
        }
      ]
    }
  ]
};

export const bpscTrePrepCourse: CourseSeed = {
  id: 'bpsc-tre-prep',
  slug: 'bpsc-tre-prep',
  title: 'BPSC TRE Teacher Exam Prep',
  category: 'bpsc-tre',
  price: 399,
  mrp: 1499,
  level: 'Exam Ready',
  language: 'Hindi + English',
  summary:
    'Complete BPSC TRE (Primary, Middle & Secondary Teacher) preparation covering Language Qualifying section, Bihar Special General Studies, Indian National Movement, Science/Maths, and exam-day strategy.',
  outcomes: [
    'Safely clear the Language qualifying paper (English + Hindi) with high accuracy',
    'Master high-yield Bihar Special History, Geography, and Indian National Movement facts',
    'Solve elementary Mathematics, Mental Ability, and General Science questions quickly',
    'Follow a disciplined OMR & 5-option (A–E) elimination strategy'
  ],
  thumbnailUrl: 'https://jnvtimes.in/images/courses/bpsc-tre-prep.jpg',
  lessonsCount: 10,
  durationMinutes: 245,
  active: true,
  lessons: [
    // =========================================================
    // MODULE 1: LANGUAGE QUALIFYING SECTION (ENGLISH + HINDI)
    // =========================================================
    {
      id: 'lang-01-english-grammar-basics',
      order: 1,
      title: 'English Qualifying: Articles, Prepositions & Tenses',
      moduleTitle: 'Module 1: Language Qualifying Section',
      type: 'article',
      durationMinutes: 20,
      isPreview: true,
      contentMarkdown: `## Qualifying Strategy
The Language section tests **functional grammar and comprehension**. You only need to clear the qualifying cutoff safely without wasting excessive time.

## High-Frequency Rules
- **A vs An:** Based on **vowel sound**, not just vowel letter (*an hour*, *an honest man*, *a university*, *a European*).
- **Prepositions:** *at* (exact time/small place), *on* (days/dates), *in* (months/years/large areas).
- **Since vs For:** *since* = starting point (*since 2019*); *for* = duration (*for 5 years*).`,
      quizQuestions: [
        {
          id: 'q-bpsc-lang-1-1',
          question: "Choose the correct article: 'He is ___ honest officer.'",
          options: ['a', 'an', 'the', 'no article'],
          correctIndex: 1,
          explanation: "'Honest' begins with a silent 'h' and a vowel sound, so 'an' is used."
        },
        {
          id: 'q-bpsc-lang-1-2',
          question: "Fill in the blank: 'The exam will be held ___ Monday.'",
          options: ['in', 'at', 'on', 'by'],
          correctIndex: 2,
          explanation: "Days of the week always take the preposition 'on'."
        }
      ]
    },
    {
      id: 'lang-02-hindi-vyakaran-qualifying',
      order: 2,
      title: 'Hindi Qualifying: Sandhi, Samas, Vilom & Shuddh Vartani',
      moduleTitle: 'Module 1: Language Qualifying Section',
      type: 'article',
      durationMinutes: 25,
      isPreview: true,
      contentMarkdown: `## मुख्य व्याकरण बिंदु
- **तत्सम–तद्भव:** संस्कृत के मूल शब्द *तत्सम* (अग्नि, दुग्ध) और बदले रूप *तद्भव* (आग, दूध)।
- **समास के 6 भेद:** अव्ययीभाव, तत्पुरुष, कर्मधारय, द्विगु (संख्यावाचक), द्वंद्व (\`-\` या 'और'), बहुव्रीहि (तीसरा अर्थ)।
- **अनेक शब्दों के लिए एक शब्द:** *जो सब कुछ जानता हो* = सर्वज्ञ; *जो कम बोलता हो* = मितभाषी।

*ध्यान दें: बीपीएससी में **5 विकल्प (A–E)** होते हैं — “उपर्युक्त में से एक से अधिक” और “उपर्युक्त में से कोई नहीं” को ध्यान से पढ़ें।*`,
      quizQuestions: [
        {
          id: 'q-bpsc-lang-2-1',
          question: '‘पंचवटी’ शब्द में कौन-सा समास है?',
          options: ['द्वंद्व समास', 'द्विगु समास', 'अव्ययीभाव समास', 'कर्मधारय समास'],
          correctIndex: 1,
          explanation: '‘पंचवटी’ का पहला पद संख्यावाचक (‘पंच’) है, अतः इसमें द्विगु समास है।'
        }
      ]
    },

    // =========================================================
    // MODULE 2: GENERAL STUDIES & BIHAR SPECIAL
    // =========================================================
    {
      id: 'gs-01-bihar-history-national-movement',
      order: 3,
      title: 'Bihar Special History & Indian National Movement (1857–1947)',
      moduleTitle: 'Module 2: General Studies & Bihar Special',
      type: 'article',
      durationMinutes: 30,
      isPreview: false,
      contentMarkdown: `## High-Yield Bihar History Milestones
- **Ancient Bihar:** Magadha Empire, Mauryas (Chandragupta, Ashoka), Nalanda & Vikramshila Universities.
- **1857 Revolt in Bihar:** Led by **Veer Kunwar Singh** (Jagdishpur, Arrah).
- **Champaran Satyagraha (1917):** Mahatma Gandhi's first Satyagraha in India against the *Tinkathia* indigo system (invited by **Raj Kumar Shukla**).
- **Bihar INC Sessions:** 1912 (Bankipore, Patna — R.N. Mudholkar), 1922 (Gaya — C.R. Das).
- **1942 Quit India Movement:** Azad Dasta formed by **Jayaprakash Narayan**.`,
      quizQuestions: [
        {
          id: 'q-bpsc-gs-1-1',
          question: 'Who invited Mahatma Gandhi to Champaran in 1917?',
          options: [
            'Dr. Rajendra Prasad',
            'Raj Kumar Shukla',
            'Veer Kunwar Singh',
            'Anugrah Narayan Sinha'
          ],
          correctIndex: 1,
          explanation: 'Raj Kumar Shukla persuaded Mahatma Gandhi at the 1916 Lucknow session to visit Champaran.'
        },
        {
          id: 'q-bpsc-gs-1-2',
          question: 'Where was the 1922 session of the Indian National Congress held in Bihar?',
          options: ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur'],
          correctIndex: 1,
          explanation: 'The 1922 INC session was held in Gaya under the presidentship of C.R. Das.'
        }
      ]
    },
    {
      id: 'gs-02-bihar-geography-rivers-polity',
      order: 4,
      title: 'Bihar Geography, Rivers, Soil & Constitutional Basics',
      moduleTitle: 'Module 2: General Studies & Bihar Special',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Bihar Geography Essentials
- **State Formation:** 22 March 1912 (Bihar Diwas); separated from Odisha in 1936; Jharkhand carved out on 15 November 2000.
- **Major Rivers:** Ganga divides Bihar into North Bihar (Gandak, Koshi, Bagmati, Burhi Gandak) and South Bihar (Son, Punpun, Phalgu).
- **Koshi River** is known as the *"Sorrow of Bihar"* due to frequent course shifts.
- **Valmiki National Park** (West Champaran) is Bihar's only National Park.

## Key Polity Articles
- **Art. 21A:** Free & compulsory education for children aged 6–14 years (86th Amendment, 2002).
- **Art. 40:** Organization of Village Panchayats.`,
      quizQuestions: [
        {
          id: 'q-bpsc-gs-2-1',
          question: "Which river is known as the 'Sorrow of Bihar'?",
          options: ['Gandak', 'Son', 'Koshi', 'Punpun'],
          correctIndex: 2,
          explanation: 'The Koshi River causes frequent floods and changes its course often, earning this name.'
        }
      ]
    },
    {
      id: 'gs-03-indian-national-movement-core',
      order: 5,
      title: 'Indian National Movement: Key Years & Slogans',
      moduleTitle: 'Module 2: General Studies & Bihar Special',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Must-Revise Timeline
- **1885:** Formation of Indian National Congress (A.O. Hume, Bombay).
- **1905:** Partition of Bengal (Lord Curzon) & Swadeshi Movement.
- **1919:** Jallianwala Bagh Massacre (13 April) & Rowlatt Act.
- **1920–22:** Non-Cooperation Movement.
- **1930:** Dandi March / Civil Disobedience Movement.
- **1942:** Quit India Movement (*"Do or Die"*).`,
      quizQuestions: [
        {
          id: 'q-bpsc-gs-3-1',
          question: 'In which year did Mahatma Gandhi lead the Dandi March?',
          options: ['1920', '1928', '1930', '1942'],
          correctIndex: 2,
          explanation: 'The Dandi March started on 12 March 1930 as part of the Civil Disobedience Movement.'
        }
      ]
    },

    // =========================================================
    // MODULE 3: ELEMENTARY MATHS, REASONING & GENERAL SCIENCE
    // =========================================================
    {
      id: 'math-01-arithmetic-reasoning-core',
      order: 6,
      title: 'Elementary Maths & Mental Ability Essentials',
      moduleTitle: 'Module 3: Maths, Reasoning & Science',
      type: 'article',
      durationMinutes: 30,
      isPreview: false,
      contentMarkdown: `## High-Yield Arithmetic Formulas
- **Average** = $\\frac{\\text{Sum of observations}}{\\text{Number of observations}}$
- **Simple Interest:** $\\text{SI} = \\frac{P \\times R \\times T}{100}$
- **Profit %:** $\\frac{\\text{SP} - \\text{CP}}{\\text{CP}} \\times 100$

## Quick Reasoning Checklist
- Number & letter series, direction sense (Pythagoras theorem for shortest distance), blood relations, and coding-decoding.`,
      quizQuestions: [
        {
          id: 'q-bpsc-math-1-1',
          question: 'What is the average of the first 5 odd natural numbers?',
          options: ['3', '4', '5', '6'],
          correctIndex: 2,
          explanation: 'The average of the first n odd natural numbers is always n = 5 (1+3+5+7+9 = 25; 25 ÷ 5 = 5).'
        }
      ]
    },
    {
      id: 'sci-01-everyday-science-biology',
      order: 7,
      title: 'Everyday Science: Vitamins, Diseases, Acids & SI Units',
      moduleTitle: 'Module 3: Maths, Reasoning & Science',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Vitamins & Deficiency Diseases
- **Vitamin A:** Night blindness | **Vitamin B1:** Beriberi
- **Vitamin C:** Scurvy | **Vitamin D:** Rickets
- **Iron deficiency:** Anaemia | **Iodine deficiency:** Goitre

## Common Acids & pH
- **Lemon/Orange:** Citric acid | **Vinegar:** Acetic acid
- **Curd:** Lactic acid | **Ant sting:** Formic (Methanoic) acid
- Neutral pH = **7**; Acidic < 7; Basic > 7.`,
      quizQuestions: [
        {
          id: 'q-bpsc-sci-1-1',
          question: 'Deficiency of Vitamin D causes which disease?',
          options: ['Scurvy', 'Rickets', 'Beriberi', 'Night blindness'],
          correctIndex: 1,
          explanation: 'Vitamin D deficiency leads to weak bones, known as Rickets in children.'
        }
      ]
    },

    // =========================================================
    // MODULE 4: TEACHING APTITUDE & EXAM STRATEGY
    // =========================================================
    {
      id: 'ped-01-nep-rte-ncf-highlights',
      order: 8,
      title: 'Teaching Aptitude: NEP 2020, RTE 2009 & Inclusive Education',
      moduleTitle: 'Module 4: Teaching Aptitude & Strategy',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Key NEP 2020 Structure
- Replaces \`10+2\` with **\`5 + 3 + 3 + 4\`** curricular structure:
  - **Foundational (5 yrs):** Ages 3–8
  - **Preparatory (3 yrs):** Ages 8–11 (Classes 3–5)
  - **Middle (3 yrs):** Ages 11–14 (Classes 6–8)
  - **Secondary (4 yrs):** Ages 14–18 (Classes 9–12)

## RTE Act 2009
- Free and compulsory elementary education for ages **6–14 years**.
- Emphasizes **child-centered, inclusive, activity-based learning** with zero corporal punishment.`,
      quizQuestions: [
        {
          id: 'q-bpsc-ped-1-1',
          question: 'What is the new school education structure introduced by NEP 2020?',
          options: ['10+2', '5+3+3+4', '4+4+4+2', '6+3+3+3'],
          correctIndex: 1,
          explanation: 'NEP 2020 introduces the 5+3+3+4 curricular and pedagogical structure.'
        }
      ]
    },
    {
      id: 'ped-02-environmental-studies-evs',
      order: 9,
      title: 'EVS & Biodiversity Essentials for Primary/Middle Teachers',
      moduleTitle: 'Module 4: Teaching Aptitude & Strategy',
      type: 'article',
      durationMinutes: 20,
      isPreview: false,
      contentMarkdown: `## Core Environmental Concepts
- **10% Energy Law (Lindeman):** Only ~10% of energy passes from one trophic level to the next.
- **Greenhouse Gases:** CO₂, Methane (CH₄), Nitrous Oxide (N₂O), Water Vapour.
- **Ozone Layer:** Located in the **Stratosphere**; protects Earth from UV radiation.`,
      quizQuestions: [
        {
          id: 'q-bpsc-ped-2-1',
          question: 'In which atmospheric layer is the Ozone layer primarily found?',
          options: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere'],
          correctIndex: 1,
          explanation: 'The ozone layer lies in the stratosphere and absorbs harmful ultraviolet radiation.'
        }
      ]
    },
    {
      id: 'strat-01-bpsc-five-option-omr',
      order: 10,
      title: 'BPSC 5-Option (A–E) Elimination & OMR Strategy',
      moduleTitle: 'Module 4: Teaching Aptitude & Strategy',
      type: 'article',
      durationMinutes: 20,
      isPreview: false,
      contentMarkdown: `## Handling Options (D) & (E) Safely
- **(D) More than one of the above:** Before marking A, B, or C immediately, **always verify the other two options** to avoid missing a second true statement.
- **(E) None of the above:** Eliminate A, B, and C concretely before choosing E.

## OMR & Revision Checklist
- Carry Blue/Black ballpoint pen, admit card, and valid photo ID.
- Revise **Bihar Special + SCERT/NCERT Class 6–10** summaries in the final 7 days.`,
      quizQuestions: [
        {
          id: 'q-bpsc-strat-1-1',
          question: 'When you see Option A looks correct in a BPSC question, what should you do next?',
          options: [
            'Immediately bubble A and move on',
            "Check Options B and C too in case Option D ('More than one') applies",
            'Always choose Option E',
            'Skip the question'
          ],
          correctIndex: 1,
          explanation: "Always check all options because BPSC includes 'More than one of the above' (Option D)."
        }
      ]
    }
  ]
};

export const neetJeeStarterCourse: CourseSeed = {
  id: 'neet-jee-starter',
  slug: 'neet-jee-starter',
  title: 'NEET UG & JEE Main Roadmap Starter',
  category: 'foundation',
  price: 0,
  mrp: 499,
  level: 'Beginner',
  language: 'Hindi + English',
  summary:
    'Free orientation course for NEET UG and JEE Main aspirants covering NCERT mastery blueprint, high-yield Physics/Chemistry/Maths-Bio starter formulas, weekly timetable, and mock-test analysis.',
  outcomes: [
    'Understand the exact exam pattern, marking scheme, and NCERT weightage for NEET & JEE Main',
    'Build a sustainable weekly self-study timetable balancing boards and entrance prep',
    'Master core starter formulas across Physics, Chemistry, and Maths/Biology',
    'Analyze mock tests properly to turn silly mistakes into +40–60 marks'
  ],
  thumbnailUrl: 'https://jnvtimes.in/images/courses/neet-jee-starter.jpg',
  lessonsCount: 6,
  durationMinutes: 120,
  active: true,
  lessons: [
    // =========================================================
    // MODULE 1: ORIENTATION & NCERT BLUEPRINT
    // =========================================================
    {
      id: 'orient-01-exam-pattern-ncert-plan',
      order: 1,
      title: 'NEET UG vs JEE Main Exam Pattern & NCERT Mastery Plan',
      moduleTitle: 'Module 1: Orientation & Blueprint',
      type: 'article',
      durationMinutes: 20,
      isPreview: true,
      contentMarkdown: `## Exam Pattern Snapshot
- **NEET UG (720 Marks):** Physics (180), Chemistry (180), Biology — Botany + Zoology (360). Marking: **+4 / −1**.
- **JEE Main (300 Marks):** Physics (100), Chemistry (100), Mathematics (100). Marking: **+4 / −1** (MCQs).

## The Golden NCERT Rule
- **Biology (NEET):** Read every line, diagram caption, and summary box of NCERT Class 11 & 12 multiple times.
- **Inorganic & Organic Chemistry:** NCERT reactions, exceptions, and trends are the primary source.
- **Physics & Maths:** Use NCERT for concept clarity, then drill PYQs (last 10 years) for speed.`,
      quizQuestions: [
        {
          id: 'q-nj-1-1',
          question: 'Which subject carries 50% (360/720) of total marks in NEET UG?',
          options: ['Physics', 'Chemistry', 'Biology (Botany + Zoology)', 'Mathematics'],
          correctIndex: 2,
          explanation: 'Biology accounts for 360 out of 720 marks in NEET UG (50% weightage).'
        },
        {
          id: 'q-nj-1-2',
          question: 'What is the marking scheme for a correct and wrong MCQ in both NEET UG and JEE Main?',
          options: ['+2 / −0.5', '+4 / −1', '+4 / 0', '+3 / −1'],
          correctIndex: 1,
          explanation: 'Both exams award +4 marks for a correct answer and deduct −1 mark for an incorrect MCQ.'
        }
      ]
    },
    {
      id: 'orient-02-weekly-timetable-system',
      order: 2,
      title: 'Building a Realistic Weekly Study Timetable',
      moduleTitle: 'Module 1: Orientation & Blueprint',
      type: 'article',
      durationMinutes: 15,
      isPreview: true,
      contentMarkdown: `## Daily 3-Slot Balance Formula
1. **Morning (Concept / Tough Subject):** 2–2.5 hrs of Physics or Organic Chemistry when your focus peaks.
2. **Afternoon (Problem Solving / PYQs):** 2 hrs of timed MCQ drills (no peeking at solutions before attempting).
3. **Evening (Revision + Active Recall):** 1.5 hrs of Biology/Inorganic NCERT notes + mistake notebook review.

## Weekly Sunday Rule
- **Sunday Morning:** Full or part-syllabus mock test in exam-like silence.
- **Sunday Evening:** 1-hour error log analysis (*Concept Gap*, *Silly Mistake*, *Time Pressure*).`,
      quizQuestions: [
        {
          id: 'q-nj-2-1',
          question: 'What is the BEST time to review your mistake notebook each week?',
          options: [
            'Only one night before the final exam',
            'Never—just read new chapters',
            'During your weekly revision / post-mock analysis slot',
            'While watching movies'
          ],
          correctIndex: 2,
          explanation: 'Reviewing your mistake notebook weekly prevents repeating the same conceptual or silly errors.'
        }
      ]
    },

    // =========================================================
    // MODULE 2: HIGH-YIELD STARTER FORMULAS
    // =========================================================
    {
      id: 'phy-01-units-kinematics-starter',
      order: 3,
      title: "Physics Starter: Kinematics, Newton's Laws & Work-Energy",
      moduleTitle: 'Module 2: High-Yield Starter Formulas',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Equations of Motion (Constant Acceleration)
- $v = u + at$
- $s = ut + \\frac{1}{2}at^2$
- $v^2 = u^2 + 2as$

## Dynamics & Energy
- **Newton's 2nd Law:** $F = ma$
- **Kinetic Energy:** $KE = \\frac{1}{2}mv^2 = \\frac{p^2}{2m}$
- **Work-Energy Theorem:** $W_{\\text{net}} = \\Delta KE$`,
      quizQuestions: [
        {
          id: 'q-nj-3-1',
          question: 'If a body starts from rest ($u = 0$) with constant acceleration $a = 4\\text{ m/s}^2$, what is its velocity after $t = 3\\text{ s}$?',
          options: ['7 m/s', '10 m/s', '12 m/s', '18 m/s'],
          correctIndex: 2,
          explanation: 'Using v = u + at → v = 0 + (4)(3) = 12 m/s.'
        }
      ]
    },
    {
      id: 'chem-01-mole-concept-periodic-trends',
      order: 4,
      title: 'Chemistry Starter: Mole Concept & Periodic Trends',
      moduleTitle: 'Module 2: High-Yield Starter Formulas',
      type: 'article',
      durationMinutes: 20,
      isPreview: false,
      contentMarkdown: `## Mole Concept Formulas
- $\\text{Moles } (n) = \\frac{\\text{Given Mass}}{\\text{Molar Mass}} = \\frac{N}{N_A}$ ($N_A = 6.022 \\times 10^{23}$)
- **Molarity ($M$):** $\\frac{\\text{Moles of solute}}{\\text{Volume of solution in L}}$

## Periodic Table Trends (Left → Right across a period)
- **Atomic Radius:** Decreases
- **Electronegativity & Ionization Energy:** Generally Increases`,
      quizQuestions: [
        {
          id: 'q-nj-4-1',
          question: 'How many moles are present in 36 g of water (H₂O, molar mass = 18 g/mol)?',
          options: ['1 mol', '2 mol', '3 mol', '4 mol'],
          correctIndex: 1,
          explanation: 'n = Given Mass / Molar Mass = 36 / 18 = 2 moles.'
        }
      ]
    },
    {
      id: 'bm-01-bio-maths-high-yield',
      order: 5,
      title: 'Biology (NEET) & Calculus/Algebra (JEE) High-Yield Kickoff',
      moduleTitle: 'Module 2: High-Yield Starter Formulas',
      type: 'article',
      durationMinutes: 20,
      isPreview: false,
      contentMarkdown: `## For NEET Aspirants (High-Weightage NCERT Units)
- **Cell Biology & Genetics** (DNA replication, Transcription, Mendel's laws)
- **Human Physiology** (Neural control, Chemical coordination, Breathing & Circulation)
- **Ecology & Biotechnology** (fast, high-scoring factual chapters)

## For JEE Main Aspirants (High-Weightage Units)
- **Vectors & 3D Geometry**, **Matrices & Determinants**, **Sequences & Series**
- **Limits, Derivatives & Definite Integration** (practice standard substitutions daily)`,
      quizQuestions: [
        {
          id: 'q-nj-5-1',
          question: "Which organelle is known as the 'powerhouse of the cell'?",
          options: ['Ribosome', 'Golgi apparatus', 'Mitochondria', 'Lysosome'],
          correctIndex: 2,
          explanation: 'Mitochondria produce ATP through cellular respiration, powering the cell.'
        }
      ]
    },

    // =========================================================
    // MODULE 3: MOCK TEST ANALYSIS
    // =========================================================
    {
      id: 'strat-01-mock-analysis-sheet',
      order: 6,
      title: 'How to Analyze Mock Tests & Cut Negative Marks',
      moduleTitle: 'Module 3: Mock Analysis & Mindset',
      type: 'article',
      durationMinutes: 20,
      isPreview: false,
      contentMarkdown: `## The 3-Bucket Error Method
After every mock test, tag every wrong/skipped question into one bucket:
1. **Bucket A — Concept Gap:** Re-read that exact NCERT/note topic today.
2. **Bucket B — Silly Mistake:** Unit error, sign error, or misread *"NOT / INCORRECT"*. Fix by underlining keywords.
3. **Bucket C — Time Pressure:** Skip questions taking > 90 seconds on Round 1; return on Round 2.

## Next Step
Explore full subject-wise preparation and roadmaps anytime at \`/roadmap\` and \`/courses\`.`,
      quizQuestions: [
        {
          id: 'q-nj-6-1',
          question: 'If a Physics question in Round 1 is taking more than 90 seconds with no clear path, what should you do?',
          options: [
            'Spend 6 more minutes until solved',
            'Guess blindly without eliminating options',
            'Mark it for review and move on to easier questions',
            'Leave the exam hall'
          ],
          correctIndex: 2,
          explanation: 'Skipping tough questions in Round 1 secures all easy marks first and keeps stress low.'
        }
      ]
    }
  ]
};

export const COURSE_SEEDS: CourseSeed[] = [
  jnvstClass6Course,
  jnvstClass9Course,
  sscCglFoundationCourse,
  bpscTrePrepCourse,
  neetJeeStarterCourse
];

export function getCourseSeedBySlug(slug: string): CourseSeed | undefined {
  return COURSE_SEEDS.find((c) => c.slug === slug || c.id === slug);
}
