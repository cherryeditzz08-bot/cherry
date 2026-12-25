import React, { useEffect, useState } from 'react';
import { getMediaBlobUrl } from '../data/mediaDb';

export function useResolvedMedia(src) {
  const [resolved, setResolved] = useState(src && !src.startsWith('idb:') ? src : null);

  useEffect(() => {
    let active = true;
    let createdUrl = null;
    if (!src) {
      setResolved(null);
      return undefined;
    }
    if (!src.startsWith('idb:')) {
      setResolved(src.startsWith('/media/') ? `.${src}` : src);
      return undefined;
    }
    getMediaBlobUrl(src).then((url) => {
      if (!active) {
        if (url && url.startsWith('blob:')) URL.revokeObjectURL(url);
        return;
      }
      createdUrl = url;
      setResolved(url);
    });
    return () => {
      active = false;
      if (createdUrl && createdUrl.startsWith('blob:')) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [src]);

  return resolved;
}

export function SmartImg({ src, alt = '', className = '', style = {}, ...rest }) {
  const url = useResolvedMedia(src);
  if (!url) return <div className={className} style={{ background: 'var(--surface-subtle)', ...style }} />;
  return <img src={url} alt={alt} className={className} style={style} loading="lazy" {...rest} />;
}

export function SmartVideo({ src, poster, className = '', style = {}, videoRef, ...rest }) {
  const url = useResolvedMedia(src);
  const posterUrl = useResolvedMedia(poster);
  if (!url) return <div className={className} style={{ background: '#0e0c0d', ...style }} />;
  return (
    <video
      ref={videoRef}
      src={url}
      poster={posterUrl || undefined}
      className={className}
      style={style}
      {...rest}
    />
  );
}
