// Pre-written SAMPLE content for Demo Mode.
// None of this comes from the AI. The demo screens label it clearly as "Sample".

export const DEMO_PATH = {
  classNum: 8,
  subject: "Science",
  topic: "Photosynthesis",
};

export const DEMO_LESSON = {
  title: "Photosynthesis in 30 seconds",
  paragraphs: [
    "Plants make their own food using sunlight. This process is called photosynthesis.",
    "Leaves take in carbon dioxide from the air through tiny holes called stomata. Roots take in water from the soil.",
    "Chlorophyll, the green pigment inside chloroplasts, captures sunlight. The plant uses that energy to turn carbon dioxide and water into glucose (food) and oxygen.",
  ],
  equation: "Carbon dioxide + Water + Sunlight → Glucose + Oxygen",
};

export interface DemoQuestion {
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
}

export const DEMO_QUIZ: DemoQuestion[] = [
  {
    prompt: "Which gas do plants take in for photosynthesis?",
    options: ["Oxygen", "Carbon dioxide", "Nitrogen"],
    correct: 1,
    explanation: "Plants take in carbon dioxide through their stomata and use it to make glucose.",
  },
  {
    prompt: "Which green pigment captures sunlight in a leaf?",
    options: ["Chlorophyll", "Haemoglobin", "Melanin"],
    correct: 0,
    explanation: "Chlorophyll, found in chloroplasts, absorbs sunlight so the plant can make food.",
  },
  {
    prompt: "What does a plant make during photosynthesis?",
    options: ["Glucose and oxygen", "Only water", "Carbon dioxide and salt"],
    correct: 0,
    explanation: "The plant makes glucose for food and releases oxygen into the air.",
  },
];

export const DEMO_AI_SUGGESTIONS = [
  "Why are leaves green?",
  "Explain photosynthesis like I am in Class 5",
  "What would happen to a plant kept in the dark?",
];
