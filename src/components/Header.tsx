import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Feather,
  Globe,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useApp, type SelectedLanguage } from '../context/AppContext';
import { Link, useRouter } from '../lib/router';
import { BrandLogo } from './BrandLogo';

const LANGUAGE_OPTIONS: { value: SelectedLanguage; label: string; native: string }[] = [
  { value: 'All', label: 'All Languages', native: 'Assamese · Hindi · English' },
  { value: 'Assamese', label: 'Assamese', native: 'অসমীয়া' },
  { value: 'Hindi', label: 'Hindi', native: 'हिन्दी' },
  { value: 'English', label: 'English', native: 'English' },
];

export function Header() {
  const { theme, toggleTheme, categories, bookmarks, isAdmin, selectedLanguage, setSelectedLanguage } = useApp();
  const { pathname, navigate } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const catRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setCatMenuOpen(false);
    setLangMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatMenuOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
    setSearchOpen(false);
  };

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2 ${
      active
        ? 'border-[#C94B7C] text-[#2E1547] dark:text-[#F6EFFB]'
        : 'border-transparent text-[#524066] dark:text-[#CBBCE0] hover:text-[#2E1547] dark:hover:text-white hover:border-[#D9B8F5]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#FDFBF8]/95 dark:bg-[#120C1A]/95 backdrop-blur-md border-b border-[#E7DCF2] dark:border-[#322245]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Mark & Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A236E] rounded-lg"
        >
          <BrandLogo className="w-9 h-9 shrink-0" />
          <span className="font-serif text-xl sm:text-[22px] font-bold tracking-tight text-[#2E1547] dark:text-[#F6EFFB] whitespace-nowrap shrink-0">
            TOMAR ANUBHAV
          </span>
        </Link>

        {/* Zone 2: Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6" aria-label="Primary Navigation">
          <Link to="/" className={navLinkClass(pathname === '/')}>
            Home
          </Link>
          <Link to="/shayari" className={navLinkClass(pathname === '/shayari')}>
            Shayari
          </Link>
          <Link to="/english-poetry" className={navLinkClass(pathname === '/english-poetry')}>
            Poetry
          </Link>
          <Link to="/motivational-quotes" className={navLinkClass(pathname === '/motivational-quotes')}>
            Quotes
          </Link>

          <div className="relative" ref={catRef}>
            <button
              type="button"
              onClick={() => setCatMenuOpen((prev) => !prev)}
              aria-expanded={catMenuOpen}
              className="whitespace-nowrap shrink-0 inline-flex items-center gap-1 text-sm font-medium text-[#524066] dark:text-[#CBBCE0] hover:text-[#2E1547] dark:hover:text-white py-1 transition-colors"
            >
              Categories
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${catMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {catMenuOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-xl shadow-lg p-2 grid grid-cols-1 gap-0.5 z-50">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/${cat.slug}`}
                    className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-[#2E1547] dark:text-[#F6EFFB] hover:bg-[#F5F0FA] dark:hover:bg-[#322245] transition-colors"
                  >
                    <span>{cat.name}</span>
                    <span className="text-xs text-[#7D6B91] dark:text-[#A995C0] font-normal">
                      {cat.assameseName}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link to="/about" className={navLinkClass(pathname === '/about')}>
            About Us
          </Link>
          <Link to="/contact" className={navLinkClass(pathname === '/contact')}>
            Contact Us
          </Link>
        </nav>

        {/* Zone 3: Utility Icons, Language Dropdown & Primary Action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Language Dropdown Button */}
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-expanded={langMenuOpen}
              aria-label="Select Language"
              className="h-9 px-2.5 sm:px-3 rounded-lg inline-flex items-center gap-1.5 bg-[#F5F0FA] dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] text-xs font-semibold text-[#2E1547] dark:text-[#F6EFFB] hover:border-[#C94B7C] whitespace-nowrap shrink-0 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#9D3E6B] dark:text-[#F08AB2]" />
              <span>{selectedLanguage === 'All' ? 'Language' : selectedLanguage}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${langMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-xl shadow-lg p-1.5 z-50">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSelectedLanguage(opt.value);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                      selectedLanguage === opt.value
                        ? 'bg-[#4A236E] dark:bg-[#C94B7C] text-white font-semibold'
                        : 'text-[#2E1547] dark:text-[#F6EFFB] hover:bg-[#F5F0FA] dark:hover:bg-[#322245]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className={`text-[11px] ${selectedLanguage === opt.value ? 'text-white/90' : 'text-[#7D6B91] dark:text-[#A995C0]'}`}>
                      {opt.native}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search Shayari"
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-[#524066] dark:text-[#CBBCE0] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E] transition-colors"
          >
            {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>

          <Link
            to="/search?saved=1"
            aria-label={`Saved verses (${bookmarks.length})`}
            className="hidden sm:inline-flex w-10 h-10 rounded-lg items-center justify-center text-[#524066] dark:text-[#CBBCE0] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E] transition-colors relative"
          >
            <Bookmark className="w-5 h-5" />
            {bookmarks.length > 0 && (
              <span className="absolute top-1.5 right-1.5 text-[10px] font-semibold leading-none text-[#C94B7C] dark:text-[#F08AB2] tabular-nums">
                {bookmarks.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-[#524066] dark:text-[#CBBCE0] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E] transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <Link
            to="/admin"
            aria-label="Admin Dashboard"
            className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              isAdmin
                ? 'bg-[#F5F0FA] dark:bg-[#2B1D3E] text-[#4A236E] dark:text-[#E5CCFA]'
                : 'text-[#524066] dark:text-[#CBBCE0] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Admin</span>
          </Link>

          <Link
            to="/submit"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#4A236E] hover:bg-[#3A1A57] dark:bg-[#C94B7C] dark:hover:bg-[#B03D6A] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <Feather className="w-3.5 h-3.5" />
            <span>Write Shayari</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle Mobile Menu"
            aria-expanded={mobileOpen}
            className="lg:hidden w-10 h-10 rounded-lg inline-flex items-center justify-center text-[#2E1547] dark:text-[#F6EFFB] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E7DCF2] dark:border-[#322245] bg-[#FBF8FE] dark:bg-[#191124]">
          <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
            <Search className="w-4 h-4 text-[#7D6B91] shrink-0" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Shayari, poetry, Assamese, Hindi, love, or poet..."
              className="w-full bg-transparent text-sm text-[#23192D] dark:text-[#F6EFFB] placeholder:text-[#8E7CA3] focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-[#4A236E] dark:bg-[#C94B7C] text-white text-xs font-medium whitespace-nowrap shrink-0"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E7DCF2] dark:border-[#322245] bg-[#FDFBF8] dark:bg-[#160E21] max-h-[80vh] overflow-y-auto">
          <div className="px-4 py-5 space-y-5">
            <div className="grid grid-cols-2 gap-2">
              <Link to="/" className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#2E1547] dark:text-[#F6EFFB] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E]">
                Home
              </Link>
              <Link to="/shayari" className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#2E1547] dark:text-[#F6EFFB] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E]">
                All Shayari
              </Link>
              <Link to="/english-poetry" className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#2E1547] dark:text-[#F6EFFB] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E]">
                Poetry
              </Link>
              <Link to="/motivational-quotes" className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#2E1547] dark:text-[#F6EFFB] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E]">
                Quotes
              </Link>
              <Link to="/about" className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#2E1547] dark:text-[#F6EFFB] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E]">
                About Us
              </Link>
              <Link to="/contact" className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#2E1547] dark:text-[#F6EFFB] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E]">
                Contact Us
              </Link>
              <Link to="/search?saved=1" className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#2E1547] dark:text-[#F6EFFB] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E]">
                Saved ({bookmarks.length})
              </Link>
              <Link to="/admin" className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#4A236E] dark:text-[#E5CCFA] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E]">
                Admin Panel
              </Link>
            </div>

            <div className="pt-3 border-t border-[#E7DCF2] dark:border-[#322245]">
              <p className="px-3 text-xs font-medium text-[#7D6B91] dark:text-[#A995C0] mb-2">
                Select Language (Show Only Selected)
              </p>
              <div className="grid grid-cols-2 gap-1.5 px-1">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSelectedLanguage(opt.value);
                      setMobileOpen(false);
                    }}
                    className={`px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                      selectedLanguage === opt.value
                        ? 'bg-[#4A236E] dark:bg-[#C94B7C] text-white'
                        : 'bg-[#F5F0FA] dark:bg-[#241933] text-[#3C2854] dark:text-[#D9CAEB]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E7DCF2] dark:border-[#322245]">
              <p className="px-3 text-xs font-medium text-[#7D6B91] dark:text-[#A995C0] mb-2">
                Categories
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/${cat.slug}`}
                    className="px-3 py-2 rounded-lg text-xs text-[#3C2854] dark:text-[#D9CAEB] hover:bg-[#F5F0FA] dark:hover:bg-[#2B1D3E]"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#4A236E] dark:bg-[#C94B7C] text-white text-sm font-semibold"
              >
                <Feather className="w-4 h-4" />
                <span>Submit Your Shayari</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
