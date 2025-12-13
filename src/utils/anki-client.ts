import type { FlashCard, AnkiNote, AnkiCreateResult } from '../types.js';

/**
 * Convert our FlashCard type to Anki note format
 */
export function cardToAnkiNote(card: FlashCard, deck: string): AnkiNote {
  return {
    type: 'Cloze',
    deck,
    fields: {
      Text: card.text,
      ...(card.extra ? { Extra: card.extra } : {}),
    },
    tags: card.tags.length > 0 ? card.tags : undefined,
  };
}

/**
 * Convert multiple cards to Anki notes
 */
export function cardsToAnkiNotes(cards: FlashCard[], deck: string): AnkiNote[] {
  return cards.map((card) => cardToAnkiNote(card, deck));
}

/**
 * This module provides type definitions and helpers for Anki MCP operations.
 *
 * The actual MCP calls will be made through the agent pipeline using:
 * - mcp__anki__batch_create_notes for batch creation
 * - mcp__anki__list_decks to get available decks
 * - mcp__anki__batch_preview_notes for preview before creation
 *
 * These are invoked via the Claude Agent SDK's tool system.
 */

export interface BatchCreateParams {
  notes: AnkiNote[];
  stopOnError?: boolean;
  allowDuplicate?: boolean;
}

export interface BatchCreateResponse {
  results: AnkiCreateResult[];
  successCount: number;
  failureCount: number;
}

/**
 * Parse batch create response from MCP
 */
export function parseBatchCreateResponse(response: unknown): BatchCreateResponse {
  // The response from mcp__anki__batch_create_notes
  // We'll parse it based on the actual response structure
  const results: AnkiCreateResult[] = [];
  let successCount = 0;
  let failureCount = 0;

  if (typeof response === 'object' && response !== null) {
    const resp = response as Record<string, unknown>;

    if (Array.isArray(resp.results)) {
      for (const r of resp.results) {
        const result = r as Record<string, unknown>;
        const success = result.success === true || typeof result.noteId === 'number';
        results.push({
          noteId: typeof result.noteId === 'number' ? result.noteId : 0,
          success,
          error: typeof result.error === 'string' ? result.error : undefined,
        });
        if (success) {
          successCount++;
        } else {
          failureCount++;
        }
      }
    }
  }

  return { results, successCount, failureCount };
}
