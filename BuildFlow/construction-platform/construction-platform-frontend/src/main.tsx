// Light is the default look; the choice is remembered (components/AppShell.tsx).
try { document.documentElement.classList.toggle('dark', localStorage.getItem('sierra-bf-theme') === 'dark'); } catch { document.documentElement.classList.remove('dark'); }
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
