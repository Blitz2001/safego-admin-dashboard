import React, { useState, useEffect } from 'react';
import axios from '../utils/api';
import { FaDollarSign, FaUsers, FaClock, FaChartBar } from 'react-icons/fa';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/dashboard/overview');
      setData(response.data);
    } catch (error) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="main-content">
      <div className="page-header">
        <h1>Finance Dashboard</h1>
        <p>Smart School Bus Finance Management</p>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <FaDollarSign style={{ fontSize: '24px', color: '#28a745', marginBottom: '10px' }} />
          <h3>${data?.totalRevenue?.toLocaleString() || '0'}</h3>
          <p>Total Revenue</p>
        </div>
        
        <div className="stat-card">
          <FaUsers style={{ fontSize: '24px', color: '#007bff', marginBottom: '10px' }} />
          <h3>{data?.activeStudents || '0'}</h3>
          <p>Active Students</p>
        </div>
        
        <div className="stat-card">
          <FaClock style={{ fontSize: '24px', color: '#ffc107', marginBottom: '10px' }} />
          <h3>{data?.pendingPayments || '0'}</h3>
          <p>Pending Payments</p>
        </div>
        
        <div className="stat-card">
          <FaChartBar style={{ fontSize: '24px', color: '#6f42c1', marginBottom: '10px' }} />
          <h3>${data?.thisMonth?.toLocaleString() || '0'}</h3>
          <p>This Month</p>
        </div>
      </div>

      <div className="card">
        <h2>Recent Transactions</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data?.recentTransactions?.map((transaction) => (
              <tr key={transaction._id}>
                <td>{transaction.studentName}</td>
                <td>${transaction.amount}</td>
                <td>{new Date(transaction.createdAt).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge status-${transaction.status}`}>
                    {transaction.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginTop: '30px' }}>
        <div className="card">
          <h3>Add Transaction</h3>
          <p>Add new payment records</p>
          <button className="btn btn-primary">Add New</button>
        </div>
        
        <div className="card">
          <h3>Generate Report</h3>
          <p>Create financial reports</p>
          <button className="btn btn-success">Create Report</button>
        </div>
        
        <div className="card">
          <h3>Manage Fees</h3>
          <p>Update fee structures</p>
          <button className="btn btn-primary">Update Fees</button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
