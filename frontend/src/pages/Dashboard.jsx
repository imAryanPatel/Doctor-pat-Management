import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, Users, Activity, ShieldCheck, ArrowRight } from 'lucide-react';
import api from '../api';

export default function Dashboard() {
  const [doctorCount, setDoctorCount] = useState(0);
  const [patientCount, setPatientCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const role = localStorage.getItem('role') || 'ADMIN';
  const navigate = useNavigate();

  // Fetching data inside useEffect hook.
  // This is a classic React pattern for fetching data on component mount.
  // The empty dependency array [] ensures it runs only once when the page loads.
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        setLoading(true);
        // Using Promise.all to fetch both lists concurrently to improve performance.
        const [docRes, patRes] = await Promise.all([
          api.get('/doctors'),
          api.get('/patients'),
        ]);
        
        // Safety checks to ensure data is an array before getting length
        setDoctorCount(Array.isArray(docRes.data) ? docRes.data.length : 0);
        setPatientCount(Array.isArray(patRes.data) ? patRes.data.length : 0);
      } catch (err) {
        console.error('Error fetching dashboard counts:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchCounts();
  }, []);

  const stats = [
    {
      label: 'Total Doctors',
      value: loading ? '...' : doctorCount,
      icon: <Stethoscope size={24} />,
      color: '#4F46E5',
      bgColor: 'rgba(79, 70, 229, 0.1)',
      path: '/doctors'
    },
    {
      label: 'Total Patients',
      value: loading ? '...' : patientCount,
      icon: <Users size={24} />,
      color: '#059669',
      bgColor: 'rgba(5, 150, 105, 0.1)',
      path: '/patients'
    },
    {
      label: 'Security Role',
      value: role,
      icon: <ShieldCheck size={24} />,
      color: '#7C3AED',
      bgColor: 'rgba(124, 58, 237, 0.1)',
      path: null
    },
    {
      label: 'API Connection',
      value: 'Online',
      icon: <Activity size={24} />,
      color: '#10B981',
      bgColor: 'rgba(16, 185, 129, 0.1)',
      path: null
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Clinic Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            System overview and quick controls
          </p>
        </div>
        <span className="badge badge-green">Connected to Spring Boot API</span>
      </div>

      {/* Grid of counters */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {stats.map((stat) => (
          <div 
            key={stat.label} 
            className="card" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              cursor: stat.path ? 'pointer' : 'default',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease'
            }}
            onClick={() => stat.path && navigate(stat.path)}
            onMouseEnter={(e) => {
              if (stat.path) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
              }
            }}
            onMouseLeave={(e) => {
              if (stat.path) {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
              }
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                width: 48, height: 48, borderRadius: '0.75rem',
                backgroundColor: stat.bgColor, color: stat.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                {stat.icon}
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{stat.label}</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stat.value}</div>
              </div>
            </div>
            {stat.path && <ArrowRight size={16} style={{ color: 'var(--text-muted)' }} />}
          </div>
        ))}
      </div>
    </div>
  );
}
