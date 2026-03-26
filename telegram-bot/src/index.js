import { Telegraf, Markup, session } from 'telegraf';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import axios from 'axios';

const bot = new Telegraf(process.env.TELEGRAM_TOKEN || process.env.TELEGRAM_BOT_TOKEN);

const ORDERS_FILE = process.env.ORDERS_FILE || './orders.json';
const CORE_URL = process.env.CORE_URL || 'http://localhost:3000';
const ADMIN_IDS = (process.env.ADMIN_IDS || '').split(',').filter(Boolean);

const PRICES = {
  photo: { basic: 5, premium: 10, ultra: 15 },
  reels: { basic: 10, premium: 15, pro: 20 },
  site: { landing: 40, portfolio: 60, business: 100, ecommerce: 200 }
};

const ORDER_TYPES = {
  photo: 'Фотореставрация',
  reels: 'Создание Reels',
  site: 'Создание сайта'
};

let orders = loadOrders();

function loadOrders() {
  try {
    if (fs.existsSync(ORDERS_FILE)) {
      return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf-8'));
    }
  } catch (e) {
    console.error('Error loading orders:', e);
  }
  return [];
}

function saveOrders() {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

bot.use(session());

bot.start(async (ctx) => {
  const welcomeText = `🤖 *Добро пожаловать в AI-Agent Modif-OpenClaw-Rab!*

💰 *Мы зарабатываем, а не тратим!*

Выберите услугу:

📸 *Фотореставрация*
• Basic: $5
• Premium: $10  
• Ultra: $15

🎬 *Создание Reels*
• Basic: $10
• Premium: $15
• Pro: $20

🌐 *Создание сайта*
• Landing: $40
• Portfolio: $60
• Business: $100
• E-commerce: $200

_Используйте /order для оформления заказа_`;

  await ctx.reply(welcomeText, {
    parse_mode: 'Markdown',
    ...Markup.keyboard([
      ['📸 Заказать фото', '🎬 Заказать Reels'],
      ['🌐 Заказать сайт', '📊 Мои заказы'],
      ['💰 Прайс-лист', '❓ Помощь']
    ]).resize()
  });
});

bot.command('order', async (ctx) => {
  await ctx.reply('Выберите тип услуги:', 
    Markup.inlineKeyboard([
      [Markup.button.callback('📸 Фотореставрация', 'order_photo')],
      [Markup.button.callback('🎬 Создание Reels', 'order_reels')],
      [Markup.button.callback('🌐 Создание сайта', 'order_site')]
    ])
  );
});

bot.command('price', async (ctx) => {
  const priceText = `💰 *Прайс-лист*

*📸 Фотореставрация:*
• Basic: $5
• Premium: $10
• Ultra: $15

*🎬 Создание Reels:*
• Basic: $10
• Premium: $15
• Pro: $20

*🌐 Создание сайта:*
• Landing: $40
• Portfolio: $60
• Business: $100
• E-commerce: $200

*🔗 Связки:*
• Фото → Reels: $20 (скидка 10%)
• Фото → Сайт: $70 (скидка 15%)
• Полный пакет: $150 (скидка 25%)`;

  await ctx.reply(priceText, { parse_mode: 'Markdown' });
});

bot.command('stats', async (ctx) => {
  if (!isAdmin(ctx.from.id)) {
    return ctx.reply('⛔ Доступ запрещен');
  }
  
  const totalOrders = orders.length;
  const completedOrders = orders.filter(o => o.status === 'completed').length;
  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'processing').length;
  
  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + (o.price || 0), 0);

  const today = new Date().toDateString();
  const todayRevenue = orders
    .filter(o => o.completedAt && new Date(o.completedAt).toDateString() === today)
    .reduce((sum, o) => sum + (o.price || 0), 0);

  const statsText = `📊 *Статистика*

*Заказы:*
• Всего: ${totalOrders}
• Выполнено: ${completedOrders}
• В работе: ${pendingOrders}

*Доход:*
• Общий: $${totalRevenue}
• За сегодня: $${todayRevenue}`;

  await ctx.reply(statsText, { parse_mode: 'Markdown' });
});

