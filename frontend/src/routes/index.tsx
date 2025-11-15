import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'

// Lazy loading des pages
const Home = lazy(() => import('@/pages/public/Home'))
const Appartement = lazy(() => import('@/pages/public/Appartement'))
const Reservation = lazy(() => import('@/pages/public/Reservation'))
const ReservationSuccess = lazy(() => import('@/pages/public/ReservationSuccess'))
const DevisView = lazy(() => import('@/pages/public/DevisView'))
const Chat = lazy(() => import('@/pages/public/Chat'))
const Login = lazy(() => import('@/pages/public/Login'))

// Admin pages
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'))
const Reservations = lazy(() => import('@/pages/admin/Reservations'))
const Devis = lazy(() => import('@/pages/admin/Devis'))
const Calendrier = lazy(() => import('@/pages/admin/Calendrier'))
const Tarifs = lazy(() => import('@/pages/admin/Tarifs'))
const Messages = lazy(() => import('@/pages/admin/Messages'))

// Layouts
import PublicLayout from '@/components/layout/PublicLayout'
import AdminLayout from '@/components/layout/AdminLayout'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

// Protected route component
import ProtectedRoute from './ProtectedRoute'

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* Public routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/appartement/:id" element={<Appartement />} />
            <Route path="/reservation" element={<Reservation />} />
            <Route path="/reservation/success" element={<ReservationSuccess />} />
            <Route path="/devis/:id" element={<DevisView />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/login" element={<Login />} />
          </Route>

          {/* Admin routes (protected) */}
          <Route
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/reservations" element={<Reservations />} />
            <Route path="/admin/devis" element={<Devis />} />
            <Route path="/admin/calendrier" element={<Calendrier />} />
            <Route path="/admin/tarifs" element={<Tarifs />} />
            <Route path="/admin/messages" element={<Messages />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
