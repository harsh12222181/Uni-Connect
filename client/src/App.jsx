import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import { useEffect } from 'react';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import Dashboard from './pages/Dashboard';
import ProfilePage from './pages/ProfilePage';
import EditProfile from './pages/EditProfile';
import ReferralsPage from './pages/ReferralsPage';
import MatchesPage from './pages/MatchesPage';
import ConnectionsPage from './pages/ConnectionsPage';
import SocialLinksPage from './pages/SocialLinksPage';
import Navbar from './components/Navbar';
import { CallProvider, useCall } from './context/CallContext';
import { ChatProvider } from './context/ChatContext';
import CallModal from './components/calling/CallModal';
import ChatModal from './components/calling/ChatModal';

const ProtectedRoute = ({ children }) => {
  const { token } = useAuthStore();
  return token ? children : <Navigate to="/login" replace />;
};

const AuthRoute = ({ children }) => {
  const { token } = useAuthStore();
  return !token ? children : <Navigate to="/dashboard" replace />;
};

// Global real-time toast notification handler for connection requests
const GlobalNotificationHandler = () => {
  const { socket } = useCall();
  const { user: authUser } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!socket) return;

    const currentUserId = authUser?.id || authUser?._id;

    const handleConnRequest = (payload) => {
      // If a targetUserId is specified, ONLY display if it matches current logged-in user
      if (payload?.targetUserId && currentUserId && payload.targetUserId !== currentUserId) {
        return;
      }
      // Never show connection request notification to the sender themselves
      if (payload?.senderId && currentUserId && payload.senderId === currentUserId) {
        return;
      }

      const senderName = payload?.from || payload?.sender?.name || 'A peer';
      toast(
        (t) => (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13, color: '#f8fafc' }}>
                🤝 Connection Request
              </div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>
                {senderName} wants to connect with you!
              </div>
            </div>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                navigate('/connections');
              }}
              style={{
                background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                color: '#fff',
                border: 'none',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              View
            </button>
          </div>
        ),
        { duration: 6000, id: `req-${payload?.connectionId || Date.now()}` }
      );
    };

    const handleConnAccepted = (payload) => {
      if (payload?.targetUserId && currentUserId && payload.targetUserId !== currentUserId) {
        return;
      }
      // Never notify the accepter about their own acceptance
      if (payload?.accepterId && currentUserId && payload.accepterId === currentUserId) {
        return;
      }
      const accepterName = payload?.from || 'A peer';
      toast.success(`🎉 ${accepterName} accepted your connection request!`, { duration: 5000 });
    };

    socket.on('connection-request', handleConnRequest);
    socket.on('connection-accepted', handleConnAccepted);

    return () => {
      socket.off('connection-request', handleConnRequest);
      socket.off('connection-accepted', handleConnAccepted);
    };
  }, [socket, navigate, authUser]);

  return null;
};

function App() {
  const { loadUser } = useAuthStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  return (
    <BrowserRouter>
      <CallProvider>
        <ChatProvider>
          <div className="app-wrapper">
            {/* Ambient Background Glows */}
            <div className="ambient-background">
              <div className="ambient-orb orb-1"></div>
              <div className="ambient-orb orb-2"></div>
              <div className="ambient-orb orb-3"></div>
            </div>

            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: 'rgba(18, 18, 26, 0.8)',
                  backdropFilter: 'blur(16px)',
                  color: '#f8fafc',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '16px',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
                },
              }}
            />

            {/* Real-time Global Notifications */}
            <GlobalNotificationHandler />

            {/* WebRTC Call Modal Overlay */}
            <CallModal />

            {/* WhatsApp-Style Direct Chat Modal */}
            <ChatModal />

            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<AuthRoute><LoginPage /></AuthRoute>} />
              <Route path="/register" element={<AuthRoute><RegisterPage /></AuthRoute>} />
              <Route path="/forgot-password" element={<AuthRoute><ForgotPasswordPage /></AuthRoute>} />
              <Route path="/reset-password" element={<AuthRoute><ForgotPasswordPage /></AuthRoute>} />
              <Route path="/dashboard" element={<ProtectedRoute><Navbar /><Dashboard /></ProtectedRoute>} />
              <Route path="/profile/edit" element={<ProtectedRoute><Navbar /><EditProfile /></ProtectedRoute>} />
              <Route path="/profile/:id" element={<ProtectedRoute><Navbar /><ProfilePage /></ProtectedRoute>} />
              <Route path="/referrals" element={<ProtectedRoute><Navbar /><ReferralsPage /></ProtectedRoute>} />
              <Route path="/matches" element={<ProtectedRoute><Navbar /><MatchesPage /></ProtectedRoute>} />
              <Route path="/connections" element={<ProtectedRoute><Navbar /><ConnectionsPage /></ProtectedRoute>} />
              <Route path="/social-links" element={<ProtectedRoute><Navbar /><SocialLinksPage /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </ChatProvider>
      </CallProvider>
    </BrowserRouter>
  );
}

export default App;
