import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import useAuthStore from './store/useAuthStore.js'
import { initApiStore } from './lib/api.js'
import './index.css'

// Wire the auth store into the axios interceptor
initApiStore(useAuthStore)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
