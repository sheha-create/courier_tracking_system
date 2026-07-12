import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, MapPin, Shield, Calendar } from 'lucide-react';

const Profile = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '70vh',
      padding: '24px',
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '520px', padding: '40px', textAlign: 'left' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '32px', borderBottom: '1px solid var(--border-color)', paddingBottom: '24px' }}>
          <div style={{
            width: '72px',
            height: '72px',
            borderRadius: '50%',
            backgroundColor: 'var(--primary-glow)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            fontWeight: '800'
          }}>
            {user.name ? user.name[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '800', margin: 0 }}>{user.name}</h2>
            <span className="badge badge-booked" style={{ marginTop: '8px' }}>
              {user.role}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="flex items-center gap-4">
            <Mail size={18} style={{ color: 'var(--text-muted)' }} />
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Email Address</div>
              <div style={{ fontSize: '15px', fontWeight: '600' }}>{user.email}</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Phone size={18} style={{ color: 'var(--text-muted)' }} />
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Phone Number</div>
              <div style={{ fontSize: '15px', fontWeight: '600' }}>{user.phone || 'Not configured'}</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <MapPin size={18} style={{ color: 'var(--text-muted)' }} />
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Registered Address</div>
              <div style={{ fontSize: '15px', fontWeight: '600' }}>{user.address || 'Not configured'}</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Shield size={18} style={{ color: 'var(--text-muted)' }} />
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Security Access</div>
              <div style={{ fontSize: '15px', fontWeight: '600' }}>{user.role === 'ADMIN' ? 'Full Operations Console' : user.role === 'AGENT' ? 'Logistics Partner Worklist' : 'Client Operations'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
