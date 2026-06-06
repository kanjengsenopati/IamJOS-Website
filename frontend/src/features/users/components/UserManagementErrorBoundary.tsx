import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

interface ErrorBoundaryProps {
  children: React.ReactNode
}

export class UserManagementErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('User Management Error:', error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-full bg-neutral-50 flex items-center justify-center px-4">
          <div className="max-w-md w-full text-center">
            <div className="rounded-2xl bg-white border border-neutral-200 shadow-sm p-8">
              <AlertTriangle className="mx-auto h-12 w-12 text-red-500 mb-4" />
              <h2 className="text-lg font-semibold text-neutral-900 mb-2">
                Something went wrong
              </h2>
              <p className="text-sm text-neutral-600 mb-6">
                An error occurred in the user management system. Please try again or contact support if the problem persists.
              </p>
              {this.state.error && (
                <details className="text-xs text-neutral-500 mb-6 text-left">
                  <summary className="cursor-pointer font-medium">Error details</summary>
                  <pre className="mt-2 p-3 bg-neutral-100 rounded-lg overflow-auto">
                    {this.state.error.message}
                  </pre>
                </details>
              )}
              <button
                onClick={this.handleRetry}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}