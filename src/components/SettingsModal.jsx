import React, { useState } from 'react';
import { X, Download, RotateCcw, UserPlus, Check } from 'lucide-react';
import { SmartImg } from './SmartMedia';
import { useApp } from '../context/AppContext';

export default function SettingsModal() {
  const {
    settingsOpen,
    setSettingsOpen,
    state,
    currentUser,
    toggleTheme,
    toggleReducedMotion,
    updateProfile,
    switchAccount,
    createAccount,
    exportData,
    resetDemoData,
  } = useApp();

  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newHandle, setNewHandle] = useState('');
  const [newBio, setNewBio] = useState('');

  if (!settingsOpen) return null;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createAccount({ name: newName, handle: newHandle || newName, bio: newBio });
    setNewName('');
    setNewHandle('');
    setNewBio('');
    setCreating(false);
    setSettingsOpen(false);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Settings and accounts"
      onClick={() => setSettingsOpen(false)}
    >
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Settings &amp; accounts</h2>
          <button className="icon-btn sm" onClick={() => setSettingsOpen(false)} aria-label="Close">
            <X size={19} />
          </button>
        </div>

        <div className="modal-body">
          {/* Preferences */}
          <div className="setting-row">
            <div>
              <div className="setting-title">Dark mode</div>
              <div className="setting-desc">Switch between warm porcelain and obsidian dark theme</div>
            </div>
            <button
              className={`toggle ${state.theme === 'dark' ? 'on' : ''}`}
              onClick={toggleTheme}
              role="switch"
              aria-checked={state.theme === 'dark'}
              aria-label="Dark mode"
            >
              <span className="toggle-thumb" />
            </button>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Private account</div>
              <div className="setting-desc">Only approved followers can view your stories and posts</div>
            </div>
            <button
              className={`toggle ${currentUser.isPrivate ? 'on' : ''}`}
              onClick={() => updateProfile({ isPrivate: !currentUser.isPrivate })}
              role="switch"
              aria-checked={Boolean(currentUser.isPrivate)}
              aria-label="Private account"
            >
              <span className="toggle-thumb" />
            </button>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-title">Reduce motion</div>
              <div className="setting-desc">Minimize heart bursts and transitions across Cherry</div>
            </div>
            <button
              className={`toggle ${state.reducedMotion ? 'on' : ''}`}
              onClick={toggleReducedMotion}
              role="switch"
              aria-checked={Boolean(state.reducedMotion)}
              aria-label="Reduce motion"
            >
              <span className="toggle-thumb" />
            </button>
          </div>

          {/* Account Switcher */}
          <div style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <div className="field-label" style={{ margin: 0 }}>Switch profile</div>
              <button className="btn btn-secondary btn-sm" onClick={() => setCreating((c) => !c)}>
                <UserPlus size={14} /> New account
              </button>
            </div>

            {creating && (
              <form
                onSubmit={handleCreate}
                style={{
                  padding: 14,
                  background: 'var(--surface-subtle)',
                  borderRadius: 14,
                  marginBottom: 12,
                }}
              >
                <div className="field">
                  <label className="field-label">Name</label>
                  <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} required placeholder="Aarav Mehta" />
                </div>
                <div className="field">
                  <label className="field-label">Handle</label>
                  <input type="text" value={newHandle} onChange={(e) => setNewHandle(e.target.value)} placeholder="aaravm" />
                </div>
                <div className="field">
                  <label className="field-label">Short bio</label>
                  <input type="text" value={newBio} onChange={(e) => setNewBio(e.target.value)} placeholder="Photographer & traveler" />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">Create &amp; switch</button>
              </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {state.users.map((u) => {
                const active = u.id === currentUser.id;
                return (
                  <button
                    key={u.id}
                    className="suggest-row"
                    style={{
                      padding: '8px 10px',
                      borderRadius: 12,
                      background: active ? 'var(--cherry-soft)' : 'transparent',
                      textAlign: 'left',
                    }}
                    onClick={() => switchAccount(u.id)}
                  >
                    <SmartImg src={u.avatar} alt={u.name} className="avatar avatar-sm" />
                    <div className="suggest-info">
                      <div className="suggest-name">{u.name}</div>
                      <div className="suggest-handle">@{u.handle}</div>
                    </div>
                    {active && <Check size={17} style={{ color: 'var(--cherry)' }} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Data Management */}
          <div style={{ display: 'flex', gap: 8, marginTop: 20, flexWrap: 'wrap' }}>
            <button className="btn btn-secondary btn-sm" onClick={exportData}>
              <Download size={14} /> Export JSON
            </button>
            <button className="btn btn-danger btn-sm" onClick={resetDemoData}>
              <RotateCcw size={14} /> Reset demo data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
