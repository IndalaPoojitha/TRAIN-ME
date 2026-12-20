import {
  DailyGoal,
  QuestionPaper,
  ReferenceBook,
  ReminderItem,
  ShortNote,
  ShortcutItem,
} from '../types';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_study_banner_1797741397963.jpg';
export const MENTOR_COVER_IMAGE = '/src/assets/images/mentor_guidance_cover_1797741398437.jpg';
export const AI_ASSISTANT_IMAGE = '/src/assets/images/ai_study_assistant_1797741398531.jpg';
export const QUANT_BOOK_COVER = '/src/assets/images/book_cover_quant_1797741398470.jpg';

export const ALL_SUBJECTS = [
  'Quantitative Aptitude',
  'Logical Reasoning',
  'English Language',
  'General Science',
  'Computer Fundamentals',
  'Current Affairs & Polity',
];

export const SUBJECT_DESCRIPTIONS: Record<string, string> = {
  'Quantitative Aptitude': 'Percentages, ratios, time & work, algebra, geometry, and data interpretation.',
  'Logical Reasoning': 'Syllogisms, seating arrangements, blood relations, number series, and coding.',
  'English Language': 'Grammar rules, reading comprehension, synonyms, cloze tests, and para-jumbles.',
  'General Science': 'Core physics laws, chemical reactions, human biology, and everyday applications.',
  'Computer Fundamentals': 'Operating systems, DBMS, networking basics, binary logic, and cybersecurity.',
  'Current Affairs & Polity': 'Indian Constitution articles, governance, economics, and recent national events.',
};

