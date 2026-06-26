export class OllamaClient {
  constructor(baseUrl = 'http://127.0.0.1:11434') {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  async ping() {
    const response = await fetch(`${this.baseUrl}/api/tags`);
    return {
      ok: response.ok,
      status: response.status,
      body: response.ok ? await response.json().catch(() => ({})) : null
    };
  }

  async ensureConnected() {
    const result = await this.ping();
    if (!result.ok) {
      throw new Error(`Ollama is not reachable at ${this.baseUrl}. Start Ollama with \`ollama serve\`.`);
    }
    return result;
  }

  async listModels() {
    const response = await fetch(`${this.baseUrl}/api/tags`);
    if (!response.ok) {
      throw new Error(`Ollama tags request failed: ${response.status}`);
    }

    const data = await response.json();
    return (data.models || []).map((model) => model.name);
  }

  async generate({ model, prompt, systemPrompt = '', options = {} }) {
    const response = await fetch(`${this.baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt,
        system: systemPrompt,
        stream: false,
        options
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama generate request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.response || '';
  }

  async chat({ model, messages, systemPrompt = '', options = {} }) {
    const normalizedMessages = messages.map((message) => ({
      role: message.role,
      content: message.content
    }));

    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: normalizedMessages,
        system: systemPrompt,
        stream: false,
        options
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama chat request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.message?.content || '';
  }
}
