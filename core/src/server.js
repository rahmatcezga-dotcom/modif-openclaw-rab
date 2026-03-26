import { randomUUID } from 'crypto';
import express from 'express';
import dotenv from 'dotenv';
import { startAgent, processTask } from './src/entry.js';

dotenv.config();

const app = express();
app.use(express.json());

let orders = [];

const PORT = process.env.PORT || 3000;

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    services: {
      ollama: process.env.OLLAMA_URL || 'http://localhost:11434',
      openrouter: !!process.env.OPENROUTER_KEY
    }
  });
});

app.get('/stats', (req, res) => {
  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + (o.price || 0), 0);

  const today = new Date().toDateString();
  const todayRevenue = orders
    .filter(o => o.completedAt && new Date(o.completedAt).toDateString() === today)
    .reduce((sum, o) => sum + (o.price || 0), 0);

  res.json({
    totalOrders: orders.length,
    completedOrders: orders.filter(o => o.status === 'completed').length,
    pendingOrders: orders.filter(o => o.status === 'pending' || o.status === 'processing').length,
    totalRevenue,
    todayRevenue,
    recentOrders: orders.slice(-10).reverse()
  });
});

app.post('/process', async (req, res) => {
  const { type, input } = req.body;
  
  try {
    const result = await processTask({ type, input });
    
    const order = {
      id: randomUUID(),
      type,
      input,
      result,
      createdAt: new Date().toISOString()
    };
    
    if (result.status === 'completed') {
      order.price = result.price;
      order.status = 'completed';
      order.completedAt = new Date().toISOString();
    } else {
      order.status = result.status;
    }
    
    orders.push(order);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/orders', (req, res) => {
  const { filter } = req.query;
  let filtered = orders;
  
  if (filter && filter !== 'all') {
    filtered = orders.filter(o => o.status === filter);
  }
  
  res.json(filtered.reverse());
});

app.post('/orders/:id/approve', (req, res) => {
  const { id } = req.params;
  const order = orders.find(o => o.id === id);
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  order.status = 'completed';
  order.approvedAt = new Date().toISOString();
  
  res.json({ success: true, order });
});

app.post('/orders/:id/reject', (req, res) => {
  const { id } = req.params;
  const order = orders.find(o => o.id === id);
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  order.status = 'rejected';
  order.rejectedAt = new Date().toISOString();
  
  res.json({ success: true, order });
});

app.post('/settings', (req, res) => {
  res.json({ success: true, message: 'Settings updated (demo mode)' });
});

startAgent().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Core API running on port ${PORT}`);
  });
}).catch(console.error);