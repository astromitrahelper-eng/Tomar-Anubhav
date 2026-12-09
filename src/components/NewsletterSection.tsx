import { useState } from 'react';
import { Check, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { subscribeNewsletter } from '../lib/firestoreService';

export function NewsletterSection({ source = 'homepage' }: { source?: string }) {
  const { showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await subscribeNewsletter(email, name, source);
      setDone(true);
      setName('');
      setEmail('');
      showToast('Welcome to the Tomar Anubhav poetic letter.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete subscription.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="bg-gradient-to-br from-[#F4ECF9] via-[#FDFBF8] to-[#FAEAF1] dark:from-[#211531] dark:via-[#1B1228] dark:to-[#29172B] border border-[#E7DCF2] dark:border-[#38284D] rounded-3xl p-8 sm:p-12">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] font-medium mb-2">
            Weekly Literary Digest
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-3 text-balance">
            Receive Quiet Verses in Your Inbox
          </h2>
          <p className="text-sm sm:text-base text-[#524066] dark:text-[#CBBCE0] leading-relaxed mb-7">
            Join readers who wake up to curated Assamese, Hindi, and English Shayari, soulful poetry, and reflections every week.
          </p>

          {done ? (
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white dark:bg-[#241933] border border-[#D8C5EA] dark:border-[#44315B] text-sm font-medium text-[#2E1547] dark:text-[#F6EFFB]">
              <Check className="w-4 h-4 text-emerald-600" />
              <span>You are subscribed. Thank you for walking with our words.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name (optional)"
                aria-label="Your name"
                className="px-4 py-3 rounded-xl bg-white dark:bg-[#241933] border border-[#DFD1EC] dark:border-[#3E2C54] text-sm text-[#23192D] dark:text-[#F6EFFB] placeholder:text-[#8E7CA3] focus:outline-none focus:border-[#4A236E]"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                aria-label="Email address"
                className="px-4 py-3 rounded-xl bg-white dark:bg-[#241933] border border-[#DFD1EC] dark:border-[#3E2C54] text-sm text-[#23192D] dark:text-[#F6EFFB] placeholder:text-[#8E7CA3] focus:outline-none focus:border-[#4A236E]"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] dark:hover:bg-[#B03D6A] text-white text-sm font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                <Mail className="w-4 h-4" />
                <span>{loading ? 'Subscribing...' : 'Subscribe'}</span>
              </button>
            </form>
          )}

          {errorMsg && (
            <p className="text-xs text-rose-600 dark:text-rose-400 mt-3">{errorMsg}</p>
          )}
        </div>
      </div>
    </section>
  );
}
