import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string; path?: string };
        if (parsed.error) {
          friendly = `${parsed.error} (${parsed.operationType || 'operation'} on ${parsed.path || 'record'})`;
        }
      } catch {
        // Plain error message
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FDFBF8] dark:bg-[#120C1A] px-6 py-12">
          <div className="max-w-lg w-full bg-white dark:bg-[#241933] border border-[#E7DCF2] dark:border-[#38284D] rounded-2xl p-8 text-center">
            <p className="text-xs uppercase tracking-widest text-[#9D3E6B] dark:text-[#F08AB2] mb-2">
              Tomar Anubhav
            </p>
            <h1 className="text-2xl font-serif font-semibold text-[#23192D] dark:text-[#F6EFFB] mb-3">
              Something interrupted this page
            </h1>
            <p className="text-sm text-[#5B4B6E] dark:text-[#B8A8CA] mb-6 leading-relaxed">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-5 py-2.5 rounded-lg bg-[#4A236E] hover:bg-[#3A1A57] text-white text-sm font-medium transition-colors"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
