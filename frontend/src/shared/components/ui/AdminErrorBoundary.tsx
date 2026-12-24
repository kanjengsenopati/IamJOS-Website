import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'

interface Props {
  children: ReactNode
  resetKey?: string
}

interface State {
  hasError: boolean
  error: Error | null
}

export class AdminErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[AdminErrorBoundary]', error, info)
  }

  componentDidUpdate(prevProps: Props) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null })
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-xl py-12 px-5">
          <div className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-600/10 text-red-600">
                <AlertTriangle size={20} />
              </div>
              <div className="min-w-0">
                <h2 className="text-[16px] font-semibold tracking-[-0.025em] text-slate-800">
                  Terjadi Kesalahan Tampilan Halaman
                </h2>
                <p className="mt-1 text-[14px] font-medium tracking-[-0.015em] text-slate-700">
                  Halaman gagal dimuat karena error runtime. Anda dapat mencoba memuat ulang atau kembali ke Dashboard.
                </p>
              </div>
            </div>

            {this.state.error?.message && (
              <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-red-600 break-words">
                {this.state.error.message}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleReset}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold tracking-[-0.015em] text-white hover:bg-blue-700 transition-colors"
              >
                <RotateCcw size={15} />
                Muat Ulang Halaman
              </button>
              <a
                href="/admin/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold tracking-[-0.015em] text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Home size={15} />
                Kembali ke Dashboard
              </a>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
