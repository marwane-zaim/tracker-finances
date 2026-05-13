import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { FinanceProvider } from './context/FinanceContext'
import App from './App'
import './index.css'
import { Analytics } from "@vercel/analytics/react"


createRoot(document.getElementById('root')).render(
  <Analytics>
    <StrictMode>
      <BrowserRouter>
        <FinanceProvider>
          <App />
        </FinanceProvider>
      </BrowserRouter>
    </StrictMode>
  </Analytics>
)
