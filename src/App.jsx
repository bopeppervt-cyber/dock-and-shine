import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { CalendarProvider } from './context/CalendarContext'
import BottomNav from './components/BottomNav'
import Dashboard from './pages/Dashboard'
import BookJob from './pages/BookJob'
import Jobs from './pages/Jobs'
import Earnings from './pages/Earnings'
import Customers from './pages/Customers'
import AddCalendarEvent from './pages/AddCalendarEvent'

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <CalendarProvider>
          <div className="min-h-screen bg-slate-50 pb-20">
            <Routes>
              <Route path="/"          element={<Dashboard />} />
              <Route path="/book"      element={<BookJob />} />
              <Route path="/jobs"      element={<Jobs />} />
              <Route path="/earnings"  element={<Earnings />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/calendar"  element={<AddCalendarEvent />} />
              <Route path="*"          element={<Navigate to="/" />} />
            </Routes>
          </div>
          <BottomNav />
        </CalendarProvider>
      </AppProvider>
    </BrowserRouter>
  )
}
