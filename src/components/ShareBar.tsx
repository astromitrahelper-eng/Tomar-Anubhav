import { Check, Copy, Share2 } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';

interface ShareBarProps {
  title: string;
  content: string;
  author: string;
  url?: string;
}

export function ShareBar({ title, content, author, url }: ShareBarProps) {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);

  const pageUrl = url || window.location.href;
  const shareText = `${title}\n\n${content}\n\n— ${author} | Tomar Anubhav\n${pageUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      showToast('Shayari & link copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast('Clipboard permission unavailable.');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: `${title}\n\n${content}\n\n— ${author}`,
          url: pageUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    await handleCopy();
  };

  const links = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(shareText)}`,
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}&quote=${encodeURIComponent(title)}`,
    },
    {
      name: 'Telegram',
      href: `https://t.me/share/url?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(`${title}\n\n${content}`)}`,
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(`${title} — ${author}`)}`,
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] dark:hover:bg-[#B03D6A] text-white text-xs font-semibold whitespace-nowrap transition-colors"
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        <span>{copied ? 'Copied Verse' : 'Copy Shayari'}</span>
      </button>

      {links.map((item) => (
        <a
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-3.5 py-2 rounded-lg bg-[#F5F0FA] dark:bg-[#2B1D3E] hover:bg-[#EAE0F5] dark:hover:bg-[#38284D] text-[#3B1F54] dark:text-[#EFE4FA] text-xs font-medium whitespace-nowrap transition-colors"
        >
          {item.name}
        </a>
      ))}

      <button
        type="button"
        onClick={handleNativeShare}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DECBE9] dark:border-[#412E59] text-[#3B1F54] dark:text-[#EFE4FA] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E] text-xs font-medium whitespace-nowrap transition-colors"
      >
        <Share2 className="w-3.5 h-3.5" />
        <span>Share</span>
      </button>
    </div>
  );
}
