import React, { useState } from 'react';
import { Layers } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel = 'weblopk studio',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-neutral-900 via-neutral-800 to-neutral-950 text-neutral-300 p-8 ${className}`}
      >
        <Layers size={28} strokeWidth={1.5} className="mb-3 text-neutral-400" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide text-neutral-400">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="eager"
      decoding="sync"
      fetchPriority="high"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
