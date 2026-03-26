import { describe, it, expect } from 'vitest';
import { AgentOrchestrator } from '../skills/agent_orchestrator/index.js';

describe('AgentOrchestrator', () => {
  const services = [
    { name: 'photoRestore', process: async (input) => ({ status: 'completed', result: 'photo' }) },
    { name: 'reelsCreator', process: async (input) => ({ status: 'completed', result: 'reels' }) },
    { name: 'siteBuilder', process: async (input) => ({ status: 'completed', result: 'site' }) }
  ];
  const orchestrator = new AgentOrchestrator(services);

  it('should have correct name', () => {
    expect(orchestrator.name).toBe('agent_orchestrator');
  });

  it('should execute plan with steps', async () => {
    const plan = {
      name: 'Test Plan',
      steps: [
        { service: 'photoRestore', input: {} },
        { service: 'reelsCreator', input: {} }
      ]
    };
    const result = await orchestrator.execute(plan);
    expect(result.status).toBe('completed');
    expect(result.results).toHaveLength(2);
  });

  it('should get available plans', () => {
    const plans = orchestrator.getAvailablePlans();
    expect(plans).toHaveLength(3);
    expect(plans[0].name).toBe('Photo to Reels');
    expect(plans[1].name).toBe('Photo to Site');
    expect(plans[2].name).toBe('Full Package');
  });
});