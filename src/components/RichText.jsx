import React from 'react';
import { useApp } from '../context/AppContext';

export default function RichText({ text = '' }) {
  const { openTag, openProfile, state } = useApp();
  if (!text) return null;

  const parts = text.split(/(#[a-zA-Z0-9_]+|@[a-zA-Z0-9_.]+)/g);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('#') && part.length > 1) {
          return (
            <span
              key={idx}
              role="button"
              tabIndex={0}
              className="inline-tag"
              onClick={(e) => {
                e.stopPropagation();
                openTag(part);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') openTag(part);
              }}
            >
              {part}
            </span>
          );
        }
        if (part.startsWith('@') && part.length > 1) {
          const handle = part.slice(1).toLowerCase();
          const match = state.users.find((u) => u.handle.toLowerCase() === handle);
          return (
            <span
              key={idx}
              role="button"
              tabIndex={0}
              className="inline-tag"
              onClick={(e) => {
                e.stopPropagation();
                if (match) openProfile(match.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && match) openProfile(match.id);
              }}
            >
              {part}
            </span>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