bot.command('approve', async (ctx) => {
  if (!isAdmin(ctx.from.id)) {
    return ctx.reply('⛔ Доступ запрещен');
  }

  const pendingSites = orders.filter(o => o.type === 'site' && o.status === 'pending_approval');
  
  if (pendingSites.length === 0) {
    return ctx.reply('Нет сайтов на утверждение');
  }

  for (const order of pendingSites.slice(0, 5)) {
    await ctx.reply(
      `📋 Заказ #${order.id.slice(0, 8)}\n\nТип: ${ORDER_TYPES[order.type]}\nЦена: $${order.price}\n\n preview: ${order.previewUrl || 'не доступен'}`,
      Markup.inlineKeyboard([
        [Markup.button.callback('✅ Утвердить', `approve_${order.id}`)],
        [Markup.button.callback('❌ Отклонить', `reject_${order.id}`)]
      ])
    );
  }
});

bot.action(/order_(.+)/, async (ctx) => {
  const type = ctx.match[1];
  const userId = ctx.from.id;
  
  const options = Object.keys(PRICES[type]);
  const buttons = options.map(opt => 
    [Markup.button.callback(`${opt} - $${PRICES[type][opt]}`, `select_${type}_${opt}`)]
  );
  
  await ctx.editMessageText(`Выберите вариант для ${ORDER_TYPES[type]}:`,
    Markup.inlineKeyboard(buttons)
  );
});

