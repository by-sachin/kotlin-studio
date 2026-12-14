import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// Prevent third-party iframe embedding (clickjacking defense)
if (typeof window !== 'undefined' && window.top && window.top !== window.self) {
  try {
    window.top.location.href = window.self.location.href
  } catch {
    document.documentElement.innerHTML = ''
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
