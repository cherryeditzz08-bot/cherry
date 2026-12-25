import React from 'react';
import {
  Home,
  Compass,
  Clapperboard,
  MessageCircle,
  Bell,
  Bookmark,
  User,
  Plus,
  Sun,
  Moon,
  Settings,
} from 'lucide-react';
import CherryLogo from './CherryLogo';
import { SmartImg } from './SmartMedia';
import { useApp } from '../context/AppContext';

export default function Sidebar() {
  const {
    activeView,
    setActiveView,
    openComposer,
    openProfile,
    currentUser,
    unreadNotifications,
    unreadMessages,
    state,
    toggleTheme,
    setSettingsOpen,
    profileUserId,
  } = useApp();

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'reels', label: 'Reels', icon: Clapperboard },
    { id: 'messages', label: 'Messages', icon: MessageCircle, badge: unreadMessages },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { id: 'saved', label: 'Saved', icon: Bookmark },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const handleNav = (id) => {
    if (id === 'profile') {
      openProfile(currentUser.id);
    } else {
      setActiveView(id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isNavActive = (id) => {
    if (id === 'profile') {
      return activeView === 'profile' && (!profileUserId || profileUserId === currentUser.id);
    }
    return activeView === id;
  };

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="sidebar" aria-label="Primary navigation">
        <button
          id="nav-brand-logo"
          className="brand-btn"
          onClick={() => handleNav('home')}
          aria-label="Cherry home"
        >
          <CherryLogo size={30} />
        </button>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                className={`nav-item ${active ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={21} strokeWidth={active ? 2.4 : 1.9} />
                <span>{item.label}</span>
                {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
              </button>
            );
          })}

          <button
            id="nav-create-btn"
            className="create-primary-btn"
            onClick={() => openComposer('post')}
          >
            <Plus size={19} strokeWidth={2.5} />
            <span>Create</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button
            id="nav-user-profile"
            className="sidebar-user"
            onClick={() => openProfile(currentUser.id)}
          >
            <SmartImg src={currentUser.avatar} alt={currentUser.name} className="avatar avatar-sm" />
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{currentUser.name}</div>
              <div className="sidebar-user-handle">@{currentUser.handle}</div>
            </div>
          </button>
          <div className="sidebar-actions-row">
            <button
              id="theme-toggle-btn"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={toggleTheme}
              aria-label="Toggle color theme"
            >
              {state.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span>{state.theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <button
              id="settings-open-btn"
              className="icon-btn sm"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
              title="Settings"
            >
              <Settings size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="mobile-topbar">
        <button className="brand-btn" style={{ padding: 0 }} onClick={() => handleNav('home')}>
          <CherryLogo size={26} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button className="icon-btn sm" onClick={toggleTheme} aria-label="Toggle theme">
            {state.theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <button
            className="icon-btn sm"
            style={{ position: 'relative' }}
            onClick={() => handleNav('notifications')}
            aria-label="Notifications"
          >
            <Bell size={20} />
            {unreadNotifications > 0 && (
              <span
                className="nav-badge"
                style={{ position: 'absolute', top: 0, right: -2, minWidth: 16, height: 16, fontSize: 10 }}
              >
                {unreadNotifications}
              </span>
            )}
          </button>
          <button
            className="icon-btn sm"
            style={{ position: 'relative' }}
            onClick={() => handleNav('messages')}
            aria-label="Messages"
          >
            <MessageCircle size={20} />
            {unreadMessages > 0 && (
              <span
                className="nav-badge"
                style={{ position: 'absolute', top: 0, right: -2, minWidth: 16, height: 16, fontSize: 10 }}
              >
                {unreadMessages}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottombar" aria-label="Mobile navigation">
        <button
          className={`mobile-nav-btn ${activeView === 'home' ? 'active' : ''}`}
          onClick={() => handleNav('home')}
          aria-label="Home"
        >
          <Home size={22} />
        </button>
        <button
          className={`mobile-nav-btn ${activeView === 'explore' ? 'active' : ''}`}
          onClick={() => handleNav('explore')}
          aria-label="Explore"
        >
          <Compass size={22} />
        </button>
        <button
          className="mobile-create-fab"
          onClick={() => openComposer('post')}
          aria-label="Create post"
        >
          <Plus size={22} strokeWidth={2.5} />
        </button>
        <button
          className={`mobile-nav-btn ${activeView === 'reels' ? 'active' : ''}`}
          onClick={() => handleNav('reels')}
          aria-label="Reels"
        >
          <Clapperboard size={22} />
        </button>
        <button
          className={`mobile-nav-btn ${activeView === 'profile' ? 'active' : ''}`}
          onClick={() => handleNav('profile')}
          aria-label="Profile"
        >
          <SmartImg src={currentUser.avatar} alt={currentUser.name} className="avatar avatar-xs" />
        </button>
      </nav>
    </>
  );
}
