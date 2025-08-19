import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const Reports = () => {
  const [reportData, setReportData] = useState({
    todayStats: [],
    totalStats: [],
    weeklyTrend: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      const response = await axios.get('/api/reports/daily');
      setReportData(response.data);
    } catch (error) {
      console.error('Error fetching report data:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = {
    'Shortlisted': '#10B981',
    'Rejected': '#EF4444',
    'Interested': '#F59E0B',
    'Not Connected': '#6B7280'
  };

  const formatTotalStats = () => {
    return reportData.totalStats.map(stat => ({
      name: stat._id,
      value: stat.count,
      fill: COLORS[stat._id]
    }));
  };

  const formatWeeklyTrend = () => {
    return reportData.weeklyTrend.map(day => ({
      ...day,
      date: new Date(day.date).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      })
    }));
  };

  if (loading) {
    return (
      <div className="reports-container">
        <div className="loading">Loading reports...</div>
      </div>
    );
  }

  return (
    <div className="reports-container">
      <div className="reports-header">
        <h1>Reports & Analytics</h1>
        <p>Daily summaries and candidate tracking insights</p>
      </div>

      <div className="report-stats">
        <div className="stat-card">
          <h3>Today's Activity</h3>
          <p className="big-number">
            {reportData.todayStats.reduce((sum, stat) => sum + stat.count, 0)}
          </p>
          <span>Status updates made today</span>
        </div>

        <div className="stat-card">
          <h3>Total Candidates</h3>
          <p className="big-number">
            {reportData.totalStats.reduce((sum, stat) => sum + stat.count, 0)}
          </p>
          <span>All candidates in system</span>
        </div>

        <div className="stat-card">
          <h3>Success Rate</h3>
          <p className="big-number">
            {Math.round(
              ((reportData.totalStats.find(s => s._id === 'Shortlisted')?.count || 0) /
              Math.max(reportData.totalStats.reduce((sum, stat) => sum + stat.count, 0), 1)) * 100
            )}%
          </p>
          <span>Candidates shortlisted</span>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Candidate Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={formatTotalStats()}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {formatTotalStats().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Today's Status Updates</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={reportData.todayStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card full-width">
          <h3>Weekly Activity Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={formatWeeklyTrend()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="total" stroke="#3B82F6" strokeWidth={2} name="Total Activity" />
              <Line type="monotone" dataKey="connected" stroke="#10B981" strokeWidth={2} name="Connected" />
              <Line type="monotone" dataKey="shortlisted" stroke="#F59E0B" strokeWidth={2} name="Shortlisted" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="detailed-stats">
        <div className="stats-table">
          <h3>Status Breakdown</h3>
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>Count</th>
                <th>Percentage</th>
                <th>Today's Updates</th>
              </tr>
            </thead>
            <tbody>
              {reportData.totalStats.map((stat) => {
                const total = reportData.totalStats.reduce((sum, s) => sum + s.count, 0);
                const todayCount = reportData.todayStats.find(s => s._id === stat._id)?.count || 0;
                
                return (
                  <tr key={stat._id}>
                    <td>
                      <span className={`status-badge ${stat._id.toLowerCase().replace(' ', '-')}`}>
                        {stat._id}
                      </span>
                    </td>
                    <td>{stat.count}</td>
                    <td>{((stat.count / Math.max(total, 1)) * 100).toFixed(1)}%</td>
                    <td>{todayCount}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
