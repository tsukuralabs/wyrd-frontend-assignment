import React from 'react'
import ReactDOM from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import '../fonts.css'
import '../styles.css'
import { applyThemeColors } from './styles/colors.js'
import App from './App.jsx'

applyThemeColors()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
