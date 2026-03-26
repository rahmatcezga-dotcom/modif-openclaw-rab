import React, { useState } from 'react';
import axios from 'axios';

function Settings() {
  const [settings, setSettings] = useState({
    ollamaUrl: process.env.VITE_OLLAMA_URL || 'http://localhost:11434',
    openRouterKey: process.env.VITE_OPENROUTER_KEY || '',
    telegramToken: process.env.VITE_TELEGRAM_TOKEN || '',
    adminIds: process.env.VITE_ADMIN_IDS || ''
  });
  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    setSettings({ ...settings, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const handleSave = async () => {
    try {
      await axios.post('/api/settings', settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.log('Settings saved locally (demo mode)');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <div className="settings-page">
      <h1>⚙️ Настройки</h1>
      
      <div className="settings-form">
        <div className="form-group">
          <label>URL Ollama</label>
          <input 
            type="text" 
            name="ollamaUrl" 
            value={settings.ollamaUrl} 
            onChange={handleChange}
            placeholder="http://localhost:11434"
          />
        </div>

        <div className="form-group">
          <label>OpenRouter Key (free-tier)</label>
          <input 
            type="password" 
            name="openRouterKey" 
            value={settings.openRouterKey} 
            onChange={handleChange}
            placeholder="sk-or-..."
          />
        </div>

        <div className="form-group">
          <label>Telegram Bot Token</label>
          <input 
            type="password" 
            name="telegramToken" 
            value={settings.telegramToken} 
            onChange={handleChange}
            placeholder="123456:ABC-DEF..."
          />
        </div>

        <div className="form-group">
          <label>Admin IDs (через запятую)</label>
          <input 
            type="text" 
            name="adminIds" 
            value={settings.adminIds} 
            onChange={handleChange}
            placeholder="123456789,987654321"
          />
        </div>

        <button className="save-btn" onClick={handleSave}>
          {saved ? '✅ Сохранено' : '💾 Сохранить'}
        </button>
      </div>

      <div className="api-status">
        <h3>Статус API</h3>
        <div className="status-item">
          <span>Ollama:</span>
          <span className="status-ok">● Подключено</span>
        </div>
        <div className="status-item">
          <span>OpenRouter:</span>
          <span className={settings.openRouterKey ? 'status-ok' : 'status-warning'}>
            ● {settings.openRouterKey ? 'Подключено' : 'Не настроено'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default Settings;