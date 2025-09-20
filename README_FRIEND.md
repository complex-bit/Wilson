# AI Pet - Quick Setup for Friends

## 🚀 One-Click Setup

1. **Copy the start script template:**
   ```bash
   cp start-template.sh start.sh
   ```

2. **Edit the API key:**
   ```bash
   nano start.sh
   ```
   Replace `your-openai-api-key-here` with your actual OpenAI API key

3. **Run the AI Pet:**
   ```bash
   ./start.sh
   ```

That's it! The script will:
- ✅ Install all dependencies automatically
- ✅ Start both Python backend and Electron frontend
- ✅ Open the pet window
- ✅ Handle cleanup when you press Ctrl+C

## 📋 Requirements

Make sure you have:
- **Python 3** (any recent version)
- **Node.js** (any recent version)
- **npm** (comes with Node.js)

## 🎮 How to Use

Once running:
- 💬 **Chat**: Type in the text box and press Enter
- 🎯 **Buttons**: Use Feed, Sleep, Play buttons
- 😌 **Lounge Mode**: Toggle for chill behavior
- 🧠 **Force Think**: Make AI decide immediately

The pet will move around, change colors based on mood, and chat with you!

## 🛑 To Stop

Press **Ctrl+C** in the terminal and both servers will stop cleanly.

## 🔧 Troubleshooting

If something doesn't work:
1. Make sure you have Python 3 and Node.js installed
2. Check that your API key is correct
3. Try running `./start.sh` again (it fixes dependencies)

Enjoy your AI pet! 🐾