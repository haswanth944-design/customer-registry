import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [issue, setIssue] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch customers from backend
  const fetchCustomers = () => {
    setLoading(true);
    fetch('http://localhost:5000/api/customers')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch registry logs');
        return res.json();
      })
      .then((data) => {
        setCustomers(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Handle Form Submission
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);

    const newCustomer = { name, email, phone, issue };

    fetch('http://localhost:5000/api/customers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newCustomer),
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to submit customer issue');
        return res.json();
      })
      .then(() => {
        setName('');
        setEmail('');
        setPhone('');
        setIssue('');
        fetchCustomers();
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <div style={styles.appContainer}>
      {/* Header */}
      <header style={styles.header}>
        <h1 style={styles.mainTitle}>Customer Care Registry</h1>
        <p style={styles.subtitle}>Track, manage, and resolve customer issues efficiently.</p>
      </header>

      <div style={styles.mainGrid}>
        {/* Left Column: Log Form */}
        <section style={styles.card}>
          <h2 style={styles.cardTitle}>Log New Ticket</h2>
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Customer Name</label>
              <input 
                type="text" 
                style={styles.input}
                placeholder="John Doe" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required 
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Email Address</label>
              <input 
                type="email" 
                style={styles.input}
                placeholder="john@example.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                required 
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Phone Number (Optional)</label>
              <input 
                type="tel" 
                style={styles.input}
                placeholder="+1 (555) 000-0000" 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)} 
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Issue Description</label>
              <textarea 
                style={styles.textarea}
                placeholder="Describe the issue or complaint in detail..." 
                value={issue} 
                onChange={(e) => setIssue(e.target.value)} 
                required 
                rows="4"
              />
            </div>

            <button 
              type="submit" 
              disabled={submitting} 
              style={{
                ...styles.button,
                backgroundColor: submitting ? '#a0aec0' : '#4f46e5'
              }}
            >
              {submitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
          </form>
        </section>

        {/* Right Column: Active Logs Dashboard */}
        <section style={styles.card}>
          <div style={styles.dashboardHeader}>
            <h2 style={styles.cardTitle}>Active Logs</h2>
            <span style={styles.badge}>{customers.length} Open Tickets</span>
          </div>

          {error && <div style={styles.errorBanner}>⚠️ Error: {error}</div>}

          {loading ? (
            <div style={styles.loader}>Loading active registry logs...</div>
          ) : customers.length === 0 ? (
            <div style={styles.emptyState}>
              <p style={{ margin: 0, color: '#718096' }}>No issues logged in the database yet.</p>
            </div>
          ) : (
            <div style={styles.tableWrapper}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Customer</th>
                    <th style={styles.th}>Issue / Complaint</th>
                    <th style={styles.th}>Logged On</th>
                    <th style={styles.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer._id} style={styles.tr}>
                      <td style={{ ...styles.td, fontWeight: '600', color: '#1a202c' }}>
                        <div>{customer.name}</div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 'normal', color: '#718096', marginTop: '4px' }}>
                          {customer.email} {customer.phone && `| ${customer.phone}`}
                        </div>
                      </td>
                      <td style={{ ...styles.td, color: '#4a5568', maxWidth: '220px', wordBreak: 'break-word' }}>
                        {customer.issue}
                      </td>
                      <td style={{ ...styles.td, color: '#64748b', fontSize: '0.85rem' }}>
                        {new Date(customer.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td style={styles.td}>
                        <span style={{
                          ...styles.statusBadge,
                          backgroundColor: customer.status === 'Pending' ? '#ffedd5' : '#dcfce7',
                          color: customer.status === 'Pending' ? '#c2410c' : '#15803d'
                        }}>
                          {customer.status || 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const styles = {
  appContainer: {
    maxWidth: '1280px',
    margin: '0 auto',
    padding: '40px 20px',
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
  },
  mainTitle: {
    fontSize: '2.5rem',
    fontWeight: '800',
    color: '#0f172a',
    margin: '0 0 8px 0',
    letterSpacing: '-0.025em',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#64748b',
    margin: 0,
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
    gap: '30px',
    alignItems: 'start',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '30px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
    border: '1px solid #e2e8f0',
  },
  cardTitle: {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#1e293b',
    margin: '0 0 20px 0',
  },
  dashboardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#475569',
  },
  input: {
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.95rem',
    outline: 'none',
    backgroundColor: '#f8fafc',
  },
  textarea: {
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.95rem',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'vertical',
    backgroundColor: '#f8fafc',
  },
  button: {
    padding: '14px',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '10px',
  },
  badge: {
    backgroundColor: '#e0e7ff',
    color: '#4338ca',
    padding: '6px 12px',
    borderRadius: '9999px',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  tableWrapper: {
    overflowX: 'auto',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    fontSize: '0.95rem',
  },
  th: {
    backgroundColor: '#f8fafc',
    padding: '14px 16px',
    fontWeight: '600',
    color: '#64748b',
    borderBottom: '1px solid #e2e8f0',
  },
  td: {
    padding: '16px',
    borderBottom: '1px solid #f1f5f9',
    verticalAlign: 'top',
  },
  tr: {
    transition: 'background-color 0.2s',
  },
  statusBadge: {
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px 20px',
    border: '2px dashed #e2e8f0',
    borderRadius: '12px',
  },
  loader: {
    textAlign: 'center',
    padding: '20px',
    color: '#64748b',
  },
  errorBanner: {
    backgroundColor: '#fef2f2',
    color: '#b91c1c',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '25px',
    fontSize: '0.9rem',
    fontWeight: '500',
  }
};

export default App;