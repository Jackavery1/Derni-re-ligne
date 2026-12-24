/** Captures d'écran du jeu pour la fiche d'installation (et plus tard le store) : `npm run captures`. */
import { defineConfig } from '@playwright/test';
import config from './playwright.config.mjs';

const { launchOptions } = config.use ?? {};
const executablePath = process.env.PW_CHROMIUM;

export default defineConfig({
    testDir: 'scripts/captures',
    testMatch: '*.captures.mjs',
    timeout: 90000,
    reporter: 'line',
    webServer: config.webServer,
    use: {
        baseURL: config.use?.baseURL,
        locale: process.env.CAPTURES_LANGUE ?? config.use?.locale,
        launchOptions: executablePath ? { executablePath } : launchOptions,
    },
    projects: [
        {
            name: 'etroit',
            use: {
                viewport: { width: 360, height: 640 },
                deviceScaleFactor: 3,
                isMobile: true,
                hasTouch: true,
            },
        },
        { name: 'large', use: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 } },
    ],
});
