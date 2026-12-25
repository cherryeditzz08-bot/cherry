import React, { useMemo, useState } from 'react';
import { Search, BadgeCheck } from 'lucide-react';
import { SmartImg } from './SmartMedia';
import { useApp } from '../context/AppContext';
import { extractHashtags } from '../utils/helpers';

export default function RightRail() {
  const {
    state,
    currentUser,
    openProfile,
    toggleFollow,
    openTag,
    setExploreQuery,
    setExploreTag,
    setActiveView,
  } = useApp();

  const [quickSearch, setQuickSearch] = useState('');

  const suggestedUsers = useMemo(() => {
    return state.users.filter((u) => u.id !== currentUser.id).slice(0, 4);
  }, [state.users, currentUser.id]);

  const trendingTags = useMemo(() => {
    const counts = new Map();
    state.posts.forEach((p) => {
      extractHashtags(p.caption).forEach((t) => {
        counts.set(t, (counts.get(t) || 0) + 1);
      });
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [state.posts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setExploreQuery(quickSearch.trim());
    setExploreTag('all');
    setActiveView('explore');
  };

  return (
    <aside className="right-rail" aria-label="Discovery and suggestions">
      <form className="rail-search" onSubmit={handleSearchSubmit}>
        <Search size={16} />
        <input
          id="rail-search-input"
          type="text"
          value={quickSearch}
          onChange={(e) => setQuickSearch(e.target.value)}
          placeholder="Search Cherry..."
          aria-label="Search Cherry"
        />
      </form>

      <section className="rail-card">
        <div className="rail-card-header">
          <h2 className="rail-card-title">Suggested creators</h2>
          <button
            className="rail-link"
            onClick={() => {
              setExploreTag('all');
              setActiveView('explore');
            }}
          >
            See all
          </button>
        </div>
        {suggestedUsers.map((user) => {
          const isFollowing = currentUser.following.includes(user.id);
          return (
            <div key={user.id} className="suggest-row">
              <button
                className="suggest-info"
                style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}
                onClick={() => openProfile(user.id)}
              >
                <SmartImg src={user.avatar} alt={user.name} className="avatar avatar-sm" />
                <div style={{ minWidth: 0 }}>
                  <div className="suggest-name">
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</span>
                    {user.verified && <BadgeCheck size={14} className="verified-icon" />}
                  </div>
                  <div className="suggest-handle">@{user.handle}</div>
                </div>
              </button>
              <button
                className={`follow-pill ${isFollowing ? 'following' : ''}`}
                onClick={() => toggleFollow(user.id)}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          );
        })}
      </section>

      <section className="rail-card">
        <div className="rail-card-header">
          <h2 className="rail-card-title">Trending on Cherry</h2>
        </div>
        {trendingTags.map(([tag, count]) => (
          <button key={tag} className="trend-item" onClick={() => openTag(tag)}>
            <span className="trend-tag">{tag}</span>
            <span className="trend-count">
              {count} {count === 1 ? 'post' : 'posts'}
            </span>
          </button>
        ))}
      </section>

      <div className="rail-footer-links">
        Cherry · Photos, videos, reels &amp; posts stored locally in your browser via IndexedDB.
      </div>
    </aside>
  );
}
