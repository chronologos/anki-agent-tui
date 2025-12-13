const ANKI_CONNECT_URL = 'http://127.0.0.1:8765';
/**
 * AnkiConnect client - direct HTTP calls to Anki
 * Requires AnkiConnect addon installed in Anki
 */
class AnkiConnectClient {
    async invoke(action, params) {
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
        const data = await response.json();
        if (data.error) {
            throw new Error(`AnkiConnect: ${data.error}`);
        }
        return data.result;
    }
    /**
     * Test connection to AnkiConnect
     */
    async ping() {
        try {
            await this.invoke('version');
            return true;
        }
        catch {
            return false;
        }
    }
    /**
     * List all available decks
     */
    async listDecks() {
        return this.invoke('deckNames');
    }
    /**
     * Create a deck if it doesn't exist
     */
    async createDeck(name) {
        return this.invoke('createDeck', { deck: name });
    }
    /**
     * Add multiple notes in batch
     */
    async addNotes(notes) {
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
        return this.invoke('addNotes', { notes: ankiNotes });
    }
}
// Singleton instance
export const ankiClient = new AnkiConnectClient();
/**
 * Convert our FlashCard type to Anki note format
 */
export function cardToAnkiNote(card, deck) {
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
export function cardsToAnkiNotes(cards, deck) {
    return cards.map((card) => cardToAnkiNote(card, deck));
}
/**
 * Export approved cards to Anki
 */
export async function exportCardsToAnki(cards, deck, onProgress) {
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
    const results = noteIds.map((id, i) => ({
        noteId: id ?? 0,
        success: id !== null,
        error: id === null ? 'Failed to create note (possibly duplicate)' : undefined,
    }));
    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.length - successCount;
    onProgress?.(`Created ${successCount} notes, ${failureCount} failed`);
    return { results, successCount, failureCount };
}
