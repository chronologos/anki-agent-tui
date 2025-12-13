import type { FlashCard, AnkiNote, AnkiCreateResult } from '../types.js';

const ANKI_CONNECT_URL = 'http://127.0.0.1:8765';

/**
 * AnkiConnect client - direct HTTP calls to Anki
 * Requires AnkiConnect addon installed in Anki
 */
class AnkiConnectClient {
  private async invoke<T>(action: string, params?: Record<string, unknown>): Promise<T> {
    const response = await fetch(ANKI_CONNECT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        version: 6,
        params,
      }),
    });

    if (!response.ok) {
      throw new Error(`AnkiConnect error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as { error: string | null; result: T };

    if (data.error) {
      throw new Error(`AnkiConnect: ${data.error}`);
    }

    return data.result;
  }

  /**
   * Test connection to AnkiConnect
   */
  async ping(): Promise<boolean> {
    try {
      await this.invoke<number>('version');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * List all available decks
   */
  async listDecks(): Promise<string[]> {
    return this.invoke<string[]>('deckNames');
  }

  /**
   * Create a deck if it doesn't exist
   */
  async createDeck(name: string): Promise<number> {
    return this.invoke<number>('createDeck', { deck: name });
  }

  /**
   * Add multiple notes in batch
   */
  async addNotes(notes: AnkiNote[]): Promise<(number | null)[]> {
    const ankiNotes = notes.map((note) => ({
      deckName: note.deck,
      modelName: note.type,
      fields: note.fields,
      tags: note.tags ?? [],
      options: {
        allowDuplicate: false,
        duplicateScope: 'deck',
      },
    }));

    return this.invoke<(number | null)[]>('addNotes', { notes: ankiNotes });
  }
}

// Singleton instance
export const ankiClient = new AnkiConnectClient();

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

export interface BatchCreateResponse {
  results: AnkiCreateResult[];
  successCount: number;
  failureCount: number;
}

/**
 * Export approved cards to Anki
 */
export async function exportCardsToAnki(
  cards: FlashCard[],
  deck: string,
  onProgress?: (message: string) => void
): Promise<BatchCreateResponse> {
  onProgress?.(`Connecting to Anki...`);

  // Test connection
  const connected = await ankiClient.ping();
  if (!connected) {
    throw new Error('Cannot connect to Anki. Make sure Anki is running with AnkiConnect addon installed.');
  }

  // Ensure deck exists
  onProgress?.(`Creating deck "${deck}" if needed...`);
  await ankiClient.createDeck(deck);

  // Convert cards to Anki notes
  const notes = cardsToAnkiNotes(cards, deck);

  onProgress?.(`Creating ${notes.length} notes...`);
  const noteIds = await ankiClient.addNotes(notes);

  // Process results
  const results: AnkiCreateResult[] = noteIds.map((id, _i) => ({
    noteId: id ?? 0,
    success: id !== null,
    error: id === null ? 'Failed to create note (possibly duplicate)' : undefined,
  }));

  const successCount = results.filter((r) => r.success).length;
  const failureCount = results.length - successCount;

  onProgress?.(`Created ${successCount} notes, ${failureCount} failed`);

  return { results, successCount, failureCount };
}
