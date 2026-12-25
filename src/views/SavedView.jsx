import React, { useMemo, useState } from 'react';
import { Bookmark, Play, Layers, Heart, MessageCircle } from 'lucide-react';
import { SmartImg } from '../components/SmartMedia';
import { useApp } from '../context/AppContext';
import { formatCount } from '../utils/helpers';

export default function SavedView() {
  const { state, currentUser, setDetailPostId, setActiveView } = useApp();
  const [filter, setFilter] = useState('all'); // all | photo | video | post

  const savedPosts = useMemo(() => {
    const mine = state.posts.filter((p) => p.savedBy.includes(currentUser.id));
    if (filter === 'all') return mine;
    if (filter === 'photo') return mine.filter((p) => p.media?.some((m) => m.type === 'image'));
    if (filter === 'video') return mine.filter((p) => p.media?.some((m) => m.type === 'video'));
    return mine.filter((p) => !p.media || p.media.length === 0);
  }, [state.posts, currentUser.id, filter]);

  return (
    <div className="main-content explore-width">
      <div className="page-header">
        <div>
          <h1 className="page-title">Saved</h1>
          <p className="page-subtitle">Your bookmarked photos, videos, reels, and notes</p>
        </div>
      </div>

      <div className="chips-row">
        {[
          { id: 'all', label: 'All saved' },
          { id: 'photo', label: 'Photos' },
          { id: 'video', label: 'Videos & Reels' },
          { id: 'post', label: 'Text posts' },
        ].map((item) => (
          <button
            key={item.id}
            className={`chip ${filter === item.id ? 'active' : ''}`}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {savedPosts.length === 0 ? (
        <div className="empty-state" style={{ marginTop: 18 }}>
          <div className="empty-state-icon">
            <Bookmark size={22} />
          </div>
          <h3>No saved posts yet</h3>
          <p>Tap the bookmark icon on any photo, video, or post to keep it here.</p>
          <button className="btn btn-primary" onClick={() => setActiveView('home')}>
            Browse feed
          </button>
        </div>
      ) : (
        <div className="media-grid">
          {savedPosts.map((post) => {
            const first = post.media?.[0];
            const isVideo = first?.type === 'video';
            const isCarousel = post.media && post.media.length > 1;
            const author = state.users.find((u) => u.id === post.userId);
            return (
              <button
                key={post.id}
                className="grid-tile"
                onClick={() => setDetailPostId(post.id)}
                aria-label={post.caption || 'Saved post'}
              >
                {first ? (
                  <SmartImg
                    src={isVideo ? first.poster || './media/post-tokyo.jpg' : first.url}
                    alt={first.alt || post.caption}
                  />
                ) : (
                  <div className="grid-tile-text">
                    <div className="grid-tile-text-quote">{post.caption}</div>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.85)', fontWeight: 700 }}>
                      @{author?.handle}
                    </div>
                  </div>
                )}

                {isVideo && (
                  <span className="grid-tile-badge">
                    <Play size={13} fill="#fff" />
                  </span>
                )}
                {isCarousel && (
                  <span className="grid-tile-badge">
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
