import { ArrowLeft, Home } from 'lucide-react';
import { Link, useRouter } from '../lib/router';

export function PageBackHomeBar() {
  const { pathname, navigate } = useRouter();

  const handleBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate('/');
    }
  };

  if (pathname === '/') return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
      <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-4 rounded-2xl bg-[#F6F0FA] dark:bg-[#191124] border border-[#E7DCF2] dark:border-[#322245]">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-xs font-semibold text-[#2E1547] dark:text-[#F6EFFB] hover:border-[#C94B7C] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] dark:hover:bg-[#B03D6A] text-white text-xs font-semibold transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </Link>
      </div>
    </div>
  );
}
