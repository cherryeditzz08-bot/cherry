import React, { useEffect, useMemo, useState } from 'react';
import { X, Send, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { SmartImg, SmartVideo } from './SmartMedia';
import { useApp } from '../context/AppContext';
import { formatTimeAgo } from '../utils/helpers';

const STORY_DURATION_MS = 5500;
const QUICK_REACTIONS = ['❤️', '🍒', '🔥', '👏'];

export default function StoryViewer() {
  const {
    state,
    activeStoryUserId,
    setActiveStoryUserId,
    getUser,
    markStorySeen,
    openConversationWith,
    sendMessage,
    currentUser,
    toast,
  } = useApp();

  const userOrder = useMemo(() => {
    const ids = [];
    state.stories.forEach((s) => {
      if (!ids.includes(s.userId)) ids.push(s.userId);
    });
    return ids;
  }, [state.stories]);

  const userStories = useMemo(
    () => state.stories.filter((s) => s.userId === activeStoryUserId),
    [state.stories, activeStoryUserId]
  );

  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reply, setReply] = useState('');

  useEffect(() => {
    setIndex(0);
    setProgress(0);
  }, [activeStoryUserId]);

  const activeStory = userStories[index];

  useEffect(() => {
    if (activeStory) markStorySeen(activeStory.id);
  }, [activeStory, markStorySeen]);

  const goNext = () => {
    if (index < userStories.length - 1) {
      setIndex((i) => i + 1);
      setProgress(0);
    } else {
      const currentPos = userOrder.indexOf(activeStoryUserId);
      if (currentPos >= 0 && currentPos < userOrder.length - 1) {
        setActiveStoryUserId(userOrder[currentPos + 1]);
      } else {
        setActiveStoryUserId(null);
      }
    }
  };

  const goPrev = () => {
    if (index > 0) {
      setIndex((i) => i - 1);
      setProgress(0);
    } else {
      const currentPos = userOrder.indexOf(activeStoryUserId);
      if (currentPos > 0) {
        setActiveStoryUserId(userOrder[currentPos - 1]);
      } else {
        setProgress(0);
      }
    }
  };

  useEffect(() => {
    if (!activeStoryUserId || paused) return undefined;
    const stepMs = 80;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + (stepMs / STORY_DURATION_MS) * 100;
        if (next >= 100) {
          goNext();
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStoryUserId, paused, index, userStories.length]);

  useEffect(() => {
    if (!activeStoryUserId) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveStoryUserId(null);
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStoryUserId, index, userStories.length]);

  if (!activeStoryUserId || !activeStory) return null;
  const author = getUser(activeStory.userId);

  const handleReplySubmit = (e) => {
    e.preventDefault();
    if (!reply.trim() || author.id === currentUser.id) return;
    const conv = state.conversations.find((c) => c.participantId === author.id);
    if (conv) {
      sendMessage(conv.id, { text: `Replied to your story: "${reply.trim()}"` });
    } else {
      openConversationWith(author.id);
    }
    setReply('');
    toast(`Reply sent to ${author.name}`);
  };

  return (
    <div
      className="story-viewer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${author.name}'s story`}
      onClick={() => setActiveStoryUserId(null)}
    >
      <div className="story-viewer-frame" onClick={(e) => e.stopPropagation()}>
        {/* Story Progress Bars */}
        <div className="story-progress-bars">
          {userStories.map((s, i) => {
            const pct = i < index ? 100 : i === index ? progress : 0;
            return (
              <div key={s.id} className="story-progress-seg">
                <div className="story-progress-seg-fill" style={{ width: `${pct}%` }} />
              </div>
            );
          })}
        </div>

        {/* Header */}
        <div className="story-viewer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <SmartImg src={author.avatar} alt={author.name} className="avatar avatar-sm" />
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
                {author.name}
              </div>
              <div style={{ fontSize: 11.5, opacity: 0.85, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
                {formatTimeAgo(activeStory.createdAt)}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <button
              className="video-ctrl-btn"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume story' : 'Pause story'}
            >
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </button>
            <button
              className="video-ctrl-btn"
              onClick={() => setActiveStoryUserId(null)}
              aria-label="Close story viewer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Story Media */}
        {activeStory.type === 'text' ? (
          <div className="story-viewer-text" style={{ background: activeStory.gradient }}>
            {activeStory.text}
          </div>
        ) : activeStory.type === 'video' ? (
          <SmartVideo
            src={activeStory.mediaUrl}
            poster={activeStory.poster}
            className="story-viewer-media"
            autoPlay
            loop
            muted
            playsInline
          />
        ) : (
          <SmartImg src={activeStory.mediaUrl} alt={activeStory.caption || 'Story'} className="story-viewer-media" />
        )}

        <div className="reel-scrim" />

        {/* Tap Zones */}
        <button className="story-tap-zone left" onClick={goPrev} aria-label="Previous story" />
        <button className="story-tap-zone right" onClick={goNext} aria-label="Next story" />

        {/* Footer Caption & Reply */}
        <div className="story-viewer-footer">
          {activeStory.caption && <div className="story-caption-bar">{activeStory.caption}</div>}
          {author.id !== currentUser.id && (
            <>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
                {QUICK_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    style={{
                      fontSize: 20,
                      width: 38,
                      height: 38,
                      borderRadius: '50%',
                      background: 'rgba(17,15,16,0.45)',
                    }}
                    onClick={() => toast(`Reacted ${emoji} to ${author.name}'s story`)}
                    aria-label={`React ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <form className="story-reply-row" onSubmit={handleReplySubmit}>
                <input
                  type="text"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder={`Reply to ${author.name.split(' ')[0]}...`}
                  onFocus={() => setPaused(true)}
                  onBlur={() => setPaused(false)}
                />
                <button
                  type="submit"
                  className="icon-btn sm"
                  style={{ background: 'var(--cherry)', color: '#fff' }}
                  aria-label="Send reply"
                >
                  <Send size={15} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Side desktop arrows */}
      <button
        className="icon-btn"
        style={{ position: 'absolute', left: 24, color: '#fff', background: 'rgba(255,255,255,0.12)' }}
        onClick={(e) => {
          e.stopPropagation();
          goPrev();
        }}
        aria-label="Previous story"
      >
        <ChevronLeft size={22} />
      </button>
      <button
        className="icon-btn"
        style={{ position: 'absolute', right: 24, color: '#fff', background: 'rgba(255,255,255,0.12)' }}
        onClick={(e) => {
          e.stopPropagation();
          goNext();
        }}
        aria-label="Next story"
      >
        <ChevronRight size={22} />
      </button>
    </div>
  );
}
