import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import MenuPage from './pages/MenuPage';
import OrderStatusPage from './pages/OrderStatusPage';
import LoginPage from './pages/LoginPage';
import OwnerDashboard from './pages/OwnerDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';

function App() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  let userRole = null;
  if (token) {
    try {
      userRole = jwtDecode(token).role;
    } catch (error) {
      localStorage.removeItem('token');
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
    window.location.reload();
  };

  return (
    <div>
      <nav style={{ padding: '1rem', background: '#eee', display: 'flex', gap: '1rem' }}>
        {userRole !== 'owner' && <Link to="/menu">Menu</Link>}
        {userRole === 'owner' && <Link to="/owner">Owner Dashboard</Link>}
        {token && (
          <button onClick={handleLogout}>Logout</button>
        )}
      </nav>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/order/:orderId" element={<OrderStatusPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/owner" element={
          <ProtectedRoute isAllowed={userRole === 'owner'}>
            <OwnerDashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </div>
  );
}

export default App;