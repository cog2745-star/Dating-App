import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Spots from './pages/Spots.jsx';
import SpotDetail from './pages/SpotDetail.jsx';
import Matches from './pages/Matches.jsx';
import Chat from './pages/Chat.jsx';
import Profile from './pages/Profile.jsx';

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/spots" replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/spots" replace /> : <Register />} />
        <Route
          path="/spots"
          element={
            <RequireAuth>
              <Spots />
            </RequireAuth>
          }
        />
        <Route
          path="/spots/:id"
          element={
            <RequireAuth>
              <SpotDetail />
            </RequireAuth>
          }
        />
        <Route
          path="/matches"
          element={
            <RequireAuth>
              <Matches />
            </RequireAuth>
          }
        />
        <Route
          path="/matches/:id"
          element={
            <RequireAuth>
              <Chat />
            </RequireAuth>
          }
        />
        <Route
          path="/profile"
          element={
            <RequireAuth>
              <Profile />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to={user ? '/spots' : '/login'} replace />} />
      </Routes>
    </>
  );
}
