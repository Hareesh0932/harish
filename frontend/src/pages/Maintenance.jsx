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

function Maintenance() {
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMaintenance();
  }, []);

  const fetchMaintenance = async () => {
    try {
      const response = await apiClient.get('/maintenance');
      setMaintenance(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Maintenance fetch error:', err);
      setError(err.response?.data?.error || err.message || 'Failed to load maintenance data');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <h1 className="page-title">Predictive Maintenance Risk</h1>
        <div className="loading" style={{ textAlign: 'center', padding: '2rem' }}>Loading maintenance data...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="container">
        <h1 className="page-title">Predictive Maintenance Risk</h1>
        <div className="error">
          <h2>Error Loading Maintenance Data</h2>
          <p>{error}</p>
          <button 
            onClick={fetchMaintenance}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
            aria-label="Retry loading maintenance data"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const chartData = {
    labels: maintenance.map(m => m.unit_id),
    datasets: [
      {
        label: 'Maintenance Risk Score',
        data: maintenance.map(m => m.maintenance_risk_score),
        backgroundColor: maintenance.map(m =>
          m.maintenance_risk_score >= 70 ? '#e74c3c' :
          m.maintenance_risk_score >= 40 ? '#f39c12' : '#27ae60'
        ),
      },
    ],
  };

  return (
    <div className="container">
      <h1 className="page-title">Predictive Maintenance Risk</h1>

      <div className="chart-container" role="region" aria-label="Maintenance risk score chart">
        <h3>Maintenance Risk Score by Unit</h3>
        <div role="img" aria-label="Bar chart showing maintenance risk scores for each unit">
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
                text: 'Maintenance Risk Score (0-100)',
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                max: 100,
                title: {
                  display: true,
                  text: 'Risk Score',
                },
              },
            },
          }}
        />
        </div>
      </div>

      <div className="card" role="region" aria-label="Maintenance records table">
        <h2>Maintenance Records</h2>
        <table className="table" role="table" aria-label="Maintenance records with risk scores and priorities">
          <thead>
            <tr>
              <th>Unit ID</th>
              <th>Last Service Date</th>
              <th>Issues (Last 6 Months)</th>
              <th>Property Age (Years)</th>
              <th>Risk Score</th>
              <th>Priority</th>
            </tr>
          </thead>
          <tbody>
            {maintenance.map(record => (
              <tr key={record.id}>
                <td>{record.unit_id}</td>
                <td>{record.last_service_date}</td>
                <td>{record.issue_count_last_6_months}</td>
                <td>{record.property_age}</td>
                <td>{record.maintenance_risk_score}</td>
                <td>
                  <span className={`badge ${record.maintenance_priority.toLowerCase()}`}>
                    {record.maintenance_priority}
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

export default Maintenance;

