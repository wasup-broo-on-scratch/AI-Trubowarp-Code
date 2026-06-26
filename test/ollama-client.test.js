import test from 'node:test';
import assert from 'node:assert/strict';
import { OllamaClient } from '../src/ollama-client.js';

test('ollama client can ping the local server endpoint', async () => {
  const client = new OllamaClient('http://127.0.0.1:11434');
  const originalFetch = global.fetch;

  global.fetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ models: [] })
  });

  try {
    const response = await client.ping();
    assert.equal(response.ok, true);
  } finally {
    global.fetch = originalFetch;
  }
});
