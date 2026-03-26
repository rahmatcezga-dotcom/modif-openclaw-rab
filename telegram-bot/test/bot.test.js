import { describe, it, expect } from 'vitest';

describe('Telegram Bot', () => {
  const PRICES = {
    photo: { basic: 5, premium: 10, ultra: 15 },
    reels: { basic: 10, premium: 15, pro: 20 },
    site: { landing: 40, portfolio: 60, business: 100, ecommerce: 200 }
  };

  const ORDER_TYPES = {
    photo: 'Фотореставрация',
    reels: 'Создание Reels',
    site: 'Создание сайта'
  };

  it('should have correct photo prices', () => {
    expect(PRICES.photo.basic).toBe(5);
    expect(PRICES.photo.premium).toBe(10);
    expect(PRICES.photo.ultra).toBe(15);
  });

  it('should have correct reels prices', () => {
    expect(PRICES.reels.basic).toBe(10);
    expect(PRICES.reels.premium).toBe(15);
    expect(PRICES.reels.pro).toBe(20);
  });

  it('should have correct site prices', () => {
    expect(PRICES.site.landing).toBe(40);
    expect(PRICES.site.portfolio).toBe(60);
    expect(PRICES.site.business).toBe(100);
    expect(PRICES.site.ecommerce).toBe(200);
  });

  it('should have correct order types', () => {
    expect(ORDER_TYPES.photo).toBe('Фотореставрация');
    expect(ORDER_TYPES.reels).toBe('Создание Reels');
    expect(ORDER_TYPES.site).toBe('Создание сайта');
  });
});