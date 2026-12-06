import { useState } from 'react';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function FoodImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: FoodImageProps) {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-light-surface-variant via-light-secondary-container to-light-surface-container text-light-primary ${className}`}
        role="img"
        aria-label={alt}
      >
        <span
          className="material-symbols-outlined text-[28px] opacity-80"
          aria-hidden="true"
        >
          restaurant
        </span>
        {fallbackLabel && (
          <span className="mt-1 px-2 text-center font-label text-label-sm text-light-on-surface-variant line-clamp-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
