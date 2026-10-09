import type { Band, Stream, StreamInfo, Subject } from "./types";

export function getBand(classNum: number): Band {
  if (classNum <= 5) return "primary";
  if (classNum <= 8) return "middle";
  if (classNum <= 10) return "secondary";
  return "senior";
}

export const BAND_LABELS: Record<Band, string> = {
  primary: "Primary",
  middle: "Middle",
  secondary: "Secondary",
  senior: "Senior Secondary",
};

export const STREAMS: StreamInfo[] = [
  {
    id: "science",
    name: "Science",
    description: "Physics, Chemistry, Mathematics and Biology.",
    icon: "🔬",
    theme: "science",
  },
  {
    id: "commerce",
    name: "Commerce",
    description: "Accountancy, Business Studies and Economics.",
    icon: "📊",
    theme: "commerce",
  },
  {
    id: "arts",
    name: "Arts / Humanities",
    description: "History, Political Science, Geography, Psychology and more.",
    icon: "🎭",
    theme: "arts",
  },
];

/* ---------------- PRIMARY: Classes 1-5 ---------------- */
const PRIMARY: Subject[] = [
  {
    id: "english",
    name: "English",
    description: "Stories, poems, grammar and vocabulary.",
    theme: "english",
    icon: "📚",
    textbook: "My English Reader / English Practice Book",
    language: "en",
    topics: ["Nouns", "Verbs", "Adjectives", "Simple Sentences", "Rhyming Words", "Story Comprehension"],
  },
  {
    id: "hindi",
    name: "Hindi",
    description: "Varnamala, shabd, vakya and kahaniyan.",
    theme: "hindi",
    icon: "अ",
    textbook: "Bhasha Madhuri / Bhasha Abhyas",
    language: "hi",
    topics: ["वर्णमाला", "मात्राएँ", "संज्ञा", "सर्वनाम", "वाक्य रचना", "कहानी"],
  },
  {
    id: "maths",
    name: "Mathematics",
    description: "Numbers, shapes and everyday problem solving.",
    theme: "math",
    icon: "➗",
    textbook: "General Mathematics",
    language: "en",
    topics: ["Addition and Subtraction", "Multiplication Tables", "Shapes", "Fractions", "Money", "Time and Clocks"],
  },
  {
    id: "evs",
    name: "Environmental Studies / Science",
    description: "Plants, animals, our body and the world around us.",
    theme: "science",
    icon: "🌱",
    textbook: "Living World",
    language: "en",
    topics: ["Parts of a Plant", "Animals and Their Homes", "Our Body", "Water", "Food We Eat", "Seasons"],
  },
  {
    id: "gk",
    name: "General Knowledge",
    description: "Fun facts about India and the world.",
    theme: "general",
    icon: "💡",
    textbook: "Kid Wiz",
    language: "en",
    topics: ["National Symbols", "Famous Monuments", "Continents and Oceans", "Inventions", "Sports", "Festivals of India"],
  },
  {
    id: "arts",
    name: "Arts & Creative Education",
    description: "Drawing, coloring and creative ideas.",
    theme: "arts",
    icon: "🎨",
    textbook: "Step By Step drawing and coloring",
    language: "en",
    topics: ["Primary and Secondary Colours", "Basic Shapes in Drawing", "Drawing Animals", "Patterns", "Warm and Cool Colours"],
  },
  {
    id: "moral",
    name: "Moral Education",
    description: "Values, kindness and good habits.",
    theme: "moral",
    icon: "🌸",
    textbook: "Dharam / Naitik Shiksha",
    language: "en",
    topics: ["Honesty", "Respect for Elders", "Kindness", "Sharing and Caring", "Cleanliness", "Helping Others"],
  },
];

