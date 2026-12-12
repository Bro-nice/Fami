import React, { type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  label?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare props: Readonly<ErrorBoundaryProps>;
  declare setState: (state: Partial<ErrorBoundaryState>) => void;
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn(`[ErrorBoundary:${this.props.label || 'app'}]`, error.message, info.componentStack);
  }

  private handleRecover = () => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full min-h-[240px] flex items-center justify-center bg-[#181411] text-amber-50 p-6">
          <div className="max-w-sm w-full rounded-2xl bg-[#241c16] border border-amber-300/25 p-5 text-center shadow-2xl">
            <h2 className="text-lg font-semibold tracking-tight mb-1.5">
              Oops—a teacup tipped over!
            </h2>
            <p className="text-xs text-amber-100/75 leading-relaxed mb-4">
              {this.props.label
                ? `The ${this.props.label} ran into a hiccup.`
                : 'The cottage studio ran into an unexpected hiccup.'}{' '}
              Your saved memories and trophies are safe.
            </p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="px-4 py-2 rounded-xl bg-amber-300/90 hover:bg-amber-200 text-[#181411] text-xs font-semibold transition-colors cursor-pointer"
            >
              Tidy up &amp; continue
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
