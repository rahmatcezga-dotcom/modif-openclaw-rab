# 🤖 Modif-OpenClaw-RAB

**Autonomous AI Agent that EARNS money** - Not a proof-of-concept, but a real money-making machine.

## 💰 How It Makes Money

| Service | Price | Description |
|---------|-------|-------------|
| Photo Restoration | $5-15 | Using FFmpeg + Sharp for image enhancement |
| Reels Creator | $10-20 | Video creation from text/images using MoviePy |
| Site Builder | $40-200 | Landing pages, portfolios, e-commerce sites |
| Agent Chains | $50-150 | Photo → Reels → Site complete packages |

**Zero-cost operation**: Only electricity for your server. Models are free (Ollama + OpenRouter free-tier).

## 🚀 Quick Start

```bash
# 1. Clone and setup
git clone <this-repo> modif-openclaw-rab
cd modif-openclaw-rab

# 2. Copy environment
cp .env.example .env

# 3. Start with Docker Compose
docker-compose up -d

# 4. Check services
docker-compose ps
```

## 📋 Prerequisites

- Docker & Docker Compose
- Ubuntu server (tested on 185.92.180.28)
- 8GB+ RAM for Ollama models

## 🔧 Configuration

Edit `.env` file:

```env
# Required
TELEGRAM_BOT_TOKEN=your_telegram_token_from_botfather

# Optional - Ollama (default: http://localhost:11434)
OLLAMA_URL=http://localhost:11434

# Optional - OpenRouter free-tier
OPENROUTER_KEY=sk-or-...

# Admin IDs (your Telegram user ID)
ADMIN_IDS=your_user_id
```

## 🏗️ Architecture

```
                    ┌─────────────┐
                    │  Telegram   │
                    │    Bot      │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │  Orchestr.  │
                    └──────┬──────┘
                           │
    ┌──────────────────────┼──────────────────────┐
    │                      │                      │
┌───▼───┐            ┌─────▼─────┐         ┌─────▼─────┐
│ Photo │            │  Reels   │         │   Site   │
│Restore│            │ Creator  │         │ Builder  │
└───────┘            └──────────┘         └──────────┘
    │                      │                      │
    └──────────────────────┴──────────────────────┘
                           │
                    ┌──────▼──────┐
                    │   Ollama    │
                    │  (Qwen2.5)  │
                    └─────────────┘
```

## 📱 Telegram Commands

- `/start` - Welcome message + prices
- `/order photo|reels|site` - Create order
- `/price` - View price list
- `/stats` - Revenue statistics (admin)
- `/approve` - Approve sites (admin)

## 🌐 Web Dashboard

Frontend runs at `http://localhost:5173`

Features:
- Real-time order tracking
- Revenue charts
- Settings management

## 🐳 Docker Services

| Service | Port | Description |
|---------|------|-------------|
| ollama | 11434 | Local AI models |
| openclaw-core | 3000 | Main agent API |
| telegram-bot | 3001 | Telegram interface |
| frontend | 5173 | Web dashboard |
| nginx | 80/443 | Reverse proxy |

## 🔄 Scaling

To scale agents in Docker Swarm:

```bash
# Initialize swarm
docker swarm init

# Deploy with scaling
docker-compose up --with-registry-auth --build

# Scale specific service
docker service scale openclaw-core=3
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run specific component tests
npm run test:core
npm run test:telegram
npm run test:frontend
```

## 📊 Monitoring

```bash
# View logs
docker-compose logs -f

# Check resource usage
docker stats

# Health check
curl http://localhost:3000/health
```

## 🔐 Security Notes

1. Never commit `.env` file
2. Use strong Telegram bot tokens
3. Rotate API keys periodically
4. Enable firewall on server

## 🤝 License

MIT License - Use at your own risk.

## ⚠️ Disclaimer

This is a demonstration project. Before using for real payments:
- Implement proper payment processing
- Add proper error handling
- Add rate limiting
- Add user authentication
- Test thoroughly

---

**Made with ❤️ for AI-powered entrepreneurship**