/* ---------------- MIDDLE: Classes 6-8 ---------------- */
const MIDDLE: Subject[] = [
  {
    id: "english",
    name: "English",
    description: "Literature, grammar and writing skills.",
    theme: "english",
    icon: "📚",
    group: "Languages",
    language: "en",
    topics: ["Tenses", "Prepositions", "Letter Writing", "Reading Comprehension", "Poetry Appreciation", "Active and Passive Voice"],
  },
  {
    id: "hindi",
    name: "Hindi",
    description: "Vyakaran, gadya aur padya.",
    theme: "hindi",
    icon: "अ",
    group: "Languages",
    language: "hi",
    topics: ["संधि", "समास", "मुहावरे", "पत्र लेखन", "अनुच्छेद लेखन", "कारक"],
  },
  {
    id: "sanskrit",
    name: "Sanskrit",
    description: "Shabd roop, dhatu roop and shlokas.",
    theme: "sanskrit",
    icon: "ॐ",
    group: "Languages",
    language: "sa",
    topics: ["शब्द रूप", "धातु रूप", "सरल श्लोक", "संख्या (गणना)", "वर्ण परिचय"],
  },
  {
    id: "maths",
    name: "Mathematics",
    description: "Algebra, geometry and number sense.",
    theme: "math",
    icon: "➗",
    textbook: "Mathematics / Math Lab Manual",
    language: "en",
    topics: ["Integers", "Fractions and Decimals", "Ratio and Proportion", "Basic Algebra", "Lines and Angles", "Perimeter and Area"],
  },
  {
    id: "science",
    name: "Science",
    description: "Experiments and explanations across physics, chemistry and biology.",
    theme: "science",
    icon: "🧪",
    textbook: "Integrated Science / Science Lab Manual",
    language: "en",
    topics: ["Food and Nutrition", "Light and Shadows", "Motion and Measurement", "Acids, Bases and Salts", "Cells", "Electricity and Circuits"],
  },
  {
    id: "social",
    name: "Social Science",
    description: "History, Civics and Geography together.",
    theme: "history",
    icon: "🌍",
    textbook: "We and Our World",
    language: "en",
    topics: ["The Mughal Empire", "Ancient Indian Kingdoms", "Our Constitution", "Local Government", "Latitudes and Longitudes", "Natural Resources"],
  },
  {
    id: "gk",
    name: "General Knowledge",
    description: "Current awareness and world facts.",
    theme: "general",
    icon: "💡",
    textbook: "Kid Wiz",
    language: "en",
    topics: ["Famous Scientists", "World Capitals", "Indian States", "Space Exploration", "Sports and Awards"],
  },
  {
    id: "moral",
    name: "Moral Education",
    description: "Character, responsibility and values.",
    theme: "moral",
    icon: "🌸",
    textbook: "Naitik Shiksha",
    language: "en",
    topics: ["Integrity", "Teamwork", "Empathy", "Responsibility", "Respecting Differences"],
  },
  {
    id: "computer",
    name: "Computer",
    description: "How computers work and basic coding thinking.",
    theme: "computer",
    icon: "💻",
    textbook: "Computer Science / Hands-On",
    language: "en",
    topics: ["Parts of a Computer", "Algorithms and Flowcharts", "Introduction to Scratch", "Internet Safety", "Spreadsheets Basics"],
  },
  {
    id: "arts",
    name: "Arts",
    description: "Visual and performing arts.",
    theme: "arts",
    icon: "🎨",
    textbook: "Visual & Performing Arts",
    language: "en",
    topics: ["Elements of Art", "Perspective Drawing", "Folk Art of India", "Rhythm and Beat", "Colour Theory"],
  },
];

