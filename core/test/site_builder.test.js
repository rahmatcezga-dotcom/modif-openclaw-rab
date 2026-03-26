import { describe, it, expect } from 'vitest';
import { SiteBuilderSkill } from '../skills/site_builder/index.js';

describe('SiteBuilderSkill', () => {
  const skill = new SiteBuilderSkill();

  it('should have correct name', () => {
    expect(skill.name).toBe('site_builder');
  });

  it('should have correct prices', () => {
    expect(skill.prices.landing).toBe(40);
    expect(skill.prices.portfolio).toBe(60);
    expect(skill.prices.business).toBe(100);
    expect(skill.prices.ecommerce).toBe(200);
  });

  it('should return correct price for type', () => {
    expect(skill.getPrice('landing')).toBe(40);
    expect(skill.getPrice('portfolio')).toBe(60);
    expect(skill.getPrice('business')).toBe(100);
    expect(skill.getPrice('ecommerce')).toBe(200);
  });

  it('should generate valid HTML', () => {
    const html = skill.generateHTML('landing', { title: 'Test', description: 'Test desc' });
    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('Test');
    expect(html).toContain('Test desc');
  });
});