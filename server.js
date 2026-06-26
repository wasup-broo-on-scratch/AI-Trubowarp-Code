import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OllamaClient } from './src/ollama-client.js';
import { PromptBuilder } from './src/prompt-builder.js';
import { ModelRouter } from './src/model-router.js';
import { Orchestrator } from './src/orchestrator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createServer() {
  const ollamaClient = new OllamaClient(process.env.OLLAMA_URL || 'http://127.0.0.1:11434');
  const promptBuilder = new PromptBuilder();
  const modelRouter = new ModelRouter(ollamaClient);
  const orchestrator = new Orchestrator(ollamaClient, modelRouter, promptBuilder);

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && url.pathname === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, service: 'ai-trubowarp-code' }));
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/generate') {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', async () => {
        try {
          const { prompt, fastMode = false } = JSON.parse(body || '{}');
          if (!prompt || typeof prompt !== 'string') {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'prompt is required' }));
            return;
          }

          await ollamaClient.ensureConnected();
          const result = await orchestrator.synthesizeTurboWarpCode(prompt, {
            modelCount: 5,
            fastMode,
            chatMode: true
          });

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ result }));
        } catch (error) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: error.message }));
        }
      });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/') {
      try {
        const html = await readFile(path.join(__dirname, 'index.html'), 'utf8');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(html);
      } catch (error) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
      }
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not found' }));
  });

  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  const server = createServer();
  server.listen(port, () => {
    console.log(`AI TurboWarp server running on http://127.0.0.1:${port}`);
  });
}
