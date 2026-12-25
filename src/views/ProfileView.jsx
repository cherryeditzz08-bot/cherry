import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  MapPin,
  Link as LinkIcon,
  Calendar,
  Settings,
  MessageCircle,
  Grid3x3,
  Film,
  Bookmark,
  Heart,
  Image as ImageIcon,
  Layers,
  Play,
  Pencil,
} from 'lucide-react';
import { SmartImg } from '../components/SmartMedia';
import PostCard from '../components/PostCard';
import { useApp } from '../context/AppContext';
import { formatCount } from '../utils/helpers';

export default function ProfileView() {
  const {
    state,
    currentUser,
    profileUserId,
    getUser,
    toggleFollow,
    openConversationWith,
    setEditProfileOpen,
    setFollowModal,
    setSettingsOpen,
    setDetailPostId,
    openComposer,
  } = useApp();

  const targetUser = getUser(profileUserId || currentUser.id);
  const isMe = targetUser.id === currentUser.id;
  const isFollowing = currentUser.following.includes(targetUser.id);

  const [tab, setTab] = useState('posts'); // posts | photos | videos | saved | liked

  const authoredPosts = useMemo(
    () =>
      state.posts
        .filter((p) => p.userId === targetUser.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [state.posts, targetUser.id]
  );

  const tabItems = useMemo(() => {
    if (tab === 'photos') return authoredPosts.filter((p) => p.media?.some((m) => m.type === 'image'));
    if (tab === 'videos') return authoredPosts.filter((p) => p.media?.some((m) => m.type === 'video'));
    if (tab === 'saved') return state.posts.filter((p) => p.savedBy.includes(currentUser.id));
    if (tab === 'liked') return state.posts.filter((p) => p.likes.includes(currentUser.id));
    return authoredPosts;
  }, [tab, authoredPosts, state.posts, currentUser.id]);

  return (
    <div className="main-content explore-width" style={{ maxWidth: 880 }}>
      <section className="profile-card">
        <div className="profile-cover">
          <SmartImg src={targetUser.cover || './media/cover-studio.jpg'} alt={`${targetUser.name} cover`} />
        </div>

        <div className="profile-body">
          <div className="profile-top-row">
            <div className="profile-avatar-frame">
              <SmartImg src={targetUser.avatar} alt={targetUser.name} />
            </div>

            <div className="profile-actions">
              {isMe ? (
                <>
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditProfileOpen(true)}>
                    <Pencil size={14} /> Edit profile
                  </button>
                  <button
                    className="icon-btn sm"
                    style={{ border: '1px solid var(--border)' }}
                    onClick={() => setSettingsOpen(true)}
                    aria-label="Settings"
                  >
                    <Settings size={16} />
                  </button>
                </>
              ) : (
                <>
                  <button
                    className={`btn btn-sm ${isFollowing ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={() => toggleFollow(targetUser.id)}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => openConversationWith(targetUser.id)}
                  >
                    <MessageCircle size={14} /> Message
                  </button>
                </>
              )}
            </div>
          </div>

          <h1 className="profile-name">
            <span>{targetUser.name}</span>
            {targetUser.verified && <BadgeCheck size={19} className="verified-icon" />}
          </h1>
          <div className="profile-handle">@{targetUser.handle}</div>
          {targetUser.bio && <p className="profile-bio">{targetUser.bio}</p>}

          <div className="profile-meta-row">
            {targetUser.location && (
              <span className="profile-meta-item">
                <MapPin size={14} /> {targetUser.location}
              </span>
            )}
            {targetUser.website && (
              <span className="profile-meta-item" style={{ color: 'var(--cherry)' }}>
                <LinkIcon size={14} /> {targetUser.website}
              </span>
            )}
            {targetUser.joinedAt && (
              <span className="profile-meta-item">
                <Calendar size={14} /> Joined {targetUser.joinedAt}
              </span>
            )}
          </div>

          <div className="profile-stats">
            <span className="stat-btn">
              <strong>{authoredPosts.length}</strong> {authoredPosts.length === 1 ? 'post' : 'posts'}
            </span>
            <button
              className="stat-btn"
              onClick={() => setFollowModal({ userId: targetUser.id, mode: 'followers' })}
            >
              <strong>{formatCount(targetUser.followers.length)}</strong>{' '}
              {targetUser.followers.length === 1 ? 'follower' : 'followers'}
            </button>
            <button
              className="stat-btn"
              onClick={() => setFollowModal({ userId: targetUser.id, mode: 'following' })}
            >
              <strong>{formatCount(targetUser.following.length)}</strong> following
            </button>
          </div>
        </div>
      </section>

      {/* Profile Tabs */}
      <div className="tabs-bar">
        <button className={`tab-btn ${tab === 'posts' ? 'active' : ''}`} onClick={() => setTab('posts')}>
          <Grid3x3 size={16} /> Posts
        </button>
        <button className={`tab-btn ${tab === 'photos' ? 'active' : ''}`} onClick={() => setTab('photos')}>
          <ImageIcon size={16} /> Photos
        </button>
        <button className={`tab-btn ${tab === 'videos' ? 'active' : ''}`} onClick={() => setTab('videos')}>
          <Film size={16} /> Videos
        </button>
        {isMe && (
          <>
            <button className={`tab-btn ${tab === 'saved' ? 'active' : ''}`} onClick={() => setTab('saved')}>
              <Bookmark size={16} /> Saved
            </button>
            <button className={`tab-btn ${tab === 'liked' ? 'active' : ''}`} onClick={() => setTab('liked')}>
              <Heart size={16} /> Liked
            </button>
          </>
        )}
      </div>

      {/* Tab Content */}
      {tabItems.length === 0 ? (
        <div className="empty-state">
          <h3>Nothing in {tab} yet</h3>
          <p>{isMe ? 'Share a photo, video, or note to fill your profile.' : 'No posts here yet.'}</p>
          {isMe && (
            <button className="btn btn-primary" onClick={() => openComposer('post')}>
              Create your first post
            </button>
          )}
        </div>
      ) : tab === 'posts' ? (
        <div className="feed-list" style={{ maxWidth: 640, margin: '0 auto' }}>
          {tabItems.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="media-grid">
          {tabItems.map((post) => {
            const first = post.media?.[0];
            const isVideo = first?.type === 'video';
            const isCarousel = post.media && post.media.length > 1;
            return (
              <button
                key={post.id}
                className="grid-tile"
                onClick={() => setDetailPostId(post.id)}
              >
                {first ? (
                  <SmartImg src={isVideo ? first.poster || './media/post-tokyo.jpg' : first.url} alt={post.caption} />
                ) : (
                  <div className="grid-tile-text">
                    <div className="grid-tile-text-quote">{post.caption}</div>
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
