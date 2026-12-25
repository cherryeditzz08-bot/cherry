import React, { useState } from 'react';
import { X, Link2, Send } from 'lucide-react';
import { SmartImg } from './SmartMedia';
import { useApp } from '../context/AppContext';

export default function ShareModal() {
  const {
    state,
    sharePostId,
    setSharePostId,
    currentUser,
    sharePostToUser,
    copyPostLink,
  } = useApp();

  const [note, setNote] = useState('');
  if (!sharePostId) return null;

  const recipients = state.users.filter((u) => u.id !== currentUser.id);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Share post"
      onClick={() => setSharePostId(null)}
    >
      <div className="modal-dialog narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Share post</h2>
          <button className="icon-btn sm" onClick={() => setSharePostId(null)} aria-label="Close">
            <X size={19} />
          </button>
        </div>
        <div className="modal-body">
          <div className="field">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add an optional note..."
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {recipients.map((user) => (
              <div
                key={user.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 6px',
                  borderRadius: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <SmartImg src={user.avatar} alt={user.name} className="avatar avatar-sm" />
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{user.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>@{user.handle}</div>
                  </div>
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    sharePostToUser(sharePostId, user.id, note);
                    setNote('');
                  }}
                >
                  <Send size={13} /> Send
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button
            className="btn btn-secondary"
            onClick={() => {
              copyPostLink(sharePostId);
              setSharePostId(null);
            }}
          >
            <Link2 size={15} /> Copy link
          </button>
          <button className="btn btn-ghost" onClick={() => setSharePostId(null)}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
