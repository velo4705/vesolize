import { AlertTriangle } from 'lucide-react';
import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface StageErrorBoundaryProps {
  children: ReactNode;
  resetKey: string;
}

interface StageErrorBoundaryState {
  error: Error | null;
}

export class StageErrorBoundary extends Component<
  StageErrorBoundaryProps,
  StageErrorBoundaryState
> {
  state: StageErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): StageErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Stage render failed', error, info);
  }

  componentDidUpdate(previous: StageErrorBoundaryProps) {
    if (previous.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  private reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <div className="flex h-full min-h-[180px] flex-col items-center justify-center gap-2 border border-signal/40 bg-signal-soft/40 p-5 text-center">
          <AlertTriangle className="h-5 w-5 text-signal" />
          <p className="text-sm font-medium text-signal">This machine hit an unexpected error.</p>
          <p className="max-w-sm text-[13px] min-[1700px]:text-[15px] leading-5 text-ink-soft">
            Try another example or reset the program. The rest of the playground is still running.
          </p>
          <pre className="max-w-full overflow-auto text-[12px] min-[1700px]:text-[14px] text-ink-faint">
            {this.state.error.message}
          </pre>
          <button
            type="button"
            onClick={this.reset}
            className="mt-1 border border-line bg-panel px-2 py-1 text-[12px] min-[1700px]:text-[14px] text-ink-soft transition-colors hover:bg-board hover:text-ink"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
