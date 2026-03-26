# Modif-OpenClaw-RAB

Logs are written to stdout by all services.

## Viewing Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f telegram-bot
docker-compose logs -f openclaw-core

# Last 100 lines
docker-compose logs --tail=100
```

## Log Locations

- **Ollama**: Docker container stdout
- **Core**: Docker container stdout
- **Telegram**: Docker container stdout
- **Frontend**: Docker container stdout

## Debug Mode

Set in `.env`:
```env
NODE_ENV=development
DEBUG=true
```