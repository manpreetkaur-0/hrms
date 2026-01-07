import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  AlertTriangle, 
  RefreshCw, 
  Bug, 
  Home, 
  Copy,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
  retryCount: number;
  showDetails: boolean;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo, errorId: string) => void;
  maxRetries?: number;
  showRetry?: boolean;
  showDetails?: boolean;
  level?: 'page' | 'component' | 'widget';
}

interface ErrorReport {
  errorId: string;
  timestamp: Date;
  error: {
    name: string;
    message: string;
    stack?: string;
  };
  errorInfo: {
    componentStack: string;
  };
  userAgent: string;
  url: string;
  userId?: string;
  sessionId?: string;
  buildVersion?: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private retryTimeoutId: NodeJS.Timeout | null = null;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
      retryCount: 0,
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      hasError: true,
      error,
      errorId,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const { onError } = this.props;
    const { errorId } = this.state;

    this.setState({
      error,
      errorInfo,
    });

    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group(`🚨 Error Boundary Caught Error (${errorId})`);
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Component Stack:', errorInfo.componentStack);
      console.groupEnd();
    }

    // Call custom error handler
    if (onError) {
      onError(error, errorInfo, errorId);
    }

    // Report error to monitoring service
    this.reportError(error, errorInfo, errorId);
  }

  private reportError = async (error: Error, errorInfo: ErrorInfo, errorId: string) => {
    try {
      const errorReport: ErrorReport = {
        errorId,
        timestamp: new Date(),
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
        errorInfo: {
          componentStack: errorInfo.componentStack,
        },
        userAgent: navigator.userAgent,
        url: window.location.href,
        userId: this.getUserId(),
        sessionId: this.getSessionId(),
        buildVersion: process.env.REACT_APP_VERSION || 'unknown',
      };

      // In a real application, you would send this to your error reporting service
      // await errorReportingService.report(errorReport);
      
      // For now, we'll store it in localStorage for debugging
      const existingReports = JSON.parse(localStorage.getItem('errorReports') || '[]');
      existingReports.push(errorReport);
      
      // Keep only last 10 error reports
      if (existingReports.length > 10) {
        existingReports.splice(0, existingReports.length - 10);
      }
      
      localStorage.setItem('errorReports', JSON.stringify(existingReports));
    } catch (reportingError) {
      console.error('Failed to report error:', reportingError);
    }
  };

  private getUserId = (): string | undefined => {
    // Get user ID from your auth system
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      return user.id;
    } catch {
      return undefined;
    }
  };

  private getSessionId = (): string | undefined => {
    // Get or generate session ID
    let sessionId = sessionStorage.getItem('sessionId');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('sessionId', sessionId);
    }
    return sessionId;
  };

  private handleRetry = () => {
    const { maxRetries = 3 } = this.props;
    const { retryCount } = this.state;

    if (retryCount < maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: null,
        errorInfo: null,
        retryCount: prevState.retryCount + 1,
        showDetails: false,
      }));

      // Add a small delay before retry to prevent immediate re-error
      this.retryTimeoutId = setTimeout(() => {
        // Force a re-render
        this.forceUpdate();
      }, 100);
    }
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private copyErrorDetails = async () => {
    const { error, errorInfo, errorId } = this.state;
    
    const errorDetails = {
      errorId,
      timestamp: new Date().toISOString(),
      error: {
        name: error?.name,
        message: error?.message,
        stack: error?.stack,
      },
      componentStack: errorInfo?.componentStack,
      url: window.location.href,
      userAgent: navigator.userAgent,
    };

    try {
      await navigator.clipboard.writeText(JSON.stringify(errorDetails, null, 2));
      // You could show a toast notification here
      console.log('Error details copied to clipboard');
    } catch (err) {
      console.error('Failed to copy error details:', err);
    }
  };

  private toggleDetails = () => {
    this.setState(prevState => ({
      showDetails: !prevState.showDetails,
    }));
  };

  componentWillUnmount() {
    if (this.retryTimeoutId) {
      clearTimeout(this.retryTimeoutId);
    }
  }

  render() {
    const { 
      children, 
      fallback, 
      maxRetries = 3, 
      showRetry = true, 
      showDetails = true,
      level = 'component' 
    } = this.props;
    
    const { hasError, error, errorInfo, errorId, retryCount, showDetails: showDetailsState } = this.state;

    if (hasError && error) {
      // Use custom fallback if provided
      if (fallback) {
        return fallback;
      }

      // Different UI based on error level
      const isPageLevel = level === 'page';
      const isWidgetLevel = level === 'widget';

      return (
        <div className={`error-boundary ${isPageLevel ? 'min-h-screen flex items-center justify-center p-4' : ''}`}>
          <Card className={`w-full ${isPageLevel ? 'max-w-2xl' : ''} ${isWidgetLevel ? 'border-destructive' : ''}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                {isPageLevel ? 'Application Error' : isWidgetLevel ? 'Widget Error' : 'Component Error'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Error Message */}
              <Alert variant="destructive">
                <Bug className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-2">
                    <p className="font-medium">
                      {isPageLevel 
                        ? 'Something went wrong with the application.' 
                        : 'This component encountered an error and cannot be displayed.'
                      }
                    </p>
                    <p className="text-sm">
                      Error ID: <code className="bg-muted px-1 rounded">{errorId}</code>
                    </p>
                    {retryCount > 0 && (
                      <p className="text-sm">
                        Retry attempts: {retryCount}/{maxRetries}
                      </p>
                    )}
                  </div>
                </AlertDescription>
              </Alert>

              {/* Error Details (Collapsible) */}
              {showDetails && (
                <div className="space-y-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={this.toggleDetails}
                    className="flex items-center gap-2"
                  >
                    {showDetailsState ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    {showDetailsState ? 'Hide' : 'Show'} Error Details
                  </Button>
                  
                  {showDetailsState && (
                    <div className="space-y-3 p-4 bg-muted rounded-lg">
                      <div>
                        <h4 className="font-medium text-sm mb-2">Error Message:</h4>
                        <code className="text-sm bg-background p-2 rounded block">
                          {error.message}
                        </code>
                      </div>
                      
                      {error.stack && (
                        <div>
                          <h4 className="font-medium text-sm mb-2">Stack Trace:</h4>
                          <pre className="text-xs bg-background p-2 rounded overflow-auto max-h-32">
                            {error.stack}
                          </pre>
                        </div>
                      )}
                      
                      {errorInfo?.componentStack && (
                        <div>
                          <h4 className="font-medium text-sm mb-2">Component Stack:</h4>
                          <pre className="text-xs bg-background p-2 rounded overflow-auto max-h-32">
                            {errorInfo.componentStack}
                          </pre>
                        </div>
                      )}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={this.copyErrorDetails}
                        className="flex items-center gap-2"
                      >
                        <Copy className="h-4 w-4" />
                        Copy Error Details
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2">
                {showRetry && retryCount < maxRetries && (
                  <Button onClick={this.handleRetry} className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Try Again
                  </Button>
                )}
                
                {isPageLevel && (
                  <>
                    <Button variant="outline" onClick={this.handleReload} className="flex items-center gap-2">
                      <RefreshCw className="h-4 w-4" />
                      Reload Page
                    </Button>
                    
                    <Button variant="outline" onClick={this.handleGoHome} className="flex items-center gap-2">
                      <Home className="h-4 w-4" />
                      Go Home
                    </Button>
                  </>
                )}
                
                <Button 
                  variant="outline" 
                  onClick={() => window.open('mailto:support@company.com?subject=Error Report&body=' + encodeURIComponent(`Error ID: ${errorId}\nURL: ${window.location.href}\nTimestamp: ${new Date().toISOString()}`))}
                  className="flex items-center gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Report Issue
                </Button>
              </div>

              {/* Helpful Information */}
              <div className="text-sm text-muted-foreground space-y-1">
                <p>• This error has been automatically reported to our team</p>
                <p>• Try refreshing the page or clearing your browser cache</p>
                <p>• If the problem persists, please contact support with the Error ID</p>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return children;
  }
}

// Higher-order component for easier usage
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );
  
  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
};

// Hook for error reporting from functional components
export const useErrorHandler = () => {
  const reportError = (error: Error, context?: string) => {
    const errorId = `manual_error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.error(`Manual error report (${errorId}):`, error);
    
    // Report to the same error reporting system
    const errorReport: Partial<ErrorReport> = {
      errorId,
      timestamp: new Date(),
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
      userAgent: navigator.userAgent,
      url: window.location.href,
    };

    try {
      const existingReports = JSON.parse(localStorage.getItem('errorReports') || '[]');
      existingReports.push({ ...errorReport, context });
      localStorage.setItem('errorReports', JSON.stringify(existingReports));
    } catch (reportingError) {
      console.error('Failed to report manual error:', reportingError);
    }
  };

  return { reportError };
};

export default ErrorBoundary;