import { OllamaClient } from './ollama-client.js';
import { PromptBuilder } from './prompt-builder.js';
import { ModelRouter } from './model-router.js';
import { Orchestrator } from './orchestrator.js';

export class TurboWarpOllamaExtension {
  constructor() {
    this.ollamaClient = new OllamaClient();
    this.promptBuilder = new PromptBuilder();
    this.modelRouter = new ModelRouter(this.ollamaClient);
    this.orchestrator = new Orchestrator(this.ollamaClient, this.modelRouter, this.promptBuilder);
  }

  async initialize() {
    await this.ollamaClient.ensureConnected();
    await this.modelRouter.refreshAvailableModels();
  }

  async requestCode(userPrompt, options = {}) {
    return this.orchestrator.synthesizeTurboWarpCode(userPrompt, options);
  }
}

export function registerExtension(runtime) {
  const extension = new TurboWarpOllamaExtension();

  return {
    getInfo() {
      return {
        id: 'aiTrubowarpCode',
        name: 'AI TurboWarp Coder',
        blocks: [
          {
            opcode: 'askOllama',
            blockType: Scratch.BlockType.COMMAND,
            text: 'ask Ollama for TurboWarp code [PROMPT]',
            arguments: {
              PROMPT: {
                type: Scratch.ArgumentType.STRING,
                defaultValue: 'make a sprite move with arrow keys'
              }
            }
          }
        ]
      };
    },
    askOllama(args) {
      const prompt = String(args.PROMPT || '');
      return extension.requestCode(prompt).then((result) => {
        console.log('[AI TurboWarp Code]', result);
        return result.code;
      }).catch((error) => {
        console.error('[AI TurboWarp Code]', error);
        return `Error: ${error.message}`;
      });
    }
  };
}
