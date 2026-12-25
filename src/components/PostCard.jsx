import React, { useRef, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Repeat2,
  Bookmark,
  Send,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  BadgeCheck,
  MapPin,
  Pencil,
  Trash2,
  Link2,
  Film,
  Globe,
  Users,
  Lock,
} from 'lucide-react';
import { SmartImg, SmartVideo } from './SmartMedia';
import RichText from './RichText';
import { useApp } from '../context/AppContext';
import { formatCount, formatSeconds, formatTimeAgo, getFilterCss } from '../utils/helpers';

export default function PostCard({ post }) {
  const {
    currentUser,
    getUser,
    openProfile,
    toggleLikePost,
    toggleSavePost,
    toggleRepost,
    addComment,
    toggleLikeComment,
    deleteComment,
    updatePostCaption,
    deletePost,
    toggleFollow,
    setSharePostId,
    setDetailPostId,
    copyPostLink,
  } = useApp();

  const author = getUser(post.userId);
  const isOwner = author.id === currentUser.id;
  const isLiked = post.likes.includes(currentUser.id);
  const isSaved = post.savedBy.includes(currentUser.id);
  const isReposted = post.reposts.includes(currentUser.id);
  const isFollowing = currentUser.following.includes(author.id);

  const [slideIdx, setSlideIdx] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(post.caption);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyTargetId, setReplyTargetId] = useState(null);

  // Video player state
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const hasMedia = post.media && post.media.length > 0;
  const currentMedia = hasMedia ? post.media[Math.min(slideIdx, post.media.length - 1)] : null;
  const totalCommentCount =
    post.comments.length + post.comments.reduce((sum, c) => sum + (c.replies?.length || 0), 0);

  const triggerHeartBurst = () => {
    toggleLikePost(post.id, true);
    setBurstKey((k) => k + 1);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const handleSeek = (e) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    v.currentTime = pct * duration;
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post.id, commentText, replyTargetId);
    setCommentText('');
    setReplyTargetId(null);
    setShowComments(true);
  };

  const handleEditSave = () => {
    updatePostCaption(post.id, editDraft);
    setEditing(false);
  };

  const AudienceIcon = post.audience === 'followers' ? Users : post.audience === 'private' ? Lock : Globe;

  return (
    <article className="post-card" id={`post-${post.id}`}>
      {/* Header */}
      <header className="post-header">
        <div
          className="post-author-row"
          role="button"
          tabIndex={0}
          onClick={() => openProfile(author.id)}
          onKeyDown={(e) => e.key === 'Enter' && openProfile(author.id)}
        >
          <SmartImg src={author.avatar} alt={author.name} className="avatar avatar-md" />
          <div className="post-author-meta">
            <div className="post-author-name">
              <span>{author.name}</span>
              {author.verified && <BadgeCheck size={15} className="verified-icon" />}
              {post.kind === 'reel' && (
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: 99,
                    background: 'var(--cherry-soft)',
                    color: 'var(--cherry)',
                    marginLeft: 4,
                  }}
                >
                  Reel
                </span>
              )}
            </div>
            <div className="post-submeta">
              <span>@{author.handle}</span>
              <span>·</span>
              <span>{formatTimeAgo(post.createdAt)}</span>
              {post.location && (
                <>
                  <span>·</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <MapPin size={11} />
                    {post.location}
                  </span>
                </>
              )}
              <AudienceIcon size={11} aria-label={`Audience: ${post.audience || 'public'}`} />
            </div>
          </div>
        </div>

        <div className="post-header-right">
          {!isOwner && !isFollowing && (
            <button className="follow-pill" onClick={() => toggleFollow(author.id)}>
              Follow
            </button>
          )}
          <button
            className="icon-btn sm"
            aria-label="Post options"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <MoreHorizontal size={18} />
          </button>
          {menuOpen && (
            <div className="popover-menu" onMouseLeave={() => setMenuOpen(false)}>
              <button
                className="popover-item"
                onClick={() => {
                  copyPostLink(post.id);
                  setMenuOpen(false);
                }}
              >
                <Link2 size={15} /> Copy link
              </button>
              <button
                className="popover-item"
                onClick={() => {
                  toggleSavePost(post.id);
                  setMenuOpen(false);
                }}
              >
                <Bookmark size={15} /> {isSaved ? 'Remove bookmark' : 'Save post'}
              </button>
              {isOwner ? (
                <>
                  <button
                    className="popover-item"
                    onClick={() => {
                      setEditDraft(post.caption);
                      setEditing(true);
                      setMenuOpen(false);
                    }}
                  >
                    <Pencil size={15} /> Edit caption
                  </button>
                  <button
                    className="popover-item danger"
                    onClick={() => {
                      deletePost(post.id);
                      setMenuOpen(false);
                    }}
                  >
                    <Trash2 size={15} /> Delete post
                  </button>
                </>
              ) : (
                <button
                  className="popover-item"
                  onClick={() => {
                    toggleFollow(author.id);
                    setMenuOpen(false);
                  }}
                >
                  <Users size={15} /> {isFollowing ? `Unfollow @${author.handle}` : `Follow @${author.handle}`}
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Text-only Post Body */}
      {!hasMedia && !editing && (
        post.isQuoteStyle ? (
          <div
            className="text-post-card-quote"
            onDoubleClick={triggerHeartBurst}
          >
            <RichText text={post.caption} />
          </div>
        ) : (
          <div className="text-post-body" onDoubleClick={triggerHeartBurst}>
            <RichText text={post.caption} />
          </div>
        )
      )}

      {/* Media Area (Photo / Carousel / Video) */}
      {hasMedia && (
        <div className="post-media-wrap" onDoubleClick={triggerHeartBurst}>
          {currentMedia.type === 'video' ? (
            <>
              <SmartVideo
                videoRef={videoRef}
                src={currentMedia.url}
                poster={currentMedia.poster}
                className="post-video"
                style={{
                  maxHeight: post.kind === 'reel' ? 620 : 540,
                  filter: getFilterCss(currentMedia.filter),
                }}
                muted={muted}
                loop
                playsInline
                preload="metadata"
                onClick={togglePlay}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
              />
              <span className="video-badge-top">
                <Film size={12} />
                {post.kind === 'reel' ? 'REEL' : 'VIDEO'}
              </span>
              {!playing && (
                <div className="video-center-play">
                  <div className="video-center-play-circle">
                    <Play size={26} fill="#fff" />
                  </div>
                </div>
              )}
              <div className="video-overlay-controls">
                <button
                  className="video-ctrl-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlay();
                  }}
                  aria-label={playing ? 'Pause video' : 'Play video'}
                >
                  {playing ? <Pause size={15} /> : <Play size={15} />}
                </button>
                <div className="video-progress" onClick={handleSeek} role="slider" aria-label="Video progress">
                  <div
                    className="video-progress-fill"
                    style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                  />
                </div>
                <span className="video-time">
                  {formatSeconds(currentTime)} / {formatSeconds(duration || currentMedia.duration || 0)}
                </span>
                <button className="video-ctrl-btn" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
                  {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
              </div>
            </>
          ) : (
            <SmartImg
              src={currentMedia.url}
              alt={currentMedia.alt || post.caption}
              className="post-media-img"
              style={{ filter: getFilterCss(currentMedia.filter) }}
            />
          )}

          {/* Carousel Controls */}
          {post.media.length > 1 && (
            <>
              <span className="carousel-counter">
                {slideIdx + 1} / {post.media.length}
              </span>
              {slideIdx > 0 && (
                <button
                  className="carousel-arrow prev"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlideIdx((i) => i - 1);
                  }}
                  aria-label="Previous photo"
                >
                  <ChevronLeft size={18} />
                </button>
              )}
              {slideIdx < post.media.length - 1 && (
                <button
                  className="carousel-arrow next"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSlideIdx((i) => i + 1);
                  }}
                  aria-label="Next photo"
                >
                  <ChevronRight size={18} />
                </button>
              )}
              <div className="carousel-dots">
                {post.media.map((m, i) => (
                  <button
                    key={m.id || i}
                    className={`carousel-dot ${i === slideIdx ? 'active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSlideIdx(i);
                    }}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Double-Tap Heart Burst */}
          {burstKey > 0 && (
            <div key={burstKey} className="heart-burst">
              <Heart size={92} fill="#ef4569" color="#fff" strokeWidth={1.2} />
            </div>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div className="post-actions">
        <div className="post-actions-left">
          <button
            className={`action-btn ${isLiked ? 'liked' : ''}`}
            onClick={() => toggleLikePost(post.id)}
            aria-label={isLiked ? 'Unlike post' : 'Like post'}
          >
            <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} />
            <span>{formatCount(post.likes.length)}</span>
          </button>

          <button
            className="action-btn"
            onClick={() => setShowComments((s) => !s)}
            aria-label="Toggle comments"
          >
            <MessageCircle size={20} />
            <span>{formatCount(totalCommentCount)}</span>
          </button>

          <button
            className={`action-btn ${isReposted ? 'reposted' : ''}`}
            onClick={() => toggleRepost(post.id)}
            aria-label={isReposted ? 'Undo repost' : 'Repost'}
          >
            <Repeat2 size={20} />
            <span>{formatCount(post.reposts.length)}</span>
          </button>

          <button
            className="action-btn"
            onClick={() => setSharePostId(post.id)}
            aria-label="Share post"
          >
            <Send size={18} />
          </button>
        </div>

        <button
          className={`action-btn ${isSaved ? 'saved' : ''}`}
          onClick={() => toggleSavePost(post.id)}
          aria-label={isSaved ? 'Unsave post' : 'Save post'}
        >
          <Bookmark size={20} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Caption / Edit Mode */}
      {editing ? (
        <div className="edit-caption-box">
          <textarea
            value={editDraft}
            onChange={(e) => setEditDraft(e.target.value)}
            aria-label="Edit caption"
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>
              Cancel
            </button>
            <button className="btn btn-primary btn-sm" onClick={handleEditSave}>
              Save changes
            </button>
          </div>
        </div>
      ) : (
        hasMedia &&
        post.caption && (
          <div className="post-caption">
            <span className="post-caption-author" onClick={() => openProfile(author.id)}>
              {author.name}
            </span>
            <RichText text={post.caption} />
          </div>
        )
      )}

      {/* Expandable Comments Section */}
      {(showComments || post.comments.length > 0) && (
        <div className="post-comments-preview">
          {!showComments && post.comments.length > 1 && (
            <button
              style={{ fontSize: 12.5, color: 'var(--ink-muted)', fontWeight: 600, marginBottom: 8 }}
              onClick={() => setDetailPostId(post.id)}
            >
              View all {totalCommentCount} comments
            </button>
          )}

          {(showComments ? post.comments : post.comments.slice(-1)).map((c) => {
            const cUser = getUser(c.userId);
            const cLiked = c.likes?.includes(currentUser.id);
            return (
              <div key={c.id} className="comment-item">
                <SmartImg src={cUser.avatar} alt={cUser.name} className="avatar avatar-xs" />
                <div className="comment-body">
                  <div className="comment-line">
                    <span className="comment-author" onClick={() => openProfile(cUser.id)}>
                      {cUser.handle}
                    </span>
                    <RichText text={c.text} />
                  </div>
                  <div className="comment-meta">
                    <span>{formatTimeAgo(c.createdAt)}</span>
                    <button onClick={() => toggleLikeComment(post.id, c.id)}>
                      {cLiked ? 'Liked' : 'Like'}
                      {c.likes?.length > 0 ? ` · ${c.likes.length}` : ''}
                    </button>
                    <button
                      onClick={() => {
                        setShowComments(true);
                        setReplyTargetId(c.id);
                      }}
                    >
                      Reply
                    </button>
                    {(c.userId === currentUser.id || isOwner) && (
                      <button onClick={() => deleteComment(post.id, c.id)}>Delete</button>
                    )}
                  </div>

                  {c.replies && c.replies.length > 0 && (
                    <div className="comment-replies">
                      {c.replies.map((r) => {
                        const rUser = getUser(r.userId);
                        return (
                          <div key={r.id} className="comment-item" style={{ marginBottom: 6 }}>
                            <SmartImg src={rUser.avatar} alt={rUser.name} className="avatar avatar-xs" />
                            <div className="comment-body">
                              <div className="comment-line">
                                <span className="comment-author" onClick={() => openProfile(rUser.id)}>
                                  {rUser.handle}
                                </span>
                                <RichText text={r.text} />
                              </div>
                              <div className="comment-meta">
                                <span>{formatTimeAgo(r.createdAt)}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {showComments && (
            <form className="comment-input-row" onSubmit={handleCommentSubmit}>
              <SmartImg src={currentUser.avatar} alt={currentUser.name} className="avatar avatar-xs" />
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={replyTargetId ? 'Write a reply...' : 'Add a comment...'}
                aria-label="Add a comment"
              />
              {replyTargetId && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setReplyTargetId(null)}
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={!commentText.trim()}
              >
                Post
              </button>
            </form>
          )}
        </div>
      )}
    </article>
  );
}
