# AI Pet - ChatGPT Edition

A cross-platform desktop AI pet that sends pure JSON state to ChatGPT and lets it decide everything!

## ✨ How It Works

1. **Pure State**: App sends raw JSON state to ChatGPT
2. **AI Decides**: ChatGPT returns what pet should think/do/say
3. **Apply Response**: App applies the JSON response directly

No complex hardcoded logic - ChatGPT handles all personality and decisions!

## 🚀 Quick Start

```bash
# Easy way
./run.sh

# Manual way
npm install
export OPENAI_API_KEY="your-api-key-here"
npm start
```

## 📤 Example: What Gets Sent to ChatGPT

```json
{
  "hunger": 52.3,
  "energy": 68.5,
  "cleanliness": 75.2,
  "happiness": 61.0,
  "location": "center",
  "mood": "content",
  "last_action": "lounge",
  "time_since_last_action": 127.5
}
```

User says: "Good morning!"

## 📥 ChatGPT Responds

```json
{
  "thought": "The human is greeting me! I feel pretty good right now",
  "mood": "happy",
  "action": "idle",
  "location": "center",
  "say": "Good morning! I'm feeling energetic today!",
  "stat_changes": {"happiness": 8}
}
```

## Building

```bash
# Build for current platform
npm run build

# Create distributables
npm run dist
```

## Controls

- **🍖 Feed Pet**: Triggers feeding behavior
- **🛏️ Send to Bed**: Makes pet sleepy
- **🎾 Play Time**: Initiates play mode
- **🧠 Force AI Think**: Makes AI decide immediately
- **😌 Toggle Lounge Mode**: Switches between active/chill modes
- **Chat Box**: Type messages to interact with pet

## Pet Behavior

The AI pet has different modes:

- **Hungry** (>70 hunger): Seeks food
- **Tired** (<30 energy): Wants to sleep
- **Sad** (<40 happiness): Needs attention
- **Lounge Mode**: Mostly chills with occasional movement

## Console Output

The app logs all AI decisions to console:
```
🧠 AI THOUGHT: Just chillin'... life is peaceful.
📍 Pet moving to: center -> {x: 60, y: 50}
💬 Says: Hello friend!
📊 Stats: hunger+1, happiness+2
```

## File Structure

```
electron-ai-pet/
├── src/
│   ├── main.js          # Main Electron process
│   ├── brain.js         # AI decision logic
│   ├── gameLoop.js      # Game state management
│   ├── index.html       # Main UI
│   ├── styles.css       # Styling
│   └── renderer.js      # Frontend logic
├── package.json         # Dependencies & scripts
└── README.md
```

## API Keys

- Set `OPENAI_API_KEY` environment variable for AI mode
- Without API key, uses local rule-based behavior
- API calls are made to OpenAI GPT-3.5-turbo

## Development

```bash
# Run with DevTools open
npm run dev

# Watch for changes (manual restart needed)
npm start
```

Built with ❤️ using Electron, Node.js, and modern web technologies.