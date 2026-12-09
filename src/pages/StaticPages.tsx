import { useState } from 'react';
import { Check, Feather, Mail, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitContactMessage } from '../lib/firestoreService';
import { Link } from '../lib/router';

export function AboutPage() {
  const { authors } = useApp();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-2">
        About Tomar Anubhav · তোমাৰ অনুভৱ
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-5 text-balance">
        Every Word Has a Feeling
      </h1>
      <p className="text-base sm:text-lg text-[#524066] dark:text-[#CBBCE0] leading-relaxed max-w-3xl mb-10">
        তোমাৰ অনুভৱ (Tomar Anubhav) — “প্ৰতিটো শব্দত লুকাই আছে একোটা অনুভৱ।” — was created as a tranquil literary haven where Assamese poetry, Hindi Shayari, and English lyrical reflections meet in warmth, empathy, and respect for original craftsmanship.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
        <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-2">
            Original Expression
          </h2>
          <p className="text-sm text-[#524066] dark:text-[#CBBCE0] leading-relaxed">
            Every Shayari and poem published here is curated or authored originally—honoring genuine emotion rather than recycled clichés.
          </p>
        </div>
        <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-2">
            Multilingual Harmony
          </h2>
          <p className="text-sm text-[#524066] dark:text-[#CBBCE0] leading-relaxed">
            Bridging Assamese literary soulfulness, melodic Hindi ghazal traditions, and contemplative English verse under one peaceful roof.
          </p>
        </div>
        <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-2">
            Moderated Sanctuary
          </h2>
          <p className="text-sm text-[#524066] dark:text-[#CBBCE0] leading-relaxed">
            Community submissions pass through a dedicated editorial moderation system to protect attribution, kindness, and poetic quality.
          </p>
        </div>
      </div>

      <section>
        <h2 className="font-serif text-3xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-6">
          Our Featured Poets &amp; Contributors
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {authors.map((a) => (
            <div
              key={a.id}
              className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                  {a.name}
                </h3>
                <span className="text-xs text-[#9D3E6B] dark:text-[#F08AB2] font-medium">
                  {a.languageSpecialty}
                </span>
              </div>
              <p className="text-xs text-[#7D6B91] dark:text-[#B8A8CA] mb-2">
                Pen Name: {a.penName}
              </p>
              <p className="text-sm text-[#524066] dark:text-[#CBBCE0] leading-relaxed">
                {a.bio}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const { showToast, siteSettings } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await submitContactMessage({ name, email, subject, message });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Your message has been delivered to our editorial team.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium">
            Get in Touch
          </p>
          <h1 className="font-serif text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
            Contact Tomar Anubhav
          </h1>
          <p className="text-sm text-[#524066] dark:text-[#CBBCE0] leading-relaxed">
            Have a question about poet collaborations, copyright inquiries, content moderation, or editorial feedback? Write to us anytime.
          </p>

          <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-5 space-y-3 text-sm">
            <div className="flex items-center gap-2.5 text-[#2E1547] dark:text-[#F6EFFB]">
              <Mail className="w-4 h-4 text-[#C94B7C] shrink-0" />
              <a href="mailto:blumoonckenterprises@gmail.com" className="hover:underline break-all">
                blumoonckenterprises@gmail.com
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-[#524066] dark:text-[#CBBCE0]">
              <Feather className="w-4 h-4 text-[#C94B7C] shrink-0" />
              <span>Hojai, Assam, PIN 782428, India</span>
            </div>
            <div className="pt-1 space-y-1 text-xs">
              <p className="font-medium text-[#9D3E6B] dark:text-[#F08AB2]">
                Powered by CK Publisher
              </p>
              <a
                href="https://shayari.blumoonckenterprise.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[#4A236E] dark:text-[#E5CCFA] hover:underline break-all"
              >
                shayari.blumoonckenterprise.com
              </a>
              <a
                href="https://www.blumoonckenterprise.com"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[#4A236E] dark:text-[#E5CCFA] hover:underline break-all"
              >
                www.blumoonckenterprise.com
              </a>
              <a
                href="https://www.blumoonckenterprise.org"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[#4A236E] dark:text-[#E5CCFA] hover:underline break-all"
              >
                www.blumoonckenterprise.org
              </a>
            </div>
            <div className="pt-2 flex flex-wrap gap-3 text-xs">
              <a href={siteSettings.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-[#4A236E] dark:text-[#E5CCFA] hover:underline">Instagram</a>
              <a href={siteSettings.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-[#4A236E] dark:text-[#E5CCFA] hover:underline">Facebook</a>
              <a href={siteSettings.telegramUrl} target="_blank" rel="noopener noreferrer" className="text-[#4A236E] dark:text-[#E5CCFA] hover:underline">Telegram</a>
              <a href={siteSettings.youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-[#4A236E] dark:text-[#E5CCFA] hover:underline">YouTube</a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6 sm:p-8">
          {sent ? (
            <div className="py-12 text-center space-y-3">
              <Check className="w-10 h-10 text-emerald-600 mx-auto" />
              <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB]">
                Message Received
              </h2>
              <p className="text-sm text-[#524066] dark:text-[#CBBCE0]">
                Thank you for reaching out. Our editorial desk will respond soon.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="px-4 py-2 rounded-lg bg-[#F5F0FA] dark:bg-[#322245] text-xs font-semibold text-[#4A236E] dark:text-[#F6EFFB]"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={160}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#524066] dark:text-[#CBBCE0] mb-1.5">
                  Message (minimum 10 characters)
                </label>
                <textarea
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#FDFBF8] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#38284D] text-sm text-[#23192D] dark:text-[#F6EFFB]"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] dark:hover:bg-[#B03D6A] text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{sending ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function LegalPage({
  type,
}: {
  type: 'privacy' | 'terms' | 'disclaimer' | 'copyright';
}) {
  const docs = {
    privacy: {
      title: 'Privacy Policy',
      updated: 'December 2026',
      sections: [
        {
          heading: '1. Information We Collect',
          body: 'When you subscribe to our newsletter, submit a contact inquiry, or sign in with Google to submit Shayari or save bookmarks, we collect only the information you voluntarily provide (such as your name, email address, and submitted verses).',
        },
        {
          heading: '2. How We Use Information',
          body: 'Email addresses submitted for our newsletter or contact form are stored securely and restricted strictly to authorized editorial administrators. We never sell, rent, or distribute subscriber information to third parties.',
        },
        {
          heading: '3. Local Preferences & Cookies',
          body: 'Tomar Anubhav stores your Light/Dark theme choice and local bookmarks in browser storage. Optional analytics or advertising scripts activate only if configured explicitly by site administrators.',
        },
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      updated: 'December 2026',
      sections: [
        {
          heading: '1. Acceptance of Terms',
          body: 'By accessing Tomar Anubhav (তোমাৰ অনুভৱ), you agree to browse responsibly, respect author attribution, and refrain from automated scraping or abusive submissions.',
        },
        {
          heading: '2. User-Submitted Poetry & Moderation',
          body: 'Contributors affirm that every Shayari or poem submitted for review is their own original work. Our editorial moderation team reserves the right to approve, request revisions, flag, or decline submissions that violate originality or community safety standards.',
        },
        {
          heading: '3. Personal & Non-Commercial Sharing',
          body: 'You are welcome to copy and share verses on WhatsApp, Facebook, Telegram, and X with proper credit to the author and Tomar Anubhav.',
        },
      ],
    },
    disclaimer: {
      title: 'Disclaimer',
      updated: 'December 2026',
      sections: [
        {
          heading: '1. Literary & Creative Expression',
          body: 'All Shayari, poetry, and emotional quotes published on Tomar Anubhav represent creative and artistic expression. Views expressed by individual contributing writers do not necessarily reflect official editorial positions.',
        },
        {
          heading: '2. Accuracy & Availability',
          body: 'While we carefully review and moderate published content, Tomar Anubhav makes no warranties regarding uninterrupted availability or external links referenced by third-party social platforms.',
        },
      ],
    },
    copyright: {
      title: 'Copyright Policy',
      updated: 'December 2026',
      sections: [
        {
          heading: '1. Respect for Original Authorship',
          body: 'Tomar Anubhav strictly prohibits the publication of copyrighted song lyrics, stolen poetry, or unattributed works. Every piece on our platform is original or submitted directly by its author.',
        },
        {
          heading: '2. Takedown & Attribution Requests',
          body: 'If you believe any submission infringes upon your copyright, please use the Report Content button on the post page or contact us via our Contact Us page with supporting details. Our moderation team reviews all copyright notices promptly.',
        },
      ],
    },
  };

  const doc = docs[type];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-2">
        Tomar Anubhav Legal · Updated {doc.updated}
      </p>
      <h1 className="font-serif text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-8">
        {doc.title}
      </h1>

      <div className="space-y-8 bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-3xl p-7 sm:p-10">
        {doc.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-2">
              {sec.heading}
            </h2>
            <p className="text-sm sm:text-base text-[#524066] dark:text-[#CBBCE0] leading-relaxed">
              {sec.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}

export function SitemapPage() {
  const { categories, posts } = useApp();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-2">
        Complete Directory
      </p>
      <h1 className="font-serif text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-8">
        Website Sitemap
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-4">
            Main Pages
          </h2>
          <ul className="space-y-2.5 text-sm text-[#524066] dark:text-[#CBBCE0]">
            <li><Link to="/" className="hover:text-[#C94B7C]">Home</Link></li>
            <li><Link to="/shayari" className="hover:text-[#C94B7C]">All Shayari</Link></li>
            <li><Link to="/search" className="hover:text-[#C94B7C]">Search &amp; Bookmarks</Link></li>
            <li><Link to="/submit" className="hover:text-[#C94B7C]">Submit Shayari</Link></li>
            <li><Link to="/about" className="hover:text-[#C94B7C]">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-[#C94B7C]">Contact Us</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-[#C94B7C]">Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions" className="hover:text-[#C94B7C]">Terms &amp; Conditions</Link></li>
            <li><Link to="/disclaimer" className="hover:text-[#C94B7C]">Disclaimer</Link></li>
            <li><Link to="/copyright-policy" className="hover:text-[#C94B7C]">Copyright Policy</Link></li>
            <li><a href="/sitemap.xml" className="hover:text-[#C94B7C]">XML Sitemap</a></li>
            <li><a href="/robots.txt" className="hover:text-[#C94B7C]">Robots.txt</a></li>
          </ul>
        </div>

        <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-4">
            Categories
          </h2>
          <ul className="space-y-2.5 text-sm text-[#524066] dark:text-[#CBBCE0]">
            {categories.map((cat) => (
              <li key={cat.slug}>
                <Link to={`/${cat.slug}`} className="hover:text-[#C94B7C]">
                  {cat.name} ({cat.assameseName})
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-4">
            Published Verses ({posts.length})
          </h2>
          <ul className="space-y-2.5 text-sm text-[#524066] dark:text-[#CBBCE0]">
            {posts.map((post) => (
              <li key={post.id}>
                <Link to={`/shayari/${post.slug}`} className="hover:text-[#C94B7C] line-clamp-1">
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-2">
        404 · Page Not Found
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-4">
        Some Pages Remain Unwritten
      </h1>
      <p className="text-sm sm:text-base text-[#524066] dark:text-[#CBBCE0] leading-relaxed mb-8">
        The poem or path you were looking for could not be found. Return to our sanctuary to explore heartfelt Shayari and poetry.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="px-6 py-3 rounded-xl bg-[#4A236E] dark:bg-[#C94B7C] text-white text-sm font-semibold"
        >
          Back to Home
        </Link>
        <Link
          to="/shayari"
          className="px-6 py-3 rounded-xl bg-[#F5F0FA] dark:bg-[#241933] text-[#4A236E] dark:text-[#F6EFFB] text-sm font-medium"
        >
          Explore All Shayari
        </Link>
      </div>
    </div>
  );
}
