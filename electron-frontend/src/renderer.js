const { ipcRenderer } = require('electron');

class PetUI {
  constructor() {
    this.pet = document.getElementById('pet');
    this.petSprite = document.querySelector('.pet-sprite');
    this.thoughtBubble = document.getElementById('thought-bubble');
    this.speechBubble = document.getElementById('speech-bubble');
    this.chatHistory = document.getElementById('chat-history');
    this.chatInput = document.getElementById('chat-input');

    // Room positions (avoiding top 1/3 wall area)
    this.roomPositions = {
      center: { x: 60, y: 60 }, // Percentages - moved up
      bed: { x: 20, y: 50 },    // Below wall area (top 33%)
      bowl: { x: 80, y: 50 },   // Below wall area
      play_corner: { x: 50, y: 80 }  // Bottom area
    };

    this.currentPosition = this.roomPositions.center;
    this.targetPosition = this.roomPositions.center;
    this.moveSpeed = 0.008; // Much slower movement

    this.thoughtTimer = 0;
    this.speechTimer = 0;
    this.loungeMode = true;
    this.editMode = false;

    // Room item states
    this.roomItemStates = {
      food_level: 75,
      bed_cleanliness: 80,
      toy_condition: 90
    };

    // Decoration states
    this.decorations = [];
    this.decorationMode = false;

    this.initializeEventListeners();
    this.startAnimationLoop();
    this.updateRoomItemDisplay(); // Initialize display
    this.loadRoomLayout(); // Load saved furniture positions

    console.log('🎮 Pet UI initialized');
  }

  initializeEventListeners() {
    // Button events - Feed menu toggle
    document.getElementById('feed-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = document.getElementById('feed-menu');
      menu.classList.toggle('show');
    });

    document.getElementById('sleep-btn').addEventListener('click', () => {
      this.sendMessage('Time for bed!');
    });

    document.getElementById('play-btn').addEventListener('click', () => {
      this.sendMessage("Let's play!");
    });

    document.getElementById('think-btn').addEventListener('click', () => {
      ipcRenderer.invoke('force-think');
    });

    document.getElementById('lounge-btn').addEventListener('click', () => {
      ipcRenderer.invoke('toggle-lounge');
    });

    document.getElementById('edit-btn').addEventListener('click', () => {
      this.toggleEditMode();
    });

    // AI frequency slider
    const aiSlider = document.getElementById('ai-frequency-slider');
    const aiValue = document.getElementById('ai-frequency-value');

    aiSlider.addEventListener('input', (e) => {
      const frequency = parseInt(e.target.value);
      aiValue.textContent = `${frequency}s`;
      ipcRenderer.invoke('set-ai-frequency', frequency);
    });

    // Maintenance buttons
    document.getElementById('refill-food-btn').addEventListener('click', () => {
      this.refillFood();
    });

    document.getElementById('clean-bed-btn').addEventListener('click', () => {
      this.cleanBed();
    });

    document.getElementById('fix-toy-btn').addEventListener('click', () => {
      this.fixToy();
    });

