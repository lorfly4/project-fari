import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dataUrl = new URL('./data/stories.json', import.meta.url);
export const storyData = JSON.parse(readFileSync(fileURLToPath(dataUrl), 'utf8'));
