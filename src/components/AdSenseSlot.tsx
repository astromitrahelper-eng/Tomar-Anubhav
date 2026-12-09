import { useEffect } from 'react';
import { useApp } from '../context/AppContext';

export function AdSenseSlot({ slotId = 'default' }: { slotId?: string }) {
  const { siteSettings } = useApp();

  useEffect(() => {
    if (!siteSettings.adsenseEnabled || !siteSettings.adsenseClientId) return;
    if (!document.getElementById('adsense-loader')) {
      const s = document.createElement('script');
      s.id = 'adsense-loader';
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        siteSettings.adsenseClientId
      )}`;
      document.head.appendChild(s);
    }
  }, [siteSettings.adsenseClientId, siteSettings.adsenseEnabled]);

  // Never render fake advertisements; render only when AdSense publisher credentials are configured
  if (!siteSettings.adsenseEnabled || !siteSettings.adsenseClientId) {
    return null;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 my-8">
      <ins
        className="adsbygoogle block w-full min-h-[90px] rounded-xl overflow-hidden"
        data-ad-client={siteSettings.adsenseClientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
