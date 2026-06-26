# AI-Trubowarp-Code

This repository contains a minimal Ollama-backed TurboWarp extension scaffold. The TurboWarp JavaScript entry point delegates to separate modules for:

- Ollama API access
- model selection
- prompt construction
- multi-model synthesis

## What it does

The extension is designed to:

1. Ask Ollama for available models
2. Pick strong models such as DeepSeek, Claude-style models when available, Qwen Coder, Llama 3.1, and other local models you have installed
3. Ask one model to draft a TurboWarp/Scratch-style answer
4. Ask one or two helper models to critique and refine the draft
5. Return a synthesized answer to the TurboWarp extension block

## Setup

1. Install Ollama and pull your preferred models, for example:
   - `ollama pull deepseek-r1:14b`
   - `ollama pull qwen2.5-coder:32b`
   - `ollama pull llama3.1:70b`
   - `ollama pull llama3.2:3b`
2. Start Ollama locally:
   - `ollama serve`
3. Make sure the extension can reach the local Ollama endpoint at `http://127.0.0.1:11434`
4. Run the test suite:
   - `npm test`
5. Chat with the multi-model orchestration:
   - `npm run chat -- "make a sprite move with arrow keys"`
   - `npm run chat:full -- "explain how to make a platformer"`

## Files

- [src/ollama-client.js](src/ollama-client.js) — low-level Ollama HTTP client
- [src/model-router.js](src/model-router.js) — selects the best available models
- [src/prompt-builder.js](src/prompt-builder.js) — builds the draft, critique, and synthesis prompts
- [src/orchestrator.js](src/orchestrator.js) — coordinates the multi-model synthesis flow
- [src/turbowarp-extension.js](src/turbowarp-extension.js) — the TurboWarp-facing entry point that delegates work to the other modules

## Notes

The TurboWarp-side file stays thin on purpose. It tells the other modules what to do instead of carrying the full generation logic itself.
