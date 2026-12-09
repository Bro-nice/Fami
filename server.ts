import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

const VALID_PROPS = [
  "none",
  "book",
  "tea",
  "sketchpad",
  "rattle",
  "bird",
  "blocks",
  "tool",
  "broom",
  "laptop",
  "music",
  "magnifying_glass",
  "gear",
];
const VALID_EMOTIONS = ["happy", "focused", "caring", "excited", "sleepy", "curious"];
const VALID_OBJECTS = [
  "bookshelf",
  "easel",
  "tea_table",
  "forest_window",
  "wall_clock",
  "toy_chest",
  "woven_rug",
];

function fallbackBrainStep(payload: any) {
  const storyTitle = payload?.story?.title || "The Stopped Cuckoo Clock";
  const unfoundObjects: string[] = payload?.unfoundObjects || ["bookshelf", "tea_table", "toy_chest"];
  const pickObj = unfoundObjects[0] || "wall_clock";
  const cluesMap: Record<string, string> = payload?.story?.objectClues || {};
  const clueText = cluesMap[pickObj] || null;

  const scenarios = [
    {
      pair: ["papa", "sibling"],
      storyProgressNote: `Barnaby and Kiki cross-checked ${pickObj.replace("_", " ")} while advancing "${storyTitle}".`,
      beats: [
        {
          speaker: "sibling",
          line: `Barnaby! Look at what I noticed near the ${pickObj.replace("_", " ")}—could that match our puzzle?`,
          thought: "If the pattern repeats every third symbol, Barnaby's book should confirm it!",
          actionNote: "Kiki waves her sketchpad excitedly toward Papa",
          targetObject: pickObj,
        },
        {
          speaker: "papa",
          line: "Good eye, kiddo! Let me check the mechanics against my notes—aha, that narrows it down!",
          thought: "Cross-referencing Kiki's visual sketch with mechanical sequence constraints...",
          actionNote: "Barnaby adjusts his reading glasses and inspects the clue",
          targetObject: pickObj,
        },
      ],
    },
    {
      pair: ["mama", "baby"],
      storyProgressNote: `Amara and Toby teamed up near ${pickObj.replace("_", " ")} during "${storyTitle}".`,
      beats: [
        {
          speaker: "baby",
          line: "Ooh! Shiny! Look Mama, Toby found thing!",
          thought: "Shiny thing goes clink-clink! Show Mama right now!",
          actionNote: "Toby toddles proudly holding up his discovery",
          targetObject: pickObj,
        },
        {
          speaker: "mama",
          line: "Well done, little detective! That fits right into the story puzzle we're solving!",
          thought: "Connecting Toby's sensory find with the emotional rhythm of the room...",
          actionNote: "Amara smiles warmly and notes the clue on her pad",
          targetObject: pickObj,
        },
      ],
    },
  ];

  const chosen = scenarios[Math.floor(Math.random() * scenarios.length)];

  return {
    storyProgressNote: chosen.storyProgressNote,
    discoveredObject: clueText ? pickObj : null,
    discoveredClue: clueText,
    interactionPair: chosen.pair,
    dialogueBeats: chosen.beats,
    brains: {
      papa: {
        thought: `Analyzing "${storyTitle}" variables: eliminating impossible combinations around ${pickObj.replace("_", " ")}.`,
        reasoningSteps: [
          `1. Observe room state & clue gap on ${pickObj.replace("_", " ")}`,
          "2. Cross-reference mechanical order constraints",
          "3. Form hypothesis to share with Kiki & user",
        ],
        goal: `Verify clue logic at ${pickObj.replace("_", " ")}`,
        targetObject: pickObj,
        prop: "magnifying_glass",
        emotion: "focused",
        moodLabel: "Analytical",
        memoryEntry: `Examined ${pickObj.replace("_", " ")} for "${storyTitle}"`,
      },
      mama: {
        thought: "Everyone is thinking hard; keeping tea warm while linking the social clues together.",
        reasoningSteps: [
          "1. Sense team focus & check Toby's safety",
          "2. Synthesize pattern clues between room corners",
          "3. Keep harmony high during puzzle debate",
        ],
        goal: "Connect clues at Tea Table",
        targetObject: "tea_table",
        prop: "tea",
        emotion: "caring",
        moodLabel: "Synthesizing",
        memoryEntry: "Coordinated clues while serving chamomile tea",
      },
      sibling: {
        thought: "Wait—what if we flip the clue upside down?! Wild ideas always break deadlocks!",
        reasoningSteps: [
          "1. Spot visual pattern anomalies on easel",
          "2. Pitch unconventional reversal theory to Barnaby",
          "3. Sketch quick diagram to test it",
        ],
        goal: "Sketch wild hypothesis at Easel",
        targetObject: "easel",
        prop: "sketchpad",
        emotion: "excited",
        moodLabel: "Lateral Leap",
        memoryEntry: "Debated wild puzzle theory with Barnaby",
      },
      baby: {
        thought: "Birds outside go tweet-tweet! Shiny blocks smell like pine wood!",
        reasoningSteps: [
          "1. Notice fluttering motion & bright colors",
          "2. Grab closest interesting object",
          "3. Show Mama or Birdy!",
        ],
        goal: "Explore Toy Chest treasures",
        targetObject: "toy_chest",
        prop: "bird",
        emotion: "curious",
        moodLabel: "Curious",
        memoryEntry: "Found shiny trinket near the toy chest",
      },
    },
  };
}

