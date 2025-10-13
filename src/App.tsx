import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HomePage, RegisterPage, LoginPage, DashboardPage, BecomeSellerPage, CompanyManagementPage, MarketplacePage, ProductDetailPage, CartPage } from './pages';
import ScrollToTop from './components/common/ScrollToTop';
import ProtectedRoute from './components/common/ProtectedRoute';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/marketplace/:productId" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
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
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
