import React, { useState, useEffect } from 'react';
import axios from '../utils/api';
import { FaCalendarAlt, FaSync, FaChartBar, FaFileAlt, FaEye } from 'react-icons/fa';

const Reports = () => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: '2024-01-01',
    endDate: '2024-01-31'
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await axios.get('/api/reports/financial');
      setReports(response.data);
    } catch (error) {
      setError('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (e) => {
    setDateRange({
      ...dateRange,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdate = () => {
    setLoading(true);
    fetchReports();
  };

  if (loading) return <div className="loading">Loading reports...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>Financial Reports</h1>
        <p>Generate reports and analytics</p>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
          <div>
            <label>Start Date:</label>
            <input
              type="date"
              name="startDate"
              value={dateRange.startDate}
              onChange={handleDateChange}
              style={{ marginLeft: '10px' }}
            />
          </div>
          <div>
            <label>End Date:</label>
            <input
              type="date"
              name="endDate"
              value={dateRange.endDate}
              onChange={handleDateChange}
              style={{ marginLeft: '10px' }}
            />
          </div>
          <button className="btn btn-primary" onClick={handleUpdate}>
            <FaSync /> Update
          </button>
        </div>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>${reports?.totalRevenue?.toLocaleString() || '0'}</h3>
          <p style={{ color: '#28a745' }}>+15.3%</p>
          <p>Total Revenue</p>
        </div>
        
        <div className="stat-card">
          <h3>{reports?.transactions || '0'}</h3>
          <p style={{ color: '#28a745' }}>+8.7%</p>
          <p>Transactions</p>
        </div>
        
        <div className="stat-card">
          <h3>{reports?.pending || '0'}</h3>
          <p style={{ color: '#dc3545' }}>-12.1%</p>
          <p>Pending</p>
        </div>
        
        <div className="stat-card">
          <h3>{reports?.failed || '0'}</h3>
          <p style={{ color: '#dc3545' }}>-25.0%</p>
          <p>Failed</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              backgroundColor: '#28a745', 
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '15px'
            }}>
              <FaChartBar style={{ color: 'white' }} />
            </div>
            <h3>Revenue Report</h3>
          </div>
          <button className="btn btn-primary">
            <FaFileAlt /> Generate PDF
          </button>
          <button className="btn" style={{ marginLeft: '10px' }}>
            <FaEye />
          </button>
        </div>
        
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              backgroundColor: '#007bff', 
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '15px'
            }}>
              <FaFileAlt style={{ color: 'white' }} />
            </div>
            <h3>Transaction Report</h3>
          </div>
          <button className="btn btn-primary">
            <FaFileAlt /> Generate PDF
          </button>
          <button className="btn" style={{ marginLeft: '10px' }}>
            <FaEye />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;
