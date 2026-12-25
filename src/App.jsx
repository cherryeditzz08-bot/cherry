import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import RightRail from './components/RightRail';
import HomeView from './views/HomeView';
import ExploreView from './views/ExploreView';
import ReelsView from './views/ReelsView';
import MessagesView from './views/MessagesView';
import NotificationsView from './views/NotificationsView';
import SavedView from './views/SavedView';
import ProfileView from './views/ProfileView';
import ComposerModal from './components/ComposerModal';
import StoryViewer from './components/StoryViewer';
import PostDetailModal from './components/PostDetailModal';
import ShareModal from './components/ShareModal';
import EditProfileModal from './components/EditProfileModal';
import FollowListModal from './components/FollowListModal';
import SettingsModal from './components/SettingsModal';

function CherryShell() {
  const { activeView, toasts } = useApp();
  const showRightRail = activeView === 'home' || activeView === 'notifications';

  return (
    <>
      <div className={`app-shell ${showRightRail ? '' : 'wide-mode'}`}>
        <Sidebar />
        <main>
          {activeView === 'home' && <HomeView />}
          {activeView === 'explore' && <ExploreView />}
          {activeView === 'reels' && <ReelsView />}
          {activeView === 'messages' && <MessagesView />}
          {activeView === 'notifications' && <NotificationsView />}
          {activeView === 'saved' && <SavedView />}
          {activeView === 'profile' && <ProfileView />}
        </main>
        {showRightRail && <RightRail />}
      </div>

      {/* Overlays & Modals */}
      <ComposerModal />
      <StoryViewer />
      <PostDetailModal />
      <ShareModal />
      <EditProfileModal />
      <FollowListModal />
      <SettingsModal />

      {/* Toast Stack */}
      <div className="toast-stack" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.message}
          </div>
        ))}
      </div>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <CherryShell />
    </AppProvider>
  );
}
