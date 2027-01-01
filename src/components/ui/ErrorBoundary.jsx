import { Component } from 'react';
import './ErrorBoundary.css';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false });
    window.location.hash = '#/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary" role="alert">
          <div className="error-boundary__card">
            <span className="error-boundary__badge">Unexpected Error</span>
            <h1 className="error-boundary__title">Something went wrong</h1>
            <p className="error-boundary__copy">
              We encountered an unexpected error while rendering this page. You can try
              reloading or return to the homepage.
            </p>
            <div className="error-boundary__actions">
              <button
                type="button"
                className="ui-btn ui-btn--primary"
                onClick={this.handleReload}
              >
                Reload Page
              </button>
              <button
                type="button"
                className="ui-btn ui-btn--outline"
                onClick={this.handleGoHome}
              >
                Go to Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
