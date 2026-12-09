import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function FloatingControls() {
  const { toast } = useApp();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleWhatsAppShare = () => {
    const title = document.title || 'Tomar Anubhav';
    const url = window.location.href;
    const text = `${title}\n${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-xl bg-[#2E1547] dark:bg-[#F5EBFB] text-white dark:text-[#23192D] text-xs font-medium shadow-lg"
        >
          {toast}
        </div>
      )}

      <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={handleWhatsAppShare}
          aria-label="Share this page on WhatsApp"
          title="Share on WhatsApp"
          className="w-11 h-11 rounded-full bg-[#1F7A4D] hover:bg-[#18633E] text-white shadow-md inline-flex items-center justify-center transition-transform duration-150 hover:scale-105"
        >
          <MessageCircle className="w-5 h-5" />
        </button>

        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            title="Back to top"
            className="w-11 h-11 rounded-full bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] dark:hover:bg-[#B03D6A] text-white shadow-md inline-flex items-center justify-center transition-transform duration-150 hover:scale-105"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        )}
      </div>
    </>
  );
}
