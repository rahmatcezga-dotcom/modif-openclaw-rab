import dotenv from 'dotenv';
import { config } from './config/index.js';
import { AgentOrchestrator } from './skills/agent_orchestrator/index.js';
import { PhotoRestoreSkill } from './skills/photo_restore/index.js';
import { ReelsCreatorSkill } from './skills/reels_creator/index.js';
import { SiteBuilderSkill } from './skills/site_builder/index.js';

dotenv.config();

const services = {
  photoRestore: new PhotoRestoreSkill(),
  reelsCreator: new ReelsCreatorSkill(),
  siteBuilder: new SiteBuilderSkill(),
  orchestrator: new AgentOrchestrator(Object.values(services))
};

export async function startAgent() {
  console.log('🤖 Modif-OpenClaw-RAB Agent Starting...');
  console.log('💰 Mode: EARNING MONEY');
  
  const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
  const openRouterKey = process.env.OPENROUTER_KEY;
  
  console.log(`📡 Ollama: ${ollamaUrl}`);
  console.log(`🔑 OpenRouter: ${openRouterKey ? 'configured' : 'not configured'}`);
  
  for (const [name, service] of Object.entries(services)) {
    console.log(`✅ Loaded skill: ${name}`);
  }
  
  return services;
}

export async function processTask(task) {
  const { type, input, plan } = task;
  
  switch (type) {
    case 'photo':
      return services.photoRestore.process(input);
    case 'reels':
      return services.reelsCreator.process(input);
    case 'site':
      return services.siteBuilder.process(input);
    case 'orchestrated':
      return services.orchestrator.execute(plan);
    default:
      throw new Error(`Unknown task type: ${type}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startAgent().catch(console.error);
}