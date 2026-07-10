import React, { useState, useEffect } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import AuthScreen from './components/AuthScreen';
import ManufacturerPanel from './components/ManufacturerPanel';
import RetailerPanel from './components/RetailerPanel';
import { ShieldCheck, UserCheck, AlertOctagon, HelpCircle } from 'lucide-react';

const BACKEND_URL = 'http://localhost:5000';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [activeTab, setActiveTab] = useState('home'); // home, dashboard, auth
  const [notifications, setNotifications] = useState([]);

  // Load user session on start
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
  }, []);

  const handleLoginSuccess = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    showNotification(`Welcome back, ${userData.name}! Decryption keys verified.`, 'success');
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setToken(null);
    showNotification('Secure session closed. All credentials cleared.', 'success');
    setActiveTab('home');
  };

  const showNotification = (message, type = 'success') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    
    // Auto-remove notification after 4.5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4500);
  };

  const handleNavigate = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div className="app-container">
      {/* Sleek Header */}
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        onNavigate={handleNavigate} 
        activeTab={activeTab} 
      />

      {/* Floating Notifications */}
      <div className="notification-container">
        {notifications.map(n => (
          <div 
            key={n.id} 
            className="notification glass-panel" 
            style={{
              borderLeft: `4px solid ${
                n.type === 'success' ? 'var(--neon-emerald)' : 
                n.type === 'error' ? 'var(--neon-rose)' : 'var(--neon-cyan)'
              }`,
              background: 'rgba(10, 11, 16, 0.92)'
            }}
          >
            {n.type === 'success' && <ShieldCheck size={20} color="var(--neon-emerald)" />}
            {n.type === 'error' && <AlertOctagon size={20} color="var(--neon-rose)" />}
            {n.type === 'info' && <UserCheck size={20} color="var(--neon-cyan)" />}
            <span style={{ fontSize: '13.5px', fontWeight: 500 }}>{n.message}</span>
          </div>
        ))}
      </div>

      {/* Main Panel Content */}
      <main className="main-content">
        {activeTab === 'home' && (
          <LandingPage 
            backendUrl={BACKEND_URL} 
            showNotification={showNotification} 
          />
        )}

        {activeTab === 'auth' && (
          <AuthScreen 
            onLoginSuccess={handleLoginSuccess} 
            backendUrl={BACKEND_URL} 
          />
        )}

        {activeTab === 'dashboard' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* User welcome header */}
            <div className="glass-panel" style={{
              padding: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.03) 0%, rgba(155, 81, 224, 0.03) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              <div>
                <span className="badge badge-cyan" style={{ marginBottom: '8px' }}>Active Session</span>
                <h2 style={{ fontSize: '24px', fontWeight: 800 }}>Welcome, {user?.name}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
                  Connected as role: <strong style={{ color: 'var(--neon-cyan)', textTransform: 'uppercase' }}>{user?.role}</strong>. Your keys are decrypted in temporary session storage.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <span className="badge badge-secondary" style={{ fontStyle: 'monospace', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--neon-emerald)', boxShadow: '0 0 8px var(--neon-emerald)' }} />
                  LEDGER STATE: SECURED
                </span>
              </div>
            </div>

            {/* Render sub-panels based on role */}
            {user?.role === 'manufacturer' && (
              <ManufacturerPanel 
                token={token} 
                backendUrl={BACKEND_URL} 
                showNotification={showNotification} 
              />
            )}

            {user?.role === 'retailer' && (
              <RetailerPanel 
                token={token} 
                backendUrl={BACKEND_URL} 
                showNotification={showNotification} 
              />
            )}

            {user?.role === 'consumer' && (
              <div className="glass-panel" style={{ padding: '32px', textAlign: 'center' }}>
                <div style={{ color: 'var(--neon-cyan)', marginBottom: '16px' }}><HelpCircle size={48} /></div>
                <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Consumer Portal</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '8px', maxWidth: '480px', margin: '8px auto 0', lineHeight: 1.5 }}>
                  As a registered consumer, you can verify products via the primary home search. You do not need to register items yourself. Under Phase 2, manufacturers and retailers can transfer custody direct to your handle.
                </p>
                <button 
                  onClick={() => setActiveTab('home')} 
                  className="btn-cyber" 
                  style={{ marginTop: '20px' }}
                >
                  Verify Product Serial Now
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Cyber footer */}
      <footer style={{
        textAlign: 'center',
        padding: '30px 24px',
        color: 'var(--text-muted)',
        fontSize: '12px',
        borderTop: '1px solid rgba(255, 255, 255, 0.03)',
        marginTop: 'auto'
      }}>
        © 2026 Quantum-Authenticated Product Provenance Platform. Powered by Crystals-Dilithium & EVM Contracts.
      </footer>
    </div>
  );
}

export default App;
