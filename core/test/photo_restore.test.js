import { describe, it, expect } from 'vitest';
import { PhotoRestoreSkill } from '../skills/photo_restore/index.js';

describe('PhotoRestoreSkill', () => {
  const skill = new PhotoRestoreSkill();

  it('should have correct name', () => {
    expect(skill.name).toBe('photo_restore');
  });

  it('should have correct prices', () => {
    expect(skill.prices.basic).toBe(5);
    expect(skill.prices.premium).toBe(10);
    expect(skill.prices.ultra).toBe(15);
  });

  it('should return correct price for mode', () => {
    expect(skill.getPrice('basic')).toBe(5);
    expect(skill.getPrice('premium')).toBe(10);
    expect(skill.getPrice('ultra')).toBe(15);
  });
});