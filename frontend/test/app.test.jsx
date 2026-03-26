import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('Frontend', () => {
  it('should have valid app component', () => {
    expect(App).toBeDefined();
  });

  it('should have Dashboard component', () => {
    const Dashboard = require('../src/pages/Dashboard').default;
    expect(Dashboard).toBeDefined();
  });

  it('should have Orders component', () => {
    const Orders = require('../src/pages/Orders').default;
    expect(Orders).toBeDefined();
  });

  it('should have Settings component', () => {
    const Settings = require('../src/pages/Settings').default;
    expect(Settings).toBeDefined();
  });
});