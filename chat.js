#!/usr/bin/env node
import { OllamaClient } from './src/ollama-client.js';
import { PromptBuilder } from './src/prompt-builder.js';
import { ModelRouter } from './src/model-router.js';
import { Orchestrator } from './src/orchestrator.js';

async function main() {
  const prompt = process.argv.slice(2).join(' ').trim();
  if (!prompt) {
    console.log('Usage: node chat.js "your prompt here"');
    process.exit(1);
  }

  const mode = process.env.CHAT_MODE === 'full' ? 'full' : 'fast';
  const ollamaClient = new OllamaClient();
  const promptBuilder = new PromptBuilder();
  const modelRouter = new ModelRouter(ollamaClient);
  const orchestrator = new Orchestrator(ollamaClient, modelRouter, promptBuilder);

  try {
    await ollamaClient.ensureConnected();
    const result = await orchestrator.synthesizeTurboWarpCode(prompt, {
      modelCount: 5,
      helperCount: 1,
      fastMode: mode === 'fast',
      chatMode: true
    });
    console.log('\n=== Final response ===\n');
    console.log(result.code);
    console.log('\n=== Models used ===');
    console.log(result.models.join('\n'));
  } catch (error) {
    console.error('Chat failed:', error.message);
    console.error('Try starting Ollama first with: ollama serve');
    process.exit(1);
  }
}

main();
