import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  SEED_USERS,
  SEED_POSTS,
  SEED_STORIES,
  SEED_CONVERSATIONS,
  SEED_NOTIFICATIONS,
} from '../data/seed';
import { clearAllMedia, saveMediaBlob } from '../data/mediaDb';
import { generateId } from '../utils/helpers';

const STORAGE_KEY = 'cherry_app_state_v1';

const AppContext = createContext(null);

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.posts)) {
        return parsed;
      }
    }
  } catch {
    // fallback to seed
  }
  return {
    currentUserId: 'u_maya',
    users: SEED_USERS,
    posts: SEED_POSTS,
    stories: SEED_STORIES,
    conversations: SEED_CONVERSATIONS,
    notifications: SEED_NOTIFICATIONS,
    theme: 'light',
    reducedMotion: false,
  };
}

const SIMULATED_REPLIES = [
  'Love this — sending you something similar in a second!',
  'Ooh that looks so good. Definitely trying this this weekend.',
  'Appreciate you sharing! The lighting in that frame is spot on.',
  'Bookmarking that idea for sure. Catch up soon!',
  'Haha yes, couldn’t agree more.',
];

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  // Navigation & UI state
  const [activeView, setActiveView] = useState('home'); // home | explore | reels | messages | notifications | saved | profile
  const [profileUserId, setProfileUserId] = useState(null);
  const [exploreQuery, setExploreQuery] = useState('');
  const [exploreTag, setExploreTag] = useState('all');
  const [activeConvId, setActiveConvId] = useState(null);

  // Modals
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerTab, setComposerTab] = useState('post'); // post | reel | story
  const [activeStoryUserId, setActiveStoryUserId] = useState(null);
  const [detailPostId, setDetailPostId] = useState(null);
  const [sharePostId, setSharePostId] = useState(null);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [followModal, setFollowModal] = useState(null); // { userId, mode: 'followers' | 'following' }
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message) => {
    const id = generateId('t');
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2800);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota warnings; large media lives in IndexedDB
    }
  }, [state]);

  // Apply theme & reduced motion
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme || 'light');
    document.documentElement.setAttribute('data-reduced-motion', String(Boolean(state.reducedMotion)));
  }, [state.theme, state.reducedMotion]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) || state.users[0],
    [state.users, state.currentUserId]
  );

  const getUser = useCallback(
    (id) => state.users.find((u) => u.id === id) || state.users[0],
    [state.users]
  );

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const unreadMessages = useMemo(
    () => state.conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0),
    [state.conversations]
  );

  const openProfile = useCallback((userId) => {
    setProfileUserId(userId);
    setActiveView('profile');
    setDetailPostId(null);
    setFollowModal(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openTag = useCallback((tag) => {
    const normalized = tag.startsWith('#') ? tag.toLowerCase() : `#${tag.toLowerCase()}`;
    setExploreTag(normalized);
    setExploreQuery('');
    setActiveView('explore');
    setDetailPostId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openComposer = useCallback((tab = 'post') => {
    setComposerTab(tab);
    setComposerOpen(true);
  }, []);

  const openConversationWith = useCallback(
    (userId) => {
      if (userId === state.currentUserId) return;
      let existingId = null;
      setState((prev) => {
        const found = prev.conversations.find((c) => c.participantId === userId);
        if (found) {
          existingId = found.id;
          return {
            ...prev,
            conversations: prev.conversations.map((c) =>
              c.id === found.id ? { ...c, unreadCount: 0 } : c
            ),
          };
        }
        const newId = generateId('conv');
        existingId = newId;
        return {
          ...prev,
          conversations: [
            { id: newId, participantId: userId, unreadCount: 0, messages: [] },
            ...prev.conversations,
          ],
        };
      });
      setTimeout(() => {
        setActiveConvId(existingId);
        setActiveView('messages');
      }, 0);
    },
    [state.currentUserId]
  );

  // Store a File/Blob persistently and return `idb:...` ref
  const persistFile = useCallback(async (file) => {
    const key = generateId('media');
    return saveMediaBlob(key, file);
  }, []);

  // Post actions
  const createPost = useCallback(
    ({ kind = 'post', caption = '', location = '', audience = 'public', media = [], aspect = '4:5', isQuoteStyle = false }) => {
      const newPost = {
        id: generateId('p'),
        userId: state.currentUserId,
        kind,
        isQuoteStyle,
        caption: caption.trim(),
        location: location.trim(),
        audience,
        media,
        aspect,
        likes: [],
        reposts: [],
        savedBy: [],
        comments: [],
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        posts: [newPost, ...prev.posts],
      }));
      toast(kind === 'reel' ? 'Reel published to Cherry' : 'Post shared to your feed');
      return newPost;
    },
    [state.currentUserId, toast]
  );

  const updatePostCaption = useCallback(
    (postId, caption) => {
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) => (p.id === postId ? { ...p, caption: caption.trim() } : p)),
      }));
      toast('Post updated');
    },
    [toast]
  );

  const deletePost = useCallback(
    (postId) => {
      setState((prev) => ({
        ...prev,
        posts: prev.posts.filter((p) => p.id !== postId),
      }));
      if (detailPostId === postId) setDetailPostId(null);
      toast('Post deleted');
    },
    [detailPostId, toast]
  );

  const toggleLikePost = useCallback(
    (postId, forceLike = false) => {
      setState((prev) => {
        const target = prev.posts.find((p) => p.id === postId);
        if (!target) return prev;
        const alreadyLiked = target.likes.includes(prev.currentUserId);
        if (forceLike && alreadyLiked) return prev;
        const nextLikes = alreadyLiked
          ? target.likes.filter((id) => id !== prev.currentUserId)
          : [...target.likes, prev.currentUserId];
        return {
          ...prev,
          posts: prev.posts.map((p) => (p.id === postId ? { ...p, likes: nextLikes } : p)),
        };
      });
    },
    []
  );

  const toggleSavePost = useCallback(
    (postId) => {
      let savedNow = false;
      setState((prev) => {
        const target = prev.posts.find((p) => p.id === postId);
        if (!target) return prev;
        const alreadySaved = target.savedBy.includes(prev.currentUserId);
        savedNow = !alreadySaved;
        const nextSaved = alreadySaved
          ? target.savedBy.filter((id) => id !== prev.currentUserId)
          : [...target.savedBy, prev.currentUserId];
        return {
          ...prev,
          posts: prev.posts.map((p) => (p.id === postId ? { ...p, savedBy: nextSaved } : p)),
        };
      });
      toast(savedNow ? 'Saved to your collection' : 'Removed from Saved');
    },
    [toast]
  );

  const toggleRepost = useCallback(
    (postId) => {
      let repostedNow = false;
      setState((prev) => {
        const target = prev.posts.find((p) => p.id === postId);
        if (!target) return prev;
        const already = target.reposts.includes(prev.currentUserId);
        repostedNow = !already;
        const next = already
          ? target.reposts.filter((id) => id !== prev.currentUserId)
          : [...target.reposts, prev.currentUserId];
        return {
          ...prev,
          posts: prev.posts.map((p) => (p.id === postId ? { ...p, reposts: next } : p)),
        };
      });
      toast(repostedNow ? 'Reposted to your circle' : 'Repost undone');
    },
    [toast]
  );

  const addComment = useCallback(
    (postId, text, parentCommentId = null) => {
      const clean = text.trim();
      if (!clean) return;
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) => {
          if (p.id !== postId) return p;
          if (parentCommentId) {
            return {
              ...p,
              comments: p.comments.map((c) =>
                c.id === parentCommentId
                  ? {
                      ...c,
                      replies: [
                        ...(c.replies || []),
                        {
                          id: generateId('r'),
                          userId: prev.currentUserId,
                          text: clean,
                          createdAt: new Date().toISOString(),
                        },
                      ],
                    }
                  : c
              ),
            };
          }
          return {
            ...p,
            comments: [
              ...p.comments,
              {
                id: generateId('c'),
                userId: prev.currentUserId,
                text: clean,
                createdAt: new Date().toISOString(),
                likes: [],
                replies: [],
              },
            ],
          };
        }),
      }));
    },
    []
  );

  const toggleLikeComment = useCallback((postId, commentId) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: p.comments.map((c) => {
            if (c.id !== commentId) return c;
            const liked = c.likes.includes(prev.currentUserId);
            return {
              ...c,
              likes: liked
                ? c.likes.filter((id) => id !== prev.currentUserId)
                : [...c.likes, prev.currentUserId],
            };
          }),
        };
      }),
    }));
  }, []);

  const deleteComment = useCallback(
    (postId, commentId) => {
      setState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === postId
            ? { ...p, comments: p.comments.filter((c) => c.id !== commentId) }
            : p
        ),
      }));
      toast('Comment removed');
    },
    [toast]
  );

  // Story actions
  const createStory = useCallback(
    (storyData) => {
      const story = {
        id: generateId('s'),
        userId: state.currentUserId,
        createdAt: new Date().toISOString(),
        seenBy: [],
        ...storyData,
      };
      setState((prev) => ({
        ...prev,
        stories: [story, ...prev.stories],
      }));
      toast('Added to your Story');
    },
    [state.currentUserId, toast]
  );

  const markStorySeen = useCallback((storyId) => {
    setState((prev) => ({
      ...prev,
      stories: prev.stories.map((s) =>
        s.id === storyId && !s.seenBy.includes(prev.currentUserId)
          ? { ...s, seenBy: [...s.seenBy, prev.currentUserId] }
          : s
      ),
    }));
  }, []);

  // Follow actions
  const toggleFollow = useCallback(
    (targetUserId) => {
      if (targetUserId === state.currentUserId) return;
      let nowFollowing = false;
      setState((prev) => {
        const me = prev.users.find((u) => u.id === prev.currentUserId);
        const already = me.following.includes(targetUserId);
        nowFollowing = !already;
        return {
          ...prev,
          users: prev.users.map((u) => {
            if (u.id === prev.currentUserId) {
              return {
                ...u,
                following: already
                  ? u.following.filter((id) => id !== targetUserId)
                  : [...u.following, targetUserId],
              };
            }
            if (u.id === targetUserId) {
              return {
                ...u,
                followers: already
                  ? u.followers.filter((id) => id !== prev.currentUserId)
                  : [...u.followers, prev.currentUserId],
              };
            }
            return u;
          }),
        };
      });
      toast(nowFollowing ? 'Following creator' : 'Unfollowed creator');
    },
    [state.currentUserId, toast]
  );

  // Messaging
  const markConversationRead = useCallback((convId) => {
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === convId ? { ...c, unreadCount: 0 } : c
      ),
    }));
  }, []);

  const sendMessage = useCallback(
    (convId, { text = '', mediaUrl = null, mediaType = null, sharedPostId = null }) => {
      if (!text.trim() && !mediaUrl && !sharedPostId) return;
      const newMsg = {
        id: generateId('msg'),
        senderId: state.currentUserId,
        text: text.trim(),
        mediaUrl,
        mediaType,
        sharedPostId,
        createdAt: new Date().toISOString(),
      };
      let participantId = null;
      setState((prev) => {
        const conv = prev.conversations.find((c) => c.id === convId);
        if (conv) participantId = conv.participantId;
        return {
          ...prev,
          conversations: prev.conversations
            .map((c) =>
              c.id === convId
                ? { ...c, unreadCount: 0, messages: [...c.messages, newMsg] }
                : c
            )
            .sort((a, b) => {
              const aLast = a.messages[a.messages.length - 1]?.createdAt || '';
              const bLast = b.messages[b.messages.length - 1]?.createdAt || '';
              return bLast.localeCompare(aLast);
            }),
        };
      });

      // Gentle simulated reply so DMs feel interactive
      if (participantId && participantId !== state.currentUserId) {
        const replyText = SIMULATED_REPLIES[Math.floor(Math.random() * SIMULATED_REPLIES.length)];
        const sender = participantId;
        window.setTimeout(() => {
          setState((prev) => ({
            ...prev,
            conversations: prev.conversations.map((c) =>
              c.id === convId
                ? {
                    ...c,
                    messages: [
                      ...c.messages,
                      {
                        id: generateId('msg'),
                        senderId: sender,
                        text: replyText,
                        createdAt: new Date().toISOString(),
                      },
                    ],
                  }
                : c
            ),
          }));
        }, 1250);
      }
    },
    [state.currentUserId]
  );

  const sharePostToUser = useCallback(
    (postId, recipientUserId, note = '') => {
      let targetConvId = null;
      setState((prev) => {
        const existing = prev.conversations.find((c) => c.participantId === recipientUserId);
        const msg = {
          id: generateId('msg'),
          senderId: prev.currentUserId,
          text: note.trim() || 'Check out this post on Cherry',
          sharedPostId: postId,
          createdAt: new Date().toISOString(),
        };
        if (existing) {
          targetConvId = existing.id;
          return {
            ...prev,
            conversations: prev.conversations.map((c) =>
              c.id === existing.id ? { ...c, messages: [...c.messages, msg] } : c
            ),
          };
        }
        targetConvId = generateId('conv');
        return {
          ...prev,
          conversations: [
            { id: targetConvId, participantId: recipientUserId, unreadCount: 0, messages: [msg] },
            ...prev.conversations,
          ],
        };
      });
      setSharePostId(null);
      const user = state.users.find((u) => u.id === recipientUserId);
      toast(`Shared with ${user?.name || 'friend'}`);
    },
    [state.users, toast]
  );

  // Notifications
  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    toast('All notifications marked read');
  }, [toast]);

  const markNotificationRead = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  // Profile & Account
  const updateProfile = useCallback(
    (patch) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...patch } : u)),
      }));
      toast('Profile updated');
    },
    [toast]
  );

  const switchAccount = useCallback(
    (userId) => {
      setState((prev) => ({ ...prev, currentUserId: userId }));
      setProfileUserId(null);
      const target = state.users.find((u) => u.id === userId);
      toast(`Switched to ${target?.name || 'account'}`);
    },
    [state.users, toast]
  );

  const createAccount = useCallback(
    ({ name, handle, bio }) => {
      const cleanHandle = handle.toLowerCase().replace(/[^a-z0-9_.]/g, '') || 'creator';
      const newUser = {
        id: generateId('u'),
        name: name.trim(),
        handle: cleanHandle,
        avatar: './media/avatar-maya.jpg',
        cover: './media/cover-studio.jpg',
        bio: bio.trim() || 'New on Cherry.',
        website: '',
        location: '',
        verified: false,
        online: true,
        isPrivate: false,
        followers: ['u_maya'],
        following: ['u_maya', 'u_kenji'],
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        currentUserId: newUser.id,
      }));
      toast(`Welcome to Cherry, ${newUser.name}!`);
    },
    [toast]
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setState((prev) => ({ ...prev, reducedMotion: !prev.reducedMotion }));
  }, []);

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cherry-data-export.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('Exported Cherry data as JSON');
  }, [state, toast]);

  const resetDemoData = useCallback(async () => {
    await clearAllMedia();
    localStorage.removeItem(STORAGE_KEY);
    setState({
      currentUserId: 'u_maya',
      users: SEED_USERS,
      posts: SEED_POSTS,
      stories: SEED_STORIES,
      conversations: SEED_CONVERSATIONS,
      notifications: SEED_NOTIFICATIONS,
      theme: state.theme,
      reducedMotion: false,
    });
    setActiveView('home');
    setSettingsOpen(false);
    toast('Demo data restored');
  }, [state.theme, toast]);

  const copyPostLink = useCallback(
    async (postId) => {
      const url = `${window.location.origin}${window.location.pathname}#post-${postId}`;
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        // clipboard may be blocked in some contexts
      }
      toast('Post link copied to clipboard');
    },
    [toast]
  );

  const value = {
    state,
    currentUser,
    getUser,
    unreadNotifications,
    unreadMessages,
    activeView,
    setActiveView,
    profileUserId,
    setProfileUserId,
    exploreQuery,
    setExploreQuery,
    exploreTag,
    setExploreTag,
    activeConvId,
    setActiveConvId,
    composerOpen,
    setComposerOpen,
    composerTab,
    setComposerTab,
    openComposer,
    activeStoryUserId,
    setActiveStoryUserId,
    detailPostId,
    setDetailPostId,
    sharePostId,
    setSharePostId,
    editProfileOpen,
    setEditProfileOpen,
    followModal,
    setFollowModal,
    settingsOpen,
    setSettingsOpen,
    toasts,
    toast,
    openProfile,
    openTag,
    openConversationWith,
    persistFile,
    createPost,
    updatePostCaption,
    deletePost,
    toggleLikePost,
    toggleSavePost,
    toggleRepost,
    addComment,
    toggleLikeComment,
    deleteComment,
    createStory,
    markStorySeen,
    toggleFollow,
    markConversationRead,
    sendMessage,
    sharePostToUser,
    markAllNotificationsRead,
    markNotificationRead,
    updateProfile,
    switchAccount,
    createAccount,
    toggleTheme,
    toggleReducedMotion,
    exportData,
    resetDemoData,
    copyPostLink,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