    // Feed menu items
    document.querySelectorAll('.menu-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const foodType = e.target.dataset.food;
        this.feedPet(foodType);
        document.getElementById('feed-menu').classList.remove('show');
      });
    });

    // Decoration menu
    document.getElementById('decorate-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = document.getElementById('decoration-items');
      menu.classList.toggle('show');
    });

    document.querySelectorAll('#decoration-items .menu-item').forEach(item => {
      item.addEventListener('click', (e) => {
        const decorationType = e.target.dataset.decoration;
        this.handleDecoration(decorationType);
        document.getElementById('decoration-items').classList.remove('show');
      });
    });

    // Close menus when clicking outside
    document.addEventListener('click', () => {
      document.getElementById('feed-menu').classList.remove('show');
      document.getElementById('decoration-items').classList.remove('show');
    });

    // Chat input
    this.chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && this.chatInput.value.trim()) {
        this.sendMessage(this.chatInput.value.trim());
        this.chatInput.value = '';
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // Ctrl+/ to toggle AI settings
      if (e.ctrlKey && e.key === '/') {
        e.preventDefault();
        const aiSettings = document.getElementById('ai-settings-section');
        aiSettings.classList.toggle('visible');
        console.log('AI settings toggled');
      }
    });

    // Game updates from main process
    ipcRenderer.on('game-update', (event, data) => {
      this.handleGameUpdate(data);
    });
  }

  async sendMessage(message) {
    console.log('💬 Sending message:', message);
    this.addChatEntry('user', message);
    await ipcRenderer.invoke('send-message', message);
  }

  handleGameUpdate(data) {
    console.log('📦 Game update received:', data);

    const { state, ai_response } = data;

    if (state) {
      this.updateStats(state);
      this.updatePetPosition(state.location);
      this.updatePetMood(state.mood);
    }

    if (ai_response) {
      if (ai_response.thought) {
        this.showThought(ai_response.thought);
        this.addChatEntry('thought', ai_response.thought);
      }
      if (ai_response.say) {
        this.showSpeech(ai_response.say);
        this.addChatEntry('pet', ai_response.say);
      }

      // Update room item states based on actions
      if (ai_response.action) {
        this.updateRoomItemStates(ai_response.action);
      }
    }
  }

  updateStats(state) {
    const stats = ['hunger', 'energy', 'cleanliness', 'happiness'];
    const statNames = ['hunger', 'energy', 'clean', 'happy'];

    console.log('📊 Updating stats:', state);

    stats.forEach((stat, index) => {
      const value = state[stat] || 0;
      const statElement = document.querySelector(`.stat-fill.${statNames[index]}`);
      const valueElement = document.querySelectorAll('.stat-value')[index];

      console.log(`Stat ${stat} (${statNames[index]}): ${value}, element found: ${!!statElement}, value element found: ${!!valueElement}`);

      if (statElement) {
        statElement.style.width = `${Math.max(0, Math.min(100, value))}%`;
      }
      if (valueElement) {
        valueElement.textContent = Math.round(value);
      }
    });
  }

  updatePetPosition(location) {
    if (this.roomPositions[location]) {
      let newPosition = { ...this.roomPositions[location] };

      // Ensure pet doesn't go into wall area (top 33%)
      if (newPosition.y < 38) {
        newPosition.y = 38;
      }

      this.targetPosition = newPosition;
      console.log(`🎯 Pet target: ${location} -> ${JSON.stringify(this.targetPosition)}`);
    }
  }

  updatePetMood(mood) {
    // Remove all mood classes
    const moodClasses = ['happy', 'sad', 'tired', 'playful', 'hungry', 'content', 'curious'];
    moodClasses.forEach(cls => this.petSprite.classList.remove(cls));

    // Add current mood class
    if (mood && moodClasses.includes(mood)) {
      this.petSprite.classList.add(mood);
      console.log(`😊 Pet mood: ${mood}`);
    }

    // Update mood display
    this.updateMoodDisplay(mood);
  }

  updateMoodDisplay(mood) {
    const moodEmoji = document.getElementById('mood-emoji');
    const moodText = document.getElementById('mood-text');
    const moodFill = document.getElementById('mood-fill');

    // Retro emoji mapping
    const moodData = {
      'happy': { emoji: '😊', level: 90, text: 'HAPPY' },
      'content': { emoji: '😌', level: 75, text: 'CONTENT' },
      'playful': { emoji: '😄', level: 85, text: 'PLAYFUL' },
      'curious': { emoji: '🤔', level: 70, text: 'CURIOUS' },
      'tired': { emoji: '😴', level: 40, text: 'TIRED' },
      'hungry': { emoji: '😋', level: 30, text: 'HUNGRY' },
      'sad': { emoji: '😢', level: 20, text: 'SAD' }
    };

    const currentMood = moodData[mood] || moodData['content'];

    if (moodEmoji) moodEmoji.textContent = currentMood.emoji;
    if (moodText) moodText.textContent = currentMood.text;
    if (moodFill) moodFill.style.width = `${currentMood.level}%`;
  }

  showThought(thought) {
    this.thoughtBubble.textContent = `💭 ${thought}`;
    this.thoughtBubble.classList.add('show');
    this.thoughtTimer = 6000; // Show for 6 seconds

    this.positionBubble(this.thoughtBubble, -45);
  }

  showSpeech(speech) {
    this.speechBubble.textContent = `💬 ${speech}`;
    this.speechBubble.classList.add('show');
    this.speechTimer = 5000; // Show for 5 seconds

    this.positionBubble(this.speechBubble, -70);
  }

  positionBubble(bubble, offsetY) {
    const petRect = this.pet.getBoundingClientRect();
    const roomRect = document.getElementById('room').getBoundingClientRect();

    bubble.style.left = `${petRect.left - roomRect.left + petRect.width / 2}px`;
    bubble.style.top = `${petRect.top - roomRect.top + offsetY}px`;
    bubble.style.transform = 'translateX(-50%)';
  }

  addChatEntry(type, message) {
    // Only show pet speech in chat history
    if (type !== 'pet') {
      return;
    }

    const timestamp = new Date().toLocaleTimeString();

    const entryDiv = document.createElement('div');
    entryDiv.className = `chat-entry ${type}`;

    const timestampDiv = document.createElement('div');
    timestampDiv.className = 'chat-timestamp';
    timestampDiv.textContent = timestamp;

    const messageDiv = document.createElement('div');
    messageDiv.textContent = message; // Just the message, no "Pet:" prefix

    entryDiv.appendChild(timestampDiv);
    entryDiv.appendChild(messageDiv);

    this.chatHistory.appendChild(entryDiv);

    // Keep only last 20 entries
    const entries = this.chatHistory.children;
    if (entries.length > 20) {
      this.chatHistory.removeChild(entries[0]);
    }

    // Auto-scroll to bottom
    this.chatHistory.scrollTop = this.chatHistory.scrollHeight;
  }

  startAnimationLoop() {
    const animate = () => {
      this.updatePetMovement();
      this.updateBubbleTimers();
      requestAnimationFrame(animate);
    };
    animate();
  }

  updatePetMovement() {
    // Very smooth, slow movement
    const dx = this.targetPosition.x - this.currentPosition.x;
    const dy = this.targetPosition.y - this.currentPosition.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0.5) {
      this.currentPosition.x += dx * this.moveSpeed;
      this.currentPosition.y += dy * this.moveSpeed;

      // Update pet position
      this.pet.style.left = `${this.currentPosition.x}%`;
      this.pet.style.top = `${this.currentPosition.y}%`;

      // Add walking animation when moving
      this.petSprite.classList.add('walking');
    } else {
      // Remove walking animation when stopped
      this.petSprite.classList.remove('walking');

      if (this.loungeMode && Math.random() < 0.0005) {
        // Very occasional tiny random movement when lounging
        const offsetX = (Math.random() - 0.5) * 4; // ±2%
        const offsetY = (Math.random() - 0.5) * 4; // ±2%

        this.targetPosition = {
          x: Math.max(15, Math.min(85, this.currentPosition.x + offsetX)),
          y: Math.max(38, Math.min(95, this.currentPosition.y + offsetY)) // Keep out of wall area (top 33%)
        };
      }
    }
  }

  toggleEditMode() {
    this.editMode = !this.editMode;
    const editBtn = document.getElementById('edit-btn');
    const roomItems = document.querySelectorAll('.room-item');

    if (this.editMode) {
      editBtn.textContent = '✅ Save Layout';
      editBtn.style.background = '#22c55e';

      // Make room items draggable
      roomItems.forEach(item => {
        item.style.cursor = 'move';
        item.style.border = '2px dashed #6366f1';
        item.draggable = true;

        item.addEventListener('dragstart', this.handleDragStart.bind(this));
        item.addEventListener('dragend', this.handleDragEnd.bind(this));
      });

      // Make room droppable
      const room = document.getElementById('room');
      room.addEventListener('dragover', this.handleDragOver.bind(this));
      room.addEventListener('drop', this.handleDrop.bind(this));

    } else {
      editBtn.textContent = '✏️ Edit Mode';
      editBtn.style.background = 'var(--button)';

      // Remove draggable functionality
      roomItems.forEach(item => {
        item.style.cursor = 'default';
        item.style.border = 'none';
        item.draggable = false;

        item.removeEventListener('dragstart', this.handleDragStart.bind(this));
        item.removeEventListener('dragend', this.handleDragEnd.bind(this));
      });

      const room = document.getElementById('room');
      room.removeEventListener('dragover', this.handleDragOver.bind(this));
      room.removeEventListener('drop', this.handleDrop.bind(this));
    }
  }

  handleDragStart(e) {
    e.dataTransfer.setData('text/plain', e.target.id);
    e.target.style.opacity = '0.5';
  }

  handleDragEnd(e) {
    e.target.style.opacity = '1';
  }

  handleDragOver(e) {
    e.preventDefault();
  }

  handleDrop(e) {
    e.preventDefault();
    const dataType = e.dataTransfer.getData('text/plain');

    if (dataType === 'decoration') {
      // Handle decoration drop
      const decoration = document.querySelector('.decoration-item.dragging');
      if (decoration) {
        const roomRect = document.getElementById('room').getBoundingClientRect();
        let x = e.clientX - roomRect.left;
        let y = e.clientY - roomRect.top;

        // Prevent placement in wall area (top 33% of room)
        const wallHeight = roomRect.height * 0.33;
        if (y < wallHeight) {
          y = wallHeight + 20;
        }

        // Keep within bounds
        x = Math.max(30, Math.min(roomRect.width - 30, x));
        y = Math.max(wallHeight + 20, Math.min(roomRect.height - 30, y));

        decoration.style.left = `${x}px`;
        decoration.style.top = `${y}px`;
        decoration.style.transform = 'translate(-50%, -50%)';

        // Update decoration position in array
        const decorationData = this.decorations.find(d => d.element === decoration);
        if (decorationData) {
          decorationData.x = (x / roomRect.width) * 100;
          decorationData.y = (y / roomRect.height) * 100;
        }
      }
    } else {
      // Handle room item drop
      const item = document.getElementById(dataType);
      if (item) {
        const roomRect = document.getElementById('room').getBoundingClientRect();
        let x = e.clientX - roomRect.left;
        let y = e.clientY - roomRect.top;

        // Prevent placement in wall area (top 33% of room)
        const wallHeight = roomRect.height * 0.33;
        if (y < wallHeight) {
          y = wallHeight + 20; // Place just below wall
        }

        // Keep items within bounds
        x = Math.max(50, Math.min(roomRect.width - 50, x));
        y = Math.max(wallHeight + 20, Math.min(roomRect.height - 50, y));

        item.style.position = 'absolute';
        item.style.left = `${x - 30}px`; // Center on cursor
        item.style.top = `${y - 30}px`;

        // Update room positions for the pet AI
        this.updateRoomPosition(dataType, x, y, roomRect);
      }
    }
  }

  updateRoomPosition(itemId, x, y, roomRect) {
    const percentX = (x / roomRect.width) * 100;
    const percentY = (y / roomRect.height) * 100;

    // Update the room positions object
    if (itemId === 'bed') {
      this.roomPositions.bed = { x: percentX, y: percentY };
    } else if (itemId === 'bowl') {
      this.roomPositions.bowl = { x: percentX, y: percentY };
    } else if (itemId === 'toy') {
      this.roomPositions.play_corner = { x: percentX, y: percentY };
    }

    console.log(`Updated ${itemId} position:`, { x: percentX, y: percentY });

    // Save to database
    this.saveRoomLayout();
  }

  updateRoomItemStates(action) {
    // Update item states based on pet actions
    switch (action) {
      case 'eat':
        this.roomItemStates.food_level = Math.max(0, this.roomItemStates.food_level - 15);
        break;
      case 'sleep':
        this.roomItemStates.bed_cleanliness = Math.max(0, this.roomItemStates.bed_cleanliness - 5);
        break;
      case 'play':
        this.roomItemStates.toy_condition = Math.max(0, this.roomItemStates.toy_condition - 3);
        break;
    }

    // Natural decay over time
    this.roomItemStates.food_level = Math.max(0, this.roomItemStates.food_level - 0.1);
    this.roomItemStates.bed_cleanliness = Math.max(0, this.roomItemStates.bed_cleanliness - 0.05);
    this.roomItemStates.toy_condition = Math.max(0, this.roomItemStates.toy_condition - 0.02);

    this.updateRoomItemDisplay();
  }

  updateRoomItemDisplay() {
    // Update food level and bowl appearance
    const foodFill = document.querySelector('.food-level');
    const foodText = document.querySelector('#bowl .status-text');
    const bowlSprite = document.querySelector('.bowl-sprite');

    if (foodFill && foodText && bowlSprite) {
      const foodLevel = this.roomItemStates.food_level;
      foodFill.style.width = `${foodLevel}%`;

      // Remove all bowl classes
      bowlSprite.classList.remove('empty', 'low', 'half');

      if (foodLevel > 70) {
        foodText.textContent = 'Full';
        // Use default full bowl image
      } else if (foodLevel > 40) {
        foodText.textContent = 'Half';
        bowlSprite.classList.add('half');
      } else if (foodLevel > 10) {
        foodText.textContent = 'Low';
        bowlSprite.classList.add('low');
      } else {
        foodText.textContent = 'Empty';
        bowlSprite.classList.add('empty');
      }
    }

    // Update bed cleanliness
    const bedFill = document.querySelector('.bed-cleanliness');
    const bedText = document.querySelector('#bed .status-text');
    if (bedFill && bedText) {
      const cleanliness = this.roomItemStates.bed_cleanliness;
      bedFill.style.width = `${cleanliness}%`;

      if (cleanliness > 80) bedText.textContent = 'Clean';
      else if (cleanliness > 50) bedText.textContent = 'Messy';
      else if (cleanliness > 20) bedText.textContent = 'Dirty';
      else bedText.textContent = 'Filthy';
    }

    // Update toy condition
    const toyFill = document.querySelector('.toy-condition');
    const toyText = document.querySelector('#toy .status-text');
    if (toyFill && toyText) {
      const condition = this.roomItemStates.toy_condition;
      toyFill.style.width = `${condition}%`;

      if (condition > 80) toyText.textContent = 'New';
      else if (condition > 60) toyText.textContent = 'Good';
      else if (condition > 30) toyText.textContent = 'Worn';
      else toyText.textContent = 'Broken';
    }
  }

  refillFood() {
    this.roomItemStates.food_level = 100;
    this.updateRoomItemDisplay();
    this.addChatEntry('user', 'Refilled the food bowl');
    console.log('Food bowl refilled');

    // Ensure bowl shows as full
    const bowlSprite = document.querySelector('.bowl-sprite');
    if (bowlSprite) {
      bowlSprite.classList.remove('empty', 'low', 'half');
    }
  }

  cleanBed() {
    this.roomItemStates.bed_cleanliness = 100;
    this.updateRoomItemDisplay();
    this.addChatEntry('user', 'Cleaned the bed');
    console.log('Bed cleaned');
  }

  fixToy() {
    this.roomItemStates.toy_condition = 100;
    this.updateRoomItemDisplay();
    this.addChatEntry('user', 'Fixed the toy');
    console.log('Toy fixed');
  }

  feedPet(foodType) {
    const foodMessages = {
      kibble: 'Fed the pet some nutritious kibble',
      treats: 'Gave the pet special treats',
      meat: 'Fed the pet fresh meat',
      vegetables: 'Offered the pet some vegetables'
    };

    const message = foodMessages[foodType] || 'Fed the pet';
    this.sendMessage(`I want to feed you ${foodType}!`);
    this.addChatEntry('user', message);
    console.log(`Fed pet: ${foodType}`);
  }

  async loadRoomLayout() {
    try {
      const response = await fetch('http://127.0.0.1:8000/room-layout');
      if (response.ok) {
        const layout = await response.json();

        // Update room positions for pet AI
        this.roomPositions.bed = { x: layout.bed.x, y: layout.bed.y };
        this.roomPositions.bowl = { x: layout.bowl.x, y: layout.bowl.y };
        this.roomPositions.play_corner = { x: layout.toy.x, y: layout.toy.y };

        // Update furniture visual positions
        this.updateFurniturePositions(layout);

        console.log('Room layout loaded from database:', layout);
      }
    } catch (error) {
      console.error('Failed to load room layout:', error);
    }
  }

  updateFurniturePositions(layout) {
    const room = document.getElementById('room');
    const roomRect = room.getBoundingClientRect();

    // Update bed position
    const bed = document.getElementById('bed');
    bed.style.position = 'absolute';
    bed.style.left = `${layout.bed.x}%`;
    bed.style.top = `${layout.bed.y}%`;
    bed.style.transform = 'translate(-50%, -50%)';

    // Update bowl position
    const bowl = document.getElementById('bowl');
    bowl.style.position = 'absolute';
    bowl.style.left = `${layout.bowl.x}%`;
    bowl.style.top = `${layout.bowl.y}%`;
    bowl.style.transform = 'translate(-50%, -50%)';
    bowl.style.right = 'auto'; // Remove conflicting right positioning

    // Update toy position
    const toy = document.getElementById('toy');
    toy.style.position = 'absolute';
    toy.style.left = `${layout.toy.x}%`;
    toy.style.top = `${layout.toy.y}%`;
    toy.style.transform = 'translate(-50%, -50%)';
  }

  async saveRoomLayout() {
    try {
      const layout = {
        bed: { x: this.roomPositions.bed.x, y: this.roomPositions.bed.y },
        bowl: { x: this.roomPositions.bowl.x, y: this.roomPositions.bowl.y },
        toy: { x: this.roomPositions.play_corner.x, y: this.roomPositions.play_corner.y }
      };

      const response = await fetch('http://127.0.0.1:8000/room-layout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(layout)
      });

      if (response.ok) {
        console.log('Room layout saved to database');
        this.addChatEntry('user', 'Furniture arrangement saved');
      }
    } catch (error) {
      console.error('Failed to save room layout:', error);
    }
  }

  handleDecoration(type) {
    if (type === 'clock') {
      this.placeDecoration('clock');
    } else if (type === 'remove') {
      this.removeAllDecorations();
    }
  }

  placeDecoration(type) {
    const room = document.getElementById('room');
    const roomRect = room.getBoundingClientRect();

    // Create decoration element
    const decoration = document.createElement('div');
    decoration.className = `decoration-item ${type}-decoration`;
    decoration.dataset.type = type;

    // Place in a default position (center of room, below wall)
    const x = roomRect.width * 0.5;
    const y = roomRect.height * 0.75;

    decoration.style.left = `${x}px`;
    decoration.style.top = `${y}px`;
    decoration.style.transform = 'translate(-50%, -50%)';

    // Make draggable
    decoration.draggable = true;
    decoration.addEventListener('dragstart', this.handleDecorationDragStart.bind(this));
    decoration.addEventListener('dragend', this.handleDecorationDragEnd.bind(this));

    room.appendChild(decoration);
    this.decorations.push({
      element: decoration,
      type: type,
      x: 50, // percentage
      y: 75  // percentage
    });

    this.addChatEntry('user', `Placed ${type} decoration`);
    console.log(`Placed ${type} decoration`);
  }

  removeAllDecorations() {
    this.decorations.forEach(decoration => {
      if (decoration.element && decoration.element.parentNode) {
        decoration.element.parentNode.removeChild(decoration.element);
      }
    });
    this.decorations = [];
    this.addChatEntry('user', 'Removed all decorations');
    console.log('Removed all decorations');
  }

  handleDecorationDragStart(e) {
    e.target.classList.add('dragging');
    e.dataTransfer.setData('text/plain', 'decoration');
  }

  handleDecorationDragEnd(e) {
    e.target.classList.remove('dragging');
  }

  updateBubbleTimers() {
    // Update thought bubble
    if (this.thoughtTimer > 0) {
      this.thoughtTimer -= 16; // Roughly 60fps
      this.positionBubble(this.thoughtBubble, -45);

      if (this.thoughtTimer <= 0) {
        this.thoughtBubble.classList.remove('show');
      }
    }

    // Update speech bubble
    if (this.speechTimer > 0) {
      this.speechTimer -= 16; // Roughly 60fps
      this.positionBubble(this.speechBubble, -70);

      if (this.speechTimer <= 0) {
        this.speechBubble.classList.remove('show');
      }
    }
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  console.log('🌐 Renderer loaded');
  new PetUI();
});