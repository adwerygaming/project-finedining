import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { t } from './i18n/id'

document.documentElement.lang = 'id'
document.title = t('metadata_title')
document.querySelector('meta[name=description]')?.setAttribute('content', t('metadata_description'))

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
