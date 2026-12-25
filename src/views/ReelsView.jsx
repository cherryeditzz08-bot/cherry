import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Send,
  Volume2,
  VolumeX,
  Play,
  ChevronUp,
  ChevronDown,
  Plus,
} from 'lucide-react';
import { SmartImg, SmartVideo } from '../components/SmartMedia';
import RichText from '../components/RichText';
import { useApp } from '../context/AppContext';
import { formatCount } from '../utils/helpers';

function ReelSlide({ post, isActive, muted, setMuted }) {
  const {
    currentUser,
    getUser,
    openProfile,
    toggleLikePost,
    toggleSavePost,
    toggleFollow,
    setDetailPostId,
    setSharePostId,
  } = useApp();

  const videoRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [burstKey, setBurstKey] = useState(0);

  const author = getUser(post.userId);
  const isLiked = post.likes.includes(currentUser.id);
  const isSaved = post.savedBy.includes(currentUser.id);
  const isFollowing = currentUser.following.includes(author.id);
  const media = post.media[0];

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (isActive && !paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [isActive, paused]);

  const handleTap = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  const handleDoubleTap = () => {
    toggleLikePost(post.id, true);
    setBurstKey((k) => k + 1);
  };

  return (
    <div className="reel-slide" onDoubleClick={handleDoubleTap}>
      <SmartVideo
        videoRef={videoRef}
        src={media.url}
        poster={media.poster}
        className="reel-video"
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onClick={handleTap}
        onTimeUpdate={(e) => {
          const d = e.currentTarget.duration;
          if (d) setProgress((e.currentTarget.currentTime / d) * 100);
        }}
      />

      <div className="reel-scrim" />

      {paused && (
        <div className="video-center-play">
          <div className="video-center-play-circle">
            <Play size={28} fill="#fff" />
          </div>
        </div>
      )}

      {burstKey > 0 && (
        <div key={burstKey} className="heart-burst">
          <Heart size={96} fill="#ef4569" color="#fff" />
        </div>
      )}

      <div className="reel-side-actions">
        <button
          className={`reel-action-btn ${isLiked ? 'liked' : ''}`}
          onClick={() => toggleLikePost(post.id)}
          aria-label="Like reel"
        >
          <span className="reel-action-circle">
            <Heart size={22} fill={isLiked ? '#fff' : 'none'} />
          </span>
          <span>{formatCount(post.likes.length)}</span>
        </button>

        <button
          className="reel-action-btn"
          onClick={() => setDetailPostId(post.id)}
          aria-label="Comments"
        >
          <span className="reel-action-circle">
            <MessageCircle size={22} />
          </span>
          <span>{formatCount(post.comments.length)}</span>
        </button>

        <button
          className="reel-action-btn"
          onClick={() => toggleSavePost(post.id)}
          aria-label="Save reel"
        >
          <span className="reel-action-circle">
            <Bookmark size={21} fill={isSaved ? '#fff' : 'none'} />
          </span>
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>

        <button
          className="reel-action-btn"
          onClick={() => setSharePostId(post.id)}
          aria-label="Share reel"
        >
          <span className="reel-action-circle">
            <Send size={20} />
          </span>
          <span>Share</span>
        </button>

        <button
          className="reel-action-btn"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Unmute reels' : 'Mute reels'}
        >
          <span className="reel-action-circle">
            {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </span>
        </button>
      </div>

      <div className="reel-info">
        <div className="reel-author-row">
          <button
            style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fff' }}
            onClick={() => openProfile(author.id)}
          >
            <SmartImg src={author.avatar} alt={author.name} className="avatar avatar-sm" />
            <span style={{ fontWeight: 700, fontSize: 14 }}>@{author.handle}</span>
          </button>
          {author.id !== currentUser.id && (
            <button className="reel-follow-btn" onClick={() => toggleFollow(author.id)}>
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
        <div className="reel-caption">
          <RichText text={post.caption} />
        </div>
      </div>

      <div className="reel-progress-bar">
        <div className="reel-progress-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

export default function ReelsView() {
  const { state, openComposer } = useApp();
  const scrollerRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);

  const reels = useMemo(
    () => state.posts.filter((p) => p.media?.some((m) => m.type === 'video')),
    [state.posts]
  );

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el || !el.clientHeight) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    if (idx !== activeIndex) setActiveIndex(idx);
  };

  const scrollToReel = (idx) => {
    const el = scrollerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(reels.length - 1, idx));
    el.scrollTo({ top: clamped * el.clientHeight, behavior: 'smooth' });
    setActiveIndex(clamped);
  };

  return (
    <div className="main-content reels-mode">
      <h1 className="sr-only">Cherry Reels</h1>

      {reels.length === 0 ? (
        <div className="empty-state">
          <h3>No videos or reels yet</h3>
          <p>Upload your first short video to start the Cherry Reels feed.</p>
          <button className="btn btn-primary" onClick={() => openComposer('reel')}>
            <Plus size={16} /> Upload Reel
          </button>
        </div>
      ) : (
        <div className="reels-stage">
          <div className="reel-top-bar">
            <span className="reel-label">Reels</span>
            <button
              className="btn btn-sm"
              style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', backdropFilter: 'blur(8px)' }}
              onClick={() => openComposer('reel')}
            >
              <Plus size={14} /> Upload
            </button>
          </div>

          <div ref={scrollerRef} className="reels-scroller" onScroll={handleScroll}>
            {reels.map((post, idx) => (
              <ReelSlide
                key={post.id}
                post={post}
                isActive={idx === activeIndex}
                muted={muted}
                setMuted={setMuted}
              />
            ))}
          </div>

          <div className="reels-nav-arrows">
            <button
              onClick={() => scrollToReel(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous reel"
            >
              <ChevronUp size={20} />
            </button>
            <button
              onClick={() => scrollToReel(activeIndex + 1)}
              disabled={activeIndex >= reels.length - 1}
              aria-label="Next reel"
            >
              <ChevronDown size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
