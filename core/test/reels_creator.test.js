import { describe, it, expect } from 'vitest';
import { ReelsCreatorSkill } from '../skills/reels_creator/index.js';

describe('ReelsCreatorSkill', () => {
  const skill = new ReelsCreatorSkill();

  it('should have correct name', () => {
    expect(skill.name).toBe('reels_creator');
  });

  it('should have correct prices', () => {
    expect(skill.prices.basic).toBe(10);
    expect(skill.prices.premium).toBe(15);
    expect(skill.prices.pro).toBe(20);
  });

  it('should return correct price for style', () => {
    expect(skill.getPrice('basic')).toBe(10);
    expect(skill.getPrice('premium')).toBe(15);
    expect(skill.getPrice('pro')).toBe(20);
  });
});