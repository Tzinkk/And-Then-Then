import { useState } from 'react';
import { Wine } from 'lucide-react';

interface WineImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function WineImage({ src, alt, className = '', fallbackTitle }: WineImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-plinth text-ink-muted p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Wine className="w-8 h-8 stroke-[1.25] mb-3 opacity-60" aria-hidden="true" />
        {fallbackTitle && (
          <span className="font-display text-lg text-ink leading-snug">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
