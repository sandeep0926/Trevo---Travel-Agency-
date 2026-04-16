import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import useAuthStore from './store/useAuthStore.js'

import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import AIChatBot from './components/AIChatBot.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ResetPasswordPage from './pages/ResetPasswordPage.jsx'
import HomePage from './pages/HomePage.jsx'
import SearchPage from './pages/SearchPage.jsx'
import PackageDetailPage from './pages/PackageDetailPage.jsx'
import BookingsPage from './pages/BookingsPage.jsx'
import WishlistPage from './pages/WishlistPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import NotificationsPage from './pages/NotificationsPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import DestinationsPage from './pages/DestinationsPage.jsx'
import DestinationDetailPage from './pages/DestinationDetailPage.jsx'
import PackagesPage from './pages/PackagesPage.jsx'
import CancellationPolicyPage from './pages/CancellationPolicyPage.jsx'
import TermsPage from './pages/TermsPage.jsx'
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx'
import ItineraryPage from './pages/ItineraryPage.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import AdminPackages from './pages/admin/AdminPackages.jsx'
import AdminBookings from './pages/admin/AdminBookings.jsx'
import AdminUsers from './pages/admin/AdminUsers.jsx'
import AdminAnalytics from './pages/admin/AdminAnalytics.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function RequireAuth({ children }) {
  const user = useAuthStore((s) => s.user)
  return user ? children : <Navigate to="/login" replace />
}

function RequireAdmin({ children }) {
  const user = useAuthStore((s) => s.user)
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

function PageWrapper({ children }) {
  return <div className="pt-16 page-animate">{children}</div>
}

const AUTH_PATHS = ['/login', '/register', '/reset-password']

export default function App() {
  const location = useLocation()
  const isAuthPage = AUTH_PATHS.includes(location.pathname)

  return (
    <HelmetProvider>
      <Navbar />
      <ScrollToTop />
      <Routes>
        {/* Auth — full screen, no navbar offset */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Public */}
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<PageWrapper><SearchPage /></PageWrapper>} />
        <Route path="/destinations" element={<PageWrapper><DestinationsPage /></PageWrapper>} />
        <Route path="/destinations/:id" element={<PageWrapper><DestinationDetailPage /></PageWrapper>} />
        <Route path="/packages" element={<PageWrapper><PackagesPage /></PageWrapper>} />
        <Route path="/about" element={<PageWrapper><AboutPage /></PageWrapper>} />
        <Route path="/contact" element={<PageWrapper><ContactPage /></PageWrapper>} />
        <Route path="/planner" element={<PageWrapper><ItineraryPage /></PageWrapper>} />
        <Route path="/packages/:id" element={<PageWrapper><PackageDetailPage /></PageWrapper>} />
        <Route path="/cancellation-policy" element={<PageWrapper><CancellationPolicyPage /></PageWrapper>} />
        <Route path="/terms" element={<PageWrapper><TermsPage /></PageWrapper>} />
        <Route path="/privacy-policy" element={<PageWrapper><PrivacyPolicyPage /></PageWrapper>} />

        {/* Authenticated */}
        <Route path="/bookings" element={<RequireAuth><PageWrapper><BookingsPage /></PageWrapper></RequireAuth>} />
        <Route path="/wishlist" element={<RequireAuth><PageWrapper><WishlistPage /></PageWrapper></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><PageWrapper><ProfilePage /></PageWrapper></RequireAuth>} />
        <Route path="/notifications" element={<RequireAuth><PageWrapper><NotificationsPage /></PageWrapper></RequireAuth>} />

        {/* Admin */}
        <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
          <Route index element={<Navigate to="packages" replace />} />
          <Route path="packages" element={<AdminPackages />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="analytics" element={<AdminAnalytics />} />
        </Route>
      </Routes>
      {!isAuthPage && !location.pathname.startsWith('/admin') && <AIChatBot />}
      {!isAuthPage && <Footer />}
    </HelmetProvider>
  )
}
