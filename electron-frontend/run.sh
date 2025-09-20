#!/bin/bash

echo "🎮 AI Pet - ChatGPT Edition"
echo "=========================="

# Check if node modules exist
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check for API key
if [ -z "$OPENAI_API_KEY" ]; then
    echo "⚠️  No OPENAI_API_KEY found - using local fallback mode"
    echo "💡 Set API key with: export OPENAI_API_KEY='your-key-here'"
else
    echo "✅ OPENAI_API_KEY found - using ChatGPT mode"
fi

echo "🚀 Starting AI Pet..."
echo ""
echo "Controls:"
echo "- Feed, Sleep, Play buttons in sidebar"
echo "- Type in chat box to talk to pet"
echo "- Watch console for ChatGPT prompts/responses"
echo ""

# Fix Electron sandbox issue
export ELECTRON_DISABLE_SANDBOX=1

npm start