"""Python backend for AI Pet - Pure ChatGPT approach."""

import os
import json
import logging
from typing import Optional, Dict, Any
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AI Pet Backend", version="1.0.0")

# Enable CORS for Electron frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure OpenAI client
from openai import OpenAI

# Initialize OpenAI client with environment variable
import os
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

openai_client = None
try:
    openai_client = OpenAI(api_key=OPENAI_API_KEY)
    print("✅ OpenAI client initialized successfully")
    print(f"🔑 API Key detected: {OPENAI_API_KEY[:8]}...")
except Exception as e:
    print(f"❌ OpenAI client failed: {e}")
    print(f"🔍 Exception type: {type(e)}")
    print(f"🔍 API Key present: {bool(OPENAI_API_KEY)}")
    openai_client = None

class PetState(BaseModel):
    """Pet state model."""
    hunger: float = 50.0
    energy: float = 75.0
    cleanliness: float = 80.0
    happiness: float = 60.0
    location: str = "center"
    mood: str = "content"
    last_action: Optional[str] = None
    time_since_last_action: float = 0.0

class AIRequest(BaseModel):
    """Request to AI for decision."""
    state: PetState
    user_message: Optional[str] = None

class AIResponse(BaseModel):
    """AI decision response."""
    thought: str
    mood: str
    action: str
    location: str
    say: Optional[str] = None
    stat_changes: Dict[str, float] = {}

class FurniturePosition(BaseModel):
    """Furniture position model."""
    x: float
    y: float

class RoomLayout(BaseModel):
    """Room layout with furniture positions."""
    bed: FurniturePosition
    bowl: FurniturePosition
    toy: FurniturePosition

class SimpleBrain:
    """Pure ChatGPT brain - no hardcoded logic."""

    def __init__(self):
        self.has_api_key = bool(openai_client) and bool(OPENAI_API_KEY)
        self.speech_history = []  # Track recent speech to prevent repetition
        logger.info(f"🧠 Brain initialized: {'ChatGPT mode' if self.has_api_key else 'Local fallback'}")
        logger.info(f"🔑 OpenAI client status: {openai_client is not None}")
        logger.info(f"🔑 API key status: {bool(OPENAI_API_KEY)}")

    async def think(self, state: PetState, user_message: Optional[str] = None) -> AIResponse:
        """Send state to ChatGPT and get decision."""

        if not self.has_api_key:
            return self._local_fallback(state, user_message)

        # Build prompt
        prompt = self._build_prompt(state, user_message)

        logger.info("📤 Sending to ChatGPT:")
        logger.info(prompt)

        try:
            response = openai_client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {
                        "role": "system",
                        "content": """You are a virtual pet AI. You receive the current state and respond with JSON for what to do next.

REQUIRED JSON FORMAT:
{
  "thought": "what you're thinking about the situation",
  "mood": "happy/sad/tired/playful/hungry/content/curious",
  "action": "eat/sleep/play/move/idle/lounge",
  "location": "bed/bowl/play_corner/center",
  "say": "what to say to user (or null)",
  "stat_changes": {"hunger": -10, "energy": 5}
}

Be a cute, expressive pet with personality! React to your stats and user messages naturally.
Make stat changes reasonable (-30 to +30 range). Choose locations that make sense for actions."""
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.8,
                max_tokens=200
            )

            ai_text = response.choices[0].message.content
            logger.info("📥 ChatGPT response:")
            logger.info(ai_text)

            # Parse JSON response
            try:
                result = json.loads(ai_text)
                logger.info("✅ Parsed successfully")
                return AIResponse(**result)
            except json.JSONDecodeError as e:
                logger.error(f"❌ JSON parse error: {e}")
                logger.error(f"Raw response: {ai_text}")
                return self._emergency_fallback(state, user_message)

        except Exception as e:
            logger.error(f"❌ ChatGPT API error: {e}")
            return self._emergency_fallback(state, user_message)

    def _build_prompt(self, state: PetState, user_message: Optional[str]) -> str:
        """Build the prompt to send to ChatGPT."""
        state_json = state.model_dump()
        prompt = f"Current pet state: {json.dumps(state_json, indent=2)}"

        if user_message:
            prompt += f'\n\nUser just said: "{user_message}"'

        prompt += '\n\nWhat should the pet do next? Respond with JSON only.'
        return prompt

    def _local_fallback(self, state: PetState, user_message: Optional[str]) -> AIResponse:
        """Simple rule-based fallback when no API key."""
        logger.info("🏠 Using local fallback")

        if state.hunger > 70:
            return AIResponse(
                thought=f"Hunger at {state.hunger:.0f}! Need food badly!",
                mood="hungry",
                action="eat",
                location="bowl",
                say="Feed me please!" if user_message else None,
                stat_changes={"hunger": -25, "happiness": 10}
            )

        if state.energy < 30:
            return AIResponse(
                thought=f"Energy at {state.energy:.0f}... so tired...",
                mood="tired",
                action="sleep",
                location="bed",
                say="*yawns* Sleepy..." if user_message else None,
                stat_changes={"energy": 25, "happiness": 5}
            )

        if state.happiness < 40:
            return AIResponse(
                thought=f"Happiness at {state.happiness:.0f}. Feeling blue...",
                mood="sad",
                action="play",
                location="play_corner",
                say="Cheer me up?" if user_message else None,
                stat_changes={"happiness": 15, "energy": -5}
            )

        # Default lounging
        import random
        lounge_thoughts = [
            "Just vibing... life is good",
            "*stretches* This is nice",
            "Peaceful moment right here",
            "Nothing to worry about"
        ]

        return AIResponse(
            thought=random.choice(lounge_thoughts),
            mood="content",
            action="lounge",
            location="center",
            say="Hi there!" if user_message else None,
            stat_changes={"happiness": 1}
        )

    def _emergency_fallback(self, state: PetState, user_message: Optional[str]) -> AIResponse:
        """Emergency response when everything fails."""
        return AIResponse(
            thought="Something went wrong, but I'm okay!",
            mood="content",
            action="idle",
            location="center",
            say="Woof!" if user_message else None,
            stat_changes={}
        )

