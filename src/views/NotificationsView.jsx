import React, { useMemo, useState } from 'react';
import {
  Heart,
  MessageCircle,
  UserPlus,
  Repeat2,
  AtSign,
  CheckCheck,
} from 'lucide-react';
import { SmartImg } from '../components/SmartMedia';
import { useApp } from '../context/AppContext';
import { formatTimeAgo } from '../utils/helpers';

const TYPE_META = {
  like: { icon: Heart, bg: '#d61f47' },
  comment: { icon: MessageCircle, bg: '#2563eb' },
  follow: { icon: UserPlus, bg: '#1f7a4c' },
  repost: { icon: Repeat2, bg: '#0f766e' },
  mention: { icon: AtSign, bg: '#b4690e' },
};

export default function NotificationsView() {
  const {
    state,
    getUser,
    unreadNotifications,
    markAllNotificationsRead,
    markNotificationRead,
    setDetailPostId,
    openProfile,
  } = useApp();

  const [filter, setFilter] = useState('all'); // all | like | comment | follow | mention

  const list = useMemo(() => {
    if (filter === 'all') return state.notifications;
    return state.notifications.filter((n) => n.type === filter);
  }, [state.notifications, filter]);

  const handleOpen = (notif) => {
    markNotificationRead(notif.id);
    if (notif.postId) {
      setDetailPostId(notif.postId);
    } else {
      openProfile(notif.actorId);
    }
  };

  return (
    <div className="main-content feed-width">
      <div className="page-header">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">
            {unreadNotifications > 0 ? `${unreadNotifications} unread updates` : 'You are all caught up'}
          </p>
        </div>
        {unreadNotifications > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={markAllNotificationsRead}>
            <CheckCheck size={15} /> Mark all read
          </button>
        )}
      </div>

      <div className="chips-row" style={{ marginBottom: 14 }}>
        {[
          { id: 'all', label: 'All' },
          { id: 'like', label: 'Likes' },
          { id: 'comment', label: 'Comments' },
          { id: 'follow', label: 'Follows' },
          { id: 'mention', label: 'Mentions' },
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

      {list.length === 0 ? (
        <div className="empty-state">
          <h3>Nothing here yet</h3>
          <p>Activity matching this filter will show up right here.</p>
        </div>
      ) : (
        <div className="notif-list">
          {list.map((notif) => {
            const actor = getUser(notif.actorId);
            const meta = TYPE_META[notif.type] || TYPE_META.like;
            const Icon = meta.icon;
            const post = notif.postId ? state.posts.find((p) => p.id === notif.postId) : null;
            const thumb = post?.media?.[0];
            return (
              <button
                key={notif.id}
                className={`notif-row ${notif.read ? '' : 'unread'}`}
                onClick={() => handleOpen(notif)}
              >
                <div className="dm-avatar-wrap">
                  <SmartImg src={actor.avatar} alt={actor.name} className="avatar avatar-md" />
                  <span className="notif-icon-badge" style={{ background: meta.bg }}>
                    <Icon size={10} fill={notif.type === 'like' ? '#fff' : 'none'} />
                  </span>
                </div>
                <div className="notif-text">
                  <strong>{actor.name}</strong> {notif.text}
                  <span className="notif-time">{formatTimeAgo(notif.createdAt)}</span>
                </div>
                {thumb && (
                  <SmartImg
                    src={thumb.type === 'video' ? thumb.poster : thumb.url}
                    alt="Post preview"
                    className="notif-thumb"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
