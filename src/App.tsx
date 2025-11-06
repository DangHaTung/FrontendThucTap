import { Routes, Route, Navigate, useParams, useNavigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import PrivateRoute from "./routes/PrivateRoute";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import HomePage from "./pages/home/HomePage";
import Dashboard from "./pages/home/Dashboard";
import BoardDetail from "./pages/home/BoardDetail"; 
import Profile from "./pages/home/Profile";
import ClientLayout from "./layouts/ClientLayout";

const AppRoutes = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <div>Đang tải...</div>;

  return (
    <Routes>
      {/* 🔹 Trang chủ (ai cũng vào được) */}
      <Route path="/" element={<HomePage />} />

      {/* 🔹 Login/Register (ẩn nếu đã đăng nhập) */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />}
      />

      {/* 🔹 Các trang cần đăng nhập */}
      <Route
        element={
          <PrivateRoute>
            <ClientLayout />
          </PrivateRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/boards/:id" element={<BoardDetailWrapper />} />
      </Route>

      {/* 🔹 Route không tồn tại → quay về trang chủ */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function BoardDetailWrapper() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const handleBack = () => {
    navigate('/dashboard');
  };

  if (!id) {
    return <div>Board ID không hợp lệ</div>;
  }

  return <BoardDetail boardId={id} onBack={handleBack} />;
}

const App = () => (
  <AuthProvider>
    <Toaster 
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          background: '#363636',
          color: '#fff',
        },
        success: {
          duration: 2000,
          iconTheme: {
            primary: '#10b981',
            secondary: '#fff',
          },
        },
        error: {
          duration: 3000,
          iconTheme: {
            primary: '#ef4444',
            secondary: '#fff',
          },
        },
      }}
    />
    <AppRoutes />
  </AuthProvider>
);

export default App;
