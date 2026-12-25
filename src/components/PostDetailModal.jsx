import React, { useState, useEffect } from 'react';
import {
  X,
  Heart,
  MessageCircle,
  Bookmark,
  Send,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import { SmartImg, SmartVideo } from './SmartMedia';
import RichText from './RichText';
import { useApp } from '../context/AppContext';
import { formatCount, formatTimeAgo, getFilterCss } from '../utils/helpers';

export default function PostDetailModal() {
  const {
    state,
    detailPostId,
    setDetailPostId,
    currentUser,
    getUser,
    openProfile,
    toggleLikePost,
    toggleSavePost,
    addComment,
    deleteComment,
    setSharePostId,
    deletePost,
  } = useApp();

  const [slideIdx, setSlideIdx] = useState(0);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    setSlideIdx(0);
    setCommentText('');
  }, [detailPostId]);

  useEffect(() => {
    if (!detailPostId) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setDetailPostId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailPostId, setDetailPostId]);

  if (!detailPostId) return null;
  const post = state.posts.find((p) => p.id === detailPostId);
  if (!post) return null;

  const author = getUser(post.userId);
  const isLiked = post.likes.includes(currentUser.id);
  const isSaved = post.savedBy.includes(currentUser.id);
  const isOwner = author.id === currentUser.id;
  const hasMedia = post.media && post.media.length > 0;
  const currentMedia = hasMedia ? post.media[Math.min(slideIdx, post.media.length - 1)] : null;

  const submitComment = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post.id, commentText);
    setCommentText('');
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Post details"
      onClick={() => setDetailPostId(null)}
    >
      <div className="modal-dialog wide" onClick={(e) => e.stopPropagation()}>
        <div className="lightbox-layout">
          {/* Left Media Stage */}
          <div className="lightbox-media">
            {hasMedia ? (
              currentMedia.type === 'video' ? (
                <SmartVideo
                  src={currentMedia.url}
                  poster={currentMedia.poster}
                  controls
                  autoPlay
                  loop
                  playsInline
                  style={{ filter: getFilterCss(currentMedia.filter) }}
                />
              ) : (
                <SmartImg
                  src={currentMedia.url}
                  alt={currentMedia.alt || post.caption}
                  style={{ filter: getFilterCss(currentMedia.filter) }}
                />
              )
            ) : (
              <div className="lightbox-text-stage">
                <RichText text={post.caption} />
              </div>
            )}

            {hasMedia && post.media.length > 1 && (
              <>
                {slideIdx > 0 && (
                  <button
                    className="carousel-arrow prev"
                    onClick={() => setSlideIdx((i) => i - 1)}
                    aria-label="Previous slide"
                  >
                    <ChevronLeft size={18} />
                  </button>
                )}
                {slideIdx < post.media.length - 1 && (
                  <button
                    className="carousel-arrow next"
                    onClick={() => setSlideIdx((i) => i + 1)}
                    aria-label="Next slide"
                  >
                    <ChevronRight size={18} />
                  </button>
                )}
              </>
            )}
          </div>

          {/* Right Discussion Pane */}
          <div className="lightbox-side">
            <div className="modal-header" style={{ padding: '12px 14px' }}>
              <button
                style={{ display: 'flex', alignItems: 'center', gap: 9, textAlign: 'left' }}
                onClick={() => openProfile(author.id)}
              >
                <SmartImg src={author.avatar} alt={author.name} className="avatar avatar-sm" />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13.5, fontWeight: 700 }}>
                    <span>{author.name}</span>
                    {author.verified && <BadgeCheck size={14} className="verified-icon" />}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                    @{author.handle} · {formatTimeAgo(post.createdAt)}
                  </div>
                </div>
              </button>
              <div style={{ display: 'flex', gap: 4 }}>
                {isOwner && (
                  <button
                    className="icon-btn sm"
                    onClick={() => deletePost(post.id)}
                    aria-label="Delete post"
                    title="Delete post"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
                <button
                  className="icon-btn sm"
                  onClick={() => setDetailPostId(null)}
                  aria-label="Close post details"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            <div className="lightbox-comments">
              {hasMedia && post.caption && (
                <div className="comment-item" style={{ paddingBottom: 12, marginBottom: 14, borderBottom: '1px solid var(--border)' }}>
                  <SmartImg src={author.avatar} alt={author.name} className="avatar avatar-xs" />
                  <div className="comment-body">
                    <div className="comment-line">
                      <span className="comment-author" onClick={() => openProfile(author.id)}>
                        {author.handle}
                      </span>
                      <RichText text={post.caption} />
                    </div>
                  </div>
                </div>
              )}

              {post.comments.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--ink-muted)', fontSize: 13, padding: '24px 0' }}>
                  No comments yet. Start the conversation!
                </div>
              ) : (
                post.comments.map((c) => {
                  const u = getUser(c.userId);
                  return (
                    <div key={c.id} className="comment-item">
                      <SmartImg src={u.avatar} alt={u.name} className="avatar avatar-xs" />
                      <div className="comment-body">
                        <div className="comment-line">
                          <span className="comment-author" onClick={() => openProfile(u.id)}>
                            {u.handle}
                          </span>
                          <RichText text={c.text} />
                        </div>
                        <div className="comment-meta">
                          <span>{formatTimeAgo(c.createdAt)}</span>
                          {(c.userId === currentUser.id || isOwner) && (
                            <button onClick={() => deleteComment(post.id, c.id)}>Delete</button>
                          )}
                        </div>
                        {c.replies?.length > 0 && (
                          <div className="comment-replies">
                            {c.replies.map((r) => {
                              const ru = getUser(r.userId);
                              return (
                                <div key={r.id} className="comment-item" style={{ marginBottom: 4 }}>
                                  <SmartImg src={ru.avatar} alt={ru.name} className="avatar avatar-xs" />
                                  <div className="comment-body">
                                    <div className="comment-line">
                                      <span className="comment-author">{ru.handle}</span>
                                      <RichText text={r.text} />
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
                })
              )}
            </div>

            <div style={{ borderTop: '1px solid var(--border)', padding: '8px 14px 12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    className={`action-btn ${isLiked ? 'liked' : ''}`}
                    onClick={() => toggleLikePost(post.id)}
                  >
                    <Heart size={19} fill={isLiked ? 'currentColor' : 'none'} />
                    <span>{formatCount(post.likes.length)}</span>
                  </button>
                  <button className="action-btn">
                    <MessageCircle size={19} />
                    <span>{formatCount(post.comments.length)}</span>
                  </button>
                  <button className="action-btn" onClick={() => setSharePostId(post.id)}>
                    <Send size={17} />
                  </button>
                </div>
                <button
                  className={`action-btn ${isSaved ? 'saved' : ''}`}
                  onClick={() => toggleSavePost(post.id)}
                >
                  <Bookmark size={19} fill={isSaved ? 'currentColor' : 'none'} />
                </button>
              </div>
              <form className="comment-input-row" style={{ marginTop: 0 }} onSubmit={submitComment}>
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={!commentText.trim()}>
                  Post
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