export const SAMPLE_BOOKS: ReferenceBook[] = [
  {
    id: 'book-quant-foundation',
    title: 'Quantitative Aptitude Essentials (Sample Study Guide)',
    author: 'TRAIN ME Editorial Team',
    subject: 'Quantitative Aptitude',
    topic: 'Arithmetic & Speed Math',
    description:
      'Sample multi-page study guide covering percentage conversions, ratio scaling, and time-work problems with worked examples. Upload your own full PDF textbooks anytime.',
    pagesCount: 4,
    isSample: true,
    coverImage: QUANT_BOOK_COVER,
    addedAt: '2026-01-10',
    previewPages: [
      {
        pageNumber: 1,
        heading: 'Fraction-to-Percentage Mastery Table',
        content:
          'Converting between fractions and percentages instantly removes repetitive multiplication during competitive exams. Memorize reciprocals from 1/2 through 1/16 to estimate complex data interpretation values in seconds.\n\nKey equivalents: 1/2 = 50%, 1/3 = 33.33%, 1/4 = 25%, 1/5 = 20%, 1/6 = 16.67%, 1/7 = 14.28%, 1/8 = 12.5%, 1/9 = 11.11%, 1/11 = 9.09%, 1/12 = 8.33%.',
        formula: 'Percentage Change = ((New Value - Old Value) / Old Value) × 100',
      },
      {
        pageNumber: 2,
        heading: 'Successive Percentage Change',
        content:
          'When a quantity changes by A% and then by B% consecutively, do not simply add A and B. The second change acts on the updated base value.\n\nExample: A shirt priced at 1,000 increases by 20% and then drops by 20%. Net change = 20 - 20 + (20 × -20)/100 = -4%. Final price = 960.',
        formula: 'Net % Change = A + B + (A × B) / 100',
      },
      {
        pageNumber: 3,
        heading: 'Time and Work — LCM Unit Method',
        content:
          'Instead of adding fractional reciprocals like 1/A + 1/B, assume total work equals the LCM of the given days. Compute each worker’s daily efficiency as integer units.\n\nExample: A finishes a task in 12 days and B in 18 days. Assume Total Work = LCM(12, 18) = 36 units. A does 3 units/day; B does 2 units/day. Combined = 5 units/day. Time = 36 / 5 = 7.2 days.',
        formula: 'Time Together = Total Work (LCM) / Sum of Daily Efficiencies',
      },
      {
        pageNumber: 4,
        heading: 'Compound vs. Simple Interest Difference',
        content:
          'For a 2-year horizon, the difference between Compound Interest (CI) and Simple Interest (SI) represents interest earned on the first year’s interest.\n\nExample: Principal = 10,000, Rate = 10%, Time = 2 years. Difference = 10,000 × (10/100)² = 100.',
        formula: 'For 2 years: CI - SI = P × (R / 100)²',
      },
    ],
  },
  {
    id: 'book-reasoning-guide',
    title: 'Logical Reasoning & Puzzles Workbook (Sample Guide)',
    author: 'TRAIN ME Editorial Team',
    subject: 'Logical Reasoning',
    topic: 'Deduction & Arrangements',
    description:
      'Sample concise workbook covering Venn diagrams for syllogisms, circular seating orientation, and rapid coding-decoding strategies.',
    pagesCount: 3,
    isSample: true,
    addedAt: '2026-01-14',
    previewPages: [
      {
        pageNumber: 1,
        heading: 'Syllogism Venn Diagram Protocol',
        content:
          'Draw minimum-overlapping diagrams first to test Definite conclusions. Remember: "Some A are B" never implies "Some A are not B" unless explicitly constrained. Test Possibility conclusions by trying to draw an alternative valid arrangement.',
        formula: 'All A are B  +  All B are C  ⇒  All A are C',
      },
      {
        pageNumber: 2,
        heading: 'Seating Arrangements Anchor Method',
        content:
          'Always start with definite statements (e.g., "C sits second to the left of A") rather than relative clues. For circular tables facing inward, clockwise equals left and counter-clockwise equals right.',
      },
      {
        pageNumber: 3,
        heading: 'Alphabet Position Recall (EJOTY)',
        content:
          'Use EJOTY (5, 10, 15, 20, 25) to find letter positions instantaneously. Reverse-pair letters always sum to 27 (e.g., A=1 & Z=26; C=3 & X=24; M=13 & N=14).',
        formula: 'Opposite Letter Position = 27 - Original Position',
      },
    ],
  },
  {
    id: 'book-science-primer',
    title: 'General Science Quick Compendium (Sample Guide)',
    author: 'TRAIN ME Editorial Team',
    subject: 'General Science',
    topic: 'Physics, Chemistry & Biology',
    description:
      'Sample revision compendium distilling SI units, laws of motion, pH scale benchmarks, and essential human biology facts frequently tested in exams.',
    pagesCount: 3,
    isSample: true,
    addedAt: '2026-01-18',
    previewPages: [
      {
        pageNumber: 1,
        heading: 'SI Units and Laws of Motion',
        content:
          'Newton’s First Law defines inertia; Second Law quantifies force (F = ma); Third Law pairs equal and opposite action-reaction forces on two different bodies.\n\nEssential SI Units: Force (Newton), Energy/Work (Joule), Power (Watt), Pressure (Pascal), Electric Current (Ampere), Frequency (Hertz).',
        formula: 'F = m × a   |   KE = ½ m v²   |   P = W / t',
      },
      {
        pageNumber: 2,
        heading: 'Acids, Bases & the pH Scale',
        content:
          'The pH scale runs from 0 (strongly acidic) to 14 (strongly alkaline), with 7 neutral. Gastric juice ≈ 1.5–2.0, Lemon juice ≈ 2.2, Pure water = 7.0, Human blood ≈ 7.35–7.45 (slightly basic).',
      },
      {
        pageNumber: 3,
        heading: 'Cell Organelles & Vitamin Deficiencies',
        content:
          'Mitochondria produce ATP (cellular powerhouse); Ribosomes synthesize proteins; Lysosomes digest cellular waste. Key vitamins: A (night blindness), B1 (beriberi), C (scurvy), D (rickets), K (blood clotting).',
      },
    ],
  },
  {
    id: 'book-cs-fundamentals',
    title: 'Computer Fundamentals & Networking Digest (Sample Guide)',
    author: 'TRAIN ME Editorial Team',
    subject: 'Computer Fundamentals',
    topic: 'OS, DBMS & Networks',
    description:
      'Sample technical digest covering OSI layers, SQL normalization, memory hierarchy, and common keyboard/networking exam concepts.',
    pagesCount: 3,
    isSample: true,
    addedAt: '2026-01-22',
    previewPages: [
      {
        pageNumber: 1,
        heading: 'Memory Hierarchy (Speed vs. Capacity)',
        content:
          'Fastest to slowest: CPU Registers → L1/L2/L3 Cache (SRAM) → Main Memory (DRAM) → SSD / NVMe → HDD → Archival Tape. SRAM is faster and costlier because it uses flip-flops; DRAM requires periodic capacitor refresh.',
      },
      {
        pageNumber: 2,
        heading: 'The 7 Layers of the OSI Model',
        content:
          'Top to bottom: Application (7), Presentation (6), Session (5), Transport (4 - TCP/UDP), Network (3 - IP/Routers), Data Link (2 - Frames/Switches/MAC), Physical (1 - Bits/Cables).',
        formula: 'Mnemonic (7 → 1): All People Seem To Need Data Processing',
      },
      {
        pageNumber: 3,
        heading: 'DBMS ACID Properties',
        content:
          'Transactions remain reliable through Atomicity (all or nothing), Consistency (valid state transitions), Isolation (concurrent transactions do not interfere), and Durability (committed changes survive crashes).',
      },
    ],
  },
];

