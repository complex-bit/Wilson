# AI Pet - Python Backend + Electron Frontend

Perfect setup! Python backend handles AI logic, Electron provides the UI.

## 🏗️ Architecture

```
┌─────────────────┐    HTTP API    ┌──────────────────┐
│ Electron UI     │ ◄──────────► │ Python Backend   │
│ (Frontend)      │              │ (ChatGPT AI)     │
│ - Pet display   │              │ - FastAPI        │
│ - User input    │              │ - OpenAI calls   │
│ - Chat UI       │              │ - State logic    │
└─────────────────┘              └──────────────────┘
```

## 🚀 Quick Start

**Terminal 1 - Python Backend:**
```bash
cd python-backend
export OPENAI_API_KEY="your-key-here"
python run.py
```

**Terminal 2 - Electron Frontend:**
```bash
cd electron-ai-pet
./run.sh
```

## 🔥 What Happens

1. **Python Backend** starts on `http://127.0.0.1:8000`
2. **Electron App** connects to Python backend
3. **Game State** sent to Python → **ChatGPT** → **Decision** back to Electron
4. **UI Updates** with new pet behavior

## 📡 API Endpoints

- `GET /` - Health check
- `POST /think` - Send state, get AI decision
- `POST /state` - Update state (logging)

## 📤 Example Request to Python:

```json
POST /think
{
  "state": {
    "hunger": 52.3,
    "energy": 68.5,
    "cleanliness": 75.2,
    "happiness": 61.0,
    "location": "center",
    "mood": "content"
  },
  "user_message": "Good morning!"
}
```

## 📥 Python → ChatGPT → Response:

```json
{
  "thought": "The human is greeting me! I feel pretty good",
  "mood": "happy",
  "action": "idle",
  "location": "center",
  "say": "Good morning! I'm feeling energetic today!",
  "stat_changes": {"happiness": 8}
}
```

## 🎯 Benefits

- ✅ **Python** handles complex AI logic
- ✅ **FastAPI** provides clean HTTP API
- ✅ **Electron** gives native desktop experience
- ✅ **Separation of concerns** - UI vs Logic
- ✅ **Easy debugging** - logs in both terminals
- ✅ **ChatGPT** has full creative control

## 🐛 Debugging

- **Python logs**: See ChatGPT requests/responses
- **Electron logs**: See UI updates and user actions
- **Both connected**: Pet moves and responds in real-time!

Perfect hybrid setup! 🎉