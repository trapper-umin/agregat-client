import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HomePage, RegisterPage, LoginPage, DashboardPage, BecomeSellerPage, CompanyManagementPage } from './pages';
import ScrollToTop from './components/common/ScrollToTop';
import ProtectedRoute from './components/common/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/become-seller" 
            element={
              <ProtectedRoute>
                <BecomeSellerPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/company/:companyId" 
            element={
              <ProtectedRoute>
                <CompanyManagementPage />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
