const { PythonClient } = require('./python-client');

class SimplePetState {
  constructor() {
    this.hunger = 50.0;
    this.energy = 75.0;
    this.cleanliness = 80.0;
    this.happiness = 60.0;
    this.location = 'center';
    this.mood = 'content';
    this.last_action = null;
    this.time_since_last_action = 0;
  }

  toJSON() {
    return {
      hunger: Math.round(this.hunger * 10) / 10,
      energy: Math.round(this.energy * 10) / 10,
      cleanliness: Math.round(this.cleanliness * 10) / 10,
      happiness: Math.round(this.happiness * 10) / 10,
      location: this.location,
      mood: this.mood,
      last_action: this.last_action,
      time_since_last_action: this.time_since_last_action
    };
  }

  applyStatChanges(changes) {
    Object.entries(changes).forEach(([stat, change]) => {
      if (this.hasOwnProperty(stat) && typeof this[stat] === 'number') {
        this[stat] = Math.max(0, Math.min(100, this[stat] + change));
      }
    });
  }

  naturalDecay(deltaSeconds) {
    // Very slow natural changes
    this.hunger = Math.min(100, this.hunger + deltaSeconds * 0.3);
    this.energy = Math.max(0, this.energy - deltaSeconds * 0.1);
    this.cleanliness = Math.max(0, this.cleanliness - deltaSeconds * 0.05);
    this.time_since_last_action += deltaSeconds;
  }
}

class HybridGameLoop {
  constructor(updateCallback, aiInterval = 3.0) {
    this.pythonClient = new PythonClient();
    this.state = new SimplePetState();
    this.updateCallback = updateCallback;
    this.aiInterval = aiInterval * 1000; // Convert to milliseconds

    this.running = false;
    this.messageQueue = [];
    this.lastAiThink = Date.now();
    this.debugLog = [];
    this.maxDebugLog = 25;
    this.loungeMode = true;

    console.log('🎮 Hybrid game loop initialized (Python backend)');
  }

  async start() {
    if (!this.running) {
      this.running = true;

      // Check Python backend connection
      const connected = await this.pythonClient.checkConnection();
      if (connected) {
        this.logDebug('🐍 Python backend connected!');
      } else {
        this.logDebug('⚠️ Python backend not available - check if running');
      }

      this.logDebug('🎮 Game started!');
      this._loop();
    }
  }

  stop() {
    this.running = false;
    this.logDebug('🛑 Game stopped');
  }

  sendMessage(message) {
    this.messageQueue.push(message);
    this.logDebug(`👤 User: ${message}`);
  }

  forceThink() {
    this.lastAiThink = 0;
    this.logDebug('🧠 Forcing AI to think now...');
  }

  toggleLounge() {
    this.loungeMode = !this.loungeMode;
    this.aiInterval = this.loungeMode ? 5000 : 2000; // 5s vs 2s (for testing)
    this.logDebug(`😌 Lounge mode: ${this.loungeMode ? 'ON' : 'OFF'} - AI frequency: ${this.aiInterval/1000}s`);
  }

  setAiFrequency(seconds) {
    this.aiInterval = seconds * 1000;
    this.logDebug(`⏱️ AI frequency set to ${seconds} seconds`);
  }

  logDebug(message) {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = `[${timestamp}] ${message}`;
    this.debugLog.push(logEntry);

    if (this.debugLog.length > this.maxDebugLog) {
      this.debugLog.shift();
    }

    console.log(logEntry);
  }

  async _loop() {
    if (!this.running) return;

    const currentTime = Date.now();
    const deltaSeconds = (currentTime - this.lastAiThink) / 1000;

    // Natural stat decay
    this.state.naturalDecay(deltaSeconds);

    // Check if we should ask AI
    let shouldThink = false;
    let userMessage = null;

    // User message always triggers AI
    if (this.messageQueue.length > 0) {
      userMessage = this.messageQueue.shift();
      shouldThink = true;
    }

    // Or time interval
    if (currentTime - this.lastAiThink >= this.aiInterval) {
      shouldThink = true;
    }

    if (shouldThink) {
      try {
        // Send state to Python backend
        const gameState = this.state.toJSON();
        const aiResponse = await this.pythonClient.think(gameState, userMessage);

        this.logDebug(`🧠 Thought: ${aiResponse.thought || 'No thought'}`);

        // Apply AI decisions
        if (aiResponse.stat_changes && Object.keys(aiResponse.stat_changes).length > 0) {
          this.state.applyStatChanges(aiResponse.stat_changes);
          const changesStr = Object.entries(aiResponse.stat_changes)
            .map(([k, v]) => `${k}${v >= 0 ? '+' : ''}${v}`)
            .join(', ');
          this.logDebug(`📊 Stats: ${changesStr}`);
        }

        if (aiResponse.location && aiResponse.location !== this.state.location) {
          const oldLocation = this.state.location;
          this.state.location = aiResponse.location;
          this.logDebug(`📍 Moved: ${oldLocation} → ${this.state.location}`);
        }

        if (aiResponse.mood && aiResponse.mood !== this.state.mood) {
          const oldMood = this.state.mood;
          this.state.mood = aiResponse.mood;
          this.logDebug(`😊 Mood: ${oldMood} → ${this.state.mood}`);
        }

        if (aiResponse.action) {
          this.state.last_action = aiResponse.action;
          this.state.time_since_last_action = 0;
        }

        if (aiResponse.say) {
          this.logDebug(`💬 Says: ${aiResponse.say}`);
        }

        // Update Python backend with new state
        await this.pythonClient.updateState(this.state.toJSON());

        // Notify UI
        if (this.updateCallback) {
          this.updateCallback({
            state: this.state.toJSON(),
            ai_response: aiResponse,
            debug_log: [...this.debugLog]
          });
        }

      } catch (error) {
        this.logDebug(`❌ Error: ${error.message}`);
        console.error('AI loop error:', error);
      }

      this.lastAiThink = currentTime;
    }

    // Schedule next loop
    setTimeout(() => this._loop(), 100);
  }

  getCurrentState() {
    return this.state.toJSON();
  }
}

module.exports = { HybridGameLoop, SimplePetState };