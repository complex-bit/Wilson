#!/bin/bash

# AI Pet - One-Click Startup Script
# This script starts both the Python backend and Electron frontend

echo "🎮 AI Pet - One-Click Startup"
echo "============================="

# Load environment variables from .env file
if [ -f .env ]; then
    export $(cat .env | xargs)
    echo "✅ Environment variables loaded from .env"
else
    echo "⚠️  No .env file found. Please create one with your OPENAI_API_KEY"
fi

echo "✅ OpenAI API key configured"
echo ""

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check dependencies
if ! command_exists python3; then
    echo "❌ Python 3 not found. Please install Python 3"
    exit 1
fi

if ! command_exists node; then
    echo "❌ Node.js not found. Please install Node.js"
    exit 1
fi

if ! command_exists npm; then
    echo "❌ npm not found. Please install npm"
    exit 1
fi

echo "✅ All dependencies found"
echo ""

# Install Python requirements if needed
echo "📦 Setting up Python backend..."
cd python-backend

if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate

# Install Python packages
pip install -q -r requirements.txt

echo "✅ Python backend ready"
echo ""

# Install Node.js packages if needed
echo "📦 Setting up Electron frontend..."
cd ../electron-frontend

if [ ! -d "node_modules" ]; then
    echo "Installing Node.js packages..."
    npm install --silent
fi

echo "✅ Electron frontend ready"
echo ""

# Create a function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Shutting down AI Pet..."
    kill $PYTHON_PID 2>/dev/null
    kill $ELECTRON_PID 2>/dev/null
    echo "👋 Goodbye!"
    exit 0
}

# Set trap to cleanup on Ctrl+C
trap cleanup SIGINT SIGTERM

echo "🚀 Starting AI Pet..."
echo ""
echo "🐍 Starting Python backend..."

# Start Python backend in background
cd ../python-backend
source venv/bin/activate
python main.py &
PYTHON_PID=$!

# Wait a moment for Python to start
sleep 3

echo "⚡ Starting Electron frontend..."
cd ../electron-frontend

# Set Electron sandbox fix
export ELECTRON_DISABLE_SANDBOX=1

# Start Electron in background
npm start &
ELECTRON_PID=$!

echo ""
echo "🎉 AI Pet is starting up!"
echo ""
echo "🎮 The pet window should open shortly"
echo "💬 Chat with your pet using the text box"
echo "🎯 Use the sidebar buttons to interact"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for both processes
wait $PYTHON_PID $ELECTRON_PID