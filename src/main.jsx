import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// The explainer loads as its own chunk so the home page never pays for it.
const SalonExplainer = lazy(() => import('./explainer/salon/SalonExplainer.jsx'))
const isSalonExplainer = /^\/salon-calendar\/how-it-works\/?$/.test(window.location.pathname)

if (isSalonExplainer) document.documentElement.classList.add('explainer')

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isSalonExplainer ? (
      <Suspense fallback={null}>
        <SalonExplainer />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>,
)
