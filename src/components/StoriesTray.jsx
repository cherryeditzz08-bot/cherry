import React, { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { SmartImg } from './SmartMedia';
import { useApp } from '../context/AppContext';

export default function StoriesTray() {
  const { state, currentUser, getUser, openComposer, setActiveStoryUserId } = useApp();

  // Group stories by user while preserving order
  const storyGroups = useMemo(() => {
    const map = new Map();
    state.stories.forEach((story) => {
      if (!map.has(story.userId)) map.set(story.userId, []);
      map.get(story.userId).push(story);
    });
    const list = [];
    map.forEach((stories, userId) => {
      const hasUnseen = stories.some((s) => !s.seenBy.includes(currentUser.id));
      list.push({ userId, stories, hasUnseen });
    });
    // Put current user first if they have stories
    list.sort((a, b) => {
      if (a.userId === currentUser.id) return -1;
      if (b.userId === currentUser.id) return 1;
      if (a.hasUnseen !== b.hasUnseen) return a.hasUnseen ? -1 : 1;
      return 0;
    });
    return list;
  }, [state.stories, currentUser.id]);

  const myGroup = storyGroups.find((g) => g.userId === currentUser.id);
  const otherGroups = storyGroups.filter((g) => g.userId !== currentUser.id);

  return (
    <section className="stories-card" aria-label="Stories">
      <div className="stories-track">
        {/* Current User Story / Add button */}
        <button
          id="story-add-btn"
          className="story-item"
          onClick={() => {
            if (myGroup) {
              setActiveStoryUserId(currentUser.id);
            } else {
              openComposer('story');
            }
          }}
        >
          <div className={`story-ring ${myGroup?.hasUnseen ? 'unseen' : ''}`}>
            <div className="story-ring-inner">
              <SmartImg src={currentUser.avatar} alt="Your story" />
            </div>
            <span
              className="story-add-badge"
              onClick={(e) => {
                e.stopPropagation();
                openComposer('story');
              }}
              title="Add to your story"
            >
              <Plus size={12} strokeWidth={3} />
            </span>
          </div>
          <span className="story-name">{myGroup ? 'Your story' : 'Add story'}</span>
        </button>

        {otherGroups.map((group) => {
          const user = getUser(group.userId);
          return (
            <button
              key={group.userId}
              className="story-item"
              onClick={() => setActiveStoryUserId(group.userId)}
              aria-label={`View ${user.name}'s story`}
            >
              <div className={`story-ring ${group.hasUnseen ? 'unseen' : ''}`}>
                <div className="story-ring-inner">
                  <SmartImg src={user.avatar} alt={user.name} />
                </div>
              </div>
              <span className="story-name">{user.name.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
