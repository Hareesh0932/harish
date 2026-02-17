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

function Pricing() {
  const [pricing, setPricing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPricing();
  }, []);

  const fetchPricing = async () => {
    try {
      const response = await apiClient.get('/pricing');
      setPricing(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Pricing fetch error:', err);
      setError(err.response?.data?.error || err.message || 'Failed to load pricing data');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <h1 className="page-title">Rent Pricing Recommendations</h1>
        <div className="loading" style={{ textAlign: 'center', padding: '2rem' }}>Loading pricing data...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="container">
        <h1 className="page-title">Rent Pricing Recommendations</h1>
        <div className="error">
          <h2>Error Loading Pricing Data</h2>
          <p>{error}</p>
          <button 
            onClick={fetchPricing}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
            aria-label="Retry loading pricing data"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const chartData = {
    labels: pricing.map(p => p.unit_id),
    datasets: [
      {
        label: 'Current Rent',
        data: pricing.map(p => p.current_rent),
        backgroundColor: '#3498db',
      },
      {
        label: 'Recommended Rent',
        data: pricing.map(p => p.recommended_rent),
        backgroundColor: '#27ae60',
      },
      {
        label: 'Market Average',
        data: pricing.map(p => p.local_market_avg),
        backgroundColor: '#95a5a6',
      },
    ],
  };

  return (
    <div className="container">
      <h1 className="page-title">Rent Pricing Recommendations</h1>

      <div className="chart-container" role="region" aria-label="Rent comparison chart">
        <h3>Rent Comparison: Current vs Recommended vs Market</h3>
        <div role="img" aria-label="Bar chart comparing current rent, recommended rent, and market average for each unit">
        <Bar
          data={chartData}
          options={{
            responsive: true,
            plugins: {
              legend: {
                position: 'top',
              },
              title: {
                display: true,
                text: 'Rent Analysis by Unit',
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: 'Rent ($)',
                },
              },
            },
          }}
        />
        </div>
      </div>

      <div className="card" role="region" aria-label="Pricing recommendations table">
        <h2>Pricing Recommendations</h2>
        <table className="table" role="table" aria-label="Rent pricing recommendations with adjustments">
          <thead>
            <tr>
              <th>Unit ID</th>
              <th>Current Rent</th>
              <th>Market Average</th>
              <th>Occupancy Rate</th>
              <th>Recommended Rent</th>
              <th>Adjustment %</th>
            </tr>
          </thead>
          <tbody>
            {pricing.map(record => (
              <tr key={record.id}>
                <td>{record.unit_id}</td>
                <td>${record.current_rent.toFixed(2)}</td>
                <td>${record.local_market_avg.toFixed(2)}</td>
                <td>{(record.occupancy_rate * 100).toFixed(0)}%</td>
                <td>${record.recommended_rent.toFixed(2)}</td>
                <td>
                  <span className={record.adjustment_percentage > 0 ? 'value positive' : record.adjustment_percentage < 0 ? 'value negative' : ''}>
                    {record.adjustment_percentage > 0 ? '+' : ''}{record.adjustment_percentage}%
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

export default Pricing;

