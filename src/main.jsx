import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
// ایمپورت کردن BrowserRouter برای مدیریت صفحات
import { BrowserRouter } from 'react-router-dom' 

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* کل برنامه باید داخل BrowserRouter باشد تا لینک‌ها کار کنند */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)