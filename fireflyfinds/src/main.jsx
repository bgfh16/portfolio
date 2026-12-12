import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// BrowserRouter lets the whole app use web addresses to switch pages
import { BrowserRouter } from 'react-router-dom'
import './styles/theme.css'
import App from './App.jsx'
// import './lib/testConnection.js'  // Connection test kept as evidence; switched off for now

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Everything inside BrowserRouter can use routing */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)