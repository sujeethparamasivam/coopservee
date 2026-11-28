import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, BriefcaseBusiness, CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function api() {
  const token = localStorage.getItem('coop_token');
  return axios.create({
    baseURL: API,
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
}

export default function AdminPage() {
  const [workers, setWorkers] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [approvingId, setApprovingId] = useState('');

  async function loadDashboard() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api().get('/admin/stats');
      setWorkers(data.workers || []);
      setUsers(data.users || []);
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load admin data. Please check the server connection.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function approveWorker(workerId) {
    setApprovingId(workerId);
    setError('');
    try {
      const { data } = await api().patch(`/admin/workers/${workerId}/approve`);
      setWorkers(current => current.map(worker => worker._id === workerId ? data.worker : worker));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not approve this worker.');
    } finally {
      setApprovingId('');
    }
  }

  const pendingWorkers = workers.filter(worker => worker.status === 'pending');
  const approvedWorkers = workers.filter(worker => worker.status === 'approved');

  return (
    <main className="page-main">
      <div className="page-title">
        <span className="eyebrow">Platform management</span>
        <h1>Admin <span>dashboard</span></h1>
        <p>Review worker applications and manage the CoopServe community.</p>
      </div>
      <div className="dash-stats">
        <div><small>Pending applications</small><strong>{pendingWorkers.length}</strong></div>
        <div><small>Approved workers</small><strong>{approvedWorkers.length}</strong></div>
        <div><small>Bookings</small><strong>{bookings.length}</strong></div>
        <div><small>Registered users</small><strong>{users.length}</strong></div>
      </div>
      {error && <div className="form-message" role="alert">{error}</div>}
      {loading ? (
        <div className="empty-small">Loading admin data…</div>
      ) : error && workers.length === 0 ? (
        <div className="dash-panel">
          <p>Admin access is restricted to accounts with the admin role.</p>
          <Link className="btn btn-outline" to="/login">Log in</Link>
          <button className="btn btn-primary" onClick={loadDashboard}><RefreshCw size={16}/> Try again</button>
        </div>
      ) : (
        <>
          <section className="dash-panel">
            <div className="panel-heading">
              <h2>Worker applications</h2>
              <span>{pendingWorkers.length} awaiting review</span>
            </div>
            {pendingWorkers.length ? pendingWorkers.map(worker => (
              <div className="booking-row" key={worker._id}>
                <div className="booking-icon"><BriefcaseBusiness/></div>
                <div className="admin-worker-details">
                  <strong>{worker.name}</strong>
                  <small>{worker.profession} · {worker.location} · ₹{Number(worker.price || 0).toLocaleString('en-IN')} / visit</small>
                  {worker.about && <small>{worker.about}</small>}
                </div>
                <button className="btn btn-primary btn-sm" disabled={approvingId === worker._id} onClick={() => approveWorker(worker._id)}>
                  <CheckCircle2 size={16}/>{approvingId === worker._id ? 'Approving…' : 'Approve'}
                </button>
              </div>
            )) : (
              <div className="empty-small">
                <ShieldCheck/>
                <h3>No pending applications</h3>
                <p>New worker profiles will appear here for review.</p>
              </div>
            )}
          </section>
          <section className="dash-panel">
            <div className="panel-heading"><h2>Approved workers</h2></div>
            {approvedWorkers.length ? approvedWorkers.map(worker => (
              <div className="booking-row" key={worker._id}>
                <div className="booking-icon"><CheckCircle2/></div>
                <div><strong>{worker.name}</strong><small>{worker.profession} · {worker.location}</small></div>
                <span className="status completed">Approved</span>
              </div>
            )) : <div className="empty-small"><p>No approved workers yet.</p></div>}
          </section>
        </>
      )}
    </main>
  );
}