bot.action(/select_(.+)_(.+)/, async (ctx) => {
  const [type, option] = [ctx.match[1], ctx.match[2]];
  const price = PRICES[type][option];
  
  const order = {
    id: uuidv4(),
    userId: ctx.from.id,
    username: ctx.from.username,
    type,
    option,
    price,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  orders.push(order);
  saveOrders();
  
  let prompt = '';
  if (type === 'photo') {
    prompt = '📸 Отправьте фото для реставрации';
  } else if (type === 'reels') {
    prompt = '🎬 Опишите идею Reels или отправьте материалы';
  } else if (type === 'site') {
    prompt = '🌐 Опишите ваш сайт (название, цель, услуги)';
  }
  
  await ctx.editMessageText(
    `✅ Заказ создан!\n\nТип: ${ORDER_TYPES[type]}\nВариант: ${option}\nЦена: $${price}\n\n${prompt}`
  );
  
  notifyAdmins(order);
});

bot.on('photo', async (ctx) => {
  const userOrder = orders.find(o => o.userId === ctx.from.id && o.status === 'pending' && o.type === 'photo');
  
  if (!userOrder) {
    return ctx.reply('Сначала создайте заказ командой /order');
  }
  
  userOrder.status = 'processing';
  userOrder.fileId = ctx.message.photo[ctx.message.photo.length - 1].file_id;
  saveOrders();
  
  await ctx.reply('📸 Фото получено! Обрабатываю...');
  
  try {
    const result = await processWithCore(userOrder);
    userOrder.status = 'completed';
    userOrder.completedAt = new Date().toISOString();
    userOrder.result = result;
    saveOrders();
    
    await ctx.reply(
      `✅ Заказ выполнен!\n\n💰 Цена: $${userOrder.price}\n\nСкоро получите результат.`
    );
    
    notifyAdmins(userOrder);
  } catch (error) {
    userOrder.status = 'failed';
    userOrder.error = error.message;
    saveOrders();
    
    await ctx.reply(`❌ Ошибка: ${error.message}`);
  }
});

bot.on('message', async (ctx) => {
  const text = ctx.message.text;
  const userOrder = orders.find(o => o.userId === ctx.from.id && o.status === 'pending');
  
  if (!userOrder) return;
  
  if (userOrder.type === 'reels' || userOrder.type === 'site') {
    userOrder.description = text;
    userOrder.status = 'processing';
    saveOrders();
    
    await ctx.reply('📝 Запрос получен! Обрабатываю...');
    
    try {
      const result = await processWithCore(userOrder);
      
      if (userOrder.type === 'site') {
        userOrder.status = 'pending_approval';
        userOrder.previewUrl = result.previewUrl;
        userOrder.sitePath = result.sitePath;
        saveOrders();
        
        await ctx.reply(
          `✅ Сайт создан!\n\n💰 Цена: $${userOrder.price}\n\n⏳ Ожидает утверждения администратором.`
        );
        
        notifyAdminsForApproval(userOrder);
      } else {
        userOrder.status = 'completed';
        userOrder.completedAt = new Date().toISOString();
        userOrder.result = result;
        saveOrders();
        
        await ctx.reply(
          `✅ Reels создан!\n\n💰 Цена: $${userOrder.price}\n\nСкоро получите результат.`
        );
        
        notifyAdmins(userOrder);
      }
    } catch (error) {
      userOrder.status = 'failed';
      userOrder.error = error.message;
      saveOrders();
      
      await ctx.reply(`❌ Ошибка: ${error.message}`);
    }
  }
});

bot.action(/approve_(.+)/, async (ctx) => {
  if (!isAdmin(ctx.from.id)) return;
  
  const orderId = ctx.match[1];
  const order = orders.find(o => o.id === orderId);
  
  if (order) {
    order.status = 'completed';
    order.completedAt = new Date().toISOString();
    order.approvedAt = new Date().toISOString();
    saveOrders();
    
    await ctx.editMessageText(`✅ Заказ #${orderId.slice(0, 8)} утвержден!`);
    
    try {
      await bot.telegram.sendMessage(order.userId, 
        `✅ Ваш сайт утверждён! 🎉\n\nСкоро получите финальные файлы.`
      );
    } catch (e) {}
  }
});

bot.action(/reject_(.+)/, async (ctx) => {
  if (!isAdmin(ctx.from.id)) return;
  
  const orderId = ctx.match[1];
  const order = orders.find(o => o.id === orderId);
  
  if (order) {
    order.status = 'rejected';
    order.rejectedAt = new Date().toISOString();
    saveOrders();
    
    await ctx.editMessageText(`❌ Заказ #${orderId.slice(0, 8)} отклонён.`);
    
    try {
      await bot.telegram.sendMessage(order.userId, 
        `❌ К сожалению, ваш сайт требует доработки.\n\nСвяжитесь с нами для уточнения деталей.`
      );
    } catch (e) {}
  }
});

function isAdmin(userId) {
  return ADMIN_IDS.includes(String(userId));
}

function notifyAdmins(order) {
  const orderText = `🛒 Новый заказ #${order.id.slice(0, 8)}

👤 ${order.username || order.userId}
📋 ${ORDER_TYPES[order.type]}
💰 $${order.price}
⏳ ${order.status}`;

  ADMIN_IDS.forEach(async (adminId) => {
    try {
      await bot.telegram.sendMessage(adminId, orderText);
    } catch (e) {}
  });
}

function notifyAdminsForApproval(order) {
  const approvalText = `📋 Требует утверждения #${order.id.slice(0, 8)}

👤 ${order.username || order.userId}
🌐 ${ORDER_TYPES[order.type]}
💰 $${order.price}
🔗 preview: ${order.previewUrl || 'N/A'}

_Используйте /approve для просмотра_`;

  ADMIN_IDS.forEach(async (adminId) => {
    try {
      await bot.telegram.sendMessage(adminId, approvalText);
    } catch (e) {}
  });
}

async function processWithCore(order) {
  try {
    const response = await axios.post(`${CORE_URL}/process`, {
      type: order.type,
      input: {
        userId: order.userId,
        option: order.option,
        description: order.description,
        fileId: order.fileId
      }
    }, { timeout: 120000 });
    
    return response.data;
  } catch (error) {
    console.error('Core processing error:', error.message);
    throw new Error('Ошибка обработки на сервере');
  }
}

bot.launch().then(() => {
  console.log('🤖 Telegram bot started!');
});

process.once('SIGINT', () => {
  bot.stop('SIGINT');
});

process.once('SIGTERM', () => {
  bot.stop('SIGTERM');
});

export default bot;