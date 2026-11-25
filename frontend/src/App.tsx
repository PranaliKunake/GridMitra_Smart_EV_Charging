import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/useAuthStore'

// Layouts
import PublicLayout from './layouts/PublicLayout'
import AppLayout from './layouts/AppLayout'

// Public Pages
import { LandingPage } from './pages/public/LandingPage'
import { LoginPage } from './pages/public/LoginPage'
import { RegisterPage } from './pages/public/RegisterPage'
import { FeaturesPage } from './pages/public/FeaturesPage'
import { HowItWorksPage } from './pages/public/HowItWorksPage'
import { AboutPage } from './pages/public/AboutPage'
import { ProductOverviewPage } from './pages/public/ProductOverviewPage'

// Resident Pages
import { ResidentDashboardPage } from './pages/resident/ResidentDashboardPage'
import { EVManagementPage } from './pages/resident/EVManagementPage'
import { RequestChargingPage } from './pages/resident/RequestChargingPage'
import { ChargingSchedulePage } from './pages/resident/ChargingSchedulePage'
import { FairShareQueuePage } from './pages/resident/FairShareQueuePage'
import { EmergencyBoostPage } from './pages/resident/EmergencyBoostPage'
import ChargerAvailabilityPage from './pages/resident/ChargerAvailabilityPage'
import ActiveSessionPage from './pages/resident/ActiveSessionPage'
import SessionHistoryPage from './pages/resident/SessionHistoryPage'
import SolarCreditsPage from './pages/resident/SolarCreditsPage'
import NotificationsPage from './pages/resident/NotificationsPage'
import ResidentProfilePage from './pages/resident/ResidentProfilePage'

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import CapacityMonitoringPage from './pages/admin/CapacityMonitoringPage'
import AdminQueuePage from './pages/admin/AdminQueuePage'
import ChargerManagementPage from './pages/admin/ChargerManagementPage'
import SessionManagementPage from './pages/admin/SessionManagementPage'
import EVRegistrationsPage from './pages/admin/EVRegistrationsPage'
import ResidentsDirectoryPage from './pages/admin/ResidentsDirectoryPage'
import ChargePredictPage from './pages/admin/ChargePredictPage'
import SolarManagementPage from './pages/admin/SolarManagementPage'
import AnalyticsPage from './pages/admin/AnalyticsPage'
import AnnouncementsPage from './pages/admin/AnnouncementsPage'
import SocietySettingsPage from './pages/admin/SocietySettingsPage'
import ActivityLogsPage from './pages/admin/ActivityLogsPage'

// Simulation
import SimulationPage from './pages/simulation/SimulationPage'

function RequireAuth({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { user, token } = useAuthStore()
  if (!token || !user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/product" element={<ProductOverviewPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Authenticated App Shell */}
        <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
          {/* Resident Routes */}
          <Route path="/resident/dashboard" element={<ResidentDashboardPage />} />
          <Route path="/resident/evs" element={<EVManagementPage />} />
          <Route path="/resident/request" element={<RequestChargingPage />} />
          <Route path="/resident/schedule" element={<ChargingSchedulePage />} />
          <Route path="/resident/fairshare" element={<FairShareQueuePage />} />
          <Route path="/resident/emergency" element={<EmergencyBoostPage />} />
          <Route path="/resident/chargers" element={<ChargerAvailabilityPage />} />
          <Route path="/resident/session" element={<ActiveSessionPage />} />
          <Route path="/resident/history" element={<SessionHistoryPage />} />
          <Route path="/resident/solar" element={<SolarCreditsPage />} />
          <Route path="/resident/notifications" element={<NotificationsPage />} />
          <Route path="/resident/profile" element={<ResidentProfilePage />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><AdminDashboardPage /></RequireAuth>} />
          <Route path="/admin/capacity" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><CapacityMonitoringPage /></RequireAuth>} />
          <Route path="/admin/queue" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><AdminQueuePage /></RequireAuth>} />
          <Route path="/admin/chargers" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><ChargerManagementPage /></RequireAuth>} />
          <Route path="/admin/sessions" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><SessionManagementPage /></RequireAuth>} />
          <Route path="/admin/evs" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><EVRegistrationsPage /></RequireAuth>} />
          <Route path="/admin/residents" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><ResidentsDirectoryPage /></RequireAuth>} />
          <Route path="/admin/predictions" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><ChargePredictPage /></RequireAuth>} />
          <Route path="/admin/solar" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><SolarManagementPage /></RequireAuth>} />
          <Route path="/admin/analytics" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><AnalyticsPage /></RequireAuth>} />
          <Route path="/admin/announcements" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><AnnouncementsPage /></RequireAuth>} />
          <Route path="/admin/settings" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><SocietySettingsPage /></RequireAuth>} />
          <Route path="/admin/activity-logs" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><ActivityLogsPage /></RequireAuth>} />

          {/* Simulation */}
          <Route path="/simulation" element={<RequireAuth allowedRoles={['SOCIETY_ADMIN', 'SIMULATION_OPERATOR']}><SimulationPage /></RequireAuth>} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
