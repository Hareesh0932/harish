import { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import apiClient from '../api/client';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    try {
      const response = await apiClient.get('/tenants');
      setTenants(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Tenants fetch error:', err);
      setError(err.response?.data?.error || err.message || 'Failed to load tenants data');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <h1 className="page-title">Tenants - Lease Renewal Prediction</h1>
        <div className="loading" style={{ textAlign: 'center', padding: '2rem' }}>Loading tenants data...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="container">
        <h1 className="page-title">Tenants - Lease Renewal Prediction</h1>
        <div className="error">
          <h2>Error Loading Tenants</h2>
          <p>{error}</p>
          <button 
            onClick={fetchTenants}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
            aria-label="Retry loading tenants data"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const chartData = {
    labels: tenants.map(t => t.name),
    datasets: [
      {
        label: 'Renewal Probability (%)',
        data: tenants.map(t => t.renewal_probability),
        backgroundColor: tenants.map(t =>
          t.renewal_probability >= 70 ? '#27ae60' :
          t.renewal_probability >= 40 ? '#f39c12' : '#e74c3c'
        ),
      },
    ],
  };

  return (
    <div className="container">
      <h1 className="page-title">Tenants - Lease Renewal Prediction</h1>

      <div className="chart-container" role="region" aria-label="Renewal probability chart">
        <h3>Renewal Probability by Tenant</h3>
        <div role="img" aria-label="Bar chart showing renewal probability percentage for each tenant">
        <Bar
          data={chartData}
          options={{
            responsive: true,
            plugins: {
              legend: {
                display: false,
              },
              title: {
                display: true,
                text: 'Renewal Probability (%)',
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                max: 100,
                title: {
                  display: true,
                  text: 'Probability %',
                },
              },
            },
          }}
        />
        </div>
      </div>

      <div className="card" role="region" aria-label="Tenant details table">
        <h2>Tenant Details</h2>
        <table className="table" role="table" aria-label="Tenant information with renewal predictions">
          <thead>
            <tr>
              <th>Name</th>
              <th>Lease End Date</th>
              <th>Payment Score</th>
              <th>Maintenance Requests</th>
              <th>Satisfaction Score</th>
              <th>Renewal Probability</th>
              <th>Risk Level</th>
            </tr>
          </thead>
          <tbody>
            {tenants.map(tenant => (
              <tr key={tenant.id}>
                <td>{tenant.name}</td>
                <td>{tenant.lease_end_date}</td>
                <td>{tenant.payment_history_score}</td>
                <td>{tenant.maintenance_requests}</td>
                <td>{tenant.satisfaction_score}</td>
                <td>{tenant.renewal_probability}%</td>
                <td>
                  <span className={`badge ${tenant.renewal_risk_level.toLowerCase()}`}>
                    {tenant.renewal_risk_level}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Tenants;