# Storage functions
STORAGE_FILE = Path("room_layout.json")

def load_room_layout() -> RoomLayout:
    """Load room layout from storage."""
    if STORAGE_FILE.exists():
        try:
            with open(STORAGE_FILE, 'r') as f:
                data = json.load(f)
                return RoomLayout(**data)
        except Exception as e:
            logger.error(f"Failed to load room layout: {e}")

    # Return default layout if file doesn't exist or fails to load
    return RoomLayout(
        bed=FurniturePosition(x=20, y=70),
        bowl=FurniturePosition(x=80, y=70),
        toy=FurniturePosition(x=50, y=90)
    )

def save_room_layout(layout: RoomLayout):
    """Save room layout to storage."""
    try:
        with open(STORAGE_FILE, 'w') as f:
            json.dump(layout.model_dump(), f, indent=2)
        logger.info("Room layout saved successfully")
    except Exception as e:
        logger.error(f"Failed to save room layout: {e}")

# Global brain instance
brain = SimpleBrain()

@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "message": "AI Pet Backend Running",
        "has_openai_client": bool(openai_client),
        "has_api_key": bool(OPENAI_API_KEY),
        "chatgpt_mode": bool(openai_client) and bool(OPENAI_API_KEY),
        "timestamp": datetime.now().isoformat()
    }

@app.post("/think", response_model=AIResponse)
async def think_endpoint(request: AIRequest):
    """Main AI thinking endpoint."""
    try:
        logger.info(f"🎯 AI request: {request.user_message or 'No user message'}")
        result = await brain.think(request.state, request.user_message)
        logger.info(f"🧠 AI response: {result.thought}")
        return result
    except Exception as e:
        logger.error(f"❌ Think endpoint error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/state")
async def update_state(state: PetState):
    """Receive state updates (for logging/debugging)."""
    logger.info(f"📊 State update: Hunger={state.hunger:.1f}, Energy={state.energy:.1f}")
    return {"status": "received"}

@app.get("/room-layout", response_model=RoomLayout)
async def get_room_layout():
    """Get current room layout."""
    layout = load_room_layout()
    logger.info("📐 Room layout requested")
    return layout

@app.post("/room-layout")
async def save_room_layout_endpoint(layout: RoomLayout):
    """Save room layout."""
    save_room_layout(layout)
    logger.info(f"💾 Room layout saved: bed({layout.bed.x}, {layout.bed.y}), bowl({layout.bowl.x}, {layout.bowl.y}), toy({layout.toy.x}, {layout.toy.y})")
    return {"status": "saved"}

if __name__ == "__main__":
    import uvicorn
    logger.info("🚀 Starting AI Pet Backend...")
    logger.info(f"🔑 OpenAI client: {'✅ Found' if openai_client else '❌ Not found'}")
    logger.info(f"🔑 API Key: {'✅ Found' if OPENAI_API_KEY else '❌ Not found'}")
    logger.info(f"🧠 Mode: {'ChatGPT' if (openai_client and OPENAI_API_KEY) else 'Local fallback'}")
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="info")