/* ---------------- SECONDARY: Classes 9-10 ---------------- */
const SECONDARY: Subject[] = [
  {
    id: "english",
    name: "English Language & Literature",
    description: "Prose, poetry, grammar and writing.",
    theme: "english",
    icon: "📚",
    language: "en",
    topics: ["Reported Speech", "Modals", "Formal Letter Writing", "Poem Analysis", "Notice and Message Writing"],
  },
  {
    id: "hindi-a",
    name: "Hindi – Course A",
    description: "Kshitij, Kritika, Sparsh and Sanchayan.",
    theme: "hindi",
    icon: "अ",
    group: "Hindi",
    language: "hi",
    topics: ["पद परिचय", "रचना के आधार पर वाक्य भेद", "अलंकार", "रस", "अपठित गद्यांश"],
  },
  {
    id: "hindi-b",
    name: "Hindi – Course B",
    description: "Sparsh and Sanchayan with focused grammar.",
    theme: "hindi",
    icon: "अ",
    group: "Hindi",
    language: "hi",
    topics: ["मुहावरे और लोकोक्तियाँ", "विज्ञापन लेखन", "औपचारिक पत्र", "अनुच्छेद लेखन", "कारक"],
  },
  {
    id: "maths",
    name: "Mathematics",
    description: "Algebra, geometry, trigonometry and statistics.",
    theme: "math",
    icon: "➗",
    language: "en",
    topics: ["Real Numbers", "Polynomials", "Linear Equations in Two Variables", "Quadratic Equations", "Triangles", "Introduction to Trigonometry"],
  },
  {
    id: "physics",
    name: "Physics",
    description: "Motion, force, energy, light and electricity.",
    theme: "science",
    icon: "⚛️",
    group: "Science & Technology",
    language: "en",
    topics: ["Newton's Laws of Motion", "Gravitation", "Work, Energy and Power", "Sound", "Light – Reflection and Refraction", "Electricity"],
  },
  {
    id: "chemistry",
    name: "Chemistry",
    description: "Matter, reactions, acids, bases and carbon compounds.",
    theme: "science",
    icon: "⚗️",
    group: "Science & Technology",
    language: "en",
    topics: ["Chemical Reactions and Equations", "Acids, Bases and Salts", "Metals and Non-metals", "Atoms and Molecules", "Carbon and Its Compounds"],
  },
  {
    id: "biology",
    name: "Biology",
    description: "Cells, life processes, heredity and the environment.",
    theme: "science",
    icon: "🧬",
    group: "Science & Technology",
    language: "en",
    topics: ["The Fundamental Unit of Life", "Tissues", "Life Processes", "Control and Coordination", "Heredity", "Our Environment"],
  },
  {
    id: "history",
    name: "History",
    description: "Revolutions, nationalism and the modern world.",
    theme: "history",
    icon: "📜",
    group: "Social Sciences",
    language: "en",
    topics: ["The French Revolution", "Nationalism in India", "The Rise of Nationalism in Europe", "The Making of a Global World", "Print Culture"],
  },
  {
    id: "geography",
    name: "Geography",
    description: "Resources, agriculture, industries and landforms.",
    theme: "geography",
    icon: "🌍",
    group: "Social Sciences",
    language: "en",
    topics: ["Resources and Development", "Water Resources", "Agriculture", "Minerals and Energy Resources", "Climate"],
  },
  {
    id: "civics",
    name: "Democratic Politics / Civics",
    description: "Democracy, institutions and rights.",
    theme: "civics",
    icon: "🏛️",
    group: "Social Sciences",
    language: "en",
    topics: ["What is Democracy?", "Constitutional Design", "Electoral Politics", "Working of Institutions", "Democratic Rights"],
  },
  {
    id: "economics",
    name: "Economics",
    description: "Development, money, credit and globalisation.",
    theme: "economics",
    icon: "📈",
    group: "Social Sciences",
    language: "en",
    topics: ["The Story of Village Palampur", "People as Resource", "Money and Credit", "Globalisation", "Consumer Rights"],
  },
  {
    id: "it",
    name: "Information Technology",
    description: "Digital documentation, spreadsheets and databases.",
    theme: "computer",
    icon: "🖥️",
    group: "Skill Subject / Elective",
    language: "en",
    topics: ["Digital Documentation", "Electronic Spreadsheets", "Database Management", "Web Applications and Security"],
  },
  {
    id: "comp-apps",
    name: "Computer Applications",
    description: "HTML, networking and programming basics.",
    theme: "computer",
    icon: "⌨️",
    group: "Skill Subject / Elective",
    language: "en",
    topics: ["HTML Basics", "Computer Networks", "Internet Services", "Cyber Ethics", "Introduction to Programming"],
  },
];

