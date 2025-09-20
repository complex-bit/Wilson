const axios = require('axios');

class PythonClient {
  constructor(baseUrl = 'http://127.0.0.1:8000') {
    this.baseUrl = baseUrl;
    this.connected = false;
    console.log(`🐍 Python client initialized: ${baseUrl}`);
  }

  async checkConnection() {
    try {
      const response = await axios.get(`${this.baseUrl}/`, { timeout: 3000 });
      this.connected = true;
      console.log('✅ Python backend connected:', response.data.message);
      return true;
    } catch (error) {
      this.connected = false;
      console.error('❌ Python backend not available:', error.message);
      return false;
    }
  }

  async think(state, userMessage = null) {
    if (!this.connected) {
      await this.checkConnection();
    }

    if (!this.connected) {
      throw new Error('Python backend not available');
    }

    try {
      const payload = {
        state: state,
        user_message: userMessage
      };

      console.log('📤 Sending to Python backend:', JSON.stringify(payload, null, 2));

      const response = await axios.post(`${this.baseUrl}/think`, payload, {
        timeout: 15000,
        headers: { 'Content-Type': 'application/json' }
      });

      console.log('📥 Python backend response:', response.data);
      return response.data;

    } catch (error) {
      console.error('❌ Python backend error:', error.message);
      if (error.response) {
        console.error('Response data:', error.response.data);
      }
      throw error;
    }
  }

  async updateState(state) {
    if (!this.connected) return;

    try {
      await axios.post(`${this.baseUrl}/state`, state, { timeout: 5000 });
    } catch (error) {
      console.error('⚠️ State update failed:', error.message);
    }
  }
}

module.exports = { PythonClient };