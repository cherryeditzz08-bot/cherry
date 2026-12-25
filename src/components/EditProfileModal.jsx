import React, { useEffect, useRef, useState } from 'react';
import { X, Camera } from 'lucide-react';
import { SmartImg } from './SmartMedia';
import { useApp } from '../context/AppContext';

export default function EditProfileModal() {
  const { editProfileOpen, setEditProfileOpen, currentUser, updateProfile, persistFile } = useApp();
  const [name, setName] = useState(currentUser.name);
  const [handle, setHandle] = useState(currentUser.handle);
  const [bio, setBio] = useState(currentUser.bio);
  const [location, setLocation] = useState(currentUser.location || '');
  const [website, setWebsite] = useState(currentUser.website || '');
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [cover, setCover] = useState(currentUser.cover);

  const avatarRef = useRef(null);
  const coverRef = useRef(null);

  useEffect(() => {
    if (editProfileOpen) {
      setName(currentUser.name);
      setHandle(currentUser.handle);
      setBio(currentUser.bio);
      setLocation(currentUser.location || '');
      setWebsite(currentUser.website || '');
      setAvatar(currentUser.avatar);
      setCover(currentUser.cover);
    }
  }, [editProfileOpen, currentUser]);

  if (!editProfileOpen) return null;

  const handleImagePick = async (file, target) => {
    if (!file || !file.type.startsWith('image/')) return;
    const ref = await persistFile(file);
    if (target === 'avatar') setAvatar(ref);
    else setCover(ref);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      handle: handle.toLowerCase().replace(/[^a-z0-9_.]/g, '') || currentUser.handle,
      bio: bio.trim(),
      location: location.trim(),
      website: website.trim(),
      avatar,
      cover,
    });
    setEditProfileOpen(false);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Edit profile"
      onClick={() => setEditProfileOpen(false)}
    >
      <form className="modal-dialog" onSubmit={handleSave} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Edit profile</h2>
          <button
            type="button"
            className="icon-btn sm"
            onClick={() => setEditProfileOpen(false)}
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>

        <div className="modal-body">
          {/* Cover + Avatar upload preview */}
          <div style={{ position: 'relative', marginBottom: 42 }}>
            <div style={{ height: 132, borderRadius: 14, overflow: 'hidden', position: 'relative', background: 'var(--surface-subtle)' }}>
              <SmartImg src={cover} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <button
                type="button"
                className="btn btn-sm"
                style={{
                  position: 'absolute',
                  right: 10,
                  bottom: 10,
                  background: 'rgba(17,15,16,0.68)',
                  color: '#fff',
                }}
                onClick={() => coverRef.current?.click()}
              >
                <Camera size={14} /> Change cover
              </button>
              <input
                ref={coverRef}
                type="file"
                hidden
                accept="image/*"
                onChange={(e) => handleImagePick(e.target.files?.[0], 'cover')}
              />
            </div>

            <div style={{ position: 'absolute', left: 16, bottom: -32 }}>
              <div style={{ position: 'relative', width: 78, height: 78 }}>
                <SmartImg
                  src={avatar}
                  alt="Avatar"
                  className="avatar"
                  style={{ width: 78, height: 78, border: '3px solid var(--surface)' }}
                />
                <button
                  type="button"
                  onClick={() => avatarRef.current?.click()}
                  style={{
                    position: 'absolute',
                    right: -2,
                    bottom: -2,
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'var(--cherry)',
                    color: '#fff',
                    border: '2px solid var(--surface)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  aria-label="Change avatar"
                >
                  <Camera size={13} />
                </button>
                <input
                  ref={avatarRef}
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleImagePick(e.target.files?.[0], 'avatar')}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="field">
              <label className="field-label" htmlFor="edit-name">Display name</label>
              <input id="edit-name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="edit-handle">Handle</label>
              <input id="edit-handle" type="text" value={handle} onChange={(e) => setHandle(e.target.value)} required />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="edit-bio">Bio</label>
            <textarea id="edit-bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label className="field-label" htmlFor="edit-location">Location</label>
              <input id="edit-location" type="text" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label className="field-label" htmlFor="edit-website">Website</label>
              <input id="edit-website" type="text" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={() => setEditProfileOpen(false)}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save profile
          </button>
        </div>
      </form>
    </div>
  );
}
