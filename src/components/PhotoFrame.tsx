import { useState } from 'react';
import { Camera } from 'lucide-react';

interface PhotoFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  cropRightHalf?: boolean;
  monochrome?: boolean;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
}

export function PhotoFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  cropRightHalf = false,
  monochrome = false,
  fallbackTitle,
  loading = 'lazy',
}: PhotoFrameProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#DFD8CE] via-[#EDE9E3] to-[#D4CBC0] flex flex-col items-center justify-center gap-2 text-[#5C564E] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Camera className="w-6 h-6 stroke-[1.25] opacity-60" aria-hidden="true" />
        {fallbackTitle && (
          <span className="font-serif text-lg text-[#1F1D1A]/80">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#DDD7CD] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={
          cropRightHalf
            ? `absolute inset-y-0 right-0 h-full w-[200%] max-w-none object-cover ${
                imgClassName || 'object-center'
              } ${monochrome ? 'grayscale contrast-105' : ''}`
            : `h-full w-full object-cover ${
                monochrome ? 'grayscale contrast-105' : ''
              } ${imgClassName}`
        }
      />
    </div>
  );
}
