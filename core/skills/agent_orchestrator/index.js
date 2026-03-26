import { randomUUID } from 'crypto';
import YAML from 'yaml';

export class AgentOrchestrator {
  constructor(services) {
    this.name = 'agent_orchestrator';
    this.services = services;
    this.runningTasks = new Map();
  }

  async execute(plan) {
    const taskId = randomUUID();
    console.log(`[Orchestrator] Starting plan: ${plan.name || 'unnamed'}`);
    
    const results = [];
    const steps = plan.steps || [];
    
    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      console.log(`[Orchestrator] Step ${i + 1}/${steps.length}: ${step.service}`);
      
      const serviceName = step.service;
      const service = this.services.find(s => s.name === serviceName);
      
      if (!service) {
        throw new Error(`Unknown service: ${serviceName}`);
      }
      
      const stepInput = this.prepareInput(step, results);
      const result = await service.process(stepInput);
      
      results.push({
        step: i + 1,
        service: serviceName,
        result
      });
      
      if (step.waitForApproval && result.status === 'pending_approval') {
        console.log(`[Orchestrator] Waiting for approval at step ${i + 1}`);
        this.runningTasks.set(taskId, { step: i, results });
        return {
          taskId,
          status: 'awaiting_approval',
          currentStep: i + 1,
          results: results.slice(0, -1)
        };
      }
    }
    
    return {
      taskId,
      status: 'completed',
      results
    };
  }

  prepareInput(step, previousResults) {
    const input = { ...step.input };
    
    if (step.pipeOutput) {
      step.pipeOutput.forEach((pipe, idx) => {
        if (previousResults[idx]?.result) {
          const prevResult = previousResults[idx].result;
          if (pipe.from === 'enhancedImage' && prevResult.enhancedPath) {
            input.imagePath = prevResult.enhancedPath;
          }
          if (pipe.from === 'video' && prevResult.videoPath) {
            input.images = [prevResult.videoPath];
          }
        }
      });
    }
    
    return input;
  }

  async approve(taskId, approved = true) {
    const task = this.runningTasks.get(taskId);
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }
    
    if (!approved) {
      this.runningTasks.delete(taskId);
      return { taskId, status: 'rejected' };
    }
    
    const results = task.results;
    const steps = task.step + 1;
    
    this.runningTasks.delete(taskId);
    
    return {
      taskId,
      status: 'approved_continuing',
      step: steps
    };
  }

  static parsePlan(yamlContent) {
    return YAML.parse(yamlContent);
  }

  getAvailablePlans() {
    return [
      {
        name: 'Photo to Reels',
        steps: [
          { service: 'photoRestore', input: { mode: 'premium' }, pipeOutput: [] },
          { service: 'reelsCreator', input: { duration: 30, style: 'basic' }, pipeOutput: [{ from: 'enhancedImage' }] }
        ]
      },
      {
        name: 'Photo to Site',
        steps: [
          { service: 'photoRestore', input: { mode: 'basic' }, pipeOutput: [] },
          { service: 'siteBuilder', input: { type: 'portfolio', approvalRequired: true }, pipeOutput: [{ from: 'thumbnail' }] }
        ]
      },
      {
        name: 'Full Package',
        steps: [
          { service: 'photoRestore', input: { mode: 'premium' }, pipeOutput: [] },
          { service: 'reelsCreator', input: { duration: 30, style: 'basic' }, pipeOutput: [{ from: 'enhancedImage' }] },
          { service: 'siteBuilder', input: { type: 'business', approvalRequired: true }, pipeOutput: [] }
        ]
      }
    ];
  }
}