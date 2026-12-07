import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Each explainer loads as its own chunk so the home page never pays for it.
const explainers = new Map([
  ['salon-calendar', lazy(() => import('./explainer/salon/SalonExplainer.jsx'))],
  ['salon-menu', lazy(() => import('./explainer/menu/MenuExplainer.jsx'))],
])
const Explainer = explainers.get(window.location.pathname.match(/^\/([\w-]+)\/how-it-works\/?$/)?.[1])

if (Explainer) document.documentElement.classList.add('explainer')

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {Explainer ? (
      <Suspense fallback={null}>
        <Explainer />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>,
)
