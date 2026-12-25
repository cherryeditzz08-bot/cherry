import React, { useMemo, useState } from 'react';
import { Image as ImageIcon, Film, Sparkles } from 'lucide-react';
import StoriesTray from '../components/StoriesTray';
import PostCard from '../components/PostCard';
import { SmartImg } from '../components/SmartMedia';
import { useApp } from '../context/AppContext';

export default function HomeView() {
  const { state, currentUser, openComposer, createPost, setActiveView } = useApp();
  const [feedTab, setFeedTab] = useState('foryou'); // foryou | following
  const [quickText, setQuickText] = useState('');

  const visiblePosts = useMemo(() => {
    const base = [...state.posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (feedTab === 'following') {
      return base.filter(
        (p) => p.userId === currentUser.id || currentUser.following.includes(p.userId)
      );
    }
    return base;
  }, [state.posts, feedTab, currentUser]);

  const handleQuickPost = (e) => {
    e.preventDefault();
    if (!quickText.trim()) return;
    createPost({ kind: 'post', caption: quickText, media: [], audience: 'public' });
    setQuickText('');
  };

  return (
    <div className="main-content feed-width">
      <h1 className="sr-only">Cherry Home Feed</h1>

      <StoriesTray />

      {/* Quick Inline Composer */}
      <form className="quick-composer" onSubmit={handleQuickPost}>
        <SmartImg src={currentUser.avatar} alt={currentUser.name} className="avatar avatar-md" />
        <div className="quick-composer-body">
          <textarea
            id="quick-post-input"
            className="quick-composer-input"
            rows={1}
            value={quickText}
            onChange={(e) => setQuickText(e.target.value)}
            placeholder={`Share a note, moment, or #hashtag, ${currentUser.name.split(' ')[0]}...`}
            aria-label="Write a quick post"
          />
          <div className="quick-composer-bar">
            <div className="quick-media-btns">
              <button
                type="button"
                className="quick-tool-btn photo"
                onClick={() => openComposer('post')}
              >
                <ImageIcon size={15} /> Photo
              </button>
              <button
                type="button"
                className="quick-tool-btn video"
                onClick={() => openComposer('reel')}
              >
                <Film size={15} /> Video
              </button>
              <button
                type="button"
                className="quick-tool-btn story"
                onClick={() => openComposer('story')}
              >
                <Sparkles size={15} /> Story
              </button>
            </div>
            <button
              id="quick-post-submit"
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={!quickText.trim()}
            >
              Post
            </button>
          </div>
        </div>
      </form>

      {/* Feed Tabs */}
      <div className="tabs-bar" role="tablist" aria-label="Feed filter">
        <button
          id="feed-tab-foryou"
          className={`tab-btn ${feedTab === 'foryou' ? 'active' : ''}`}
          role="tab"
          aria-selected={feedTab === 'foryou'}
          onClick={() => setFeedTab('foryou')}
        >
          For You
        </button>
        <button
          id="feed-tab-following"
          className={`tab-btn ${feedTab === 'following' ? 'active' : ''}`}
          role="tab"
          aria-selected={feedTab === 'following'}
          onClick={() => setFeedTab('following')}
        >
          Following
        </button>
      </div>

      {/* Posts List */}
      {visiblePosts.length === 0 ? (
        <div className="empty-state">
          <h3>Your Following feed is quiet</h3>
          <p>Follow creators on Explore to see their latest photos, videos, and notes here.</p>
          <button className="btn btn-primary" onClick={() => setActiveView('explore')}>
            Explore creators
          </button>
        </div>
      ) : (
        <div className="feed-list">
          {visiblePosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
