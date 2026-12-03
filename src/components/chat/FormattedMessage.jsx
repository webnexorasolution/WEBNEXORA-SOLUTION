import React from 'react';
import { Link } from 'react-router-dom';

function renderInlineFormatting(text, onNavigate) {
  const parts = String(text || '').split(/(\[[^\]]+\]\(\/[^)\s]+\)|\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    const linkMatch = part.match(/^\[([^\]]+)\]\((\/[^)\s]+)\)$/);
    if (linkMatch) {
      return (
        <Link
          key={idx}
          to={linkMatch[2]}
          onClick={onNavigate}
          className="wn-chat-inline-link"
        >
          {linkMatch[1]}
        </Link>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="wn-chat-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function FormattedMessage({ content, onNavigate }) {
  const blocks = String(content || '')
    .split(/\n{2,}/)
    .filter((b) => b.trim().length > 0);

  return (
    <div className="wn-chat-formatted">
      {blocks.map((block, blockIdx) => {
        const lines = block
          .split('\n')
          .map((l) => l.trim())
          .filter((l) => Boolean(l) && l !== '---');

        if (lines.length === 0) return null;

        const isBulletList = lines.length > 0 && lines.every((l) => /^[-*•]\s+/.test(l));
        const isMixedWithBullets = lines.some((l) => /^[-*•]\s+/.test(l));

        if (isBulletList) {
          return (
            <ul key={blockIdx} className="wn-chat-list">
              {lines.map((line, lineIdx) => (
                <li key={lineIdx}>
                  {renderInlineFormatting(line.replace(/^[-*•]\s+/, ''), onNavigate)}
                </li>
              ))}
            </ul>
          );
        }

        if (isMixedWithBullets) {
          return (
            <div key={blockIdx} className="wn-chat-mixed">
              {lines.map((line, lineIdx) =>
                /^[-*•]\s+/.test(line) ? (
                  <div key={lineIdx} className="wn-chat-bullet-row">
                    <span className="wn-chat-bullet-dot" />
                    <span>{renderInlineFormatting(line.replace(/^[-*•]\s+/, ''), onNavigate)}</span>
                  </div>
                ) : (
                  <p key={lineIdx}>{renderInlineFormatting(line, onNavigate)}</p>
                )
              )}
            </div>
          );
        }

        return (
          <p key={blockIdx} className="wn-chat-para">
            {renderInlineFormatting(lines.join('\n'), onNavigate)}
          </p>
        );
      })}
    </div>
  );
}
