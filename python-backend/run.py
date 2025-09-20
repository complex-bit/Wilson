#!/usr/bin/env python3
"""Run the AI Pet Python backend."""

import os
import subprocess
import sys
from pathlib import Path

def check_requirements():
    """Check if requirements are installed."""
    try:
        import fastapi
        import uvicorn
        import openai
        print("✅ All requirements satisfied")
        return True
    except ImportError as e:
        print(f"❌ Missing requirement: {e}")
        return False

def install_requirements():
    """Install requirements."""
    print("📦 Installing requirements...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])

def main():
    """Main entry point."""
    print("🐍 AI Pet Python Backend")
    print("=" * 30)

    # Check/install requirements
    if not check_requirements():
        install_requirements()

    # Check API key
    api_key = os.getenv("OPENAI_API_KEY")
    if api_key:
        print("✅ OPENAI_API_KEY found - using ChatGPT mode")
    else:
        print("⚠️  No OPENAI_API_KEY found - using local fallback mode")
        print("💡 Set API key with: export OPENAI_API_KEY='your-key-here'")

    print("\n🚀 Starting FastAPI server on http://127.0.0.1:8000")
    print("📡 Endpoints:")
    print("  GET  /     - Health check")
    print("  POST /think - AI decision making")
    print("  POST /state - State updates")
    print("\n🎮 Start the Electron app in another terminal!")
    print("-" * 50)

    # Run the server
    os.system("python main.py")

if __name__ == "__main__":
    main()