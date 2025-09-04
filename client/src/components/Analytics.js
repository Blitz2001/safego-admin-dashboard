import React, { useState, useEffect } from 'react';
import axios from '../utils/api';
import { FaChartLine, FaChartBar, FaChartPie, FaDollarSign, FaUsers, FaBus, FaRoute } from 'react-icons/fa';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('month');

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(`/api/dashboard/charts?period=${period}`);
      setAnalytics(response.data);
    } catch (error) {
      setError('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading analytics...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>Analytics Dashboard</h1>
        <p>Comprehensive insights and performance metrics</p>
      </div>

      <div className="action-bar">
        <div>
          <label style={{ marginRight: '10px' }}>Period:</label>
          <select 
            value={period} 
            onChange={(e) => setPeriod(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
          >
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
            <option value="quarter">Last Quarter</option>
            <option value="year">Last Year</option>
          </select>
        </div>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <FaDollarSign style={{ fontSize: '24px', color: '#28a745', marginBottom: '10px' }} />
          <h3>${analytics?.totalRevenue?.toLocaleString() || '0'}</h3>
          <p>Total Revenue</p>
        </div>
        
        <div className="stat-card">
          <FaUsers style={{ fontSize: '24px', color: '#007bff', marginBottom: '10px' }} />
          <h3>{analytics?.totalUsers || '0'}</h3>
          <p>Active Users</p>
        </div>
        
        <div className="stat-card">
          <FaBus style={{ fontSize: '24px', color: '#ffc107', marginBottom: '10px' }} />
          <h3>{analytics?.totalVehicles || '0'}</h3>
          <p>Active Vehicles</p>
        </div>
        
        <div className="stat-card">
          <FaRoute style={{ fontSize: '24px', color: '#6f42c1', marginBottom: '10px' }} />
          <h3>{analytics?.totalRoutes || '0'}</h3>
          <p>Active Routes</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginTop: '30px' }}>
        <div className="card">
          <h3><FaChartLine style={{ marginRight: '10px' }} />Revenue Trend</h3>
          <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7f8c8d' }}>
            Chart visualization would go here
          </div>
        </div>
        
        <div className="card">
          <h3><FaChartPie style={{ marginRight: '10px' }} />Payment Methods</h3>
          <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7f8c8d' }}>
            Chart visualization would go here
          </div>
        </div>
        
        <div className="card">
          <h3><FaChartBar style={{ marginRight: '10px' }} />Route Performance</h3>
          <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7f8c8d' }}>
            Chart visualization would go here
          </div>
        </div>
        
        <div className="card">
          <h3><FaUsers style={{ marginRight: '10px' }} />User Activity</h3>
          <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7f8c8d' }}>
            Chart visualization would go here
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '30px' }}>
        <h3>Key Performance Indicators</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          <div>
            <h4>Transaction Success Rate</h4>
            <p style={{ fontSize: '24px', color: '#28a745' }}>95.2%</p>
          </div>
          <div>
            <h4>Average Transaction Value</h4>
            <p style={{ fontSize: '24px', color: '#007bff' }}>$245.50</p>
          </div>
          <div>
            <h4>Vehicle Utilization</h4>
            <p style={{ fontSize: '24px', color: '#ffc107' }}>87.3%</p>
          </div>
          <div>
            <h4>Customer Satisfaction</h4>
            <p style={{ fontSize: '24px', color: '#6f42c1' }}>4.8/5.0</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
