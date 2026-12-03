import React from 'react';
import { Link } from 'react-router-dom';

interface FormattedMessageProps {
  content: string;
  onNavigate?: () => void;
}

function renderInlineFormatting(text: string, onNavigate?: () => void): React.ReactNode[] {
  // Split on [label](/internal-route), **bold**, and `code` segments safely
  const parts = text.split(/(\[[^\]]+\]\(\/[^)\s]+\)|\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    const linkMatch = part.match(/^\[([^\]]+)\]\((\/[^)\s]+)\)$/);
    if (linkMatch) {
      return (
        <Link
          key={idx}
          to={linkMatch[2]}
          onClick={onNavigate}
          className="text-accent underline decoration-accent/50 underline-offset-2 hover:text-accent-hover transition-colors"
        >
          {linkMatch[1]}
        </Link>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-text">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 bg-white/[0.06] border border-line text-accent font-mono text-[11px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const FormattedMessage: React.FC<FormattedMessageProps> = ({ content, onNavigate }) => {
  const blocks = content.split(/\n{2,}/).filter((b) => b.trim().length > 0);

  return (
    <div className="space-y-2.5 text-[13px] leading-relaxed font-body text-text/90">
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
            <ul key={blockIdx} className="space-y-1.5 pl-1">
              {lines.map((line, lineIdx) => (
                <li key={lineIdx} className="flex items-start gap-2">
                  <span className="text-accent mt-1.5 w-1 h-1 rounded-full bg-accent shrink-0" />
                  <span>{renderInlineFormatting(line.replace(/^[-*•]\s+/, ''), onNavigate)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (isMixedWithBullets) {
          return (
            <div key={blockIdx} className="space-y-1.5">
              {lines.map((line, lineIdx) =>
                /^[-*•]\s+/.test(line) ? (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-accent mt-1.5 w-1 h-1 rounded-full bg-accent shrink-0" />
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
          <p key={blockIdx} className="whitespace-pre-line">
            {renderInlineFormatting(lines.join('\n'), onNavigate)}
          </p>
        );
      })}
    </div>
  );
};
