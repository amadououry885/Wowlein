export const LANGUAGE_LEARN_PATH = {
  Pulaar: [
    {
      id: "greetings",
      title: "Greetings",
      duration: "2 min",
      situation: "Meeting someone in the morning",
      dialogue: [
        "Jam tan?",
        "Jam tan, a jaraama.",
        "No mbada?",
      ],
      phonetic: "JAM tan / no M-ba-da",
      meaning:
        "Learn to greet politely and ask if someone is doing well. This is the safest opener in daily interactions.",
      culture:
        "Greetings in Pulaar are often longer than in English and show respect before business starts.",
      quiz: [
        {
          id: "greet-1",
          type: "Listen and choose meaning",
          promptAudio: "Jam tan?",
          promptText: "What does this greeting most likely mean?",
          options: ["How are you?", "Where are you going?", "I am tired"],
          answerIndex: 0,
        },
        {
          id: "greet-2",
          type: "Match audio to scenario",
          promptAudio: "No mbada?",
          promptText: "Which situation fits this expression best?",
          options: [
            "Asking someone how they spent the day",
            "Asking for market price",
            "Asking for directions",
          ],
          answerIndex: 0,
        },
      ],
    },
    {
      id: "intro",
      title: "Introducing Yourself",
      duration: "3 min",
      situation: "First conversation with a new friend",
      dialogue: ["Innde am ...", "Mi jooɗii ...", "Mi yiɗi Pulaar."],
      phonetic: "INN-de am / mi YI-di",
      meaning:
        "Share your name, where you are based, and your intention to learn the language.",
      culture:
        "People value humility in introductions. Keep your tone warm and slow.",
      quiz: [
        {
          id: "intro-1",
          type: "Simple translation recognition",
          promptAudio: "Innde am Awa.",
          promptText: "What is the speaker saying?",
          options: ["My name is Awa.", "I am in the market.", "Please repeat."],
          answerIndex: 0,
        },
      ],
    },
    {
      id: "market",
      title: "Market Conversations",
      duration: "3 min",
      situation: "Buying fruit at a local market",
      dialogue: ["Ndee no foti?", "Ko haani.", "A waawi yeftude?"],
      phonetic: "NDEY no fo-ti / yef-TU-de",
      meaning:
        "Ask for price, react, and request a friendlier amount in a respectful way.",
      culture:
        "Bargaining can be social. Friendly tone matters as much as the words.",
      quiz: [
        {
          id: "market-1",
          type: "Situation-based understanding",
          promptAudio: "A waawi yeftude?",
          promptText: "What is the speaker trying to do?",
          options: ["Ask for discount", "Ask for directions", "Offer help"],
          answerIndex: 0,
        },
      ],
    },
  ],
  Malinke: [
    {
      id: "greetings",
      title: "Greetings",
      duration: "2 min",
      situation: "Greeting elders in the neighborhood",
      dialogue: ["I ni ce?", "Tanante.", "Ka kene?"],
      phonetic: "I ni tche / ta-nan-tay",
      meaning:
        "Use respectful greetings and ask about wellbeing before continuing the conversation.",
      culture:
        "Social warmth is expected. A short greeting can feel abrupt.",
      quiz: [
        {
          id: "m-greet-1",
          type: "Listen and choose meaning",
          promptAudio: "I ni ce?",
          promptText: "What is this expression doing?",
          options: ["Greeting politely", "Asking price", "Refusing help"],
          answerIndex: 0,
        },
      ],
    },
    {
      id: "daily",
      title: "Daily Expressions",
      duration: "2 min",
      situation: "Checking on someone during the day",
      dialogue: ["Nse?", "Torosito.", "Abarika."],
      phonetic: "N-say / to-ro-si-to",
      meaning:
        "Practice common short responses used in everyday interactions.",
      culture:
        "Daily expressions are fast and often repeated to show connection.",
      quiz: [
        {
          id: "m-daily-1",
          type: "Match audio to scenario",
          promptAudio: "Abarika.",
          promptText: "What does this best represent?",
          options: ["Expressing thanks", "Saying goodbye forever", "Calling someone"],
          answerIndex: 0,
        },
      ],
    },
    {
      id: "directions",
      title: "Asking for Directions",
      duration: "3 min",
      situation: "Finding the bus station",
      dialogue: ["Sotoma be min?", "N taa jiraa.", "A ni baara."],
      phonetic: "so-to-ma be min",
      meaning:
        "Ask where a place is and understand simple directional responses.",
      culture:
        "People may answer with landmarks rather than street names.",
      quiz: [
        {
          id: "m-dir-1",
          type: "Simple translation recognition",
          promptAudio: "Sotoma be min?",
          promptText: "Choose the best meaning.",
          options: ["Where is the station?", "What is your name?", "I am hungry"],
          answerIndex: 0,
        },
      ],
    },
  ],
  Soussou: [
    {
      id: "greetings",
      title: "Greetings",
      duration: "2 min",
      situation: "Starting a conversation in the street",
      dialogue: ["I ni sogoma?", "N bara.", "I ni wali?"],
      phonetic: "i ni so-go-ma",
      meaning:
        "Morning and daily greeting patterns used across ages.",
      culture:
        "Saying hello well is often the key to a positive conversation.",
      quiz: [
        {
          id: "s-greet-1",
          type: "Listen and choose meaning",
          promptAudio: "I ni sogoma?",
          promptText: "What is the speaker likely asking?",
          options: ["Good morning, how are you?", "What is the price?", "Can you help me carry this?"],
          answerIndex: 0,
        },
      ],
    },
    {
      id: "market",
      title: "Market Conversations",
      duration: "3 min",
      situation: "Buying food from a stall",
      dialogue: ["Naxan mun?", "Wama xeri.", "I tan fanma?"],
      phonetic: "na-khan mun",
      meaning:
        "Handle short transaction language confidently.",
      culture:
        "Politeness before negotiation is highly appreciated.",
      quiz: [
        {
          id: "s-market-1",
          type: "Situation-based understanding",
          promptAudio: "Naxan mun?",
          promptText: "This expression is mainly used to:",
          options: ["Ask the price", "Offer payment", "Ask for directions"],
          answerIndex: 0,
        },
      ],
    },
  ],
  French: [
    {
      id: "daily",
      title: "Daily Expressions",
      duration: "2 min",
      situation: "Short interactions with neighbors",
      dialogue: ["Bonjour, ca va?", "Ca va bien.", "A plus tard."],
      phonetic: "bon-zhoor sa va",
      meaning: "Practice practical expressions that appear in everyday speech.",
      culture: "Tone and warmth shape how friendly your French sounds.",
      quiz: [
        {
          id: "f-1",
          type: "Simple translation recognition",
          promptAudio: "A plus tard.",
          promptText: "What does this mean?",
          options: ["See you later", "I am late", "Please sit"],
          answerIndex: 0,
        },
      ],
    },
  ],
  English: [
    {
      id: "intro",
      title: "Introducing Yourself",
      duration: "2 min",
      situation: "Meeting someone for the first time",
      dialogue: ["Hi, my name is...", "I am learning with Wowlein.", "Nice to meet you."],
      phonetic: "nai-tuh meet yoo",
      meaning: "Build confidence with a natural first introduction.",
      culture: "Simple and clear delivery is often preferred.",
      quiz: [
        {
          id: "e-1",
          type: "Listen and choose meaning",
          promptAudio: "Nice to meet you.",
          promptText: "What is the intent?",
          options: ["Polite social greeting", "Asking for money", "Ending a disagreement"],
          answerIndex: 0,
        },
      ],
    },
  ],
};

export function getLearnModulesForLanguage(language) {
  if (!language) {
    return [];
  }
  return LANGUAGE_LEARN_PATH[language] || [];
}
