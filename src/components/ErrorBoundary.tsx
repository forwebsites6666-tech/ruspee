import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let display = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.error) {
        display = parsed.error.includes('Missing or insufficient permissions')
          ? 'Database permission check failed. Please sign in with the authorized owner Google account and try again.'
          : parsed.error;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message: display };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="public-site min-h-screen flex items-center justify-center p-6"
          style={{
            backgroundColor: 'var(--ruspee-about-bg, #F5EFE6)',
            color: 'var(--ruspee-about-text, #362115)',
          }}
        >
          <div
            className="max-w-md w-full rounded-2xl border p-8 text-center space-y-4 shadow-sm"
            style={{
              backgroundColor: 'var(--ruspee-about-card-bg, #FFFFFF)',
              borderColor: 'var(--ruspee-about-border, #DFD1BD)',
            }}
          >
            <h1 className="font-display text-2xl font-semibold">Ruspee&apos;s Ain Allah</h1>
            <p className="text-sm opacity-80 leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg px-5 py-2.5 text-sm font-semibold hover:opacity-95"
              style={{
                backgroundColor: 'var(--ruspee-hero-button-bg, #B91C1C)',
                color: 'var(--ruspee-hero-button-text, #FFFFFF)',
              }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
