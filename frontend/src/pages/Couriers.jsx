import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { 
  Package, Plus, Trash2, UserPlus, Key, ClipboardList, CheckSquare, 
  X, Compass, MapPin, BadgePercent, ShieldAlert, KeyRound, CheckCircle2 
} from 'lucide-react';
import toast from 'react-hot-toast';

const Couriers = () => {
  const { user } = useAuth();
  const [couriers, setCouriers] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals & Forms
  const [showAddModal, setShowAddModal] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [selectedCourier, setSelectedCourier] = useState(null);
  
  // OTP input state
  const [otpVal, setOtpVal] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');

  // Add shipment form states
  const [formData, setFormData] = useState({
    senderName: '', senderEmail: '', senderPhone: '',
    receiverName: '', receiverEmail: '', receiverPhone: '',
    pickupAddress: '', deliveryAddress: '',
    pickupCity: '', deliveryCity: '',
    weightKg: 1.0, packageType: 'PARCEL', charges: 120.0
  });

  useEffect(() => {
    fetchCouriers();
    if (user.role === 'ADMIN') {
      fetchAgents();
    }
  }, []);

  const fetchCouriers = async () => {
    try {
      setLoading(true);
      let response;
      if (user.role === 'ADMIN') {
        response = await api.get('/api/courier');
        setCouriers(response.data);
      } else if (user.role === 'AGENT') {
        response = await api.get(`/api/courier/agent/${user.id}`);
        setCouriers(response.data);
      } else {
        // Customer
        response = await api.get('/api/courier');
        // Filter customer orders
        const filtered = response.data.filter(c => 
          c.createdBy === user.email || c.senderEmail === user.email || c.receiverEmail === user.email
        );
        setCouriers(filtered);
      }
    } catch (err) {
      toast.error('Failed to load couriers');
    } finally {
      setLoading(false);
    }
  };

  const fetchAgents = async () => {
    try {
      const response = await api.get('/api/agents');
      setAgents(response.data);
    } catch (err) {
      console.error('Failed to load agents');
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/api/courier', formData);
      toast.success(`Shipment CTS booked! ID: ${response.data.trackingId}`);
      setShowAddModal(false);
      fetchCouriers();
      // Reset form
      setFormData({
        senderName: '', senderEmail: '', senderPhone: '',
        receiverName: '', receiverEmail: '', receiverPhone: '',
        pickupAddress: '', deliveryAddress: '',
        pickupCity: '', deliveryCity: '',
        weightKg: 1.0, packageType: 'PARCEL', charges: 120.0
      });
    } catch (err) {
      toast.error('Booking failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this shipment?')) return;
    try {
      await api.delete(`/api/courier/${id}`);
      toast.success('Shipment deleted');
      fetchCouriers();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const handleAssignAgent = async (trackingId, agentId) => {
    try {
      await api.put(`/api/courier/${trackingId}/assign/${agentId}`);
      await api.post(`/api/agents/${agentId}/assign/${trackingId}`);
      toast.success('Agent assigned');
      fetchCouriers();
    } catch (err) {
      toast.error('Assignment failed');
    }
  };

  const handleUpdateStatus = async (trackingId, nextStatus, location = '') => {
    try {
      await api.put('/api/courier/status', {
        trackingId,
        status: nextStatus,
        location,
        description: `Shipment moved to ${nextStatus}`
      });
      toast.success('Status updated');
      fetchCouriers();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  // Agent OTP Handlers
  const handleGenerateOtp = async (trackingId) => {
    try {
      const response = await api.post(`/api/otp/generate?trackingId=${trackingId}`);
      setGeneratedOtp(response.data.otp);
      toast.success('OTP sent to receiver email!');
    } catch (err) {
      toast.error('Failed to generate OTP');
    }
  };

  const openOtpVerify = (courierItem) => {
    setSelectedCourier(courierItem);
    setOtpVal('');
    setGeneratedOtp('');
    setShowOtpModal(true);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/otp/verify', {
        trackingId: selectedCourier.trackingId,
        otp: otpVal
      });
      // also notify agent complete delivery
      if (selectedCourier.assignedAgent) {
        await api.post(`/api/agents/${selectedCourier.assignedAgent}/complete/${selectedCourier.trackingId}`);
      }
      toast.success('OTP verified! Package Delivered.');
      setShowOtpModal(false);
      fetchCouriers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    }
  };

  const getStatusBadge = (status) => {
    return <span className={`badge badge-${status.toLowerCase()}`}>{status.replace('_', ' ')}</span>;
  };

  return (
    <div className="container" style={{ textAlign: 'left' }}>
      <div className="flex justify-between items-center" style={{ marginBottom: '32px' }}>
        <div>
          <h1 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: '800' }}>
            {user.role === 'ADMIN' ? 'Shipment Operations' : user.role === 'AGENT' ? 'Assigned Worklist' : 'My Shipments'}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>Book, allocate agents, record delivery milestones and track statuses.</p>
        </div>

        {user.role === 'ADMIN' && (
          <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
            <Plus size={18} />
            <span>Book Shipment</span>
          </button>
        )}
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading shipments...</p>
      ) : couriers.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
          <Package size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <h3>No shipments found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Your shipment list is currently empty.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Sender / Receiver</th>
                <th>Cities (From &rarr; To)</th>
                <th>Charges</th>
                <th>Status</th>
                <th>Assigned Agent</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {couriers.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: '700' }}>
                    <a href={`/track/${item.trackingId}`} style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
                      {item.trackingId}
                    </a>
                  </td>
                  <td>
                    <div style={{ fontSize: '14px', fontWeight: '600' }}>{item.senderName}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>to {item.receiverName}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: '14px' }}>
                      {item.pickupCity || 'N/A'} → {item.deliveryCity || 'N/A'}
                    </div>
                  </td>
                  <td style={{ fontWeight: '600' }}>₹{item.charges}</td>
                  <td>{getStatusBadge(item.status)}</td>
                  <td>
                    {user.role === 'ADMIN' ? (
                      <select
                        value={item.assignedAgent || ''}
                        onChange={(e) => handleAssignAgent(item.trackingId, e.target.value)}
                        className="form-control"
                        style={{ padding: '6px 12px', fontSize: '13px', minWidth: '150px' }}
                      >
                        <option value="">Unassigned</option>
                        {agents.map(a => (
                          <option key={a.id} value={a.id}>{a.name}</option>
                        ))}
                      </select>
                    ) : (
                      <span>{agents.find(a => a.id === item.assignedAgent)?.name || item.assignedAgent || 'Unassigned'}</span>
                    )}
                  </td>
                  <td>
                    <div className="flex gap-4">
                      {user.role === 'ADMIN' && (
                        <>
                          <button 
                            onClick={() => handleUpdateStatus(item.trackingId, 'IN_TRANSIT', item.pickupCity)}
                            className="btn btn-secondary" 
                            style={{ padding: '6px 12px', fontSize: '12px' }}
                            title="Transit"
                            disabled={item.status === 'DELIVERED'}
                          >
                            Transit
                          </button>
                          <button 
                            onClick={() => handleDelete(item.id)} 
                            className="btn btn-danger" 
                            style={{ padding: '8px' }}
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                      
                      {user.role === 'AGENT' && item.status !== 'DELIVERED' && (
                        <>
                          {item.status === 'BOOKED' && (
                            <button 
                              onClick={() => handleUpdateStatus(item.trackingId, 'PICKED_UP', item.pickupCity)}
                              className="btn btn-secondary" 
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                            >
                              Pickup
                            </button>
                          )}
                          {item.status === 'PICKED_UP' && (
                            <button 
                              onClick={() => handleUpdateStatus(item.trackingId, 'IN_TRANSIT', item.pickupCity)}
                              className="btn btn-secondary" 
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                            >
                              Transit
                            </button>
                          )}
                          {item.status === 'IN_TRANSIT' && (
                            <button 
                              onClick={() => handleUpdateStatus(item.trackingId, 'OUT_FOR_DELIVERY', item.deliveryCity)}
                              className="btn btn-secondary" 
                              style={{ padding: '6px 12px', fontSize: '12px' }}
                            >
                              Out for Delivery
                            </button>
                          )}
                          {item.status === 'OUT_FOR_DELIVERY' && (
                            <div className="flex gap-4">
                              <button 
                                onClick={() => handleGenerateOtp(item.trackingId)}
                                className="btn btn-secondary flex items-center" 
                                style={{ padding: '6px 12px', fontSize: '12px' }}
                              >
                                <Key size={12} />
                                OTP
                              </button>
                              <button 
                                onClick={() => openOtpVerify(item)}
                                className="btn btn-success flex items-center" 
                                style={{ padding: '6px 12px', fontSize: '12px' }}
                              >
                                <CheckSquare size={12} />
                                Verify
                              </button>
                            </div>
                          )}
                        </>
                      )}

                      {item.status === 'DELIVERED' && (
                        <span style={{ fontSize: '13px', color: 'var(--success)', fontWeight: '600' }} className="flex items-center gap-4">
                          <CheckCircle2 size={14} /> Completed
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Book Shipment Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '24px'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '800' }}>Book Courier Shipment</h2>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit}>
              <h3 style={{ fontSize: '15px', color: 'var(--primary)', marginBottom: '16px' }}>Sender Information</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="form-group">
                  <label className="form-label">Sender Name</label>
                  <input type="text" className="form-control" required value={formData.senderName} onChange={e => setFormData({...formData, senderName: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Sender Email</label>
                  <input type="email" className="form-control" value={formData.senderEmail} onChange={e => setFormData({...formData, senderEmail: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Sender Phone</label>
                  <input type="text" className="form-control" value={formData.senderPhone} onChange={e => setFormData({...formData, senderPhone: e.target.value})} />
                </div>
              </div>

              <h3 style={{ fontSize: '15px', color: 'var(--primary)', margin: '16px 0' }}>Receiver Information</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="form-group">
                  <label className="form-label">Receiver Name</label>
                  <input type="text" className="form-control" required value={formData.receiverName} onChange={e => setFormData({...formData, receiverName: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Receiver Email</label>
                  <input type="email" className="form-control" value={formData.receiverEmail} onChange={e => setFormData({...formData, receiverEmail: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Receiver Phone</label>
                  <input type="text" className="form-control" value={formData.receiverPhone} onChange={e => setFormData({...formData, receiverPhone: e.target.value})} />
                </div>
              </div>

              <h3 style={{ fontSize: '15px', color: 'var(--primary)', margin: '16px 0' }}>Shipment Logistics</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Pickup Address</label>
                  <input type="text" className="form-control" required value={formData.pickupAddress} onChange={e => setFormData({...formData, pickupAddress: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Delivery Address</label>
                  <input type="text" className="form-control" required value={formData.deliveryAddress} onChange={e => setFormData({...formData, deliveryAddress: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Pickup City</label>
                  <input type="text" className="form-control" required value={formData.pickupCity} onChange={e => setFormData({...formData, pickupCity: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Delivery City</label>
                  <input type="text" className="form-control" required value={formData.deliveryCity} onChange={e => setFormData({...formData, deliveryCity: e.target.value})} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4" style={{ marginTop: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Weight (kg)</label>
                  <input type="number" step="0.1" className="form-control" value={formData.weightKg} onChange={e => setFormData({...formData, weightKg: parseFloat(e.target.value)})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Package Type</label>
                  <select className="form-control" value={formData.packageType} onChange={e => setFormData({...formData, packageType: e.target.value})}>
                    <option value="DOCUMENT">Document</option>
                    <option value="PARCEL">Parcel</option>
                    <option value="FRAGILE">Fragile Box</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Cost Charges (₹)</label>
                  <input type="number" className="form-control" value={formData.charges} onChange={e => setFormData({...formData, charges: parseFloat(e.target.value)})} />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '24px' }}>
                Create Shipment Booking
              </button>
            </form>
          </div>
        </div>
      )}

      {/* OTP Verification Modal */}
      {showOtpModal && selectedCourier && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '24px'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Confirm Handover</h3>
              <button onClick={() => setShowOtpModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleVerifyOtp}>
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <KeyRound size={48} className="text-indigo-400" style={{ marginBottom: '12px' }} />
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                  Enter the 6-digit OTP verification code sent to receiver <strong>{selectedCourier.receiverEmail}</strong>.
                </p>
                {generatedOtp && (
                  <div style={{
                    marginTop: '12px', padding: '8px', 
                    backgroundColor: 'var(--bg-tertiary)', border: '1px dashed var(--accent)',
                    fontSize: '12px', color: 'var(--accent)', borderRadius: 'var(--radius-sm)'
                  }}>
                    Development OTP: <strong>{generatedOtp}</strong>
                  </div>
                )}
              </div>

              <div className="form-group">
                <input 
                  type="text" 
                  maxLength="6"
                  className="form-control" 
                  placeholder="Enter 6 digit OTP"
                  value={otpVal} 
                  onChange={e => setOtpVal(e.target.value)} 
                  required
                  style={{ textAlign: 'center', letterSpacing: '4px', fontSize: '20px', fontWeight: '800' }}
                />
              </div>

              <button type="submit" className="btn btn-success" style={{ width: '100%', marginTop: '16px' }}>
                Confirm Delivery Verification
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Couriers;
