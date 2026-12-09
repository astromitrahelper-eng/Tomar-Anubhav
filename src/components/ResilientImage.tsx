import { useState } from 'react';
import { Feather } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  titleFallback?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  titleFallback = 'Tomar Anubhav',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-gradient-to-br from-[#F3EBF9] via-[#F9E6EF] to-[#FBF5ED] dark:from-[#261838] dark:via-[#2E1A35] dark:to-[#1C1327] flex flex-col items-center justify-center p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Feather className="w-7 h-7 text-[#7B4B94] dark:text-[#D5B4F3] mb-2 opacity-80" />
        <p className="font-serif text-base text-[#4A236E] dark:text-[#EFE4FA] line-clamp-2 max-w-[22ch]">
          {titleFallback}
        </p>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden bg-[#F4ECF9] dark:bg-[#1E142C] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </div>
  );
}
