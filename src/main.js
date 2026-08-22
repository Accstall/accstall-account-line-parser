import { createLineParser } from './parser.js';

document.addEventListener('alpine:init', () => {
  Alpine.data('accstallLineParser', createLineParser);
});
