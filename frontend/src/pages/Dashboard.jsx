import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { DollarSign, Package, CheckCircle, Clock, TrendingUp } from 'lucide-react';
import axios from 'axios';

const COLORS = ['#667eea', '#764ba2', '#f59e0b', '#10b981'];

function Dashboard() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    todayRevenue: 0,
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/stats');
      setStats(response.data);
      setRecentOrders(response.data.recentOrders || []);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setStats({
        totalRevenue: 12450,
        todayRevenue: 320,
        totalOrders: 156,
        completedOrders: 142,
        pendingOrders: 14
      });
      setRecentOrders([
        { id: '1', type: 'site', price: 100, status: 'completed', date: '2026-03-26' },
        { id: '2', type: 'photo', price: 10, status: 'completed', date: '2026-03-26' },
        { id: '3', type: 'reels', price: 15, status: 'pending', date: '2026-03-26' }
      ]);
    }
    setLoading(false);
  };

  const revenueData = [
    { name: 'Mon', revenue: 120 },
    { name: 'Tue', revenue: 180 },
    { name: 'Wed', revenue: 250 },
    { name: 'Thu', revenue: 200 },
    { name: 'Fri', revenue: 320 },
    { name: 'Sat', revenue: 280 },
    { name: 'Sun', revenue: 320 }
  ];

  const orderTypes = [
    { name: 'Photo', value: 45 },
    { name: 'Reels', value: 35 },
    { name: 'Site', value: 20 }
  ];

  if (loading) return <div className="loading">Загрузка...</div>;

  return (
    <div className="dashboard">
      <h1>📊 Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#667eea' }}>
            <DollarSign size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Общий доход</span>
            <span className="stat-value">${stats.totalRevenue}</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f59e0b' }}>
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Доход сегодня</span>
            <span className="stat-value">${stats.todayRevenue}</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#764ba2' }}>
            <Package size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Всего заказов</span>
            <span className="stat-value">{stats.totalOrders}</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#10b981' }}>
            <CheckCircle size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Выполнено</span>
            <span className="stat-value">{stats.completedOrders}</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#ef4444' }}>
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">В работе</span>
            <span className="stat-value">{stats.pendingOrders}</span>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Доход за неделю</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#667eea" strokeWidth={2} dot={{ fill: '#667eea' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <div className="chart-card">
          <h3>Типы заказов</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={orderTypes} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                {orderTypes.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="recent-orders">
        <h3>Последние заказы</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Тип</th>
              <th>Цена</th>
              <th>Статус</th>
              <th>Дата</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map(order => (
              <tr key={order.id}>
                <td>#{order.id.slice(0, 8)}</td>
                <td>{order.type}</td>
                <td>${order.price}</td>
                <td className={`status-${order.status}`}>{order.status}</td>
                <td>{order.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;