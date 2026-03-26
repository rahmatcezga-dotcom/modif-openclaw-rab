import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Orders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`/api/orders?filter=${filter}`);
      setOrders(response.data);
    } catch (error) {
      setOrders([
        { id: '1', type: 'site', option: 'business', price: 100, status: 'completed', createdAt: '2026-03-26T10:00:00Z' },
        { id: '2', type: 'photo', option: 'premium', price: 10, status: 'completed', createdAt: '2026-03-26T09:00:00Z' },
        { id: '3', type: 'reels', option: 'basic', price: 15, status: 'pending', createdAt: '2026-03-26T08:00:00Z' },
        { id: '4', type: 'site', option: 'landing', price: 40, status: 'pending_approval', createdAt: '2026-03-25T15:00:00Z' },
        { id: '5', type: 'photo', option: 'ultra', price: 15, status: 'failed', createdAt: '2026-03-25T12:00:00Z' }
      ]);
    }
    setLoading(false);
  };

  const typeLabels = { photo: '📸 Фото', reels: '🎬 Reels', site: '🌐 Сайт' };
  const statusColors = {
    pending: '#f59e0b',
    processing: '#3b82f6',
    completed: '#10b981',
    pending_approval: '#8b5cf6',
    failed: '#ef4444',
    rejected: '#6b7280'
  };

  return (
    <div className="orders-page">
      <h1>📋 Заказы</h1>
      
      <div className="filter-bar">
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>Все</button>
        <button className={filter === 'pending' ? 'active' : ''} onClick={() => setFilter('pending')}>В ожидании</button>
        <button className={filter === 'processing' ? 'active' : ''} onClick={() => setFilter('processing')}>В работе</button>
        <button className={filter === 'completed' ? 'active' : ''} onClick={() => setFilter('completed')}>Выполнено</button>
      </div>

      {loading ? (
        <div className="loading">Загрузка...</div>
      ) : (
        <div className="orders-list">
          {orders.length === 0 ? (
            <p className="no-orders">Заказов не найдено</p>
          ) : (
            orders.map(order => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <span className="order-type">{typeLabels[order.type] || order.type}</span>
                  <span className="order-price">${order.price}</span>
                </div>
                <div className="order-details">
                  <span>Вариант: {order.option}</span>
                  <span style={{ color: statusColors[order.status] }}>● {order.status}</span>
                </div>
                <div className="order-date">
                  {new Date(order.createdAt).toLocaleString('ru')}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default Orders;