// 1. Imports
import { Component, ErrorInfo, ReactNode } from "react";

// 2. Additional variables
type ErrorBoundaryState = {
  hasError: boolean;
  error?: Error;
};

// 3. Props interface
interface IProps {
  /** Child components to render */
  children: ReactNode;
  /** Optional fallback component to render when error occurs */
  fallback?: ReactNode;
}

// 4. Component
/**
 * ErrorBoundary Component
 * 
 * Catches JavaScript errors anywhere in the child component tree and displays a fallback UI.
 * Follows React error boundary pattern for graceful error handling.
 * 
 * @param props - Component props
 * @returns JSX element with error handling
 */
class ErrorBoundary extends Component<IProps, ErrorBoundaryState> {
  constructor(props: IProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo) {
    // Error logging would typically be sent to an error reporting service
    // For production, replace with proper error reporting
  }

  /* --------------------------------*/
  /* RENDER METHODS */
  /* --------------------------------*/

  renderErrorFallback() {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-red-800 mb-2">
            ⚠️ Something went wrong
          </h2>
          <p className="text-red-700 mb-4">
            The deliveries list encountered an unexpected error. Please refresh the page to try again.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || this.renderErrorFallback();
    }

    return this.props.children;
  }
}

// 5. Exports
export default ErrorBoundary;
