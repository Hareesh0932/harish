import { useState, useEffect } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import apiClient from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await apiClient.get('/dashboard');
      setDashboardData(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError(err.response?.data?.error || err.message || 'Failed to load dashboard data');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <h1 className="page-title">Dashboard</h1>
        <LoadingSpinner />
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="container">
        <h1 className="page-title">Dashboard</h1>
        <div className="error">
          <h2>Error Loading Dashboard</h2>
          <p>{error}</p>
          <button 
            onClick={fetchDashboardData}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: '#3498db',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
            aria-label="Retry loading dashboard data"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
  
  if (!dashboardData) {
    return (
      <div className="container">
        <h1 className="page-title">Dashboard</h1>
        <div className="error">No data available</div>
      </div>
    );
  }

  const rentAdjustmentData = {
    labels: dashboardData.rent_adjustments.map(r => r.unit_id),
    datasets: [
      {
        label: 'Adjustment %',
        data: dashboardData.rent_adjustments.map(r => r.adjustment_percentage),
        backgroundColor: dashboardData.rent_adjustments.map(r =>
          r.adjustment_percentage > 0 ? '#27ae60' : r.adjustment_percentage < 0 ? '#e74c3c' : '#95a5a6'
        ),
      },
    ],
  };

  const riskDistributionData = {
    labels: ['Low Risk', 'Medium Risk', 'High Risk'],
    datasets: [
      {
        data: [
          dashboardData.low_risk_tenants_count,
          dashboardData.medium_risk_tenants_count,
          dashboardData.high_risk_tenants_count,
        ],
        backgroundColor: ['#27ae60', '#f39c12', '#e74c3c'],
      },
    ],
  };

  return (
    <div className="container">
      <h1 className="page-title">Dashboard</h1>
      <a href="#main-content" className="skip-link" style={{
        position: 'absolute',
        left: '-9999px',
        top: '0',
        zIndex: 999
      }}>Skip to main content</a>
      <div id="main-content" tabIndex="-1">

      <div className="stats-grid" role="region" aria-label="Dashboard statistics">
        <div className="stat-card" role="article" aria-label="Average renewal probability">
          <h3>Average Renewal Probability</h3>
          <div className="value" aria-live="polite">{dashboardData.avg_renewal_probability}%</div>
        </div>
        <div className="stat-card" role="article" aria-label="High risk tenants count">
          <h3>High Risk Tenants</h3>
          <div className="value negative" aria-live="polite">{dashboardData.high_risk_tenants_count}</div>
        </div>
        <div className="stat-card" role="article" aria-label="High maintenance risk units">
          <h3>High Maintenance Risk Units</h3>
          <div className="value warning" aria-live="polite">{dashboardData.high_maintenance_risk_units}</div>
        </div>
        <div className="stat-card" role="article" aria-label="Total units">
          <h3>Total Units</h3>
          <div className="value" aria-live="polite">{dashboardData.total_units}</div>
        </div>
      </div>

      <div className="chart-container" role="region" aria-label="Rent adjustment recommendations chart">
        <h3>Rent Adjustment Recommendations</h3>
        <div role="img" aria-label="Bar chart showing rent adjustment percentages by unit">
        <Bar
          data={rentAdjustmentData}
          options={{
            responsive: true,
            plugins: {
              legend: {
                display: false,
              },
              title: {
                display: true,
                text: 'Rent Adjustment Percentage by Unit',
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: 'Adjustment %',
                },
              },
            },
          }}
        />
        </div>
      </div>

      <div className="chart-container" role="region" aria-label="Tenant risk distribution chart">
        <h3>Tenant Risk Distribution</h3>
        <div role="img" aria-label="Doughnut chart showing distribution of tenant risk levels">
        <Doughnut
          data={riskDistributionData}
          options={{
            responsive: true,
            plugins: {
              legend: {
                position: 'bottom',
              },
            },
          }}
        />
        </div>
      </div>

      <div className="card" role="region" aria-label="Rent adjustment summary table">
        <h2>Rent Adjustment Summary</h2>
        <table className="table" role="table" aria-label="Rent adjustment recommendations by unit">
          <thead>
            <tr>
              <th>Unit ID</th>
              <th>Current Rent</th>
              <th>Recommended Rent</th>
              <th>Adjustment %</th>
            </tr>
          </thead>
          <tbody>
            {dashboardData.rent_adjustments.map((adj, idx) => (
              <tr key={idx}>
                <td>{adj.unit_id}</td>
                <td>${adj.current_rent.toFixed(2)}</td>
                <td>${adj.recommended_rent.toFixed(2)}</td>
                <td>
                  <span className={adj.adjustment_percentage > 0 ? 'value positive' : adj.adjustment_percentage < 0 ? 'value negative' : ''}>
                    {adj.adjustment_percentage > 0 ? '+' : ''}{adj.adjustment_percentage}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
    </div>
  );
}

export default Dashboard;

