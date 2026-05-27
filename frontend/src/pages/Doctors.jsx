import { useState, useEffect } from 'react';
import { Plus, X, Stethoscope, Search, AlertCircle } from 'lucide-react';
import api from '../api';

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ doctorName: '', specialization: '', email: '' });
  
  // Status states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  
  const role = localStorage.getItem('role') || '';

  // Fetch doctors list from Spring Boot backend
  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const res = await api.get('/doctors');
      setDoctors(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error fetching doctors data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  // Simple client-side email format validation
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // Submit doctor form handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // Check basic validations
    if (!form.doctorName.trim()) {
      setFormError('Doctor name cannot be blank.');
      return;
    }
    if (!form.specialization.trim()) {
      setFormError('Specialization cannot be blank.');
      return;
    }
    if (!isValidEmail(form.email)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setSaving(true);
    try {
      await api.post('/doctors', form);
      // Reset form controls
      setForm({ doctorName: '', specialization: '', email: '' });
      setShowModal(false);
      fetchDoctors(); // Refresh table content
    } catch (err) {
      console.error('API Error saving doctor:', err);
      setFormError(err.response?.data?.message || 'Error occurred while saving doctor.');
    } finally {
      setSaving(false);
    }
  };

  // Filter list on client-side according to search query
  const filteredDoctors = doctors.filter((doc) => {
    const query = searchQuery.toLowerCase();
    return (
      doc.doctorName.toLowerCase().includes(query) ||
      doc.specialization.toLowerCase().includes(query) ||
      doc.email.toLowerCase().includes(query)
    );
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctors Directory</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            List of registered clinic doctors and specialists
          </p>
        </div>
        
        <div className="header-actions">
          {/* Search filter input */}
          <div className="search-container">
            <Search size={18} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="search-input"
              placeholder="Search by name, spec..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {role === 'ADMIN' && (
            <button className="btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={18} />
              Register Doctor
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading records from API...</p>
      ) : filteredDoctors.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <Stethoscope size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.5 }} />
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
            {searchQuery ? 'No matching doctors found.' : 'No doctors registered yet.'}
          </p>
          {role === 'ADMIN' && !searchQuery && (
            <button className="btn-primary" style={{ marginTop: '1rem' }} onClick={() => setShowModal(true)}>
              <Plus size={18} /> Add First Doctor
            </button>
          )}
        </div>
      ) : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Registration ID</th>
                <th>Full Name</th>
                <th>Specialization</th>
                <th>Contact Email</th>
              </tr>
            </thead>
            <tbody>
              {filteredDoctors.map((doc) => (
                <tr key={doc.id}>
                  <td>#{doc.id}</td>
                  <td style={{ fontWeight: 500 }}>{doc.doctorName}</td>
                  <td>
                    <span className="badge badge-purple">{doc.specialization}</span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{doc.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Register Doctor Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setFormError(''); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Register New Doctor</h2>
              <button className="modal-close" onClick={() => { setShowModal(false); setFormError(''); }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    color: 'var(--danger)', borderRadius: '0.5rem', marginBottom: '1rem',
                    fontSize: '0.875rem'
                  }}>
                    <AlertCircle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="input-group">
                  <label htmlFor="doctorName">Doctor's Name</label>
                  <input
                    id="doctorName"
                    type="text"
                    className="input-control"
                    placeholder="e.g. Dr Rahul Sharma"
                    value={form.doctorName}
                    onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
                    required
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="specialization">Medical Specialization</label>
                  <input
                    id="specialization"
                    type="text"
                    className="input-control"
                    placeholder="e.g. Cardiologist"
                    value={form.specialization}
                    onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                    required
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    type="email"
                    className="input-control"
                    placeholder="e.g. rahul@clinic.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => { setShowModal(false); setFormError(''); }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Registering...' : 'Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