export const SAMPLE_PAPERS: QuestionPaper[] = [
  {
    id: 'paper-ssc-quant-2024',
    title: 'Sample Competitive Exam — Quantitative Aptitude 2024',
    exam: 'SSC / State PSC (Sample)',
    subject: 'Quantitative Aptitude',
    year: 2024,
    topic: 'Mixed Arithmetic',
    durationMinutes: 15,
    isSample: true,
    addedAt: '2026-01-05',
    questions: [
      {
        id: 'p24-q1',
        number: 1,
        question: 'A can complete a piece of work in 12 days and B can complete the same work in 18 days. In how many days will they finish it working together?',
        topic: 'Time & Work',
        options: ['6.4 days', '7.2 days', '8.0 days', '7.5 days'],
        correctIndex: 1,
        explanation: 'Total work = LCM(12, 18) = 36 units. A does 3 units/day and B does 2 units/day. Together = 5 units/day. Days = 36 / 5 = 7.2 days.',
        marks: 2,
      },
      {
        id: 'p24-q2',
        number: 2,
        question: 'What is the difference between compound interest and simple interest on Rs. 10,000 at 10% per annum for 2 years?',
        topic: 'Interest',
        options: ['Rs. 80', 'Rs. 100', 'Rs. 120', 'Rs. 150'],
        correctIndex: 1,
        explanation: 'For 2 years, CI - SI = P × (R/100)² = 10,000 × (10/100)² = 10,000 × 0.01 = Rs. 100.',
        marks: 2,
      },
      {
        id: 'p24-q3',
        number: 3,
        question: 'If the price of a commodity increases by 20% and then decreases by 20%, what is the net percentage change?',
        topic: 'Percentages',
        options: ['No change', '2% decrease', '4% decrease', '4% increase'],
        correctIndex: 2,
        explanation: 'Using successive change: A + B + (AB)/100 = 20 - 20 + (20 × -20)/100 = -4%, meaning a 4% decrease.',
        marks: 2,
      },
      {
        id: 'p24-q4',
        number: 4,
        question: 'A train 150 m long passes a telegraph pole in 10 seconds. What is the speed of the train in km/h?',
        topic: 'Speed & Distance',
        options: ['45 km/h', '50 km/h', '54 km/h', '60 km/h'],
        correctIndex: 2,
        explanation: 'Speed = 150 / 10 = 15 m/s. Convert to km/h by multiplying by 18/5: 15 × 18 / 5 = 54 km/h.',
        marks: 2,
      },
    ],
  },
  {
    id: 'paper-ssc-quant-2023',
    title: 'Sample Competitive Exam — Quantitative Aptitude 2023',
    exam: 'SSC / State PSC (Sample)',
    subject: 'Quantitative Aptitude',
    year: 2023,
    topic: 'Mixed Arithmetic',
    durationMinutes: 15,
    isSample: true,
    addedAt: '2026-01-04',
    questions: [
      {
        id: 'p23-q1',
        number: 1,
        question: 'A can complete a piece of work in 12 days and B can complete the same work in 18 days. In how many days can they complete the work working together?',
        topic: 'Time & Work',
        options: ['7.2 days', '6.8 days', '8.2 days', '7.0 days'],
        correctIndex: 0,
        explanation: 'LCM(12, 18) = 36 units. Combined efficiency = 3 + 2 = 5 units/day. Time = 36/5 = 7.2 days.',
        marks: 2,
      },
      {
        id: 'p23-q2',
        number: 2,
        question: 'If the price of a commodity increases by 20% and then decreases by 20%, find the net percentage change in price.',
        topic: 'Percentages',
        options: ['4% increase', 'No change', '4% decrease', '2% decrease'],
        correctIndex: 2,
        explanation: 'Successive percentage formula gives +20 - 20 - 400/100 = -4% (4% decrease).',
        marks: 2,
      },
      {
        id: 'p23-q3',
        number: 3,
        question: 'What is the ratio of the cost price to the selling price if a shopkeeper earns a 25% profit?',
        topic: 'Profit & Loss',
        options: ['3 : 4', '4 : 5', '5 : 6', '2 : 3'],
        correctIndex: 1,
        explanation: 'If CP = 100 and profit is 25%, SP = 125. Ratio CP : SP = 100 : 125 = 4 : 5.',
        marks: 2,
      },
      {
        id: 'p23-q4',
        number: 4,
        question: 'Find the average of the first 20 positive even numbers.',
        topic: 'Averages',
        options: ['20', '21', '22', '19'],
        correctIndex: 1,
        explanation: 'The average of the first n positive even numbers is always (n + 1). So 20 + 1 = 21.',
        marks: 2,
      },
    ],
  },
  {
    id: 'paper-ssc-quant-2022',
    title: 'Sample Competitive Exam — Quantitative Aptitude 2022',
    exam: 'Railways / Banking (Sample)',
    subject: 'Quantitative Aptitude',
    year: 2022,
    topic: 'Arithmetic Foundations',
    durationMinutes: 15,
    isSample: true,
    addedAt: '2026-01-03',
    questions: [
      {
        id: 'p22-q1',
        number: 1,
        question: 'A can complete a piece of work in 12 days and B can complete the same work in 18 days. In how many days will they finish it working together?',
        topic: 'Time & Work',
        options: ['7.2 days', '9 days', '6 days', '7.6 days'],
        correctIndex: 0,
        explanation: 'Using LCM method: (12 × 18) / (12 + 18) = 216 / 30 = 7.2 days.',
        marks: 2,
      },
      {
        id: 'p22-q2',
        number: 2,
        question: 'Find the difference between compound interest and simple interest on Rs. 10,000 at 10% per annum for 2 years.',
        topic: 'Interest',
        options: ['Rs. 100', 'Rs. 110', 'Rs. 90', 'Rs. 200'],
        correctIndex: 0,
        explanation: 'CI = 10,000(1.1)² - 10,000 = 2,100. SI = (10,000 × 10 × 2)/100 = 2,000. Difference = Rs. 100.',
        marks: 2,
      },
      {
        id: 'p22-q3',
        number: 3,
        question: 'A train 150 m long passes a telegraph pole in 10 seconds. What is the speed of the train in km/h?',
        topic: 'Speed & Distance',
        options: ['54 km/h', '48 km/h', '60 km/h', '52 km/h'],
        correctIndex: 0,
        explanation: '150 m / 10 s = 15 m/s. Multiply by 18/5 to get 54 km/h.',
        marks: 2,
      },
    ],
  },
  {
    id: 'paper-quant-2021',
    title: 'Sample Competitive Exam — Quantitative Aptitude 2021',
    exam: 'State PSC (Sample)',
    subject: 'Quantitative Aptitude',
    year: 2021,
    topic: 'Core Quantitative',
    durationMinutes: 12,
    isSample: true,
    addedAt: '2026-01-02',
    questions: [
      {
        id: 'p21-q1',
        number: 1,
        question: 'A can complete a piece of work in 12 days and B can complete the same work in 18 days. How many days will they take working together?',
        topic: 'Time & Work',
        options: ['7.2 days', '8 days', '6.5 days', '7.8 days'],
        correctIndex: 0,
        explanation: 'Combined rate = 1/12 + 1/18 = 5/36 work/day, so they need 36/5 = 7.2 days.',
        marks: 2,
      },
      {
        id: 'p21-q2',
        number: 2,
        question: 'What is the ratio of the cost price to the selling price if a shopkeeper earns a 25% profit?',
        topic: 'Profit & Loss',
        options: ['4 : 5', '5 : 4', '3 : 5', '4 : 3'],
        correctIndex: 0,
        explanation: 'SP = 1.25 × CP, so CP / SP = 1 / 1.25 = 4 / 5.',
        marks: 2,
      },
    ],
  },
  {
    id: 'paper-science-2024',
    title: 'Sample General Science & CS Paper 2024',
    exam: 'University Entrance (Sample)',
    subject: 'General Science',
    year: 2024,
    topic: 'Physics & Biology',
    durationMinutes: 10,
    isSample: true,
    addedAt: '2026-01-06',
    questions: [
      {
        id: 'ps24-q1',
        number: 1,
        question: 'Which cell organelle is known as the powerhouse of the cell because it generates ATP?',
        topic: 'Biology',
        options: ['Ribosome', 'Mitochondria', 'Golgi Apparatus', 'Lysosome'],
        correctIndex: 1,
        explanation: 'Mitochondria generate most of a cell’s ATP through cellular respiration.',
        marks: 1,
      },
      {
        id: 'ps24-q2',
        number: 2,
        question: 'What is the normal pH range of human arterial blood?',
        topic: 'Chemistry',
        options: ['6.2 to 6.5', '7.0 exact', '7.35 to 7.45', '8.1 to 8.4'],
        correctIndex: 2,
        explanation: 'Human blood is slightly alkaline with a tightly regulated pH between 7.35 and 7.45.',
        marks: 1,
      },
    ],
  },
  {
    id: 'paper-science-2022',
    title: 'Sample General Science Paper 2022',
    exam: 'University Entrance (Sample)',
    subject: 'General Science',
    year: 2022,
    topic: 'Biology & Chemistry',
    durationMinutes: 10,
    isSample: true,
    addedAt: '2026-01-01',
    questions: [
      {
        id: 'ps22-q1',
        number: 1,
        question: 'Which cell organelle is known as the powerhouse of the cell because it produces ATP?',
        topic: 'Biology',
        options: ['Mitochondria', 'Nucleus', 'Ribosome', 'Endoplasmic Reticulum'],
        correctIndex: 0,
        explanation: 'Mitochondria carry out aerobic respiration and produce ATP energy molecules.',
        marks: 1,
      },
      {
        id: 'ps22-q2',
        number: 2,
        question: 'Which SI unit is used to measure electric current?',
        topic: 'Physics',
        options: ['Volt', 'Ohm', 'Ampere', 'Watt'],
        correctIndex: 2,
        explanation: 'Electric current is measured in Amperes (A). Voltage is Volt, resistance is Ohm, power is Watt.',
        marks: 1,
      },
    ],
  },
  {
    id: 'paper-cs-2024',
    title: 'Sample Computer Fundamentals Paper 2024',
    exam: 'Technical Competitive Exam (Sample)',
    subject: 'Computer Fundamentals',
    year: 2024,
    topic: 'Networking & DBMS',
    durationMinutes: 10,
    isSample: true,
    addedAt: '2026-01-07',
    questions: [
      {
        id: 'pcs24-q1',
        number: 1,
        question: 'Which layer of the OSI model is responsible for logical addressing and routing packets between networks?',
        topic: 'Networking',
        options: ['Data Link Layer', 'Network Layer', 'Transport Layer', 'Session Layer'],
        correctIndex: 1,
        explanation: 'The Network Layer (Layer 3) handles IP logical addressing and packet routing across networks.',
        marks: 2,
      },
      {
        id: 'pcs24-q2',
        number: 2,
        question: 'In DBMS ACID properties, what does the letter A stand for?',
        topic: 'DBMS',
        options: ['Availability', 'Atomicity', 'Aggregation', 'Authentication'],
        correctIndex: 1,
        explanation: 'Atomicity ensures a database transaction executes completely or rolls back entirely ("all or nothing").',
        marks: 2,
      },
    ],
  },
  {
    id: 'paper-cs-2023',
    title: 'Sample Computer Fundamentals Paper 2023',
    exam: 'Technical Competitive Exam (Sample)',
    subject: 'Computer Fundamentals',
    year: 2023,
    topic: 'OSI & Transactions',
    durationMinutes: 10,
    isSample: true,
    addedAt: '2025-12-28',
    questions: [
      {
        id: 'pcs23-q1',
        number: 1,
        question: 'Which layer of the OSI model is responsible for logical addressing and routing packets across networks?',
        topic: 'Networking',
        options: ['Network Layer', 'Physical Layer', 'Transport Layer', 'Application Layer'],
        correctIndex: 0,
        explanation: 'Layer 3 (Network Layer) uses IP addresses and routers to forward packets from source to destination network.',
        marks: 2,
      },
    ],
  },
];

