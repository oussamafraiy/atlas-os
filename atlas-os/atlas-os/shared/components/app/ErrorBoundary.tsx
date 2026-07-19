"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Global, reusable error boundary. Catches render-time errors in any subtree
 * and renders a fallback instead of unmounting the whole React tree.
 *
 * Note: Next.js route `error.tsx` files already wrap segments with their own
 * boundary; this component is for finer-grained protection of specific
 * subtrees (e.g. a single widget) and as a top-level safety net.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // In production, forward to your error tracker (e.g. Sentry).
    if (process.env.NODE_ENV === "production") {
      console.error("Uncaught error:", error, info.componentStack);
    }
  }

  reset = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    const { children, fallback } = this.props;

    if (error) {
      if (fallback) return fallback(error, this.reset);
      return (
        <div
          role="alert"
          style={{
            padding: 24,
            margin: "24px auto",
            maxWidth: 480,
            borderRadius: 12,
            border: "1px solid var(--border-primary, #e5e5ea)",
            background: "var(--background, #0a0a0a)",
            color: "var(--foreground, #ededed)",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <h2 style={{ marginTop: 0 }}>Something went wrong</h2>
          <p style={{ opacity: 0.7 }}>{error.message || "An unexpected error occurred."}</p>
          <button
            type="button"
            onClick={this.reset}
            style={{
              marginTop: 8,
              padding: "8px 14px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              background: "var(--color-accent, #5e9eff)",
              color: "#fff",
              fontWeight: 600,
            }}
          >
            Try again
          </button>
        </div>
      );
    }

    return children;
  }
}
