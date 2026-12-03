import { Component } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import PublicSite from './components/PublicSite.jsx'
import Workspace from './components/Workspace.jsx'

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unexpected render error.',
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="section-midnight mx-auto flex min-h-screen flex-col items-center justify-center px-8 py-16 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A843]">
            MOTOBOND INDUSTRIES
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF]">
            Unable to render view
          </h1>
          <p className="mt-4 max-w-md text-base font-normal text-[#C3CBD9]">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary mt-6 inline-flex min-h-11 items-center rounded-lg px-6 py-3 text-sm font-semibold"
          >
            Reload page
          </button>
        </main>
      )
    }
    return this.props.children
  }
}

function NotFoundPage() {
  return (
    <main className="section-midnight mx-auto flex min-h-screen flex-col items-center justify-center px-8 py-16 text-center">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#D4A843]">404</p>
      <h1 className="text-3xl font-bold tracking-tight text-[#FFFFFF]">
        Page <span className="text-[#D4A843]">Not Found</span>
      </h1>
      <p className="mt-4 max-w-md text-base font-normal text-[#C3CBD9]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        className="btn-primary mt-6 inline-flex min-h-11 items-center rounded-lg px-6 py-3 text-sm font-semibold"
        to="/"
      >
        Return to Home
      </Link>
    </main>
  )
}

export default function App() {
  return (
    <AppErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicSite section="home" />} />
          <Route path="/products" element={<PublicSite section="products" />} />
          <Route path="/industries" element={<PublicSite section="industries" />} />
          <Route path="/capabilities" element={<PublicSite section="capabilities" />} />
          <Route path="/about" element={<PublicSite section="about" />} />
          <Route path="/contact" element={<PublicSite section="contact" />} />

          <Route path="/employee" element={<Workspace />} />
          <Route path="/employee/*" element={<Workspace />} />

          <Route path="/workspace/admin" element={<Workspace admin />} />
          <Route path="/workspace/admin/*" element={<Workspace admin />} />
          <Route path="/admin" element={<Navigate to="/workspace/admin" replace />} />
          <Route path="/admin/*" element={<Navigate to="/workspace/admin" replace />} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AppErrorBoundary>
  )
}
