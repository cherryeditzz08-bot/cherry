import React, { useRef, useState } from 'react';
import {
  X,
  Upload,
  Image as ImageIcon,
  Film,
  Sparkles,
  MapPin,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PHOTO_FILTERS, STORY_GRADIENTS, generateId, getFilterCss } from '../utils/helpers';

export default function ComposerModal() {
  const {
    composerOpen,
    setComposerOpen,
    composerTab,
    setComposerTab,
    createPost,
    createStory,
    persistFile,
    toast,
  } = useApp();

  const fileInputRef = useRef(null);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [audience, setAudience] = useState('public');
  const [isQuoteStyle, setIsQuoteStyle] = useState(false);
  const [mediaItems, setMediaItems] = useState([]); // [{ id, type, previewUrl, file, ref, filter }]
  const [selectedFilter, setSelectedFilter] = useState('normal');
  const [storyMode, setStoryMode] = useState('media'); // media | text
  const [storyGradient, setStoryGradient] = useState(STORY_GRADIENTS[0].value);
  const [dragOver, setDragOver] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  if (!composerOpen) return null;

  const resetForm = () => {
    mediaItems.forEach((m) => {
      if (m.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(m.previewUrl);
    });
    setCaption('');
    setLocation('');
    setAudience('public');
    setIsQuoteStyle(false);
    setMediaItems([]);
    setSelectedFilter('normal');
    setUrlInput('');
  };

  const close = () => {
    resetForm();
    setComposerOpen(false);
  };

  const addFiles = (files) => {
    const valid = [...files].filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/'));
    if (!valid.length) {
      toast('Please choose image or video files');
      return;
    }
    const next = valid.map((file) => ({
      id: generateId('up'),
      type: file.type.startsWith('video/') ? 'video' : 'image',
      previewUrl: URL.createObjectURL(file),
      file,
      alt: file.name,
    }));
    setMediaItems((prev) => (composerTab === 'reel' || composerTab === 'story' ? next.slice(0, 1) : [...prev, ...next].slice(0, 8)));
  };

  const addFromUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    const isVideo = /\.(mp4|webm|ogg|mov)(\?|$)/i.test(clean);
    setMediaItems((prev) => [
      ...prev,
      { id: generateId('url'), type: isVideo ? 'video' : 'image', previewUrl: clean, remoteUrl: clean, alt: 'Uploaded media' },
    ]);
    setUrlInput('');
  };

  const removeMedia = (id) => {
    setMediaItems((prev) => {
      const target = prev.find((m) => m.id === id);
      if (target?.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((m) => m.id !== id);
    });
  };

  const handlePublish = async () => {
    if (publishing) return;
    if (composerTab === 'story') {
      if (storyMode === 'text' && !caption.trim()) {
        toast('Write something for your text story');
        return;
      }
      if (storyMode === 'media' && mediaItems.length === 0) {
        toast('Attach a photo or video for your story');
        return;
      }
      setPublishing(true);
      try {
        if (storyMode === 'text') {
          createStory({ type: 'text', text: caption.trim(), gradient: storyGradient });
        } else {
          const item = mediaItems[0];
          const savedRef = item.file ? await persistFile(item.file) : item.remoteUrl;
          createStory({ type: item.type, mediaUrl: savedRef, caption: caption.trim() });
        }
        close();
      } finally {
        setPublishing(false);
      }
      return;
    }

    if (composerTab === 'reel' && mediaItems.every((m) => m.type !== 'video')) {
      toast('Reels require a video clip (.mp4, .webm, .mov)');
      return;
    }
    if (!caption.trim() && mediaItems.length === 0) {
      toast('Add a photo, video, or write a post first');
      return;
    }

    setPublishing(true);
    try {
      const storedMedia = [];
      for (const item of mediaItems) {
        const storedUrl = item.file ? await persistFile(item.file) : item.remoteUrl;
        storedMedia.push({
          id: generateId('m'),
          type: item.type,
          url: storedUrl,
          alt: caption.trim() || item.alt || 'Shared on Cherry',
          filter: item.type === 'image' ? selectedFilter : 'normal',
        });
      }

      const kind =
        composerTab === 'reel'
          ? 'reel'
          : storedMedia.length === 0
          ? 'post'
          : storedMedia.some((m) => m.type === 'video')
          ? 'video'
          : 'photo';

      createPost({
        kind,
        caption,
        location,
        audience,
        media: storedMedia,
        isQuoteStyle: kind === 'post' && isQuoteStyle,
      });
      close();
    } finally {
      setPublishing(false);
    }
  };

  const firstImagePreview = mediaItems.find((m) => m.type === 'image');

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Create on Cherry" onClick={close}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Create on Cherry</h2>
          <button className="icon-btn sm" onClick={close} aria-label="Close composer">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* Mode Tabs */}
          <div className="tabs-bar" style={{ marginTop: -8 }}>
            <button
              id="composer-tab-post"
              className={`tab-btn ${composerTab === 'post' ? 'active' : ''}`}
              onClick={() => setComposerTab('post')}
            >
              <ImageIcon size={16} /> Post / Photo / Video
            </button>
            <button
              id="composer-tab-reel"
              className={`tab-btn ${composerTab === 'reel' ? 'active' : ''}`}
              onClick={() => setComposerTab('reel')}
            >
              <Film size={16} /> Reel
            </button>
            <button
              id="composer-tab-story"
              className={`tab-btn ${composerTab === 'story' ? 'active' : ''}`}
              onClick={() => setComposerTab('story')}
            >
              <Sparkles size={16} /> Story
            </button>
          </div>

          {/* Story Mode Toggle */}
          {composerTab === 'story' && (
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <button
                className={`chip ${storyMode === 'media' ? 'active' : ''}`}
                onClick={() => setStoryMode('media')}
              >
                Photo / Video Story
              </button>
              <button
                className={`chip ${storyMode === 'text' ? 'active' : ''}`}
                onClick={() => setStoryMode('text')}
              >
                Text Card Story
              </button>
            </div>
          )}

          {/* Text Story Card */}
          {composerTab === 'story' && storyMode === 'text' ? (
            <div className="field">
              <div className="story-gradient-preview" style={{ background: storyGradient }}>
                {caption.trim() || 'Share a thought for the next 24 hours...'}
              </div>
              <div className="swatch-row">
                {STORY_GRADIENTS.map((g) => (
                  <button
                    key={g.id}
                    className={`grad-dot ${storyGradient === g.value ? 'active' : ''}`}
                    style={{ background: g.value }}
                    onClick={() => setStoryGradient(g.value)}
                    aria-label={`Gradient ${g.label}`}
                  />
                ))}
              </div>
            </div>
          ) : (
            /* Media Dropzone */
            <div className="field">
              <div
                className={`dropzone ${dragOver ? 'dragover' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  addFiles(e.dataTransfer.files);
                }}
              >
                <Upload size={26} style={{ color: 'var(--cherry)', margin: '0 auto 8px' }} />
                <div style={{ fontWeight: 700, fontSize: 14.5 }}>
                  {composerTab === 'reel'
                    ? 'Drop a short video clip here'
                    : 'Drop photos or videos here'}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 3 }}>
                  {composerTab === 'post'
                    ? 'Supports multiple photos for carousels or MP4 / WebM videos'
                    : 'Click to browse from your device'}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  hidden
                  accept={composerTab === 'reel' ? 'video/*' : 'image/*,video/*'}
                  multiple={composerTab === 'post'}
                  onChange={(e) => {
                    if (e.target.files) addFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </div>

              {/* Paste media URL */}
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Or paste an image/video URL..."
                  style={{
                    flex: 1,
                    padding: '7px 12px',
                    borderRadius: 99,
                    border: '1px solid var(--border)',
                    background: 'var(--surface-subtle)',
                    fontSize: 12.5,
                  }}
                />
                <button type="button" className="btn btn-secondary btn-sm" onClick={addFromUrl}>
                  <Plus size={14} /> Add
                </button>
              </div>

              {/* Uploaded Previews */}
              {mediaItems.length > 0 && (
                <div className="composer-preview-grid">
                  {mediaItems.map((item) => (
                    <div key={item.id} className="composer-preview-item">
                      {item.type === 'video' ? (
                        <video src={item.previewUrl} muted playsInline />
                      ) : (
                        <img
                          src={item.previewUrl}
                          alt={item.alt}
                          style={{ filter: getFilterCss(selectedFilter) }}
                        />
                      )}
                      <button
                        className="preview-remove"
                        onClick={() => removeMedia(item.id)}
                        aria-label="Remove media"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Photo Filter Strip */}
              {firstImagePreview && composerTab === 'post' && (
                <div style={{ marginTop: 10 }}>
                  <div className="field-label">Photo Filter</div>
                  <div className="filter-strip">
                    {PHOTO_FILTERS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`filter-swatch ${selectedFilter === f.id ? 'active' : ''}`}
                        onClick={() => setSelectedFilter(f.id)}
                      >
                        <img src={firstImagePreview.previewUrl} alt={f.label} style={{ filter: f.css }} />
                        <span>{f.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Caption */}
          <div className="field">
            <label className="field-label" htmlFor="composer-caption">
              {composerTab === 'story' ? 'Story text / caption' : 'Caption & hashtags'}
            </label>
            <textarea
              id="composer-caption"
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write something memorable... use #hashtags and @mentions"
            />
          </div>

          {composerTab === 'post' && mediaItems.length === 0 && (
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 12, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isQuoteStyle}
                onChange={(e) => setIsQuoteStyle(e.target.checked)}
              />
              Format as editorial quote card
            </label>
          )}

          {composerTab !== 'story' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label className="field-label" htmlFor="composer-location">
                  <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Location
                </label>
                <input
                  id="composer-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Add city or place"
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label className="field-label" htmlFor="composer-audience">
                  Audience
                </label>
                <select
                  id="composer-audience"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                >
                  <option value="public">Public</option>
                  <option value="followers">Followers only</option>
                  <option value="private">Only me</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={close}>
            Cancel
          </button>
          <button
            id="composer-publish-btn"
            className="btn btn-primary"
            onClick={handlePublish}
            disabled={publishing}
          >
            {publishing
              ? 'Publishing...'
              : composerTab === 'story'
              ? 'Share to Story'
              : composerTab === 'reel'
              ? 'Publish Reel'
              : 'Share Post'}
          </button>
        </div>
      </div>
    </div>
  );
}
