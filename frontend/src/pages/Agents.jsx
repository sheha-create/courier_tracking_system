import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Users, Plus, Trash2, X, Eye, Phone, MapPin, Truck, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';

const Agents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', vehicle: 'MOTORCYCLE', vehicleNumber: '', currentLocation: ''
  });

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/agents');
      setAgents(response.data);
    } catch (err) {
      toast.error('Failed to load delivery agents');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/agents', formData);
      toast.success('Agent registered successfully');
      setShowAddModal(false);
      fetchAgents();
      setFormData({ name: '', phone: '', email: '', vehicle: 'MOTORCYCLE', vehicleNumber: '', currentLocation: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create agent');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this agent?')) return;
    try {
      await api.delete(`/api/agents/${id}`);
      toast.success('Agent deleted');
      fetchAgents();
    } catch (err) {
      toast.error('Failed to delete agent');
    }
  };

  const toggleAvailability = async (agent) => {
    try {
      const updated = { ...agent, available: !agent.available };
      await api.put(`/api/agents/${agent.id}`, updated);
      toast.success('Agent availability updated');
      fetchAgents();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="container" style={{ textAlign: 'left' }}>
      <div className="flex justify-between items-center" style={{ marginBottom: '32px' }}>
        <div>
          <h1 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: '800' }}>Delivery Agents</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage active logistics agents, vehicle details, and track performance.</p>
        </div>

        <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
          <Plus size={18} />
          <span>Add Agent</span>
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading agents list...</p>
      ) : agents.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
          <Users size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <h3>No delivery agents found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>Register new agents using the button above.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Agent Details</th>
                <th>Contact Info</th>
                <th>Vehicle info</th>
                <th>Current location</th>
                <th>KPI Deliveries</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: '700' }}>{item.name}</td>
                  <td>
                    <div style={{ fontSize: '13.5px' }}>{item.email}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}><Phone size={10} style={{ display: 'inline', marginRight: '4px' }} /> {item.phone}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: '13.5px', fontWeight: '600' }}>{item.vehicle}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{item.vehicleNumber || 'N/A'}</div>
                  </td>
                  <td>
                    <span className="flex items-center gap-4" style={{ fontSize: '13.5px' }}>
                      <MapPin size={12} className="text-indigo-400" />
                      {item.currentLocation || 'Unknown'}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: '13.5px' }}>Total: <strong>{item.totalDeliveries}</strong></div>
                    <div style={{ fontSize: '12.5px', color: 'var(--success)' }}>Completed: <strong>{item.successfulDeliveries}</strong></div>
                  </td>
                  <td>
                    <button 
                      onClick={() => toggleAvailability(item)}
                      className={`badge ${item.available ? 'badge-delivered' : 'badge-failed'}`}
                      style={{ border: 'none', cursor: 'pointer' }}
                    >
                      {item.available ? 'Available' : 'Busy / Off'}
                    </button>
                  </td>
                  <td>
                    <button 
                      onClick={() => handleDelete(item.id)} 
                      className="btn btn-danger" 
                      style={{ padding: '8px' }}
                      title="Delete Agent"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Agent Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '24px'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '480px' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '800' }}>Register Delivery Agent</h2>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="email" className="form-control" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input type="text" className="form-control" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">Vehicle Type</label>
                  <select className="form-control" value={formData.vehicle} onChange={e => setFormData({...formData, vehicle: e.target.value})}>
                    <option value="MOTORCYCLE">Motorcycle</option>
                    <option value="VAN">Delivery Van</option>
                    <option value="TRUCK">Heavy Truck</option>
                    <option value="BICYCLE">Bicycle</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Vehicle Number</label>
                  <input type="text" className="form-control" placeholder="MH-12-AB-1234" value={formData.vehicleNumber} onChange={e => setFormData({...formData, vehicleNumber: e.target.value})} />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '32px' }}>
                <label className="form-label">Base Hub City</label>
                <input type="text" className="form-control" placeholder="Pune" value={formData.currentLocation} onChange={e => setFormData({...formData, currentLocation: e.target.value})} />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Register Agent
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Agents;
