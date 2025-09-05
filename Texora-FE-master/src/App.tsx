import { Routes, Route, Link } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import ThemeToggle from './components/ThemeToggle';
import ProfileAvatar from './components/ProfileAvatar';
import BackgroundShapes from './components/BackgroundShapes';
import Logo from './components/Logo';
import GetStarted from './pages/GetStarted';
import Feedback from './pages/Feedback';
import { useAuth } from './hooks/useAuth';
import Notification from './components/Notification';
import Logout from './components/Logout';
import { useSelector } from 'react-redux';
import { RootState } from './store';

export default function App() {
  const { token, user } = useAuth();
  const { recommendations: recs } = useSelector((state: RootState) => state.recommendations);

  return (
    <div className="relative min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <BackgroundShapes />
      <Notification />
      <div className="relative z-10">
        <header className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm shadow-md">
          <nav className="container mx-auto px-6 py-3 flex justify-between items-center">
            <Logo />
            <div className="flex items-center space-x-4">
              <ThemeToggle />
              {token ? (
                <>
                  {recs.length > 0 && (
                    <Link to="/feedback" className="px-4 py-2 text-gray-800 dark:text-white">Feedback</Link>
                  )}
                  <ProfileAvatar />
                  <Logout />
                </>
              ) : (
                <>
                  <Link to="/login" className="px-4 py-2 text-gray-800 dark:text-white">Login</Link>
                  <Link to="/register" className="px-4 py-2 text-gray-800 dark:text-white">Register</Link>
                </>
              )}
            </div>
          </nav>
        </header>
        <main className="container mx-auto px-6 py-8">
          <Routes>
            <Route
              path="/"
              element={
                token ? (
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                ) : (
                  <GetStarted />
                )
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}