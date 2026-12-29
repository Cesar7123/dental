import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;
const baseURL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  webServer: {
    // --ignore-lock mantiene el preview en primer plano (Astro lo pasaría a segundo plano sin TTY).
    command: `pnpm build && pnpm preview --ignore-lock --host 127.0.0.1 --port ${PORT}`,
    url: baseURL,
    // Siempre construir y levantar un servidor nuevo: evita probar contra un dist viejo.
    reuseExistingServer: false,
    timeout: 240_000,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
});
