import React from 'react';
import { ShieldAlert, LogOut, User, Activity } from 'lucide-react';

export default function Navbar({ user, onLogout, onNavigate, activeTab }) {
  return (
    <nav className="glass-panel" style={{
      position: 'fixed',
      top: '16px',
      left: '16px',
      right: '16px',
      height: '64px',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      borderRadius: '12px',
      border: '1px solid rgba(255, 255, 255, 0.08)',
    }}>
      {/* Brand logo */}
      <div 
        onClick={() => onNavigate('home')} 
        style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
      >
        <div style={{
          background: 'linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)',
          width: '36px',
          height: '36px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px rgba(0, 242, 254, 0.4)'
        }}>
          <ShieldAlert size={20} color="#000" />
        </div>
        <span className="gradient-text" style={{ fontWeight: 800, fontSize: '18px', letterSpacing: '0.5px' }}>
          REAL OR FAKE?
        </span>
      </div>

      {/* Nav Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button 
          onClick={() => onNavigate('home')}
          className="btn-secondary"
          style={{
            padding: '8px 16px',
            fontSize: '13px',
            border: activeTab === 'home' ? '1px solid var(--neon-cyan)' : '1px solid var(--border-color)',
            background: activeTab === 'home' ? 'rgba(0, 242, 254, 0.05)' : 'transparent',
            color: activeTab === 'home' ? 'var(--neon-cyan)' : 'var(--text-primary)'
          }}
        >
          <Activity size={14} /> Verify Portal
        </button>

        {user ? (
          <>
            <button 
              onClick={() => onNavigate('dashboard')}
              className="btn-cyber"
              style={{
                padding: '8px 16px',
                fontSize: '13px',
                background: activeTab === 'dashboard' ? 'linear-gradient(135deg, var(--neon-cyan) 0%, var(--neon-blue) 100%)' : 'transparent',
                color: activeTab === 'dashboard' ? '#000' : 'var(--text-primary)',
                border: activeTab === 'dashboard' ? 'none' : '1px solid var(--border-color)'
              }}
            >
              <User size={14} /> Console
            </button>

            {/* Profile pill */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 12px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</span>
                <span className="badge badge-cyan" style={{ fontSize: '9px', padding: '2px 6px', marginTop: '2px' }}>
                  {user.role}
                </span>
              </div>
            </div>

            {/* Logout */}
            <button 
              onClick={onLogout} 
              className="btn-danger"
              style={{ padding: '8px 12px', borderRadius: '8px' }}
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          </>
        ) : (
          <button 
            onClick={() => onNavigate('auth')}
            className="btn-cyber"
            style={{ padding: '8px 18px', fontSize: '13px' }}
          >
            Access Portal
          </button>
        )}
      </div>
    </nav>
  );
}
