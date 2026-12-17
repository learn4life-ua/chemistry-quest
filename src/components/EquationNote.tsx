import React from 'react';

export function EquationNote({ note }: { note: string }) {
  return <div className="text-xs space-y-1">
    {note.split(/;\s*/).map((part, index) => {
      const arrow = part.indexOf('→');
      if (arrow < 0) return <p key={index}>{part}</p>;
      const colon = part.lastIndexOf(': ', arrow);
      const prefix = colon >= 0 ? part.slice(0, colon + 1) : '';
      const body = colon >= 0 ? part.slice(colon + 2) : part;
      // Keep verbal observations outside the equation, but retain formula parentheses.
      const annotation = body.search(/ \([А-Яа-яІіЇїЄєҐґ]/u);
      return <div key={index}>
        {prefix && <p>{prefix}</p>}
        <div className="quest-equation font-mono">{annotation < 0 ? body : body.slice(0, annotation)}</div>
        {annotation >= 0 && <p>{body.slice(annotation).trim()}</p>}
      </div>;
    })}
  </div>;
}
