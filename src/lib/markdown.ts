/** Mini-Markdown pour les notes de version : titres ##/###, listes -, paragraphes, **gras** et `code`. */
export type Inline = { kind: 'text' | 'bold' | 'code'; text: string };
export type Block =
  { type: 'h2' | 'h3' | 'p'; inline: Inline[] } | { type: 'ul'; items: Inline[][] };

export function parseInline(text: string): Inline[] {
  return text
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .filter(Boolean)
    .map((part): Inline => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
        return { kind: 'bold', text: part.slice(2, -2) };
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2)
        return { kind: 'code', text: part.slice(1, -1) };
      return { kind: 'text', text: part };
    });
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'p', inline: parseInline(paragraph.join(' ')) });
    paragraph = [];
  };
  for (const raw of source.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    const last = blocks[blocks.length - 1];
    if (!line.trim()) flush();
    else if (line.startsWith('### ')) {
      flush();
      blocks.push({ type: 'h3', inline: parseInline(line.slice(4)) });
    } else if (line.startsWith('## ') || line.startsWith('# ')) {
      flush();
      blocks.push({ type: 'h2', inline: parseInline(line.replace(/^#+\s+/, '')) });
    } else if (bullet) {
      flush();
      if (last?.type === 'ul') last.items.push(parseInline(bullet[1]));
      else blocks.push({ type: 'ul', items: [parseInline(bullet[1])] });
    } else paragraph.push(line.trim());
  }
  flush();
  return blocks;
}
