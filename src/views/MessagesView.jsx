import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
  Image as ImageIcon,
  ArrowLeft,
  SquarePen,
  X,
} from 'lucide-react';
import { SmartImg, SmartVideo } from '../components/SmartMedia';
import { useApp } from '../context/AppContext';
import { formatTimeAgo } from '../utils/helpers';

const QUICK_EMOJIS = ['❤️', '🍒', '✨', '🔥', '😂', '👏'];

export default function MessagesView() {
  const {
    state,
    currentUser,
    getUser,
    activeConvId,
    setActiveConvId,
    markConversationRead,
    sendMessage,
    openConversationWith,
    openProfile,
    setDetailPostId,
    persistFile,
  } = useApp();

  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);
  const fileRef = useRef(null);

  const selectedId = activeConvId || state.conversations[0]?.id || null;
  const activeConv = state.conversations.find((c) => c.id === selectedId) || null;
  const partner = activeConv ? getUser(activeConv.participantId) : null;

  useEffect(() => {
    if (activeConv && activeConv.unreadCount > 0) {
      markConversationRead(activeConv.id);
    }
  }, [activeConv, markConversationRead]);

  const filteredConvs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return state.conversations;
    return state.conversations.filter((c) => {
      const u = getUser(c.participantId);
      return u.name.toLowerCase().includes(q) || u.handle.toLowerCase().includes(q);
    });
  }, [state.conversations, search, getUser]);

  const handleSelectConv = (convId) => {
    setActiveConvId(convId);
    markConversationRead(convId);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;
    sendMessage(activeConv.id, { text: draft });
    setDraft('');
  };

  const handleAttach = async (file) => {
    if (!file || !activeConv) return;
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) return;
    const ref = await persistFile(file);
    sendMessage(activeConv.id, {
      mediaUrl: ref,
      mediaType: file.type.startsWith('video/') ? 'video' : 'image',
    });
  };

  return (
    <div className="main-content messages-mode">
      <h1 className="sr-only">Cherry Messages</h1>
      <div className={`messages-shell ${activeConvId ? 'has-active' : ''}`}>
        {/* Conversations List */}
        <aside className="dm-sidebar">
          <div className="dm-sidebar-header">
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Messages</h2>
            <button
              className="icon-btn sm"
              onClick={() => setNewChatOpen((v) => !v)}
              aria-label="New message"
              title="New message"
            >
              {newChatOpen ? <X size={18} /> : <SquarePen size={18} />}
            </button>
          </div>

          {newChatOpen && (
            <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', background: 'var(--surface-subtle)' }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink-muted)', marginBottom: 6 }}>
                Start a conversation
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {state.users
                  .filter((u) => u.id !== currentUser.id)
                  .map((u) => (
                    <button
                      key={u.id}
                      className="chip"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px' }}
                      onClick={() => {
                        openConversationWith(u.id);
                        setNewChatOpen(false);
                      }}
                    >
                      <SmartImg src={u.avatar} alt={u.name} className="avatar avatar-xs" style={{ width: 18, height: 18 }} />
                      {u.name.split(' ')[0]}
                    </button>
                  ))}
              </div>
            </div>
          )}

          <div className="dm-search">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
              aria-label="Search conversations"
            />
          </div>

          <div className="dm-thread-list">
            {filteredConvs.map((conv) => {
              const user = getUser(conv.participantId);
              const last = conv.messages[conv.messages.length - 1];
              const isSelected = conv.id === selectedId;
              return (
                <button
                  key={conv.id}
                  className={`dm-thread-item ${isSelected ? 'active' : ''}`}
                  onClick={() => handleSelectConv(conv.id)}
                >
                  <div className="dm-avatar-wrap">
                    <SmartImg src={user.avatar} alt={user.name} className="avatar avatar-md" />
                    {user.online && <span className="online-dot" />}
                  </div>
                  <div className="dm-thread-meta">
                    <div className="dm-thread-top">
                      <span className="dm-thread-name">{user.name}</span>
                      {last && <span className="dm-thread-time">{formatTimeAgo(last.createdAt)}</span>}
                    </div>
                    <div className={`dm-thread-preview ${conv.unreadCount > 0 ? 'unread' : ''}`}>
                      {last
                        ? last.mediaUrl
                          ? `Sent a ${last.mediaType || 'photo'}`
                          : last.sharedPostId
                          ? 'Shared a post'
                          : last.text
                        : 'Say hello!'}
                    </div>
                  </div>
                  {conv.unreadCount > 0 && <span className="nav-badge">{conv.unreadCount}</span>}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Chat Pane */}
        <section className="dm-chat">
          {!activeConv || !partner ? (
            <div className="empty-state" style={{ margin: 'auto', border: 'none', background: 'transparent' }}>
              <h3>Select a conversation</h3>
              <p>Message creators, share photos, or send posts privately.</p>
            </div>
          ) : (
            <>
              <header className="dm-chat-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    className="icon-btn sm dm-back-btn"
                    onClick={() => setActiveConvId(null)}
                    aria-label="Back to messages"
                  >
                    <ArrowLeft size={18} />
                  </button>
                  <button
                    style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}
                    onClick={() => openProfile(partner.id)}
                  >
                    <div className="dm-avatar-wrap">
                      <SmartImg src={partner.avatar} alt={partner.name} className="avatar avatar-sm" />
                      {partner.online && <span className="online-dot" style={{ width: 9, height: 9 }} />}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{partner.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                        {partner.online ? 'Active now' : `@${partner.handle}`}
                      </div>
                    </div>
                  </button>
                </div>
              </header>

              <div className="dm-chat-body">
                {activeConv.messages.map((msg) => {
                  const isMe = msg.senderId === currentUser.id;
                  const sharedPost = msg.sharedPostId
                    ? state.posts.find((p) => p.id === msg.sharedPostId)
                    : null;
                  const sharedThumb = sharedPost?.media?.[0];
                  return (
                    <div key={msg.id} className={`dm-bubble-row ${isMe ? 'me' : 'them'}`}>
                      {!isMe && (
                        <SmartImg src={partner.avatar} alt={partner.name} className="avatar avatar-xs" />
                      )}
                      <div>
                        {msg.mediaUrl && (
                          <div className="dm-bubble-media">
                            {msg.mediaType === 'video' ? (
                              <SmartVideo src={msg.mediaUrl} controls playsInline />
                            ) : (
                              <SmartImg src={msg.mediaUrl} alt="Shared media" />
                            )}
                          </div>
                        )}
                        {sharedPost && (
                          <button
                            className="dm-shared-post"
                            onClick={() => setDetailPostId(sharedPost.id)}
                          >
                            {sharedThumb && (
                              <SmartImg
                                src={sharedThumb.type === 'video' ? sharedThumb.poster : sharedThumb.url}
                                alt="Shared post"
                              />
                            )}
                            <div className="dm-shared-post-body">
                              <strong>@{getUser(sharedPost.userId).handle}</strong>{' '}
                              {sharedPost.caption.slice(0, 72)}
                              {sharedPost.caption.length > 72 ? '…' : ''}
                            </div>
                          </button>
                        )}
                        {msg.text && <div className="dm-bubble">{msg.text}</div>}
                        <div className={`dm-msg-time ${isMe ? 'me' : ''}`}>
                          {formatTimeAgo(msg.createdAt)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form className="dm-composer" onSubmit={handleSend}>
                <div className="dm-emoji-bar">
                  {QUICK_EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      className="dm-emoji-btn"
                      onClick={() => setDraft((d) => `${d}${em}`)}
                    >
                      {em}
                    </button>
                  ))}
                </div>
                <div className="dm-input-row">
                  <button
                    type="button"
                    className="icon-btn sm"
                    onClick={() => fileRef.current?.click()}
                    aria-label="Attach photo or video"
                  >
                    <ImageIcon size={19} />
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    hidden
                    accept="image/*,video/*"
                    onChange={(e) => {
                      handleAttach(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                  <input
                    id="dm-message-input"
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${partner.name.split(' ')[0]}...`}
                    aria-label="Write a message"
                  />
                  <button
                    id="dm-send-btn"
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={!draft.trim()}
                  >
                    <Send size={15} />
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