function fallbackInterpret(command: string, activeStory?: any) {
  const text = (command || "").toLowerCase().trim();

  // Check if user solved the active puzzle!
  let puzzleSolved = false;
  if (activeStory?.solutionKeywords && Array.isArray(activeStory.solutionKeywords)) {
    const matched = activeStory.solutionKeywords.filter((kw: string) => text.includes(kw.toLowerCase()));
    if (matched.length >= Math.min(2, activeStory.solutionKeywords.length)) {
      puzzleSolved = true;
    }
  }

  if (puzzleSolved && activeStory) {
    return {
      taskTitle: `Solved: ${activeStory.title}!`,
      sceneAction: "play",
      primarySpeaker: "papa",
      summary: activeStory.victoryLine,
      companionshipNote: "Incredible teamwork! You and all 4 brains cracked the challenge together!",
      userQuestion: "Ready to pick our next story or let everyone wander in free play?",
      quickReplies: ["Start next mystery", "Have a victory dance", "Finish & Free Play"],
      puzzleSolved: true,
      dialogueBeats: [
        {
          speaker: "papa",
          line: `Eureka! "${activeStory.solutionAnswer}"—your logic clicked every piece into place!`,
          thought: "Verification complete: every constraint satisfies the solution!",
          actionNote: "Barnaby pumps his big turquoise fist in triumph",
        },
        {
          speaker: "mama",
          line: "What a brilliant team effort! Look how happy the forest birds outside are!",
          thought: "Celebrating shared victory and warm teamwork",
          actionNote: "Amara claps joyfully beside the woven rug",
        },
        {
          speaker: "sibling",
          line: "WOOHOO! We make the best mystery-solving squad ever!",
          thought: "Next puzzle is going down even faster!",
          actionNote: "Kiki leaps into the air with sparkles",
        },
        {
          speaker: "baby",
          line: "YAY! Birdy dance! Pip-pip-hooray!",
          thought: "Everyone is jumping so Toby jumps too!",
          actionNote: "Toby shakes his rattle wildly",
        },
      ],
      characters: {
        papa: {
          task: "Celebrating the solved challenge",
          speech: `Eureka! "${activeStory.solutionAnswer}" worked!`,
          thought: "Every deductive step held true.",
          reasoningSteps: ["Validated user's solution", "Confirmed mechanism unlocked"],
          mood: "Triumphant",
          prop: "gear",
          emotion: "excited",
          isTargeted: true,
        },
        mama: {
          task: "Cheering and pouring celebration tea",
          speech: "What a brilliant team effort!",
          thought: "Everyone's strengths came together seamlessly.",
          reasoningSteps: ["Celebrated user insight", "Shared warmth with family"],
          mood: "Overjoyed",
          prop: "tea",
          emotion: "happy",
          isTargeted: true,
        },
        sibling: {
          task: "Doing victory hops across the rug",
          speech: "WOOHOO! Best squad ever!",
          thought: "We crushed that puzzle!",
          reasoningSteps: ["Confirmed visual match", "Celebrated win"],
          mood: "Ecstatic",
          prop: "music",
          emotion: "excited",
          isTargeted: true,
        },
        baby: {
          task: "Shaking rattle in triumph",
          speech: "Pip-pip-hooray!",
          thought: "Party time!",
          reasoningSteps: ["Happy rattle shake"],
          mood: "Giggling",
          prop: "rattle",
          emotion: "excited",
          isTargeted: true,
        },
      },
      soundMood: "cheerful_bounce",
    };
  }

  if (text.includes("sleep") || text.includes("nap") || text.includes("rest")) {
    return {
      taskTitle: "Cozy Forest Nap",
      sceneAction: "sleep",
      primarySpeaker: "mama",
      summary: "All four companions curl onto the woven rug while forest birds sing softly outside.",
      companionshipNote: "Rest peacefully—our 4 minds are drifting into cozy dreams.",
      userQuestion: "Wake everyone up for a puzzle, or keep resting?",
      quickReplies: ["Wake up for a puzzle", "Tell a sleepy riddle", "Finish & Free Play"],
      dialogueBeats: [
        {
          speaker: "mama",
          line: "Gather close on the warm rug, everyone. Listen to the evening birds.",
          thought: "Transitioning room energy to restorative calm",
          actionNote: "Amara tucks everyone in softly",
        },
        {
          speaker: "papa",
          line: "Resting my eyes... wake me if a puzzle gear turns up.",
          thought: "Power-saving mode engaged...",
          actionNote: "Barnaby curls comfortably by the rug",
        },
      ],
      characters: {
        papa: {
          task: "Napping softly on the rug",
          speech: "Zzz... steady dreams...",
          thought: "Dreaming of clockwork gears...",
          reasoningSteps: ["Resting"],
          mood: "Peaceful",
          prop: "none",
          emotion: "sleepy",
          isTargeted: true,
        },
        mama: {
          task: "Listening to night birds outside",
          speech: "Sleep softly, dear.",
          thought: "Calm and safe.",
          reasoningSteps: ["Resting"],
          mood: "Serene",
          prop: "none",
          emotion: "sleepy",
          isTargeted: true,
        },
        sibling: {
          task: "Dozing beside Papa",
          speech: "Yawn... goodnight...",
          thought: "Dreaming of flying crayons...",
          reasoningSteps: ["Resting"],
          mood: "Sleepy",
          prop: "none",
          emotion: "sleepy",
          isTargeted: true,
        },
        baby: {
          task: "Hugging Mr. Birdy asleep",
          speech: "Zzz... pip...",
          thought: "Soft feathers...",
          reasoningSteps: ["Dreaming"],
          mood: "Dreaming",
          prop: "bird",
          emotion: "sleepy",
          isTargeted: true,
        },
      },
      soundMood: "gentle_lullaby",
    };
  }

  const shortTask = command.trim().slice(0, 40) || "Collaborating Together";
  return {
    taskTitle: `Team Mission: ${shortTask}`,
    sceneAction: text.includes("dance") || text.includes("play") ? "play" : "collaborate",
    primarySpeaker: "papa",
    summary: `All 4 brains rush to the center rug to deliberate and tackle "${shortTask}" together with you!`,
    companionshipNote: "Four different minds, one team—tell us your angle!",
    userQuestion: "Here is what each of our 4 brains thinks! How should we proceed?",
    quickReplies: ["Investigate next room clue", "Test Barnaby's theory", "Finish & Free Play"],
    dialogueBeats: [
      {
        speaker: "papa",
        line: `Huddle up! Let's break "${shortTask}" into logical pieces right now!`,
        thought: `Decomposing "${shortTask}" into structured sub-steps...`,
        actionNote: "Barnaby opens his notebook in the center",
      },
      {
        speaker: "mama",
        line: "I'm tracking how every clue connects—what detail stands out to you?",
        thought: "Checking cross-clue patterns and user intent...",
        actionNote: "Amara leans in warmly beside the tea tray",
      },
      {
        speaker: "sibling",
        line: "Wait, let's try a bold creative shortcut too! Who wants to test it?",
        thought: "Generating lateral alternatives in case the obvious path fails!",
        actionNote: "Kiki waves her sketchpad excitedly",
      },
      {
        speaker: "baby",
        line: "Toby bring shiny clue! Halp!",
        thought: "Bringing favorite wooden toy to the team circle!",
        actionNote: "Toby waddles into the middle holding Mr. Birdy",
      },
    ],
    characters: {
      papa: {
        task: `Structuring logic for "${shortTask}"`,
        speech: `Let's break "${shortTask}" into clean logical steps!`,
        thought: "Building a structured action tree...",
        reasoningSteps: ["1. Parse goal", "2. Identify constraints", "3. Align team roles"],
        mood: "Logical",
        prop: "magnifying_glass",
        emotion: "focused",
        isTargeted: true,
      },
      mama: {
        task: "Connecting patterns & checking on you",
        speech: "What detail stands out most to you?",
        thought: "Blending intuition with user feedback...",
        reasoningSteps: ["1. Read emotional tone", "2. Link room clues", "3. Invite user"],
        mood: "Empathetic",
        prop: "tea",
        emotion: "caring",
        isTargeted: true,
      },
      sibling: {
        task: "Sketching creative shortcuts",
        speech: "Let's test a bold creative shortcut!",
        thought: "Flipping assumptions upside down...",
        reasoningSteps: ["1. Brainstorm wild angles", "2. Sketch visual map"],
        mood: "Inventive",
        prop: "sketchpad",
        emotion: "excited",
        isTargeted: true,
      },
      baby: {
        task: "Delivering lucky wooden bird",
        speech: "Toby halp!",
        thought: "Shiny team huddle!",
        reasoningSteps: ["1. Follow big siblings", "2. Share toy"],
        mood: "Eager",
        prop: "bird",
        emotion: "happy",
        isTargeted: true,
      },
    },
    soundMood: "playful_chirps",
  };
}

