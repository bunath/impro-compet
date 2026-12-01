import { parseMarkdown, type Inline } from '@/lib/markdown';

function renderInline(parts: Inline[]) {
  return parts.map((p, i) =>
    p.kind === 'bold' ? (
      <strong key={i} className="font-semibold text-ink">
        {p.text}
      </strong>
    ) : p.kind === 'code' ? (
      <code key={i} className="rounded bg-panel-2 px-1 py-0.5 font-mono text-[12px] text-ink">
        {p.text}
      </code>
    ) : (
      <span key={i}>{p.text}</span>
    ),
  );
}

/** Rendu des notes de version (mini-Markdown, aucun HTML brut : pas d'injection possible). */
export function Markdown({ text }: { text: string }) {
  return (
    <div className="space-y-2 text-[13px] leading-relaxed text-muted">
      {parseMarkdown(text).map((b, i) => {
        switch (b.type) {
          case 'h2':
            return (
              <h2 key={i} className="text-base font-bold text-ink">
                {renderInline(b.inline)}
              </h2>
            );
          case 'h3':
            return (
              <h3
                key={i}
                className="pt-2 text-[11px] font-semibold uppercase tracking-wider text-accent"
              >
                {renderInline(b.inline)}
              </h3>
            );
          case 'ul':
            return (
              <ul key={i} className="list-disc space-y-1 pl-5 marker:text-accent">
                {b.items.map((item, k) => (
                  <li key={k}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          default:
            return <p key={i}>{renderInline(b.inline)}</p>;
        }
      })}
    </div>
  );
}
