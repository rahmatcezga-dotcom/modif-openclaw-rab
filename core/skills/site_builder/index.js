import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';

export class SiteBuilderSkill {
  constructor() {
    this.name = 'site_builder';
    this.prices = {
      landing: 40,
      portfolio: 60,
      business: 100,
      ecommerce: 200
    };
  }

  async process(input) {
    const { type = 'landing', content, userId, approvalRequired = true } = input;
    const taskId = randomUUID();
    const outputDir = path.join(process.env.OUTPUT_DIR || '/tmp/site-builder', taskId);
    
    fs.mkdirSync(outputDir, { recursive: true });
    
    console.log(`[SiteBuilder] Building ${type} website`);
    
    try {
      const sitePath = await this.buildSite(type, content, outputDir);
      const previewUrl = await this.uploadPreview(sitePath, taskId);
      
      return {
        taskId,
        status: approvalRequired ? 'pending_approval' : 'completed',
        sitePath,
        previewUrl,
        type,
        price: this.prices[type],
        approvalRequired
      };
    } catch (error) {
      console.error(`[SiteBuilder] Error: ${error.message}`);
      return { taskId, status: 'failed', error: error.message };
    }
  }

  async buildSite(type, content, outputDir) {
    const html = this.generateHTML(type, content);
    const indexPath = path.join(outputDir, 'index.html');
    fs.writeFileSync(indexPath, html);
    
    const cssPath = path.join(outputDir, 'styles.css');
    fs.writeFileSync(cssPath, this.generateCSS(type));
    
    return outputDir;
  }

  generateHTML(type, content) {
    const { title, description, sections, colors } = content || {};
    
    return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title || 'Сайт'}</title>
  <link rel="stylesheet" href="styles.css">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body>
  <header class="header">
    <div class="container">
      <nav class="nav">
        <div class="logo">${title || 'MySite'}</div>
        <ul class="nav-links">
          <li><a href="#about">О нас</a></li>
          <li><a href="#services">Услуги</a></li>
          <li><a href="#contact">Контакты</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="container">
        <h1>${title || 'Добро пожаловать'}</h1>
        <p>${description || 'Мы создаем современные сайты'}</p>
        <a href="#contact" class="btn">Связаться</a>
      </div>
    </section>

    ${this.generateSections(sections, type)}
  </main>

  <footer class="footer">
    <div class="container">
      <p>&copy; 2026 ${title || 'MySite'}. Все права защищены.</p>
    </div>
  </footer>
</body>
</html>`;
  }

  generateSections(sections, type) {
    if (!sections || sections.length === 0) {
      return `
    <section id="about" class="section">
      <div class="container">
        <h2>О нас</h2>
        <p>Мы - команда профессионалов с многолетним опытом.</p>
      </div>
    </section>
    <section id="services" class="section">
      <div class="container">
        <h2>Наши услуги</h2>
        <div class="services-grid">
          <div class="service-card">
            <h3>Разработка</h3>
            <p>Создание современных веб-приложений</p>
          </div>
          <div class="service-card">
            <h3>Дизайн</h3>
            <p>Уникальный дизайн для вашего бизнеса</p>
          </div>
          <div class="service-card">
            <h3>Маркетинг</h3>
            <p>Продвижение ваших услуг</p>
          </div>
        </div>
      </div>
    </section>
    <section id="contact" class="section">
      <div class="container">
        <h2>Контакты</h2>
        <form class="contact-form">
          <input type="text" placeholder="Имя" required>
          <input type="email" placeholder="Email" required>
          <textarea placeholder="Сообщение" rows="4"></textarea>
          <button type="submit" class="btn">Отправить</button>
        </form>
      </div>
    </section>`;
    }
    
    return sections.map(s => `
    <section id="${s.id}" class="section">
      <div class="container">
        <h2>${s.title}</h2>
        <p>${s.content}</p>
      </div>
    </section>`).join('');
  }

  generateCSS(type) {
    return `:root {
  --primary: #667eea;
  --secondary: #764ba2;
  --dark: #1a1a2e;
  --light: #f5f5f5;
  --white: #ffffff;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', sans-serif;
  line-height: 1.6;
  color: var(--dark);
  background: var(--white);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(10px);
  z-index: 1000;
  padding: 1rem 0;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 1.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.nav-links {
  display: flex;
  list-style: none;
  gap: 2rem;
}

.nav-links a {
  text-decoration: none;
  color: var(--dark);
  font-weight: 500;
  transition: color 0.3s;
}

.nav-links a:hover {
  color: var(--primary);
}

.hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  color: var(--white);
  text-align: center;
  padding-top: 80px;
}

.hero h1 {
  font-size: 3.5rem;
  margin-bottom: 1rem;
}

.hero p {
  font-size: 1.25rem;
  margin-bottom: 2rem;
  opacity: 0.9;
}

.btn {
  display: inline-block;
  padding: 1rem 2rem;
  background: var(--white);
  color: var(--primary);
  text-decoration: none;
  border-radius: 50px;
  font-weight: 600;
  transition: transform 0.3s, box-shadow 0.3s;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

.section {
  padding: 5rem 0;
}

.section h2 {
  font-size: 2.5rem;
  margin-bottom: 2rem;
  text-align: center;
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
}

.service-card {
  padding: 2rem;
  background: var(--light);
  border-radius: 16px;
  transition: transform 0.3s;
}

.service-card:hover {
  transform: translateY(-5px);
}

.service-card h3 {
  margin-bottom: 1rem;
  color: var(--primary);
}

.contact-form {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.contact-form input,
.contact-form textarea {
  padding: 1rem;
  border: 2px solid #eee;
  border-radius: 8px;
  font-size: 1rem;
}

.contact-form input:focus,
.contact-form textarea:focus {
  outline: none;
  border-color: var(--primary);
}

.footer {
  background: var(--dark);
  color: var(--white);
  padding: 2rem 0;
  text-align: center;
}

@media (max-width: 768px) {
  .hero h1 {
    font-size: 2rem;
  }
  
  .nav-links {
    display: none;
  }
}`;
  }

  async uploadPreview(sitePath, taskId) {
    return `/preview/${taskId}`;
  }

  getPrice(type) {
    return this.prices[type] || this.prices.landing;
  }
}