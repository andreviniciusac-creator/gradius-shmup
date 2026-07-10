import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'
import { bindGameSystems } from '@/systems/bindGameSystems'
import './index.css'

// Wire stage FSM → store before first render (breaks circular imports)
bindGameSystems()

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element #root not found')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
