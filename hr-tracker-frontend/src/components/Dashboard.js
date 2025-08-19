import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Users, 
  Upload, 
  BarChart3, 
  CheckCircle, 
  XCircle, 
  Heart, 
  PhoneOff 
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCandidates: 0,
    shortlisted: 0,
    rejected: 0,
    interested: 0,
    notConnected: 0,
    todayActivity: 0
  });
  const [recentCandidates, setRecentCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [candidatesRes, reportsRes] = await Promise.all([
        axios.get('/api/candidates?limit=5'),
        axios.get('/api/reports/daily')
      ]);

      setRecentCandidates(candidatesRes.data.candidates);
      
      // Calculate stats from reports
      const totalStats = reportsRes.data.totalStats;
      const todayStats = reportsRes.data.todayStats;
      
      const statsObj = {
        totalCandidates: candidatesRes.data.total,
        shortlisted: totalStats.find(s => s._id === 'Shortlisted')?.count || 0,
        rejected: totalStats.find(s => s._id === 'Rejected')?.count || 0,
        interested: totalStats.find(s => s._id === 'Interested')?.count || 0,
        notConnected: totalStats.find(s => s._id === 'Not Connected')?.count || 0,
        todayActivity: todayStats.reduce((sum, stat) => sum + stat.count, 0)
      };
      
      setStats(statsObj);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Shortlisted': return 'status-shortlisted';
      case 'Rejected': return 'status-rejected';
      case 'Interested': return 'status-interested';
      case 'Not Connected': return 'status-not-connected';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>HR Dashboard</h1>
        <p>Welcome back! Here's your candidate tracking overview.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Users />
          </div>
          <div className="stat-content">
            <h3>{stats.totalCandidates}</h3>
            <p>Total Candidates</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon shortlisted">
            <CheckCircle />
          </div>
          <div className="stat-content">
            <h3>{stats.shortlisted}</h3>
            <p>Shortlisted</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon interested">
            <Heart />
          </div>
          <div className="stat-content">
            <h3>{stats.interested}</h3>
            <p>Interested</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon rejected">
            <XCircle />
          </div>
          <div className="stat-content">
            <h3>{stats.rejected}</h3>
            <p>Rejected</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon not-connected">
            <PhoneOff />
          </div>
          <div className="stat-content">
            <h3>{stats.notConnected}</h3>
            <p>Not Connected</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon today">
            <BarChart3 />
          </div>
          <div className="stat-content">
            <h3>{stats.todayActivity}</h3>
            <p>Today's Activity</p>
          </div>
        </div>
      </div>

      <div className="dashboard-actions">
        <Link to="/candidates" className="action-card">
          <Upload />
          <h3>Upload Candidates</h3>
          <p>Upload Excel file with candidate data</p>
        </Link>

        <Link to="/candidates" className="action-card">
          <Users />
          <h3>Manage Candidates</h3>
          <p>View and update candidate statuses</p>
        </Link>

        <Link to="/reports" className="action-card">
          <BarChart3 />
          <h3>View Reports</h3>
          <p>Daily summaries and analytics</p>
        </Link>
      </div>

      <div className="recent-candidates">
        <div className="section-header">
          <h2>Recent Candidates</h2>
          <Link to="/candidates" className="view-all">View All</Link>
        </div>

        <div className="candidates-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Experience</th>
                <th>Location</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentCandidates.map((candidate) => (
                <tr key={candidate._id}>
                  <td>{candidate.name}</td>
                  <td>{candidate.email}</td>
                  <td>{candidate.experience} years</td>
                  <td>{candidate.location}</td>
                  <td>
                    <span className={`status-badge ${getStatusColor(candidate.status)}`}>
                      {candidate.status}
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
};

export default Dashboard;
