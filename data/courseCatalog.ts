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
  mrp: 1499,
  level: 'Intermediate',
  language: 'Hindi + English',
  summary:
    'Complete Tier 1 & Tier 2 blueprint covering Quantitative Aptitude, Reasoning, English Comprehension, and General Awareness.',
  outcomes: [
    'Master Percentage, Ratio, Trigonometry & Geometry shortcuts for Tier 1 + 2',
    'Improve Reasoning accuracy in Coding-Decoding, Syllogism & Number Series',
    'Target 150+ normalized score with PYQ topic weighting'
  ],
  thumbnailUrl: 'https://jnvtimes.in/assets/og-image.svg',
  lessonsCount: 2,
  durationMinutes: 55,
  active: true,
  lessons: [
    {
      id: 'ssc-01-quant-blueprint',
      order: 1,
      title: 'Quantitative Aptitude & Tier 1/2 PYQ Blueprint',
      moduleTitle: 'Module 1: Quant & Strategy',
      type: 'article',
      durationMinutes: 30,
      isPreview: true,
      contentMarkdown: `## High-Weightage Quant Topics
- **Arithmetic:** Percentage, Ratio & Proportion, Profit & Loss, Time & Work, SI/CI.
- **Advance Maths:** Geometry, Mensuration 2D/3D, Trigonometry identities, Algebra.`,
      quizQuestions: []
    },
    {
      id: 'ssc-02-reasoning-english-ga',
      order: 2,
      title: 'Reasoning, English Comprehension & Static GK Plan',
      moduleTitle: 'Module 2: Reasoning, English & GA',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Daily 3-Hour Split
- 60 min Quant + 45 min English (Cloze Test, Idioms, Error Spotting) + 45 min Reasoning + 30 min Lucent/NCERT GK.`,
      quizQuestions: []
    }
  ]
};

export const bpscTrePrepCourse: CourseSeed = {
  id: 'bpsc-tre-prep',
  slug: 'bpsc-tre-prep',
  title: 'BPSC TRE Teacher Exam Prep',
  category: 'bpsc-tre',
  price: 399,
  mrp: 1299,
  level: 'Intermediate',
  language: 'Hindi + English',
  summary:
    'Targeted Bihar Teacher Recruitment (PRT/TGT/PGT) preparation covering Language Qualifying, General Studies, and Bihar Special GK.',
  outcomes: [
    'Clear Language Qualifying section effortlessly',
    'Master Modern Indian History (Bihar role), Geography & SCERT/NCERT summary',
    'Structure subject-specific revision for high merit rank'
  ],
  thumbnailUrl: 'https://jnvtimes.in/assets/og-image.svg',
  lessonsCount: 2,
  durationMinutes: 50,
  active: true,
  lessons: [
    {
      id: 'bpsc-01-language-gs',
      order: 1,
      title: 'Language Qualifying & General Studies (SCERT/NCERT)',
      moduleTitle: 'Module 1: Qualifying & GS',
      type: 'article',
      durationMinutes: 25,
      isPreview: true,
      contentMarkdown: `## Core SCERT/NCERT Focus
- Indian National Movement (1857–1947) with special emphasis on Bihar leaders.
- Elementary Maths, General Science, Indian Polity, and Environment.`,
      quizQuestions: []
    },
    {
      id: 'bpsc-02-pedagogy-current',
      order: 2,
      title: 'Subject Strategy & Bihar Current Affairs',
      moduleTitle: 'Module 2: Subject & Current Affairs',
      type: 'article',
      durationMinutes: 25,
      isPreview: false,
      contentMarkdown: `## Merit-Boosting Plan
- Prioritize 6-month Bihar & National Current Affairs alongside Class 6–10 SCERT textbooks.`,
      quizQuestions: []
    }
  ]
};

export const neetJeeStarterCourse: CourseSeed = {
  id: 'neet-jee-starter',
  slug: 'neet-jee-starter',
  title: 'NEET UG / JEE Main Roadmap Starter',
  category: 'neet-ug',
  price: 0,
  mrp: 499,
  level: 'Beginner',
  language: 'Hindi + English',
  summary:
    'Free orientation starter covering NCERT line-by-line mastery, Physics/Chemistry formula sheets, and a weekly Navodaya/Dakshana timetable.',
  outcomes: [
    'Build a sustainable 12-month NCERT + PYQ study timetable',
    'Avoid common backlogs in Physics Mechanics and Organic Chemistry',
    'Learn how Dakshana / JNV CoE scholars structure daily mock analysis'
  ],
  thumbnailUrl: 'https://jnvtimes.in/assets/og-image.svg',
  lessonsCount: 2,
  durationMinutes: 40,
  active: true,
  lessons: [
    {
      id: 'nj-01-ncert-mastery',
      order: 1,
      title: 'NCERT Line-by-Line Mastery & Weekly Timetable',
      moduleTitle: 'Module 1: Orientation & Timetable',
      type: 'article',
      durationMinutes: 20,
      isPreview: true,
      contentMarkdown: `## The 3-Pass NCERT Rule
1. **Pass 1:** Understand concepts + solve NCERT in-text examples.
2. **Pass 2:** Highlight exceptions, diagrams, and summary tables.
3. **Pass 3:** Solve 10 years of JEE Main / NEET UG PYQs chapter-wise.`,
      quizQuestions: []
    },
    {
      id: 'nj-02-formula-error-log',
      order: 2,
      title: 'Formula Sheets & Mistake Notebook System',
      moduleTitle: 'Module 2: Revision System',
      type: 'article',
      durationMinutes: 20,
      isPreview: true,
      contentMarkdown: `## Mistake Notebook
After every mock test, classify every wrong question into: **Conceptual Gap**, **Formula Forgotten**, or **Calculation Slip**, and revise it every Sunday.`,
      quizQuestions: []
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
