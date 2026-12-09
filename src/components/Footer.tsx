import { useState } from 'react';
import { ArrowUp, Check, Send } from 'lucide-react';
import { useApp, type SelectedLanguage } from '../context/AppContext';
import { subscribeNewsletter } from '../lib/firestoreService';
import { Link } from '../lib/router';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { siteSettings, showToast, selectedLanguage, setSelectedLanguage } = useApp();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleFooterSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await subscribeNewsletter(email, '', 'footer');
      setSubscribed(true);
      setEmail('');
      showToast('Thank you for subscribing to Tomar Anubhav.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to subscribe right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialItems = [
    { label: 'WhatsApp', href: siteSettings.whatsappUrl, short: 'WA' },
    { label: 'Facebook', href: siteSettings.facebookUrl, short: 'FB' },
    { label: 'Instagram', href: siteSettings.instagramUrl, short: 'IG' },
    { label: 'Telegram', href: siteSettings.telegramUrl, short: 'TG' },
    { label: 'YouTube', href: siteSettings.youtubeUrl, short: 'YT' },
    { label: 'X', href: siteSettings.xUrl, short: 'X' },
  ];

  return (
    <footer className="bg-[#F6F0FA] dark:bg-[#170F22] border-t border-[#E4D6F0] dark:border-[#2F2042] text-[#2E1547] dark:text-[#EAE0F5] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Column 1: Brand, Round AI Portrait & Description */}
          <div className="lg:col-span-1 space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#DECBE9] dark:border-[#4A3266] shrink-0 bg-[#241933]">
                <img
                  src="/src/assets/images/ck_publisher_footer_emblem_1796829615268.jpg"
                  alt="Tomar Anubhav Literary Moon Emblem"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <Link to="/" className="inline-flex items-center gap-2">
                <BrandLogo className="w-8 h-8 shrink-0" />
                <div>
                  <p className="font-serif text-lg font-bold tracking-tight text-[#2E1547] dark:text-white leading-none">
                    TOMAR ANUBHAV
                  </p>
                  <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] mt-0.5">
                    তোমাৰ অনুভৱ
                  </p>
                </div>
              </Link>
            </div>
            <p className="text-xs italic text-[#9D3E6B] dark:text-[#F08AB2]">
              প্ৰতিটো শব্দত লুকাই আছে একোটা অনুভৱ।
            </p>
            <p className="text-sm text-[#5B4B6E] dark:text-[#B8A8CA] leading-relaxed">
              A serene literary sanctuary for original Assamese, Hindi, and English Shayari, poetry, and heartfelt quotes.
            </p>
            <div className="text-xs text-[#5B4B6E] dark:text-[#B8A8CA] space-y-1.5 pt-1">
              <p className="font-medium text-[#2E1547] dark:text-[#F6EFFB]">
                Powered by CK Publisher
              </p>
              <p>Hojai, Assam, PIN 782428</p>
              <a
                href="mailto:blumoonckenterprises@gmail.com"
                className="block hover:text-[#C94B7C] dark:hover:text-[#F08AB2] break-all"
              >
                blumoonckenterprises@gmail.com
              </a>
              <a
                href="https://shayari.blumoonckenterprise.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[#4A236E] dark:text-[#E5CCFA] hover:text-[#C94B7C] dark:hover:text-[#F08AB2] break-all"
              >
                shayari.blumoonckenterprise.com
              </a>
              <a
                href="https://www.blumoonckenterprise.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[#4A236E] dark:text-[#E5CCFA] hover:text-[#C94B7C] dark:hover:text-[#F08AB2] break-all"
              >
                www.blumoonckenterprise.com
              </a>
              <a
                href="https://www.blumoonckenterprise.org"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[#4A236E] dark:text-[#E5CCFA] hover:text-[#C94B7C] dark:hover:text-[#F08AB2] break-all"
              >
                www.blumoonckenterprise.org
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-serif text-base font-semibold text-[#2E1547] dark:text-white mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-[#5B4B6E] dark:text-[#B8A8CA]">
              <li><Link to="/" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Home</Link></li>
              <li><Link to="/shayari" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">All Shayari</Link></li>
              <li><Link to="/english-poetry" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Poetry</Link></li>
              <li><Link to="/about" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Contact Us</Link></li>
              <li><Link to="/submit" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Submit Shayari</Link></li>
              <li><Link to="/admin" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Admin Dashboard</Link></li>
            </ul>
          </div>

          {/* Column 3: Popular Categories */}
          <div>
            <h3 className="font-serif text-base font-semibold text-[#2E1547] dark:text-white mb-4">
              Popular Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-[#5B4B6E] dark:text-[#B8A8CA]">
              <li><Link to="/love-shayari" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Love Shayari</Link></li>
              <li><Link to="/sad-shayari" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Sad Shayari</Link></li>
              <li><Link to="/romantic-shayari" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Romantic Shayari</Link></li>
              <li><Link to="/friendship-shayari" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Friendship Shayari</Link></li>
              <li><Link to="/life-shayari" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Life Shayari</Link></li>
              <li><Link to="/assamese-shayari" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Assamese Poetry</Link></li>
              <li><Link to="/hindi-shayari" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Hindi Shayari</Link></li>
            </ul>
          </div>

          {/* Column 4: Legal */}
          <div>
            <h3 className="font-serif text-base font-semibold text-[#2E1547] dark:text-white mb-4">
              Legal &amp; Trust
            </h3>
            <ul className="space-y-2.5 text-sm text-[#5B4B6E] dark:text-[#B8A8CA]">
              <li><Link to="/privacy-policy" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-and-conditions" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link to="/disclaimer" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Disclaimer</Link></li>
              <li><Link to="/copyright-policy" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Copyright Policy</Link></li>
              <li><Link to="/sitemap" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">Website Sitemap</Link></li>
              <li><a href="/sitemap.xml" className="hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors">XML Sitemap</a></li>
            </ul>
          </div>

          {/* Column 5: Social Media & Newsletter */}
          <div className="space-y-5">
            <div>
              <h3 className="font-serif text-base font-semibold text-[#2E1547] dark:text-white mb-3">
                Connect With Us
              </h3>
              <div className="flex flex-wrap gap-2">
                {socialItems.map((s) => (
                  <a
                    key={s.label}
                    href={s.href || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="w-9 h-9 rounded-lg bg-white dark:bg-[#241933] border border-[#E4D6F0] dark:border-[#38284D] inline-flex items-center justify-center text-xs font-semibold text-[#4A236E] dark:text-[#E5CCFA] hover:border-[#C94B7C] hover:text-[#C94B7C] dark:hover:text-[#F08AB2] transition-colors"
                  >
                    {s.short}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#4A236E] dark:text-[#E5CCFA] mb-2">
                Daily Verse Letter
              </p>
              <form onSubmit={handleFooterSubscribe} className="flex items-center gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  aria-label="Newsletter email address"
                  className="w-full min-w-0 px-3 py-2 rounded-lg bg-white dark:bg-[#241933] border border-[#E4D6F0] dark:border-[#38284D] text-xs text-[#23192D] dark:text-[#F6EFFB] placeholder:text-[#8E7CA3] focus:outline-none focus:border-[#4A236E]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  aria-label="Subscribe"
                  className="w-9 h-9 rounded-lg bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] dark:hover:bg-[#B03D6A] text-white inline-flex items-center justify-center shrink-0 transition-colors disabled:opacity-60"
                >
                  {subscribed ? <Check className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Copyright, Language Dropdown & Back to Top */}
        <div className="mt-12 pt-6 border-t border-[#E4D6F0] dark:border-[#2F2042] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B5B80] dark:text-[#A995C0]">
          <p>© 2026 Tomar Anubhav. All Rights Reserved. Powered by CK Publisher · Hojai, Assam (782428)</p>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2">
              <span>Language:</span>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value as SelectedLanguage)}
                aria-label="Footer Language Selector"
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#241933] border border-[#E4D6F0] dark:border-[#38284D] text-xs font-medium text-[#2E1547] dark:text-[#F6EFFB]"
              >
                <option value="All">All Languages</option>
                <option value="Assamese">Assamese</option>
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
              </select>
            </label>
            <Link to="/sitemap" className="hover:text-[#4A236E] dark:hover:text-white transition-colors">
              Sitemap
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-[#4A236E] dark:text-[#E5CCFA] hover:text-[#C94B7C] font-medium transition-colors"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