/* ---------------- SENIOR: Classes 11-12 ---------------- */
const SENIOR_COMMON: Record<string, Subject> = {
  englishCore: {
    id: "english-core",
    name: "English Core",
    description: "Reading, writing and literature.",
    theme: "english",
    icon: "📚",
    language: "en",
    topics: ["Reading Comprehension", "Note Making", "Letter to the Editor", "Article Writing", "Poetry Analysis"],
  },
  economics: {
    id: "economics",
    name: "Economics",
    description: "Microeconomics, macroeconomics and Indian economy.",
    theme: "economics",
    icon: "📈",
    language: "en",
    topics: ["Demand and Supply", "Elasticity of Demand", "National Income", "Money and Banking", "Indian Economic Development"],
  },
  maths: {
    id: "maths",
    name: "Mathematics",
    description: "Calculus, algebra, vectors and probability.",
    theme: "math",
    icon: "➗",
    language: "en",
    topics: ["Sets and Relations", "Limits and Derivatives", "Matrices", "Integrals", "Probability"],
  },
  appliedMaths: {
    id: "applied-maths",
    name: "Applied Mathematics",
    description: "Mathematics applied to real-world situations.",
    theme: "math",
    icon: "🧮",
    language: "en",
    topics: ["Numbers and Quantification", "Linear Programming", "Time Series", "Index Numbers", "Probability Distributions"],
  },
};

const SENIOR_OPTIONAL: Subject[] = [
  {
    id: "pe",
    name: "Physical Education",
    description: "Fitness, sports science and healthy living.",
    theme: "general",
    icon: "🏃",
    group: "Optional / 5th / 6th Subjects",
    language: "en",
    topics: ["Physical Fitness", "Nutrition and Health", "Yoga", "Sports Training", "Olympic Movement"],
  },
  {
    id: "cs",
    name: "Computer Science",
    description: "Python programming, data structures and databases.",
    theme: "computer",
    icon: "💻",
    group: "Optional / 5th / 6th Subjects",
    language: "en",
    topics: ["Python Basics", "Functions", "File Handling", "SQL and Databases", "Stacks and Queues"],
  },
  {
    id: "ip",
    name: "Informatics Practices",
    description: "Python, data handling and databases.",
    theme: "computer",
    icon: "📟",
    group: "Optional / 5th / 6th Subjects",
    language: "en",
    topics: ["Pandas Basics", "Data Visualisation", "MySQL Queries", "Societal Impact of IT"],
  },
  {
    id: "hindi-core",
    name: "Hindi Core",
    description: "Aroh, Vitan and Abhivyakti aur Madhyam.",
    theme: "hindi",
    icon: "अ",
    group: "Optional / 5th / 6th Subjects",
    language: "hi",
    topics: ["अपठित बोध", "रचनात्मक लेखन", "पत्रकारिता लेखन", "काव्य खंड", "गद्य खंड"],
  },
];

