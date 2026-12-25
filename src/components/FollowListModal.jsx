import React from 'react';
import { X, BadgeCheck } from 'lucide-react';
import { SmartImg } from './SmartMedia';
import { useApp } from '../context/AppContext';

export default function FollowListModal() {
  const { followModal, setFollowModal, getUser, currentUser, toggleFollow, openProfile } = useApp();
  if (!followModal) return null;

  const targetUser = getUser(followModal.userId);
  const ids = followModal.mode === 'followers' ? targetUser.followers : targetUser.following;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={followModal.mode}
      onClick={() => setFollowModal(null)}
    >
      <div className="modal-dialog narrow" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title" style={{ textTransform: 'capitalize' }}>
            {followModal.mode}
          </h2>
          <button className="icon-btn sm" onClick={() => setFollowModal(null)} aria-label="Close">
            <X size={19} />
          </button>
        </div>
        <div className="modal-body">
          {ids.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--ink-muted)', fontSize: 14 }}>
              No users here yet.
            </p>
          ) : (
            ids.map((id) => {
              const user = getUser(id);
              const isMe = user.id === currentUser.id;
              const isFollowing = currentUser.following.includes(user.id);
              return (
                <div key={id} className="suggest-row">
                  <button
                    className="suggest-info"
                    style={{ display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left' }}
                    onClick={() => openProfile(user.id)}
                  >
                    <SmartImg src={user.avatar} alt={user.name} className="avatar avatar-sm" />
                    <div>
                      <div className="suggest-name">
                        <span>{user.name}</span>
                        {user.verified && <BadgeCheck size={14} className="verified-icon" />}
                      </div>
                      <div className="suggest-handle">@{user.handle}</div>
                    </div>
                  </button>
                  {!isMe && (
                    <button
                      className={`follow-pill ${isFollowing ? 'following' : ''}`}
                      onClick={() => toggleFollow(user.id)}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
