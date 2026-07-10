import React, { useState, useEffect } from 'react';
import { Send, CheckCircle, Package, Truck, Award, User, RefreshCw } from 'lucide-react';

export default function RetailerPanel({ token, backendUrl, showNotification }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [transferringId, setTransferringId] = useState(null);
  
  // Transfer Form State per-item or globally
  const [targetUsername, setTargetUsername] = useState('');
  const [transitStatus, setTransitStatus] = useState('in_transit');
  const [activeTransferProductId, setActiveTransferProductId] = useState(null);

  useEffect(() => {
    fetchOwnedProducts();
  }, []);

  const fetchOwnedProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${backendUrl}/api/products`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
      showNotification('Error loading inventory data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTransferCustody = async (productId) => {
    if (!targetUsername) {
      showNotification('Please enter a target owner username', 'error');
      return;
    }

    setTransferringId(productId);
    try {
      const res = await fetch(`${backendUrl}/api/products/${productId}/transfer-custody`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          newOwnerUsername: targetUsername,
          status: transitStatus
        })
      });

      const data = await res.json();

      if (res.ok) {
        showNotification(`Custody of ${productId} successfully transferred to ${targetUsername}!`, 'success');
        setActiveTransferProductId(null);
        setTargetUsername('');
        fetchOwnedProducts();
      } else {
        showNotification(data.message || 'Custody transfer failed', 'error');
      }
    } catch (err) {
      console.error(err);
      showNotification('Network connection error', 'error');
    } finally {
      setTransferringId(null);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Title & Stats */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Chain of Custody Hub</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
            Manage custody handovers and verify digital twin transitions.
          </p>
        </div>
        <button 
          onClick={fetchOwnedProducts} 
          className="btn-secondary"
          style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={14} className={loading ? 'spinner' : ''} /> Sync Ledger
        </button>
      </div>

      {/* Grid of Owned Products */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '50px' }}>
          <div className="spinner spinner-lg"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px', textAlign: 'center' }}>
          <div style={{ color: 'var(--text-muted)', marginBottom: '16px' }}><Package size={48} style={{ strokeWidth: 1 }} /></div>
          <h3 style={{ fontSize: '16px', fontWeight: 600 }}>No custody logs found</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '6px', maxWidth: '360px', margin: '6px auto 0' }}>
            You do not currently own or hold custody of any active product digital twins on the ledger.
          </p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
          gap: '20px'
        }}>
          {products.map((p) => {
            const isMyAsset = true; // The endpoint returns products relevant to user
            const isTransferringThis = transferringId === p.productId;
            const isFormOpen = activeTransferProductId === p.productId;

            return (
              <div 
                key={p._id || p.id} 
                className="glass-panel"
                style={{
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  border: isFormOpen ? '1px solid var(--neon-cyan)' : '1px solid var(--border-color)',
                  boxShadow: isFormOpen ? '0 0 20px rgba(0, 242, 254, 0.15)' : '0 8px 32px 0 rgba(0,0,0,0.2)'
                }}
              >
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span className="badge badge-cyan" style={{ fontStyle: 'monospace' }}>{p.productId}</span>
                    <h4 style={{ fontSize: '16px', fontWeight: 700, marginTop: '8px' }}>
                      {p.batch?.name || 'Quantum twin'}
                    </h4>
                  </div>
                  <span className={`badge ${
                    p.status === 'registered' ? 'badge-cyan' : 
                    p.status === 'in_transit' ? 'badge-purple' : 'badge-emerald'
                  }`}>
                    {p.status === 'in_transit' && <Truck size={12} style={{ marginRight: '4px' }} />}
                    {p.status}
                  </span>
                </div>

                {/* Metadata list */}
                <div style={{
                  background: 'rgba(0,0,0,0.2)',
                  padding: '12px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Origin Factory:</span>
                    <span style={{ fontWeight: 600 }}>{p.metadata?.originFactory || 'Hamburg, Germany'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Carbon footprint:</span>
                    <span style={{ fontWeight: 600 }}>{p.metadata?.carbonFootprintMetric || p.metadata?.carbonFootprint || 'N/A'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Warranty:</span>
                    <span style={{ fontWeight: 600 }}>{p.metadata?.warrantyPeriod || '24 Months'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Current Custody:</span>
                    <span style={{ fontWeight: 600, color: 'var(--neon-cyan)' }}>You</span>
                  </div>
                </div>

                {/* Action button */}
                {!isFormOpen ? (
                  <button 
                    onClick={() => {
                      setActiveTransferProductId(p.productId);
                      setTargetUsername('');
                    }}
                    className="btn-cyber"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <Send size={14} /> Initiate Handover
                  </button>
                ) : (
                  <div className="animate-fade-in" style={{
                    borderTop: '1px solid var(--border-color)',
                    paddingTop: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}>
                    <h5 style={{ fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', color: 'var(--neon-cyan)' }}>
                      Transfer Signature
                    </h5>
                    
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '11px' }}>New Owner Username</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="e.g. consumer_alex" 
                        value={targetUsername}
                        onChange={e => setTargetUsername(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '11px' }}>Transfer Status</label>
                      <select 
                        className="form-select"
                        value={transitStatus}
                        onChange={e => setTransitStatus(e.target.value)}
                      >
                        <option value="in_transit">In Transit</option>
                        <option value="delivered">Delivered / Handed Over</option>
                        <option value="flagged">Flagged anomaly</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      <button 
                        onClick={() => handleTransferCustody(p.productId)} 
                        className="btn-cyber" 
                        style={{ flex: 1, justifyContent: 'center' }}
                        disabled={isTransferringThis}
                      >
                        {isTransferringThis ? (
                          <div className="spinner" style={{ width: '18px', height: '18px' }} />
                        ) : (
                          <>
                            <Send size={14} /> Execute
                          </>
                        )}
                      </button>
                      <button 
                        onClick={() => setActiveTransferProductId(null)} 
                        className="btn-secondary"
                        style={{ flex: 0.5, justifyContent: 'center' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
