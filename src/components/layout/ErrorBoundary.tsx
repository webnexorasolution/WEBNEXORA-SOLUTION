import { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/Button';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0c0c0e] text-text flex items-center justify-center p-6">
          <div className="max-w-md w-full editorial-frame p-8 text-center space-y-4">
            <h2 className="text-2xl font-editorial font-bold text-text">An Exception Occurred</h2>
            <p className="text-sm text-muted font-light">
              An unexpected event interrupted the rendering pipeline. Please reload the studio interface.
            </p>
            <div className="pt-4 flex justify-center gap-3">
              <Button
                variant="primary"
                onClick={() => window.location.reload()}
              >
                Reload
              </Button>
              <Button
                variant="secondary"
                onClick={() => (window.location.href = '/')}
              >
                Overview
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