// 4-Brain Autonomous Thinking & Room-Object Interaction Step
app.post("/api/brains/step", async (req, res) => {
  const { story, discoveredClues, objectStates, recentMemories, currentBrains } = req.body || {};
  const ai = getGeminiClient();

  if (!ai) {
    return res.json(fallbackBrainStep(req.body));
  }

  try {
    const prompt = `You are the multi-agent cognitive simulation engine for 4 DISTINCT, INDEPENDENT AI BRAINS living inside a sunlit woodland studio room:

THE 4 INDEPENDENT BRAINS:
1. Barnaby (papa): Deductive Logic & Mechanical Analysis. Skeptical of wild guesses, loves systematic evidence, books, and clockwork gears.
2. Amara (mama): Pattern Synthesis & Emotional Intelligence. Notices subtle connections between room objects, cares about everyone's wellbeing, brews tea.
3. Kiki (sibling): Lateral Creativity & Rapid Brainstorming. Jumps to bold theories, draws visual maps on her easel, playfully challenges Barnaby.
4. Toby (baby): Sensory Curiosity & Wildcard Intuition. Speaks in cute toddler phrases, notices shiny objects or birds outside the window, accidentally stumbles onto crucial clues!

ACTIVE STORY / PUZZLE IN THE ROOM:
Title: "${story?.title || "The Stopped Cuckoo Clock"}"
Premise: "${story?.premise || ""}"
Goal: "${story?.goal || ""}"
Clues already found: ${JSON.stringify(discoveredClues || [])}
Object Clues available in this story: ${JSON.stringify(story?.objectClues || {})}
Room Objects: ${VALID_OBJECTS.join(", ")}
Recent room memories: ${JSON.stringify(recentMemories || [])}
Previous brain goals: ${JSON.stringify(currentBrains || {})}

YOUR TASK:
Simulate ONE rich autonomous thinking & social interaction cycle where:
- Each of the 4 brains runs its own complex reasoning process (thought + 2-3 crisp reasoningSteps) reacting to the room objects, each other's memories (including if the user recently poked/disturbed one of them!), and the active story/puzzle.
- Pick 2 characters ("interactionPair") who walk up to each other or a room object and have a lively 2-beat cartoon exchange ("dialogueBeats") about the story/puzzle or room objects!
- If an unfound clue exists in "Object Clues" for an object one of them inspects, reveal "discoveredObject" and "discoveredClue" naturally through their discovery! Otherwise set both to null.

VALID PROPS: ${VALID_PROPS.join(", ")}
VALID EMOTIONS: ${VALID_EMOTIONS.join(", ")}
VALID OBJECTS: ${VALID_OBJECTS.join(", ")}

Keep spoken lines crisp and natural for TTS (under 18 words each). Return pure JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            storyProgressNote: { type: Type.STRING },
            discoveredObject: { type: Type.STRING, nullable: true },
            discoveredClue: { type: Type.STRING, nullable: true },
            interactionPair: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            dialogueBeats: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: { type: Type.STRING },
                  line: { type: Type.STRING },
                  thought: { type: Type.STRING },
                  actionNote: { type: Type.STRING },
                  targetObject: { type: Type.STRING },
                },
                required: ["speaker", "line", "thought", "actionNote", "targetObject"],
              },
            },
            brains: {
              type: Type.OBJECT,
              properties: {
                papa: {
                  type: Type.OBJECT,
                  properties: {
                    thought: { type: Type.STRING },
                    reasoningSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    goal: { type: Type.STRING },
                    targetObject: { type: Type.STRING },
                    prop: { type: Type.STRING },
                    emotion: { type: Type.STRING },
                    moodLabel: { type: Type.STRING },
                    memoryEntry: { type: Type.STRING },
                  },
                  required: ["thought", "reasoningSteps", "goal", "targetObject", "prop", "emotion", "moodLabel", "memoryEntry"],
                },
                mama: {
                  type: Type.OBJECT,
                  properties: {
                    thought: { type: Type.STRING },
                    reasoningSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    goal: { type: Type.STRING },
                    targetObject: { type: Type.STRING },
                    prop: { type: Type.STRING },
                    emotion: { type: Type.STRING },
                    moodLabel: { type: Type.STRING },
                    memoryEntry: { type: Type.STRING },
                  },
                  required: ["thought", "reasoningSteps", "goal", "targetObject", "prop", "emotion", "moodLabel", "memoryEntry"],
                },
                sibling: {
                  type: Type.OBJECT,
                  properties: {
                    thought: { type: Type.STRING },
                    reasoningSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    goal: { type: Type.STRING },
                    targetObject: { type: Type.STRING },
                    prop: { type: Type.STRING },
                    emotion: { type: Type.STRING },
                    moodLabel: { type: Type.STRING },
                    memoryEntry: { type: Type.STRING },
                  },
                  required: ["thought", "reasoningSteps", "goal", "targetObject", "prop", "emotion", "moodLabel", "memoryEntry"],
                },
                baby: {
                  type: Type.OBJECT,
                  properties: {
                    thought: { type: Type.STRING },
                    reasoningSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    goal: { type: Type.STRING },
                    targetObject: { type: Type.STRING },
                    prop: { type: Type.STRING },
                    emotion: { type: Type.STRING },
                    moodLabel: { type: Type.STRING },
                    memoryEntry: { type: Type.STRING },
                  },
                  required: ["thought", "reasoningSteps", "goal", "targetObject", "prop", "emotion", "moodLabel", "memoryEntry"],
                },
              },
              required: ["papa", "mama", "sibling", "baby"],
            },
          },
          required: ["storyProgressNote", "interactionPair", "dialogueBeats", "brains"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);
  } catch (err) {
    console.error("4-brain step error, falling back:", err);
    return res.json(fallbackBrainStep(req.body));
  }
});

// Collaborative Team Command & Puzzle Solving Endpoint
app.post("/api/command", async (req, res) => {
  const { command, currentTask, activeStory, discoveredClues } = req.body;

  if (!command || typeof command !== "string" || !command.trim()) {
    return res.json(fallbackInterpret("", activeStory));
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.json(fallbackInterpret(command, activeStory));
  }

  try {
    const prompt = `You are the multi-brain collaborative director for 4 cartoon companions (Barnaby, Amara, Kiki, Toby) in a sunlit forest-edge wooden studio.
Each has their own distinct brain:
- Barnaby (papa): Deductive logic & mechanics
- Amara (mama): Pattern synthesis & warmth
- Kiki (sibling): Lateral creativity & bold leaps
- Toby (baby): Toddler intuition & joyful chaos

ACTIVE STORY / PUZZLE CONTEXT:
${activeStory ? `Title: ${activeStory.title}\nPremise: ${activeStory.premise}\nRiddle: ${activeStory.riddlePrompt}\nExpected Solution Hint: ${activeStory.solutionAnswer}\nClues discovered so far: ${JSON.stringify(discoveredClues || [])}` : "Open free-form collaboration"}
${currentTask ? `Previous active task: "${currentTask}"` : ""}

USER COMMAND / MESSAGE:
"${command}"

INSTRUCTIONS:
1. ALL FOUR characters stop their solo wandering and rush together to the center woven rug to tackle this command/puzzle/story challenge WITH the user!
2. Show each character's distinct thinking process ("thought" + "reasoningSteps") as they react to the user's input from their 4 different minds.
3. If the user is answering or solving the active story/puzzle and their answer matches the core logic of "${activeStory?.solutionAnswer || ""}", set "puzzleSolved": true, "sceneAction": "play", and make all 4 celebrate!
4. Otherwise set "puzzleSolved": false and generate 3-4 lively "dialogueBeats" where they debate, collaborate, and ask the user a sharp, engaging "userQuestion" with 3 clickable "quickReplies".

VALID PROPS: ${VALID_PROPS.join(", ")}
VALID EMOTIONS: ${VALID_EMOTIONS.join(", ")}
VALID sceneAction: "collaborate", "work", "play", "sleep".
Keep spoken dialogue crisp (under 20 words per beat) for natural TTS.`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            taskTitle: { type: Type.STRING },
            sceneAction: { type: Type.STRING },
            primarySpeaker: { type: Type.STRING },
            summary: { type: Type.STRING },
            companionshipNote: { type: Type.STRING },
            userQuestion: { type: Type.STRING },
            quickReplies: { type: Type.ARRAY, items: { type: Type.STRING } },
            puzzleSolved: { type: Type.BOOLEAN },
            dialogueBeats: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: { type: Type.STRING },
                  line: { type: Type.STRING },
                  thought: { type: Type.STRING },
                  actionNote: { type: Type.STRING },
                },
                required: ["speaker", "line", "thought", "actionNote"],
              },
            },
            characters: {
              type: Type.OBJECT,
              properties: {
                papa: {
                  type: Type.OBJECT,
                  properties: {
                    task: { type: Type.STRING },
                    speech: { type: Type.STRING },
                    thought: { type: Type.STRING },
                    reasoningSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    mood: { type: Type.STRING },
                    prop: { type: Type.STRING },
                    emotion: { type: Type.STRING },
                    isTargeted: { type: Type.BOOLEAN },
                  },
                  required: ["task", "speech", "thought", "reasoningSteps", "mood", "prop", "emotion", "isTargeted"],
                },
                mama: {
                  type: Type.OBJECT,
                  properties: {
                    task: { type: Type.STRING },
                    speech: { type: Type.STRING },
                    thought: { type: Type.STRING },
                    reasoningSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    mood: { type: Type.STRING },
                    prop: { type: Type.STRING },
                    emotion: { type: Type.STRING },
                    isTargeted: { type: Type.BOOLEAN },
                  },
                  required: ["task", "speech", "thought", "reasoningSteps", "mood", "prop", "emotion", "isTargeted"],
                },
                sibling: {
                  type: Type.OBJECT,
                  properties: {
                    task: { type: Type.STRING },
                    speech: { type: Type.STRING },
                    thought: { type: Type.STRING },
                    reasoningSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    mood: { type: Type.STRING },
                    prop: { type: Type.STRING },
                    emotion: { type: Type.STRING },
                    isTargeted: { type: Type.BOOLEAN },
                  },
                  required: ["task", "speech", "thought", "reasoningSteps", "mood", "prop", "emotion", "isTargeted"],
                },
                baby: {
                  type: Type.OBJECT,
                  properties: {
                    task: { type: Type.STRING },
                    speech: { type: Type.STRING },
                    thought: { type: Type.STRING },
                    reasoningSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    mood: { type: Type.STRING },
                    prop: { type: Type.STRING },
                    emotion: { type: Type.STRING },
                    isTargeted: { type: Type.BOOLEAN },
                  },
                  required: ["task", "speech", "thought", "reasoningSteps", "mood", "prop", "emotion", "isTargeted"],
                },
              },
              required: ["papa", "mama", "sibling", "baby"],
            },
            soundMood: { type: Type.STRING },
          },
          required: [
            "taskTitle",
            "sceneAction",
            "primarySpeaker",
            "summary",
            "companionshipNote",
            "userQuestion",
            "quickReplies",
            "puzzleSolved",
            "dialogueBeats",
            "characters",
            "soundMood",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    if (!["idle", "collaborate", "work", "play", "sleep"].includes(parsed.sceneAction)) {
      parsed.sceneAction = "collaborate";
    }
    return res.json(parsed);
  } catch (err) {
    console.error("Gemini command error, falling back:", err);
    return res.json(fallbackInterpret(command, activeStory));
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
