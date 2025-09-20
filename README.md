# AI Pet - Virtual Desktop Pet with AI Brain

A virtual pet desktop application with an AI-powered brain that can think, react, and interact with users.

## Features

- **AI-Powered Brain**: Uses OpenAI API or local LLaMA models for decision making
- **Interactive UI**: Pygame-based 2D room with clickable objects
- **Persistent Memory**: RAG-based memory system using ChromaDB and SQLite
- **Dynamic Behavior**: Pet responds to state changes and user interactions
- **Personality System**: Unique traits that influence behavior

## Project Structure

```
ai_pet/
├── core/                  # Core logic modules
│   ├── brain.py          # AI model wrapper (OpenAI/LLaMA)
│   ├── memory.py         # RAG memory system
│   ├── state.py          # Pet state management
│   └── loop.py           # Main game loop
├── ui/                   # User interface
│   ├── main.py           # Pygame UI implementation
│   └── assets/           # Sprites and images
├── config/               # Configuration
│   └── settings.py       # App settings
├── data/                 # Data storage
│   └── pet.db           # SQLite database
└── tests/               # Unit tests
```

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai_pet
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Configure settings:
   - For cloud mode: Set `OPENAI_API_KEY` environment variable
   - For local mode: Download a LLaMA model to `models/` directory

## Usage

Run the application:
```bash
python -m ai_pet.ui.main
```

## Configuration

Edit `config.ini` or modify `ai_pet/config/settings.py`:

- `mode`: "cloud" for OpenAI, "local" for LLaMA
- `openai_api_key`: Your OpenAI API key
- `local_model_path`: Path to local model file
- `tick_rate`: Seconds between brain updates

## Pet Behavior

The pet's brain outputs JSON with:
- `mood`: Current emotional state
- `desire`: What the pet wants to do
- `action`: Specific action to perform
- `location`: Where to move in the room
- `thought`: Internal monologue
- `reply`: Response to user messages

## Development

Run tests:
```bash
python -m pytest ai_pet/tests/
```

## TODO

- [ ] Implement actual OpenAI API integration
- [ ] Add LLaMA.cpp model loading
- [ ] Complete ChromaDB embedding storage
- [ ] Create custom pet sprites
- [ ] Add more interactive objects
- [ ] Implement pet evolution system
- [ ] Add sound effects and music
- [ ] Create configuration GUI

## License

MIT