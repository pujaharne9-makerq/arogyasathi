import { useState } from 'react';
import { HeartHandshake } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 via-sky-50 to-white border border-slate-200 text-emerald-800 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <HeartHandshake className="w-10 h-10 text-emerald-700 mb-2" />
        <span className="text-sm font-semibold text-slate-700 max-w-xs">{fallbackTitle || alt}</span>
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
