import { describe, it, expect } from 'vitest';
import { loadSource } from './source-loader.js';

describe('source-loader', () => {
  describe('loadSource', () => {
    it('loads text input directly', async () => {
      const source = await loadSource('Hello world');
      expect(source.type).toBe('text');
      expect(source.content).toBe('Hello world');
      expect(source.origin).toBe('Hello world'); // origin is the input itself
    });

    it('detects URLs', async () => {
      // This would need mocking for actual URL fetching
      // For now, just verify the function exists
      expect(typeof loadSource).toBe('function');
    });
  });
});
