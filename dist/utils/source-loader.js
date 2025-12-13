import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
/**
 * Detect the type of source from user input
 */
export function detectSourceType(input) {
    // URL pattern
    if (input.startsWith('http://') || input.startsWith('https://')) {
        return 'url';
    }
    // File path - check if it exists
    if (existsSync(input)) {
        return 'file';
    }
    // Default to text
    return 'text';
}
/**
 * Load content from a file path
 */
async function loadFromFile(path) {
    const content = await readFile(path, 'utf-8');
    return content;
}
/**
 * Fetch content from a URL
 */
async function loadFromUrl(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
    }
    const contentType = response.headers.get('content-type') ?? '';
    // If HTML, we'll just return the raw HTML - the agent can process it
    if (contentType.includes('text/html')) {
        return await response.text();
    }
    // For other content types, return as text
    return await response.text();
}
/**
 * Load source content from user input
 */
export async function loadSource(input) {
    const type = detectSourceType(input);
    let content;
    switch (type) {
        case 'file':
            content = await loadFromFile(input);
            break;
        case 'url':
            content = await loadFromUrl(input);
            break;
        case 'text':
        default:
            content = input;
            break;
    }
    return {
        type,
        content,
        origin: input,
    };
}
/**
 * Truncate content for display purposes
 */
export function truncateContent(content, maxLength = 200) {
    if (content.length <= maxLength) {
        return content;
    }
    return content.slice(0, maxLength) + '...';
}
