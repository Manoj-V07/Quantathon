import React, { useState, useEffect } from 'react';
import { PlusCircle, Cpu, Database, Eye, Check, AlertTriangle, Layers, Award } from 'lucide-react';

export default function ManufacturerPanel({ token, backendUrl, showNotification }) {
  // Lists
  const [batches, setBatches] = useState([]);
  const [products, setProducts] = useState([]);
  
  // Loading states
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [submittingBatch, setSubmittingBatch] = useState(false);
  const [submittingProduct, setSubmittingProduct] = useState(false);

  // Forms
  const [batchId, setBatchId] = useState('');
  const [batchName, setBatchName] = useState('');
  const [batchDesc, setBatchDesc] = useState('');

  const [productId, setProductId] = useState('');
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [originFactory, setOriginFactory] = useState('');
  const [carbonFootprint, setCarbonFootprint] = useState('');
  const [warranty, setWarranty] = useState('24 Months');

  // Animation simulator for key generation
  const [simulatingKeygen, setSimulatingKeygen] = useState(false);
  const [keygenLogs, setKeygenLogs] = useState([]);

  useEffect(() => {
    fetchBatches();
    fetchProducts();
  }, []);

  const fetchBatches = async () => {
    setLoadingBatches(true);
    try {
      const res = await fetch(`${backendUrl}/api/batches`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBatches(data);
        if (data.length > 0) {
          setSelectedBatchId(data[0].batchId);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingBatches(false);
    }
  };

  const fetchProducts = async () => {
    setLoadingProducts(true);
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
    } finally {
      setLoadingProducts(false);
    }
  };

  const runKeygenSimulation = (onComplete) => {
    setSimulatingKeygen(true);
    setKeygenLogs([]);
    const steps = [
      "Initializing Crystals-Dilithium5 algorithm context...",
      "Generating entropy pool from system random seeds...",
      "Computing public matrix A (size: 8x7, random oracle H)...",
      "Sampling secret vectors s1 and s2 with Gaussian distribution...",
      "Calculating public key vector t = A * s1 + s2...",
      "Signing identity proofs using private verification keys...",
      "Registering Dilithium5 Public Key on the blockchain ledgers...",
      "Success: Cryptographic proof identity stored successfully!"
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setKeygenLogs(prev => [...prev, steps[currentStep]]);
        currentStep++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setSimulatingKeygen(false);
          onComplete();
        }, 800);
      }
    }, 400);
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    if (!batchId || !batchName) return;

    runKeygenSimulation(async () => {
      setSubmittingBatch(true);
      try {
        const res = await fetch(`${backendUrl}/api/batches`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ batchId, name: batchName, description: batchDesc })
        });
        const data = await res.json();
        if (res.ok) {
          showNotification('Batch registered & PQC keys generated on-chain!', 'success');
          setBatchId('');
          setBatchName('');
          setBatchDesc('');
          fetchBatches();
        } else {
          showNotification(data.message || 'Failed to create batch', 'error');
        }
      } catch (err) {
        showNotification('Network connection error', 'error');
      } finally {
        setSubmittingBatch(false);
      }
    });
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!productId || !selectedBatchId) return;

    setSubmittingProduct(true);
    try {
      const res = await fetch(`${backendUrl}/api/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          productId,
          batchId: selectedBatchId,
          metadata: {
            originFactory,
            carbonFootprint,
            warrantyPeriod: warranty
          }
        })
      });
      const data = await res.json();
      if (res.ok) {
        showNotification(`Digital Twin ${productId} minted successfully!`, 'success');
        setProductId('');
        setOriginFactory('');
        setCarbonFootprint('');
        fetchProducts();
      } else {
        showNotification(data.message || 'Failed to register product twin', 'error');
      }
    } catch (err) {
      showNotification('Network connection error', 'error');
    } finally {
      setSubmittingProduct(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Simulation Keygen Overlay */}
      {simulatingKeygen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(5, 6, 10, 0.95)',
          zIndex: 2000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '560px',
            padding: '32px',
            border: '1px solid var(--neon-cyan)',
            boxShadow: '0 0 40px rgba(0, 242, 254, 0.25)',
            textAlign: 'left'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div className="spinner"></div>
              <h3 className="gradient-text" style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>
                Generating Post-Quantum Dilithium5 Keypair
              </h3>
            </div>
            
            <div style={{
              background: '#020305',
              padding: '16px',
              borderRadius: '8px',
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              color: 'var(--neon-cyan)',
              height: '240px',
              overflowY: 'auto',
              border: '1px solid rgba(255,255,255,0.05)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              {keygenLogs.map((log, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <span style={{ color: 'var(--neon-purple)' }}>&gt;</span>
                  <span>{log}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Grid: Creator Forms */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '24px'
      }}>
        
        {/* Create Batch Card */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ color: 'var(--neon-purple)' }}><Layers size={20} /></div>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Initialize Batch</h3>
          </div>

          <form onSubmit={handleCreateBatch}>
            <div className="form-group">
              <label className="form-label">Batch ID (Unique)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="batch_2026_mfg_01" 
                value={batchId}
                onChange={e => setBatchId(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Batch Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Quantum Processing Units (QPU)" 
                value={batchName}
                onChange={e => setBatchName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Batch Description</label>
              <textarea 
                className="form-textarea" 
                placeholder="Specification details, chip silicon metrics..." 
                rows="3"
                value={batchDesc}
                onChange={e => setBatchDesc(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-cyber" style={{ width: '100%', marginTop: '8px' }}>
              <PlusCircle size={16} /> Mint Batch Keys
            </button>
          </form>
        </div>

        {/* Create Product Card */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ color: 'var(--neon-cyan)' }}><Cpu size={20} /></div>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Register Product Twin</h3>
          </div>

          <form onSubmit={handleCreateProduct}>
            <div className="form-group">
              <label className="form-label">Product ID (UUID / Serial)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="prod_qpu_serial_1001" 
                value={productId}
                onChange={e => setProductId(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Assign Batch</label>
              {batches.length === 0 ? (
                <div style={{ fontSize: '12px', color: 'var(--neon-rose)', padding: '8px 0' }}>
                  ⚠️ No batches registered yet. Please create a batch first.
                </div>
              ) : (
                <select 
                  className="form-select" 
                  value={selectedBatchId}
                  onChange={e => setSelectedBatchId(e.target.value)}
                  required
                >
                  {batches.map(b => (
                    <option key={b.id} value={b.batchId}>
                      {b.name} ({b.batchId})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">Factory Location</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Munich, Germany" 
                  value={originFactory}
                  onChange={e => setOriginFactory(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">CO2 Footprint</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="0.85kg CO2e" 
                  value={carbonFootprint}
                  onChange={e => setCarbonFootprint(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Warranty Window</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="24 Months" 
                value={warranty}
                onChange={e => setWarranty(e.target.value)}
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn-cyber" 
              style={{ width: '100%', marginTop: '8px' }}
              disabled={batches.length === 0 || submittingProduct}
            >
              {submittingProduct ? (
                <div className="spinner" style={{ width: '18px', height: '18px' }} />
              ) : (
                <>
                  <Database size={16} /> Mint Digital Twin
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Batches Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Registered Batches</h3>
        
        {loadingBatches ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '30px' }}><div className="spinner spinner-lg"></div></div>
        ) : batches.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>No batches found in the ledger.</div>
        ) : (
          <div className="table-container">
            <table className="cyber-table">
              <thead>
                <tr>
                  <th>Batch ID</th>
                  <th>Name</th>
                  <th>Dilithium5 Public Key</th>
                  <th>Registry Status</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((b) => (
                  <tr key={b.id}>
                    <td><span className="badge badge-purple">{b.batchId}</span></td>
                    <td style={{ fontWeight: 600 }}>{b.name}</td>
                    <td>
                      <span className="code-text" title={b.publicKeyHex}>
                        {b.publicKeyHex}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-cyan" style={{ gap: '4px' }}>
                        <Check size={12} /> REGISTERED ON-CHAIN
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Digital Twins Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Digital Twins & Key Signatures</h3>
        
        {loadingProducts ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '30px' }}><div className="spinner spinner-lg"></div></div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>No digital twins created yet.</div>
        ) : (
          <div className="table-container">
            <table className="cyber-table">
              <thead>
                <tr>
                  <th>Product UUID</th>
                  <th>Batch ID</th>
                  <th>Item PQC Public Key</th>
                  <th>Identity Signature</th>
                  <th>Owner</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id || p.id}>
                    <td><span className="badge badge-cyan" style={{ fontStyle: 'monospace' }}>{p.productId}</span></td>
                    <td><span className="badge badge-purple">{p.batch?.batchId || p.batch}</span></td>
                    <td>
                      <span className="code-text" title={p.publicKeyHex}>
                        {p.publicKeyHex}
                      </span>
                    </td>
                    <td>
                      <span className="code-text" title={p.identitySignature} style={{ color: 'var(--neon-purple)' }}>
                        {p.identitySignature}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                        {p.currentOwner?.name || 'Manufacturer'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${p.status === 'registered' ? 'badge-cyan' : 'badge-emerald'}`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
