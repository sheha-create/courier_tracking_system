import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import TrackingTimeline from '../components/TrackingTimeline';
import { Search, Compass, Package, MapPin, Calendar, Clock, Sparkles, User, ShieldAlert, Cpu } from 'lucide-react';

const Track = () => {
  const { id } = useParams();
  const [trackingId, setTrackingId] = useState(id || '');
  const [courier, setCourier] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // AI ETA States
  const [aiEta, setAiEta] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const handleTrack = async (e) => {
    if (e) e.preventDefault();
    if (!trackingId.trim()) return;

    setLoading(true);
    setError('');
    setCourier(null);
    setHistory([]);
    setAiEta('');

    try {
      const response = await api.get(`/api/courier/track/${trackingId.trim()}`);
      setCourier(response.data.courier);
      setHistory(response.data.history);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid tracking ID. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (id) {
      handleTrack();
    }
  }, [id]);

  const predictETA = async () => {
    if (!courier) return;

    setAiLoading(true);
    setAiEta('');
    try {
      const response = await api.post('/api/ai/predictETA', {
        trackingId: courier.trackingId,
        distanceKm: 250, // mock distance for demo
        pickupCity: courier.pickupCity || 'Origin',
        deliveryCity: courier.deliveryCity || 'Destination',
        agentWorkload: 3, // mock workload for demo
      });
      setAiEta(response.data.prediction);
    } catch (err) {
      setAiEta('Failed to predict ETA using AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    return <span className={`badge badge-${status.toLowerCase()}`}>{status.replace('_', ' ')}</span>;
  };

  return (
    <div className="container">
      <div style={{ textAlign: 'center', margin: '40px 0' }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: 'var(--accent-glow)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--accent)',
          marginBottom: '16px',
        }}>
          <Compass size={32} />
        </div>
        <h1 style={{ margin: '0 0 8px 0', fontSize: '36px', fontWeight: '800' }}>Track Your Shipment</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Get real-time tracking information and AI ETA predictions.</p>
        
        <form onSubmit={handleTrack} style={{
          display: 'flex',
          maxWidth: '560px',
          margin: '32px auto 0 auto',
          gap: '12px',
        }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }} />
            <input
              type="text"
              placeholder="Enter Tracking ID (e.g., CTS-20240712-X)"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              className="form-control"
              style={{ paddingLeft: '44px' }}
              required
            />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '0 28px' }}>
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ maxWidth: '720px', margin: '0 auto 32px auto' }}>
          <ShieldAlert size={18} />
          <span>{error}</span>
        </div>
      )}

      {courier && (
        <div className="grid grid-cols-3 gap-4" style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'left' }}>
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <div>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>SHIPMENT ID</span>
                <h3 style={{ fontSize: '20px', fontWeight: '800', marginTop: '4px' }}>{courier.trackingId}</h3>
              </div>
              {getStatusBadge(courier.status)}
            </div>

            <div className="grid grid-cols-2 gap-4" style={{ marginBottom: '24px' }}>
              <div>
                <span className="flex items-center gap-4" style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '8px' }}><User size={14} /> Sender</span>
                <p style={{ fontWeight: '700' }}>{courier.senderName}</p>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{courier.pickupAddress}</p>
              </div>
              <div>
                <span className="flex items-center gap-4" style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: '600', marginBottom: '8px' }}><User size={14} /> Receiver</span>
                <p style={{ fontWeight: '700' }}>{courier.receiverName}</p>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{courier.deliveryAddress}</p>
              </div>
            </div>

            <div style={{
              display: 'flex',
              gap: '24px',
              padding: '16px',
              backgroundColor: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-md)',
              fontSize: '14px',
              color: 'var(--text-secondary)'
            }}>
              <span className="flex items-center gap-4"><Package size={16} /> {courier.packageType} ({courier.weightKg} kg)</span>
              <span className="flex items-center gap-4"><Calendar size={16} /> Booked: {new Date(courier.createdAt).toLocaleDateString()}</span>
            </div>

            {/* AI ETA Card */}
            <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-color)', paddingTop: '24px' }}>
              <div className="flex justify-between items-center" style={{ marginBottom: '16px' }}>
                <h4 className="flex items-center gap-4" style={{ fontSize: '16px', fontWeight: '700' }}>
                  <Cpu size={18} className="text-cyan-400" />
                  AI Delivery Time Prediction
                </h4>
                <button
                  onClick={predictETA}
                  disabled={aiLoading}
                  className="btn btn-secondary flex items-center gap-4"
                  style={{ padding: '8px 16px', fontSize: '13px' }}
                >
                  <Sparkles size={14} className="text-indigo-400" />
                  {aiLoading ? 'Predicting...' : 'Predict ETA'}
                </button>
              </div>

              {aiEta ? (
                <div style={{
                  padding: '16px',
                  backgroundColor: 'rgba(99, 102, 241, 0.08)',
                  border: '1px dashed var(--primary)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-primary)',
                  fontSize: '14.5px',
                  lineHeight: '1.5'
                }}>
                  {aiEta}
                </div>
              ) : (
                <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
                  Click to predict precise estimated delivery time using AI model.
                </p>
              )}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '18px', fontWeight: '800', marginBottom: '20px' }}>Delivery History</h3>
            <TrackingTimeline history={history} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Track;
