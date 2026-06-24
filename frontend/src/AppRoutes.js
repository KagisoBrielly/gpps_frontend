import React from "react";
import { Routes, Route } from "react-router-dom";
import Homepage from "../src/components/common/Homepage";
import Login from '../src/components/common/Login';
import Register from '../src/components/common/Register';
import { ScrollProvider } from "./ScrollContext";
import { CartProvider } from './components/LocalCartContext';
import Cart from "../src/components/common/Cart";
import ForgotPassword from "./components/common/ForgotPassword";
import UserDash from "./components/Pages/UserDash";
import MyOrders from "./components/Pages/MyOrders";
import AboutSection from "./components/common/About";
import ManagerDash from "./components/Pages/BookKeeper";
// import NotFoundPage from "./NotFoundPage";
import { useAuth, AuthProvider } from "./components/AuthContext";
import { useNavigate } from "react-router-dom";

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const Navigate = useNavigate();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
};

const AppRoutes = () => (

  <AuthProvider>
    <CartProvider>
      <ScrollProvider>
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgotpassword" element={<ForgotPassword />} />
          <Route path="/about" element={<AboutSection />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/user-dash" element={
            <ProtectedRoute>
              <UserDash />
            </ProtectedRoute>
          } />
          <Route path="/orders" element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          } />
          {/* <Route path="/admin" element={
            <ProtectedRoute>
              <ManagerDash />
            </ProtectedRoute>
          } /> */}
          <Route path="/librarian-dashboard" element={
            <ProtectedRoute>
              <ManagerDash />
            </ProtectedRoute>
          } />

          {/*<Route path="*" element={<NotFoundPage />} /> */}
        </Routes>
      </ScrollProvider>
    </CartProvider>
  </AuthProvider>
);

export default AppRoutes;
