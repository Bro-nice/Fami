# Fami — Monster Family Studio

### A little family. A living world. A thousand tiny stories.

**Fami** is an interactive cartoon family that lives on your screen. Meet a curious little family, explore their world, solve mysteries together, and watch their personalities unfold through AI-powered conversations and independent thinking.

It isn't just something to watch. It's a little world to spend time in.

## What Makes Fami Special?

- **Living Characters** — Meet four unique family members, each with their own personality, thoughts, memories, and behaviour.
- **AI-Powered Brains** — Characters independently observe, reason, explore, and share discoveries.
- **Interactive Mysteries** — Investigate objects, collect clues, solve riddles, and unlock story rewards.
- **Character Voices** — Listen to the family speak with distinct AI-generated voices.
- **Quiet Co-Work** — Switch to focus mode and work alongside your little companions.
- **Daily Riddles** — Take on a daily challenge and build your solving streak.
- **A Persistent World** — Your progress, collected items, character memories, and preferences are saved between visits.
- **Ambient Sounds** — Enjoy a cozy atmosphere with customizable sound settings.

## Meet the Family

| Character | Personality |
|---|---|
| Barnaby | Analytical, logical, and evidence-driven |
| Amara | Caring, attentive, and emotionally intelligent |
| Kiki | Creative, energetic, and full of bold ideas |
| Toby | Curious, playful, and wonderfully unpredictable |

## Two Ways to Experience Fami

**Story Mode** — Explore the studio, investigate mysteries, discover clues, interact with characters, and solve puzzles together.

**Co-Work Mode** — Set a 15- or 25-minute focus session and let your little family keep you company while you work.

## Tech Stack

- React 19 + TypeScript
- Vite
- Tailwind CSS
- Node.js + Express
- Google Gemini API
- Motion
- Lucide Icons

## Getting Started

### Requirements
- Node.js
- npm
- A Gemini API key for live AI features

### Installation

```bash
git clone https://github.com/Bro-nice/Fami.git
cd Fami
npm install
```

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=http://localhost:3000
```

Start the development server:

```bash
npm run dev
```

Open **http://localhost:3000**.

### Production Build

```bash
npm run build
npm start
```

### Type Checking

```bash
npm run lint
```

## AI & Offline Behaviour

Fami uses Google's Gemini API for AI-powered character interactions, reasoning, and speech generation.

When the backend is unavailable or AI quota limits are reached, supported interactions can fall back to locally generated responses, allowing the experience to continue in a limited offline mode.

## Project Structure

```text
Fami/
├── public/             # Static assets
├── server/             # Backend logic and security
├── src/
│   ├── components/     # Interactive UI components
│   ├── data/           # Stories, puzzles, and game data
│   ├── utils/          # Audio, voice, memory, and sharing
│   ├── App.tsx         # Main application
│   └── types.ts        # Type definitions
├── tests/              # Tests
├── server.ts           # Express server
├── package.json
└── vite.config.ts
```

## Contributing

Ideas, improvements, and contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request.

## Project Status

**Version 0.1** — An evolving interactive experience. Features and behaviour may change as development continues.

---

### A small world with a big personality.

**Built with curiosity by [Aarogya Parajuli](https://github.com/Bro-nice).**

[Explore Fami on GitHub](https://github.com/Bro-nice/Fami)
