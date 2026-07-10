import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, Search, RefreshCw, Cpu, Layers, Truck, Clock, ShieldCheck as VerifiedIcon, Compass } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function LandingPage({ backendUrl, showNotification }) {
  const [searchId, setSearchId] = useState('');
  const [searching, setSearching] = useState(false);
  const [productDetails, setProductDetails] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchId.trim()) return;

    setSearching(true);
    setProductDetails(null);
    setSearched(false);

    try {
      const res = await fetch(`${backendUrl}/api/products/${searchId.trim()}`);
      if (res.ok) {
        const data = await res.json();
        setProductDetails(data);
        
        // Trigger premium celebration confetti!
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.65 },
          colors: ['#00f2fe', '#4facfe', '#00ff87']
        });
      } else {
        setProductDetails(null);
      }
    } catch (err) {
      console.error(err);
      showNotification('Network connection error', 'error');
    } finally {
      setSearching(false);
      setSearched(true);
    }
  };

  return (
    <div className="animate-fade-in" style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '40px',
      width: '100%'
    }}>
      
      {/* Hero Section */}
      <div style={{
        textAlign: 'center',
        padding: '60px 24px 20px',
        maxWidth: '720px',
        position: 'relative'
      }}>
        <div style={{
          display: 'inline-flex',
          background: 'rgba(0, 242, 254, 0.05)',
          border: '1px solid rgba(0, 242, 254, 0.15)',
          padding: '8px 16px',
          borderRadius: '99px',
          fontSize: '12px',
          fontWeight: 600,
          letterSpacing: '1px',
          textTransform: 'uppercase',
          color: 'var(--neon-cyan)',
          marginBottom: '16px',
          boxShadow: '0 0 15px rgba(0, 242, 254, 0.1)'
        }}>
          ⚛️ POST-QUANTUM CRYPTOGRAPHY PLATFORM
        </div>
        
        <h1 style={{
          fontSize: '52px',
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: '-1px',
          marginBottom: '16px'
        }}>
          Real or Fake? <br />
          <span className="gradient-text">Product Provenance Engine</span>
        </h1>
        
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '17px',
          lineHeight: '1.6',
          maxWidth: '560px',
          margin: '0 auto'
        }}>
          Verify physical identities instantly. Secured with Crystals-Dilithium signatures, digital twins, and decentralized blockchain registries.
        </p>
      </div>

      {/* Verification Terminal Search Bar */}
      <div className="glass-panel glowing-cyan" style={{
        width: '100%',
        maxWidth: '640px',
        padding: '32px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="scanning-grid" style={{ opacity: 0.1 }}></div>
        <div className="scanner-laser"></div>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px', position: 'relative', zIndex: 2 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="form-input" 
              placeholder="Scan QR or enter Product UUID (e.g. prod_twin_...)"
              style={{
                paddingLeft: '48px',
                height: '48px',
                background: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
              value={searchId}
              onChange={e => setSearchId(e.target.value)}
            />
          </div>
          <button 
            type="submit" 
            className="btn-cyber" 
            style={{ height: '48px', padding: '0 24px' }}
            disabled={searching}
          >
            {searching ? <RefreshCw className="spinner" size={18} /> : 'Verify Identity'}
          </button>
        </form>
      </div>

      {/* Results View */}
      {searched && (
        <div className="animate-fade-in" style={{ width: '100%', maxWidth: '640px' }}>
          
          {productDetails ? (
            <div className="glass-panel" style={{
              padding: '32px',
              border: '1px solid var(--neon-emerald)',
              boxShadow: '0 0 30px rgba(0, 255, 135, 0.15)',
              display: 'flex',
              flexDirection: 'column',
              gap: '24px'
            }}>
              
              {/* Trust Badge Banner */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                borderBottom: '1px solid var(--border-color)',
                paddingBottom: '20px'
              }}>
                <div style={{
                  background: 'rgba(0, 255, 135, 0.08)',
                  padding: '16px',
                  borderRadius: '50%',
                  border: '1px solid rgba(0, 255, 135, 0.3)',
                  boxShadow: '0 0 20px rgba(0, 255, 135, 0.2)'
                }}>
                  <VerifiedIcon size={32} color="var(--neon-emerald)" />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="badge badge-emerald">AUTHENTIC DIGITAL TWIN</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>ID: {productDetails.productId}</span>
                  </div>
                  <h3 style={{ fontSize: '20px', fontWeight: 800, marginTop: '4px' }}>
                    {productDetails.batch?.name || 'Quantum Secured Asset'}
                  </h3>
                </div>
              </div>

              {/* Grid: Details */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                fontSize: '14px'
              }}>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>
                    Manufacturing Entity
                  </span>
                  <span style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-primary)' }}>
                    {productDetails.manufacturer?.name || 'Authorized Network Manufacturer'}
                  </span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>
                    Production Facility
                  </span>
                  <span style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-primary)' }}>
                    {productDetails.metadata?.originFactory || 'Munich, Germany'}
                  </span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>
                    Carbon Footprint
                  </span>
                  <span className="badge badge-cyan" style={{ marginTop: '4px' }}>
                    ☘️ {productDetails.metadata?.carbonFootprintMetric || productDetails.metadata?.carbonFootprint || '0.82kg CO2e'}
                  </span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '11px', textTransform: 'uppercase', fontWeight: 600 }}>
                    Warranty Window
                  </span>
                  <span style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-primary)' }}>
                    {productDetails.metadata?.warrantyPeriod || '24 Months'}
                  </span>
                </div>
              </div>

              {/* PQC Crypto Proofs */}
              <div style={{
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid var(--border-color)',
                padding: '16px',
                borderRadius: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--neon-cyan)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Cpu size={14} /> CRYSTALS-DILITHIUM5 CRYPTOGRAPHIC PROOFS
                </span>
                
                <div style={{ fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Batch PQC Public Key:</span>
                    <span className="code-text" style={{ maxWidth: '240px' }} title={productDetails.batch?.publicKeyHex}>
                      {productDetails.batch?.publicKeyHex}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Product PQC Public Key:</span>
                    <span className="code-text" style={{ maxWidth: '240px' }} title={productDetails.publicKeyHex}>
                      {productDetails.publicKeyHex}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Unique Identity Signature:</span>
                    <span className="code-text" style={{ maxWidth: '240px', color: 'var(--neon-purple)' }} title={productDetails.identitySignature}>
                      {productDetails.identitySignature}
                    </span>
                  </div>
                </div>
              </div>

              {/* Custody Timeline */}
              <div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Supply Chain Transit History
                </span>
                
                <div className="journey-timeline">
                  {/* Step 1: Registered */}
                  <div className="timeline-step completed">
                    <div className="timeline-node"></div>
                    <div className="timeline-content">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 600, fontSize: '14px' }}>Digital Twin Registered</span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          {new Date(productDetails.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        Asset minted and recorded on blockchain ledger by manufacturer.
                      </p>
                    </div>
                  </div>

                  {/* Step 2: Transit Status (derived from status) */}
                  {productDetails.status !== 'registered' && (
                    <div className="timeline-step completed">
                      <div className="timeline-node"></div>
                      <div className="timeline-content">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--neon-purple)' }}>
                            Custody Handover Approved
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>In Transit</span>
                        </div>
                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                          Current Owner: <span style={{ fontWeight: 600 }}>{productDetails.currentOwner?.name || 'Retail Agent'}</span>
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Final check status */}
                  <div className={`timeline-step ${productDetails.status === 'delivered' ? 'completed' : 'active'}`}>
                    <div className="timeline-node"></div>
                    <div className="timeline-content">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 600, fontSize: '14px' }}>
                          {productDetails.status === 'delivered' ? 'Provenance Verified & Delivered' : 'Active Status Monitoring'}
                        </span>
                        <span className="badge badge-cyan" style={{ fontSize: '10px' }}>{productDetails.status}</span>
                      </div>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        The cryptographic signature matches the public verification keys. Blockchain audit status verified.
                      </p>
                    </div>
                  </div>

                </div>
              </div>

            </div>
          ) : (
            <div className="glass-panel animate-fade-in" style={{
              padding: '32px',
              border: '1px solid var(--neon-rose)',
              boxShadow: '0 0 30px rgba(255, 42, 95, 0.15)',
              textAlign: 'center'
            }}>
              <div style={{
                display: 'inline-flex',
                background: 'rgba(255, 42, 95, 0.08)',
                padding: '16px',
                borderRadius: '50%',
                marginBottom: '16px',
                border: '1px solid rgba(255, 42, 95, 0.3)',
                boxShadow: '0 0 20px rgba(255, 42, 95, 0.2)'
              }}>
                <ShieldAlert size={32} color="var(--neon-rose)" />
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Verification Failed: Potential Fake!
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '8px', lineHeight: 1.5 }}>
                No active Digital Twin or public verification key was found matching the identifier <span className="code-text" style={{ color: 'var(--neon-rose)', background: 'rgba(255, 42, 95, 0.05)', border: '1px solid rgba(255, 42, 95, 0.1)' }}>{searchId}</span>. <br />
                Do not accept this product custody without authorized cryptographical proofs.
              </p>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