const SENIOR_BY_STREAM: Record<Stream, Subject[]> = {
  science: [
    SENIOR_COMMON.englishCore,
    {
      id: "physics",
      name: "Physics",
      description: "Mechanics, electricity, optics and modern physics.",
      theme: "science",
      icon: "⚛️",
      language: "en",
      topics: ["Electric Charges and Fields", "Current Electricity", "Ray Optics", "Laws of Motion", "Thermodynamics"],
    },
    {
      id: "chemistry",
      name: "Chemistry",
      description: "Physical, organic and inorganic chemistry.",
      theme: "science",
      icon: "⚗️",
      language: "en",
      topics: ["Chemical Bonding", "Solutions", "Electrochemistry", "Haloalkanes and Haloarenes", "Chemical Kinetics"],
    },
    SENIOR_COMMON.maths,
    SENIOR_COMMON.appliedMaths,
    {
      id: "biology",
      name: "Biology",
      description: "Genetics, human physiology, ecology and evolution.",
      theme: "science",
      icon: "🧬",
      language: "en",
      topics: ["Cell Cycle and Cell Division", "Human Reproduction", "Molecular Basis of Inheritance", "Evolution", "Ecosystem"],
    },
  ],
  commerce: [
    SENIOR_COMMON.englishCore,
    {
      id: "accountancy",
      name: "Accountancy",
      description: "Journals, ledgers, financial statements and partnerships.",
      theme: "commerce",
      icon: "🧾",
      language: "en",
      topics: ["Journal and Ledger", "Trial Balance", "Financial Statements", "Partnership Accounts", "Depreciation"],
    },
    {
      id: "business",
      name: "Business Studies",
      description: "Management, marketing and business finance.",
      theme: "commerce",
      icon: "💼",
      language: "en",
      topics: ["Nature of Management", "Principles of Management", "Marketing", "Financial Management", "Consumer Protection"],
    },
    SENIOR_COMMON.economics,
    {
      ...SENIOR_COMMON.maths,
      id: "maths",
      name: "Mathematics / Applied Mathematics",
      description: "Choose either as your mathematics subject.",
    },
  ],
  arts: [
    SENIOR_COMMON.englishCore,
    {
      id: "history",
      name: "History",
      description: "Themes in Indian and world history.",
      theme: "history",
      icon: "📜",
      language: "en",
      topics: ["Bricks, Beads and Bones", "Kings and Chronicles", "The Mughal Courts", "Colonialism and the Countryside", "Mahatma Gandhi and the Nationalist Movement"],
    },
    {
      id: "pol-science",
      name: "Political Science",
      description: "Constitution, politics and international relations.",
      theme: "civics",
      icon: "🏛️",
      language: "en",
      topics: ["Constitution: Why and How?", "Rights in the Indian Constitution", "Election and Representation", "Federalism", "The Cold War Era"],
    },
    {
      id: "geography",
      name: "Geography",
      description: "Physical and human geography.",
      theme: "geography",
      icon: "🌍",
      language: "en",
      topics: ["The Origin and Evolution of the Earth", "Landforms", "Climate", "Human Geography", "Transport and Communication"],
    },
    SENIOR_COMMON.economics,
    {
      id: "psychology",
      name: "Psychology",
      description: "Mind, behaviour and human development.",
      theme: "general",
      icon: "🧠",
      language: "en",
      topics: ["What is Psychology?", "Human Development", "Learning", "Memory", "Intelligence and Personality"],
    },
    {
      id: "sociology",
      name: "Sociology",
      description: "Society, culture and social change.",
      theme: "general",
      icon: "👥",
      language: "en",
      topics: ["Introducing Sociology", "Culture and Socialisation", "Social Institutions", "Social Inequality", "Social Change"],
    },
  ],
};

/* ---------------- Lookup helpers ---------------- */
export function isValidClass(classNum: number): boolean {
  return Number.isInteger(classNum) && classNum >= 1 && classNum <= 12;
}

export function isStream(value: string | undefined): value is Stream {
  return value === "science" || value === "commerce" || value === "arts";
}

/**
 * Returns the subjects for a class.
 * For Classes 11-12 a stream is required; without one this returns null.
 */
export function getSubjects(classNum: number, stream?: Stream): Subject[] | null {
  const band = getBand(classNum);
  if (band === "primary") return PRIMARY;
  if (band === "middle") return MIDDLE;
  if (band === "secondary") return SECONDARY;
  if (!stream) return null;
  return [...SENIOR_BY_STREAM[stream], ...SENIOR_OPTIONAL];
}

export function getSubject(
  classNum: number,
  subjectId: string,
  stream?: Stream,
): Subject | undefined {
  return getSubjects(classNum, stream)?.find((s) => s.id === subjectId);
}
