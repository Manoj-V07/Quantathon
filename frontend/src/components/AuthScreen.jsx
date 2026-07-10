import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, User, UserPlus, Factory, Store, Compass } from 'lucide-react';

export default function AuthScreen({ onLoginSuccess, backendUrl }) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('manufacturer'); // manufacturer, retailer, consumer
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const bodyPayload = isLogin 
        ? { username, password }
        : { username, password, role, name, email };

      const res = await fetch(`${backendUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Operation failed');
      }

      if (isLogin) {
        // Logged in! Call login success
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onLoginSuccess(data.user, data.token);
      } else {
        // Registration success. Switch to login tab and autofill
        setSuccessMsg('Registration successful! Please login.');
        setIsLogin(true);
        setPassword('');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Server error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 'calc(100vh - 150px)',
      width: '100%'
    }} className="animate-fade-in">
      <div className="glass-panel glowing-cyan" style={{
        width: '100%',
        maxWidth: '460px',
        padding: '32px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Futuristic Grid Line Decor */}
        <div className="scanning-grid" style={{ opacity: 0.15 }}></div>
        
        <div style={{ textAlign: 'center', marginBottom: '24px', position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'inline-flex',
            background: 'rgba(0, 242, 254, 0.08)',
            padding: '12px',
            borderRadius: '12px',
            marginBottom: '12px',
            border: '1px solid rgba(0, 242, 254, 0.2)'
          }}>
            <ShieldCheck size={28} color="var(--neon-cyan)" />
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 700 }}>
            {isLogin ? 'Secure Gateway' : 'Identity Provisioning'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
            Quantum-Authenticated Provenance Network
          </p>
        </div>

        {/* Tab Headers: Login vs Register */}
        <div style={{
          display: 'flex',
          background: 'rgba(0, 0, 0, 0.3)',
          borderRadius: '8px',
          padding: '4px',
          marginBottom: '24px',
          border: '1px solid var(--border-color)',
          position: 'relative',
          zIndex: 1
        }}>
          <button 
            type="button"
            onClick={() => { setIsLogin(true); setError(''); setSuccessMsg(''); }}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              background: isLogin ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
              color: isLogin ? 'var(--text-primary)' : 'var(--text-secondary)',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '14px',
              transition: 'var(--transition-fast)'
            }}
          >
            Access Vault
          </button>
          <button 
            type="button"
            onClick={() => { setIsLogin(false); setError(''); setSuccessMsg(''); }}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              background: !isLogin ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
              color: !isLogin ? 'var(--text-primary)' : 'var(--text-secondary)',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '14px',
              transition: 'var(--transition-fast)'
            }}
          >
            Request Access
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="badge-rose" style={{
            padding: '12px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 500,
            marginBottom: '16px',
            textAlign: 'center',
            display: 'block'
          }}>
            ⚠️ {error}
          </div>
        )}
        {successMsg && (
          <div className="badge-emerald" style={{
            padding: '12px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 500,
            marginBottom: '16px',
            textAlign: 'center',
            display: 'block'
          }}>
            ✔️ {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ position: 'relative', zIndex: 1 }}>
          
          {/* Register Only - Role Select */}
          {!isLogin && (
            <div style={{ marginBottom: '20px' }}>
              <span className="form-label">Network Role</span>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px',
                marginTop: '8px'
              }}>
                <button
                  type="button"
                  onClick={() => setRole('manufacturer')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px',
                    borderRadius: '8px',
                    border: role === 'manufacturer' ? '1px solid var(--neon-cyan)' : '1px solid var(--border-color)',
                    background: role === 'manufacturer' ? 'rgba(0, 242, 254, 0.05)' : 'rgba(0,0,0,0.2)',
                    cursor: 'pointer',
                    color: role === 'manufacturer' ? 'var(--neon-cyan)' : 'var(--text-secondary)',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  <Factory size={16} />
                  <span style={{ fontSize: '10px', fontWeight: 600, uppercase: 'true' }}>Mfg</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('retailer')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px',
                    borderRadius: '8px',
                    border: role === 'retailer' ? '1px solid var(--neon-cyan)' : '1px solid var(--border-color)',
                    background: role === 'retailer' ? 'rgba(0, 242, 254, 0.05)' : 'rgba(0,0,0,0.2)',
                    cursor: 'pointer',
                    color: role === 'retailer' ? 'var(--neon-cyan)' : 'var(--text-secondary)',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  <Store size={16} />
                  <span style={{ fontSize: '10px', fontWeight: 600, uppercase: 'true' }}>Retail</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('consumer')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px',
                    borderRadius: '8px',
                    border: role === 'consumer' ? '1px solid var(--neon-cyan)' : '1px solid var(--border-color)',
                    background: role === 'consumer' ? 'rgba(0, 242, 254, 0.05)' : 'rgba(0,0,0,0.2)',
                    cursor: 'pointer',
                    color: role === 'consumer' ? 'var(--neon-cyan)' : 'var(--text-secondary)',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  <Compass size={16} />
                  <span style={{ fontSize: '10px', fontWeight: 600, uppercase: 'true' }}>Consumer</span>
                </button>
              </div>
            </div>
          )}

          {/* Full Name (Register Only) */}
          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Full Legal Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Acme Microchips Ltd" 
                  style={{ paddingLeft: '40px' }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {/* Email Address (Register Only) */}
          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Email Signature Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                <input 
                  type="email" 
                  className="form-input" 
                  placeholder="name@organization.com" 
                  style={{ paddingLeft: '40px' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {/* Username */}
          <div className="form-group">
            <label className="form-label">Network Handle (Username)</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="form-input" 
                placeholder="network_alias" 
                style={{ paddingLeft: '40px' }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Cryptographic Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                className="form-input" 
                placeholder="••••••••••••" 
                style={{ paddingLeft: '40px' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Submit */}
          <button 
            type="submit" 
            className="btn-cyber" 
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginTop: '12px' }}
          >
            {loading ? (
              <div className="spinner" style={{ width: '18px', height: '18px' }} />
            ) : isLogin ? (
              <>
                <User size={16} /> Decrypt & Access
              </>
            ) : (
              <>
                <UserPlus size={16} /> Generate Twin ID
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
