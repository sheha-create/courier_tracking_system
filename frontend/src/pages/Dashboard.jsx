import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import DashboardCharts from '../components/DashboardCharts';
import { Package, Truck, CheckCircle, Clock, AlertTriangle, IndianRupee, Users, Percent, Loader } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/dashboard');
      setStats(response.data);
    } catch (err) {
      setError('Failed to fetch dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <Loader size={36} className="animate-spin" style={{ color: 'var(--primary)' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ marginBottom: '32px', textAlign: 'left' }}>
        <h1 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: '800' }}>Analytics Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Logistics summary, performance indices, and shipment KPIs.</p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: 'var(--primary-glow)', color: 'var(--primary)' }}>
            <Package size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Total Shipments</span>
            <span className="kpi-value">{stats.totalOrders}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
            <Truck size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Active Transits</span>
            <span className="kpi-value">{stats.activeOrders}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: 'var(--success-glow)', color: 'var(--success)' }}>
            <CheckCircle size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Delivered Orders</span>
            <span className="kpi-value">{stats.deliveredOrders}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: 'var(--warning-glow)', color: 'var(--warning)' }}>
            <Clock size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Pending Pickups</span>
            <span className="kpi-value">{stats.pendingOrders}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}>
            <IndianRupee size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Total Revenue</span>
            <span className="kpi-value">₹{stats.totalRevenue.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: 'rgba(99, 102, 241, 0.12)', color: '#818cf8' }}>
            <Users size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Active Agents</span>
            <span className="kpi-value">{stats.totalAgents}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', color: '#34d399' }}>
            <Percent size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Delivery Success</span>
            <span className="kpi-value">{stats.onTimeDeliveryRate}%</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ backgroundColor: 'var(--danger-glow)', color: 'var(--danger)' }}>
            <AlertTriangle size={24} />
          </div>
          <div className="kpi-info">
            <span className="kpi-label">Failed Deliveries</span>
            <span className="kpi-value">{stats.failedOrders}</span>
          </div>
        </div>
      </div>

      <DashboardCharts data={stats} />
    </div>
  );
};

export default Dashboard;