export const SAMPLE_SHORTCUTS: ShortcutItem[] = [
  {
    id: 'sc-square-ending-5',
    title: 'Instant Square of Numbers Ending in 5',
    subject: 'Quantitative Aptitude',
    topic: 'Speed Math',
    formula: '(10n + 5)² = n(n + 1) | 25',
    trickSummary: 'Multiply the tens digit by the next consecutive integer, then append 25 to the right.',
    steps: [
      'Separate the trailing digit 5 from the remaining prefix n.',
      'Calculate n × (n + 1).',
      'Append 25 directly to the end of that product.',
    ],
    exampleQuestion: 'Compute 85² mentally.',
    exampleSolution: 'Prefix n = 8. Multiply 8 × 9 = 72. Append 25 → 7,225.',
    timeSaved: 'Saves ~12 seconds',
    isSample: true,
  },
  {
    id: 'sc-base-100-mult',
    title: 'Base-100 Multiplication Trick',
    subject: 'Quantitative Aptitude',
    topic: 'Speed Math',
    formula: '(100 + a)(100 + b) = (100 + a + b) | (a × b)',
    trickSummary: 'Multiply two numbers near 100 using only their small deviations from 100.',
    steps: [
      'Find deviations a and b from 100 (positive if above, negative if below).',
      'Add one number and the other deviation to form the left digits.',
      'Multiply a × b (padded to 2 digits) for the right digits.',
    ],
    exampleQuestion: 'Find 96 × 93.',
    exampleSolution: 'Deviations: -4 and -7. Left: 96 - 7 = 89. Right: (-4)(-7) = 28. Result = 8,928.',
    timeSaved: 'Saves ~18 seconds',
    isSample: true,
  },
  {
    id: 'sc-successive-percent',
    title: 'Net Successive Percentage Formula',
    subject: 'Quantitative Aptitude',
    topic: 'Percentages',
    formula: 'Net % = A + B + (A × B) / 100',
    trickSummary: 'Collapse two consecutive percentage rises or discounts into a single multiplier.',
    steps: [
      'Use + for increases and - for decreases or discounts.',
      'Add A and B directly.',
      'Add (A × B) divided by 100.',
    ],
    exampleQuestion: 'Two successive discounts of 20% and 10% equal what single discount?',
    exampleSolution: '-20 - 10 + (-20 × -10)/100 = -30 + 2 = -28% (28% single discount).',
    timeSaved: 'Saves ~20 seconds',
    isSample: true,
  },
  {
    id: 'sc-two-worker-time',
    title: 'Two-Worker Combined Time Formula',
    subject: 'Quantitative Aptitude',
    topic: 'Time & Work',
    formula: 'T = (A × B) / (A + B)',
    trickSummary: 'Skip fraction addition when two people work together on the same task.',
    steps: [
      'Multiply the individual completion times A and B.',
      'Add the two times A + B.',
      'Divide the product by the sum.',
    ],
    exampleQuestion: 'A takes 12 days and B takes 18 days. How long together?',
    exampleSolution: '(12 × 18) / (12 + 18) = 216 / 30 = 7.2 days.',
    timeSaved: 'Saves ~25 seconds',
    isSample: true,
  },
  {
    id: 'sc-mirror-clock',
    title: 'Clock Mirror-Image Rule',
    subject: 'Logical Reasoning',
    topic: 'Clocks',
    formula: 'Mirror Time = 11:60 - Given Time',
    trickSummary: 'Find the mirror reflection of any analog clock time instantly without drawing.',
    steps: [
      'Write 12:00 as 11:60 (or 23:60 if the time is after 12:00).',
      'Subtract hours from 11 and minutes from 60.',
    ],
    exampleQuestion: 'What is the mirror time of 4:35?',
    exampleSolution: '11:60 - 4:35 = 7:25.',
    timeSaved: 'Saves ~15 seconds',
    isSample: true,
  },
  {
    id: 'sc-kmh-ms',
    title: 'km/h to m/s Instant Converter',
    subject: 'Quantitative Aptitude',
    topic: 'Speed & Distance',
    formula: 'km/h × (5/18) = m/s   |   m/s × (18/5) = km/h',
    trickSummary: 'Memorize multiples of 18 km/h = multiples of 5 m/s for train problems.',
    steps: [
      'Anchor pair: 18 km/h = 5 m/s, 36 = 10, 54 = 15, 72 = 20, 90 = 25.',
      'Scale linearly for any intermediate speed.',
    ],
    exampleQuestion: 'Convert 20 m/s into km/h.',
    exampleSolution: '20 is 4 × 5 m/s → 4 × 18 = 72 km/h.',
    timeSaved: 'Saves ~10 seconds',
    isSample: true,
  },
];

