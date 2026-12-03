import { afterEach, describe, expect, it, vi } from 'vitest';

describe('runtime configuration', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('uses environment-specific URLs supplied at runtime', async () => {
    vi.stubGlobal('__COLLECTOR_CONFIG__', {
      apiUrl: 'https://api.example.test',
      keycloakUrl: 'https://keycloak.example.test',
    });

    const { config } = await import('./config');
    expect(config.apiUrl).toBe('https://api.example.test');
    expect(config.keycloakUrl).toBe('https://keycloak.example.test');
  });

  it('preserves local defaults when runtime configuration is absent', async () => {
    vi.stubGlobal('__COLLECTOR_CONFIG__', undefined);
    const { config } = await import('./config');
    expect(config.apiUrl).toBe(import.meta.env.VITE_API_URL || 'http://localhost:3000');
    expect(config.keycloakUrl).toBe(import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8080');
  });
});
