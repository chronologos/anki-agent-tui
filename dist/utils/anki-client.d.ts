import type { FlashCard, AnkiNote, AnkiCreateResult } from '../types.js';
/**
 * AnkiConnect client - direct HTTP calls to Anki
 * Requires AnkiConnect addon installed in Anki
 */
declare class AnkiConnectClient {
    private invoke;
    /**
     * Test connection to AnkiConnect
     */
    ping(): Promise<boolean>;
    /**
     * List all available decks
     */
    listDecks(): Promise<string[]>;
    /**
     * Create a deck if it doesn't exist
     */
    createDeck(name: string): Promise<number>;
    /**
     * Add multiple notes in batch
     */
    addNotes(notes: AnkiNote[]): Promise<(number | null)[]>;
}
export declare const ankiClient: AnkiConnectClient;
/**
 * Convert our FlashCard type to Anki note format
 */
export declare function cardToAnkiNote(card: FlashCard, deck: string): AnkiNote;
/**
 * Convert multiple cards to Anki notes
 */
export declare function cardsToAnkiNotes(cards: FlashCard[], deck: string): AnkiNote[];
export interface BatchCreateResponse {
    results: AnkiCreateResult[];
    successCount: number;
    failureCount: number;
}
/**
 * Export approved cards to Anki
 */
export declare function exportCardsToAnki(cards: FlashCard[], deck: string, onProgress?: (message: string) => void): Promise<BatchCreateResponse>;
export {};