export const SAMPLE_NOTES: ShortNote[] = [
  {
    id: 'note-ratio-prop',
    subject: 'Quantitative Aptitude',
    chapter: 'Chapter 1: Arithmetic',
    topic: 'Ratio, Proportion & Mixtures',
    summary: 'Compact revision notes for equating ratios, alligation diagrams, and repeated replacement problems.',
    definitions: [
      { term: 'Ratio', meaning: 'A comparison of two quantities measured in identical units, written a : b.' },
      { term: 'Proportion', meaning: 'Equality of two ratios (a : b = c : d), where product of extremes equals product of means.' },
      { term: 'Rule of Alligation', meaning: 'Shortcut finding the mixing ratio of cheaper and dearer ingredients to reach a target mean price.' },
    ],
    formulas: [
      'If a : b = c : d  ⇒  a × d = b × c',
      'Mean Proportional of a and b = √(a × b)',
      'Cheaper : Dearer = (Dearer - Mean) : (Mean - Cheaper)',
    ],
    diagram: `   Cheaper (C)        Dearer (D)
         \\              /
          \\            /
             Mean (M)
          /            \\
         /              \\
     (D - M)   :   (M - C)`,
    keyPoints: [
      'Always convert quantities into identical units (e.g., paise vs. rupees) before taking a ratio.',
      'Multiplying or dividing both terms of a ratio by the same nonzero constant leaves it unchanged.',
      'For three-part ratios a:b and b:c, equalize the common term b using LCM.',
    ],
    isSample: true,
  },
  {
    id: 'note-newton-laws',
    subject: 'General Science',
    chapter: 'Chapter 2: Classical Physics',
    topic: 'Force, Work, Energy & Motion',
    summary: 'Essential definitions, conservation equations, and motion graphs for quick physics revision.',
    definitions: [
      { term: 'Inertia', meaning: 'Tendency of a body to resist changes in its state of rest or uniform straight-line motion.' },
      { term: 'Momentum', meaning: 'Product of mass and velocity (p = mv); conserved in isolated collisions.' },
      { term: 'Work', meaning: 'Scalar product of force and displacement along the direction of force (W = F·d·cos θ).' },
    ],
    formulas: [
      'v = u + at',
      's = ut + ½at²',
      'v² = u² + 2as',
      'F = ma   |   W = F·d·cos θ   |   PE = mgh',
    ],
    diagram: `   [ Object (mass m) ]  ─── Force (F) ──▶
         │
         ▼ Gravity (mg)
    Normal Force (N ↑)   (N = mg on flat surface)`,
    keyPoints: [
      'Work done is zero when displacement is perpendicular to force (e.g., circular motion centripetal force).',
      '1 kWh (commercial electricity unit) = 3.6 × 10⁶ Joules.',
      'Speed is scalar (distance/time); velocity is vector (displacement/time).',
    ],
    isSample: true,
  },
  {
    id: 'note-osi-tcp',
    subject: 'Computer Fundamentals',
    chapter: 'Chapter 3: Networking',
    topic: 'OSI Model & Core Protocols',
    summary: 'Layer-by-layer breakdown linking protocols, data units, and hardware devices commonly asked in exams.',
    definitions: [
      { term: 'IP Address', meaning: 'Logical Layer 3 identifier routing packets across interconnected networks.' },
      { term: 'MAC Address', meaning: 'Physical 48-bit Layer 2 hardware address burned onto a network interface card.' },
      { term: 'TCP vs UDP', meaning: 'TCP is connection-oriented and reliable; UDP is connectionless and lower-latency.' },
    ],
    formulas: [
      'IPv4 Address Size = 32 bits (4 octets)',
      'IPv6 Address Size = 128 bits (hexadecimal)',
    ],
    diagram: `   7. Application   (HTTP, DNS, SMTP)  [Data]
   6. Presentation  (SSL/TLS, Encoding)
   5. Session       (Dialog Control)
   4. Transport     (TCP / UDP)        [Segments]
   3. Network       (IP, Routers)      [Packets]
   2. Data Link     (Switch, MAC)      [Frames]
   1. Physical      (Cables, Signals)  [Bits]`,
    keyPoints: [
      'Routers operate at Layer 3; Switches at Layer 2; Hubs/Repeaters at Layer 1.',
      'HTTPS runs on default port 443, HTTP on 80, SSH on 22, DNS on 53.',
      'DHCP automatically assigns IP addresses, subnet masks, and gateways.',
    ],
    isSample: true,
  },
  {
    id: 'note-grammar-rules',
    subject: 'English Language',
    chapter: 'Chapter 1: Grammar Foundations',
    topic: 'Subject-Verb Agreement & Tenses',
    summary: 'High-yield grammar checkpoints for error-spotting and sentence-improvement questions.',
    definitions: [
      { term: 'Collective Noun', meaning: 'Takes a singular verb when acting as one unit, plural when members act individually.' },
      { term: 'Correlative Conjunctions', meaning: 'Pairs like "either…or" and "neither…nor" — verb agrees with the nearest subject.' },
    ],
    formulas: [
      'Each / Every / Neither / Either + singular noun + SINGULAR verb',
      'A number of + plural noun + PLURAL verb',
      'The number of + plural noun + SINGULAR verb',
    ],
    keyPoints: [
      'Use "since" with a starting point in time (since 2022) and "for" with a duration (for 3 years).',
      'Prepositions like "with", "along with", and "as well as" do not change verb agreement from the first subject.',
      'After "did", "does", or "do", always use the base (V1) verb form.',
    ],
    isSample: true,
  },
];

