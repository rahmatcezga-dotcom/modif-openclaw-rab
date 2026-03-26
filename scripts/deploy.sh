#!/bin/bash

set -e

echo "🤖 Modif-OpenClaw-RAB Deployment Script"

# Check prerequisites
command -v docker >/dev/null 2>&1 || { echo "❌ Docker is required but not installed."; exit 1; }

# Create necessary directories
mkdir -p core/output telegram-bot/ssl nginx/ssl

# Check if .env exists
if [ ! -f .env ]; then
    echo "📋 Creating .env from .env.example..."
    cp .env.example .env
    echo "⚠️ Please edit .env with your configuration!"
fi

# Build images
echo "🔨 Building Docker images..."
docker-compose build

# Start services
echo "🚀 Starting services..."
docker-compose up -d

# Wait for services
echo "⏳ Waiting for services to be ready..."
sleep 10

# Show status
echo ""
echo "📊 Service Status:"
docker-compose ps

echo ""
echo "✅ Deployment complete!"
echo ""
echo "🌐 Access:"
echo "  - Frontend: http://localhost:5173"
echo "  - Core API: http://localhost:3000"
echo "  - Telegram: http://localhost:3001"
echo "  - Ollama: http://localhost:11434"
echo ""
echo "📝 Next steps:"
echo "  1. Configure .env with your Telegram bot token"
echo "  2. Restart services: docker-compose restart"
echo "  3. Start your Telegram bot and send /start"