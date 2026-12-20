import React, { useState } from 'react';

export function getInitials(name) {
  if (!name || typeof name !== 'string') return 'CA';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CA';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const UserAvatar = ({ src, name, className = '', style = {}, alt }) => {
  const [imgError, setImgError] = useState(false);
  const hasImage = Boolean(src && src.trim() && !imgError);

  if (hasImage) {
    return (
      <img
        src={src}
        alt={alt || name || 'User'}
        className={className}
        style={style}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <div
      className={className}
      aria-label={alt || name || 'User'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1E1B24 0%, #B90538 100%)',
        color: '#ffffff',
        fontWeight: 800,
        fontSize: '0.8em',
        letterSpacing: '0.04em',
        userSelect: 'none',
        flexShrink: 0,
        ...style
      }}
    >
      {getInitials(name)}
    </div>
  );
};
