import { describe, expect, it } from 'vitest';
import { parseInline, parseMarkdown } from './markdown';

describe('markdown', () => {
  it('découpe gras et code', () => {
    expect(parseInline('a **b** `c`')).toEqual([
      { kind: 'text', text: 'a ' },
      { kind: 'bold', text: 'b' },
      { kind: 'text', text: ' ' },
      { kind: 'code', text: 'c' },
    ]);
  });
  it('construit titres, listes et paragraphes', () => {
    const blocks = parseMarkdown('## Titre\n\nTexte\nsuite\n\n- un\n- deux\n\n### Sous-titre');
    expect(blocks.map((b) => b.type)).toEqual(['h2', 'p', 'ul', 'h3']);
    expect(blocks[2]).toMatchObject({ type: 'ul' });
    expect((blocks[2] as { items: unknown[] }).items).toHaveLength(2);
  });
});
