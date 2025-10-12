"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangleIcon, RefreshCwIcon } from "lucide-react"

interface VideoErrorBoundaryState {
  hasError: boolean
  error?: Error
  errorInfo?: React.ErrorInfo
}

interface VideoErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>
}

export class VideoErrorBoundary extends React.Component<
  VideoErrorBoundaryProps,
  VideoErrorBoundaryState
> {
  constructor(props: VideoErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): VideoErrorBoundaryState {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log the error for debugging
    console.error("🚨 Video generation error caught by boundary:", error)
    console.error("Error info:", errorInfo)

    // Update state with error info
    this.setState({
      hasError: true,
      error,
      errorInfo
    })
  }

  resetError = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined })
  }

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback
        return (
          <FallbackComponent 
            error={this.state.error!} 
            resetError={this.resetError} 
          />
        )
      }

      // Default error UI
      return <DefaultVideoErrorFallback error={this.state.error!} resetError={this.resetError} />
    }

    return this.props.children
  }
}

interface ErrorFallbackProps {
  error: Error
  resetError: () => void
}

function DefaultVideoErrorFallback({ error, resetError }: ErrorFallbackProps) {
  const isApiError = error.message.includes("API") || 
                     error.message.includes("credentials") || 
                     error.message.includes("unauthorized") ||
                     error.message.includes("quota")

  const isNetworkError = error.message.includes("network") || 
                         error.message.includes("timeout") ||
                         error.message.includes("connection")

  return (
    <Card className="border-red-200 bg-red-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-700">
          <AlertTriangleIcon className="h-5 w-5" />
          Video Generation Error
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-red-600">
          <p className="font-medium mb-2">Something went wrong:</p>
          <p className="bg-red-100 p-3 rounded border border-red-200 font-mono text-xs">
            {error.message}
          </p>
        </div>

        {isApiError && (
          <div className="bg-amber-50 border border-amber-200 rounded p-3">
            <p className="text-sm text-amber-700">
              <strong>API Configuration Issue:</strong> Please check your fal.ai API key and account status.
            </p>
          </div>
        )}

        {isNetworkError && (
          <div className="bg-blue-50 border border-blue-200 rounded p-3">
            <p className="text-sm text-blue-700">
              <strong>Network Issue:</strong> Please check your internet connection and try again.
            </p>
          </div>
        )}

        <div className="space-y-2">
          <h4 className="font-medium text-sm">Troubleshooting steps:</h4>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>Check your internet connection</li>
            <li>Verify your fal.ai API key is configured correctly</li>
            <li>Ensure you have sufficient credits in your fal.ai account</li>
            <li>Try refreshing the page</li>
            <li>If the issue persists, try again in a few minutes</li>
          </ul>
        </div>

        <div className="flex gap-2">
          <Button onClick={resetError} variant="outline" className="gap-2">
            <RefreshCwIcon className="h-4 w-4" />
            Try Again
          </Button>
          <Button 
            onClick={() => window.location.reload()} 
            variant="default"
          >
            Refresh Page
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

// Convenience wrapper for video generation pages
export function VideoGenerationErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <VideoErrorBoundary>
      {children}
    </VideoErrorBoundary>
  )
}
