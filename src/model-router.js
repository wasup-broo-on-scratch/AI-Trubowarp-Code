const DEFAULT_MODELS = [
  'deepseek-r1:1.5b',
  'qwen2.5-coder:3b',
  'llama3.2:3b',
  'mistral:7b',
  'phi3:mini'
];

export class ModelRouter {
  constructor(ollamaClient, preferredModels = []) {
    this.ollamaClient = ollamaClient;
    this.preferredModels = preferredModels;
    this.availableModels = [];
  }

  async refreshAvailableModels() {
    this.availableModels = await this.ollamaClient.listModels();
    return this.availableModels;
  }

  async selectModels(count = 2) {
    if (this.availableModels.length === 0) {
      await this.refreshAvailableModels();
    }

    const preferred = (this.preferredModels.length ? this.preferredModels : DEFAULT_MODELS)
      .filter((name) => this.availableModels.includes(name));

    const selected = [];
    for (const name of preferred) {
      if (!selected.includes(name)) {
        selected.push(name);
      }
      if (selected.length >= count) {
        return selected;
      }
    }

    for (const name of this.availableModels) {
      if (!selected.includes(name)) {
        selected.push(name);
      }
      if (selected.length >= count) {
        return selected;
      }
    }

    return selected;
  }
}
