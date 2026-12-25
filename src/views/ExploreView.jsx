import React, { useMemo } from 'react';
import {
  Search,
  Layers,
  Play,
  Heart,
  MessageCircle,
  BadgeCheck,
  X,
} from 'lucide-react';
import { SmartImg } from '../components/SmartMedia';
import { useApp } from '../context/AppContext';
import { extractHashtags, formatCount } from '../utils/helpers';

export default function ExploreView() {
  const {
    state,
    exploreQuery,
    setExploreQuery,
    exploreTag,
    setExploreTag,
    setDetailPostId,
    openProfile,
    toggleFollow,
    currentUser,
  } = useApp();

  const tags = useMemo(() => {
    const counts = new Map();
    state.posts.forEach((p) => {
      extractHashtags(p.caption).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1));
    });
    return ['all', ...[...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t)];
  }, [state.posts]);

  const q = exploreQuery.trim().toLowerCase();

  const matchingUsers = useMemo(() => {
    if (!q) return [];
    return state.users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.handle.toLowerCase().includes(q) ||
        (u.bio || '').toLowerCase().includes(q)
    );
  }, [state.users, q]);

  const filteredPosts = useMemo(() => {
    return state.posts.filter((p) => {
      const postTags = extractHashtags(p.caption);
      const matchesTag = exploreTag === 'all' || postTags.includes(exploreTag);
      if (!matchesTag) return false;
      if (!q) return true;
      const author = state.users.find((u) => u.id === p.userId);
      return (
        p.caption.toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q) ||
        (author?.name || '').toLowerCase().includes(q) ||
        (author?.handle || '').toLowerCase().includes(q)
      );
    });
  }, [state.posts, state.users, exploreTag, q]);

  return (
    <div className="main-content explore-width">
      <div className="page-header">
        <div>
          <h1 className="page-title">Explore</h1>
          <p className="page-subtitle">Discover photos, reels, creators, and hashtags across Cherry</p>
        </div>
      </div>

      <div className="explore-search-bar">
        <Search size={18} />
        <input
          id="explore-search-input"
          type="text"
          value={exploreQuery}
          onChange={(e) => setExploreQuery(e.target.value)}
          placeholder="Search people, places, captions, or #hashtags..."
          aria-label="Search Explore"
        />
        {exploreQuery && (
          <button
            className="icon-btn sm"
            style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)' }}
            onClick={() => setExploreQuery('')}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="chips-row">
        {tags.map((tag) => (
          <button
            key={tag}
            className={`chip ${exploreTag === tag ? 'active' : ''}`}
            onClick={() => setExploreTag(tag)}
          >
            {tag === 'all' ? 'All' : tag}
          </button>
        ))}
      </div>

      {/* Matching People */}
      {matchingUsers.length > 0 && (
        <div className="people-match-strip">
          {matchingUsers.map((u) => {
            const isFollowing = currentUser.following.includes(u.id);
            return (
              <div key={u.id} className="person-mini-card">
                <button
                  style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0, textAlign: 'left' }}
                  onClick={() => openProfile(u.id)}
                >
                  <SmartImg src={u.avatar} alt={u.name} className="avatar avatar-sm" />
                  <div style={{ minWidth: 0 }}>
                    <div className="suggest-name">
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</span>
                      {u.verified && <BadgeCheck size={13} className="verified-icon" />}
                    </div>
                    <div className="suggest-handle">@{u.handle}</div>
                  </div>
                </button>
                {u.id !== currentUser.id && (
                  <button
                    className={`follow-pill ${isFollowing ? 'following' : ''}`}
                    onClick={() => toggleFollow(u.id)}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Media Grid */}
      {filteredPosts.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 18 }}>
          <h3>No matches found</h3>
          <p>Try another keyword or clear your hashtag filter.</p>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setExploreQuery('');
              setExploreTag('all');
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="media-grid">
          {filteredPosts.map((post) => {
            const first = post.media?.[0];
            const isVideo = first?.type === 'video';
            const isCarousel = post.media && post.media.length > 1;
            const author = state.users.find((u) => u.id === post.userId);
            return (
              <button
                key={post.id}
                className="grid-tile"
                onClick={() => setDetailPostId(post.id)}
                aria-label={post.caption || 'Open post'}
              >
                {first ? (
                  isVideo ? (
                    <SmartImg src={first.poster || './media/post-tokyo.jpg'} alt={first.alt || post.caption} />
                  ) : (
                    <SmartImg src={first.url} alt={first.alt || post.caption} />
                  )
                ) : (
                  <div className="grid-tile-text">
                    <div className="grid-tile-text-quote">{post.caption}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: 700 }}>
                      @{author?.handle}
                    </div>
                  </div>
                )}

                {isVideo && (
                  <span className="grid-tile-badge" aria-label="Video post">
                    <Play size={13} fill="#fff" />
                  </span>
                )}
                {isCarousel && (
                  <span className="grid-tile-badge" aria-label="Multiple photos">
                    <Layers size={13} />
                  </span>
                )}

                <div className="grid-tile-overlay">
                  <span className="grid-tile-stat">
                    <Heart size={16} fill="#fff" /> {formatCount(post.likes.length)}
                  </span>
                  <span className="grid-tile-stat">
                    <MessageCircle size={16} fill="#fff" /> {formatCount(post.comments.length)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
