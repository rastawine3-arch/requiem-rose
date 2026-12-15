import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { App } from './App'
import { STORAGE_KEY } from './lib/storage'
import { GameProvider } from './state'
import './fonts.css'
import './styles.css'

try {
  registerSW({ immediate: true })
} catch {
  // サービスワーカーが使えない環境でも、画面自体は開く。
}

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="crash">
        <p>画面の記録を読み込めませんでした。</p>
        <button
          className="btn"
          onClick={() => {
            localStorage.removeItem(STORAGE_KEY)
            window.location.reload()
          }}
        >
          記録を消して開き直す
        </button>
      </div>
    )
  }
}

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <ErrorBoundary>
        <GameProvider>
          <App />
        </GameProvider>
      </ErrorBoundary>
    </StrictMode>,
  )
}
