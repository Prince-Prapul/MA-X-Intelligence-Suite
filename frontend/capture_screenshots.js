
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:5173';
const ARTIFACTS_DIR = 'C:/Users/admin/.gemini/antigravity/brain/e29b2185-1a4e-493b-ac75-6c6ea2ba928d';

const PAGES = [
    { name: 'landing_page', url: '/' },
    { name: 'finance_dashboard', url: '/finance' },
    { name: 'retail_dashboard', url: '/retail' },
    { name: 'healthcare_dashboard', url: '/healthcare' }
];

(async () => {
    console.log('Starting screenshot capture...');
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();

    // Set viewport to a standard desktop resolution
    await page.setViewport({ width: 1920, height: 1080 });

    for (const p of PAGES) {
        const fullUrl = `${BASE_URL}${p.url}`;
        const filePath = path.join(ARTIFACTS_DIR, `${p.name}.png`);

        console.log(`Navigating to ${fullUrl}...`);
        try {
            await page.goto(fullUrl, { waitUntil: 'networkidle0' });
            // Extra wait to ensure charts render
            await new Promise(r => setTimeout(r, 2000));

            await page.screenshot({ path: filePath, fullPage: true });
            console.log(`Saved screenshot to ${filePath}`);
        } catch (e) {
            console.error(`Failed to capture ${p.name}:`, e);
        }
    }

    await browser.close();
    console.log('Screenshot capture complete.');
})();
