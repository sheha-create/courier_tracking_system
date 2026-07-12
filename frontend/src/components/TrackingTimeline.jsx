import React from 'react';
import { Calendar, Clock, MapPin, CheckCircle, Package, Truck, AlertTriangle } from 'lucide-react';

const TrackingTimeline = ({ history }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'BOOKED':
        return <Package size={16} className="text-indigo-400" />;
      case 'PICKED_UP':
        return <CheckCircle size={16} className="text-cyan-400" />;
      case 'IN_TRANSIT':
        return <Truck size={16} className="text-amber-400" />;
      case 'OUT_FOR_DELIVERY':
        return <Truck size={16} className="text-purple-400" />;
      case 'DELIVERED':
        return <CheckCircle size={16} className="text-emerald-400" />;
      case 'FAILED':
      case 'CANCELLED':
      case 'RETURNED':
        return <AlertTriangle size={16} className="text-red-400" />;
      default:
        return <Package size={16} />;
    }
  };

  const formatDateTime = (dateTimeStr) => {
    if (!dateTimeStr) return '';
    const date = new Date(dateTimeStr);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  if (!history || history.length === 0) {
    return <p style={{ color: 'var(--text-secondary)' }}>No tracking history available yet.</p>;
  }

  return (
    <div className="timeline">
      {history.map((item, index) => (
        <div className="timeline-item" key={item.id || index}>
          <div className={`timeline-dot ${index === history.length - 1 ? 'active' : ''}`}>
            {getStatusIcon(item.status)}
          </div>
          <div className="timeline-content">
            <div className="timeline-time flex items-center gap-4">
              <span className="flex items-center gap-4"><Calendar size={12} /> {formatDateTime(item.time)}</span>
              {item.location && (
                <span className="flex items-center gap-4" style={{ color: 'var(--accent)' }}>
                  <MapPin size={12} /> {item.location}
                </span>
              )}
            </div>
            <div className="timeline-title">
              {item.status.replace('_', ' ')}
            </div>
            <div className="timeline-desc">
              {item.description}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TrackingTimeline;
