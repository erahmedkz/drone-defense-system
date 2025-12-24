import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Header from './components/layout/Header';
import { SidebarNav } from './components/layout/SidebarNav';
import { AnalyticsPage, CommandCenterPage, IncidentsPage, MissionLogsPage, SensorNetworkPage, SystemCalibrationPage } from './components/pages';
import { initWebSocket, disconnectWebSocket } from './services/websocket';
import { store, type RootState } from './store';
import { LoginPage } from './components/pages/LoginPage';
import { UserProfilePage } from './components/pages/UserProfilePage';
import { AgentAssistantButton } from './components/agent/AgentAssistantButton';
import { AlarmManager } from './components/system/AlarmManager';
import { ErrorBoundary } from './components/common';
import { logout } from './store/authSlice';
import { getCurrentUser, hasToken } from './services/authService';

function App() {
  const [connectionStatus, setConnectionStatus] = useState<'online' | 'offline'>('offline');
  const [isValidating, setIsValidating] = useState(true);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const system = useSelector((state: RootState) => state.settings.system);
  const socketInitialized = useRef(false);
  const dispatch = useDispatch();

  // Validate token on app load
  useEffect(() => {
    async function validateToken() {
      if (hasToken() && isAuthenticated) {
        try {
          await getCurrentUser();
          setIsValidating(false);
        } catch (error) {
          // Token is invalid or expired
          console.log('Token validation failed, logging out');
          dispatch(logout());
          setIsValidating(false);
        }
      } else {
        setIsValidating(false);
      }
    }
    validateToken();
  }, []);

  // Initialize WebSocket only when authenticated
  useEffect(() => {
    if (isAuthenticated && !socketInitialized.current && !isValidating) {
      const socket = initWebSocket(store);
      socketInitialized.current = true;

      // Check connection status immediately and after a short delay
      // Socket may not be connected instantly
      if (socket.connected) {
        setConnectionStatus('online');
      } else {
        // Wait a moment for connection to establish
        const timeout = setTimeout(() => {
          setConnectionStatus(socket.connected ? 'online' : 'offline');
        }, 500);

        const handleConnect = () => {
          clearTimeout(timeout);
          setConnectionStatus('online');
        };
        socket.once('connect', handleConnect);
      }

      const handleConnect = () => setConnectionStatus('online');
      const handleDisconnect = () => setConnectionStatus('offline');
      const handleConnectError = (error: Error) => {
        console.error('WebSocket connection error:', error.message);
        if (error.message.includes('token') || error.message.includes('Authentication') || error.message.includes('expired')) {
          // Token is invalid, logout
          dispatch(logout());
          disconnectWebSocket();
          socketInitialized.current = false;
          setConnectionStatus('offline');
        }
      };

      socket.on('connect', handleConnect);
      socket.on('disconnect', handleDisconnect);
      socket.on('connect_error', handleConnectError);

      return () => {
        socket.off('connect', handleConnect);
        socket.off('disconnect', handleDisconnect);
        socket.off('connect_error', handleConnectError);
      };
    } else if (!isAuthenticated && socketInitialized.current) {
      // Disconnect when logged out
      disconnectWebSocket();
      socketInitialized.current = false;
      setConnectionStatus('offline');
    }
  }, [isAuthenticated, isValidating, dispatch]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', system.theme);
    root.lang = system.language || 'en';
  }, [system.theme, system.language]);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-bg-primary text-text-primary">
        {isAuthenticated && <Header connectionStatus={connectionStatus} />}
        <div className="flex flex-1 bg-bg-primary">
          {isAuthenticated && <SidebarNav />}
          <main className="flex flex-1 flex-col bg-bg-primary">
            <ErrorBoundary>
              <Routes>
                <Route
                  path="/login"
                  element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
                />
                <Route
                  path="/"
                  element={isAuthenticated ? <CommandCenterPage /> : <Navigate to="/login" replace />}
                />
                <Route
                  path="/missions"
                  element={isAuthenticated ? <MissionLogsPage /> : <Navigate to="/login" replace />}
                />
                <Route
                  path="/analytics"
                  element={isAuthenticated ? <AnalyticsPage /> : <Navigate to="/login" replace />}
                />
                <Route
                  path="/sensor-network"
                  element={isAuthenticated ? <SensorNetworkPage /> : <Navigate to="/login" replace />}
                />
                <Route
                  path="/incidents"
                  element={isAuthenticated ? <IncidentsPage /> : <Navigate to="/login" replace />}
                />
                <Route
                  path="/system-calibration"
                  element={
                    isAuthenticated ? <SystemCalibrationPage /> : <Navigate to="/login" replace />
                  }
                />
                <Route
                  path="/profile"
                  element={isAuthenticated ? <UserProfilePage /> : <Navigate to="/login" replace />}
                />
                <Route path="*" element={<Navigate to={isAuthenticated ? '/' : '/login'} replace />} />
              </Routes>
            </ErrorBoundary>
          </main>
        </div>
        {/* Global systems */}
        {isAuthenticated && (
          <>
            <AlarmManager />
            <AgentAssistantButton />
          </>
        )}
      </div>
    </BrowserRouter>
  );
}

export default App;
