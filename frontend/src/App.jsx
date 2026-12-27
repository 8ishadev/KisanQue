import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, getRoleHomePath } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { useAuth } from './hooks/useAuth';
import { MainLayout } from './layouts/MainLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PublicOnlyRoute } from './routes/PublicOnlyRoute';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { UnauthorizedPage } from './pages/auth/UnauthorizedPage';
import { FarmerDashboard } from './pages/farmer/FarmerDashboard';
import { FarmerProfilePage } from './pages/farmer/FarmerProfilePage';
import { CentresAndSlotsPage } from './pages/farmer/CentresAndSlotsPage';
import { MyBookingsPage } from './pages/farmer/MyBookingsPage';
import { LiveQueuePage } from './pages/farmer/LiveQueuePage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { ManageCentresSlotsPage } from './pages/admin/ManageCentresSlotsPage';
import { VerifyBookingsPage } from './pages/admin/VerifyBookingsPage';
import { ManageQueuePage } from './pages/admin/ManageQueuePage';
import { OfficerDashboard } from './pages/officer/OfficerDashboard';

function RootRedirect() {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={isAuthenticated ? getRoleHomePath(user.role) : '/login'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <MainLayout>
            <Routes>
              <Route path="/" element={<RootRedirect />} />
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <LoginPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <RegisterPage />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/farmer"
                element={
                  <ProtectedRoute allowedRoles={['farmer']}>
                    <FarmerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/farmer/centres"
                element={
                  <ProtectedRoute allowedRoles={['farmer']}>
                    <CentresAndSlotsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/farmer/bookings"
                element={
                  <ProtectedRoute allowedRoles={['farmer']}>
                    <MyBookingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/farmer/queue"
                element={
                  <ProtectedRoute allowedRoles={['farmer']}>
                    <LiveQueuePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/farmer/profile"
                element={
                  <ProtectedRoute allowedRoles={['farmer']}>
                    <FarmerProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/centres"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ManageCentresSlotsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/bookings"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <VerifyBookingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/queue"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <ManageQueuePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/officer"
                element={
                  <ProtectedRoute allowedRoles={['officer']}>
                    <OfficerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/officer/queue"
                element={
                  <ProtectedRoute allowedRoles={['officer']}>
                    <LiveQueuePage />
                  </ProtectedRoute>
                }
              />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              <Route path="*" element={<RootRedirect />} />
            </Routes>
          </MainLayout>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