export const DEFAULT_DAILY_GOALS: DailyGoal[] = [
  { id: 'goal-1', label: 'Revise 1 Quantitative Aptitude shortcut', targetMinutes: 20, completed: false },
  { id: 'goal-2', label: 'Attempt 1 previous question paper', targetMinutes: 30, completed: false },
  { id: 'goal-3', label: 'Clarify 2 tough doubts with AI Tutor', targetMinutes: 25, completed: false },
  { id: 'goal-4', label: 'Review bookmarked short notes before sleep', targetMinutes: 15, completed: false },
];

export const DEFAULT_REMINDERS: ReminderItem[] = [
  {
    id: 'rem-1',
    title: 'Sample Data Notice: Replace sample books and papers with your own PDFs anytime.',
    dueLabel: 'Workspace tip',
    read: false,
    kind: 'update',
  },
  {
    id: 'rem-2',
    title: 'Daily revision reminder: Practice 10 repeated questions from Time & Work.',
    dueLabel: 'Today · 6:00 PM',
    read: false,
    kind: 'reminder',
  },
  {
    id: 'rem-3',
    title: 'AI Doubt Clarification supports English, Telugu, handwritten photos, and PDFs.',
    dueLabel: 'Feature tip',
    read: true,
    kind: 'milestone',
  },
];
