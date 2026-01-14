import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function recordDemo() {
    console.log('🚀 Starting Grand Prize Recording sequence...');

    const browser = await chromium.launch({
        headless: false, // Set to true for background recording
        args: ['--start-maximized']
    });

    const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
        recordVideo: {
            dir: path.join(__dirname, 'recordings'),
            size: { width: 1920, height: 1080 }
        }
    });

    const page = await context.newPage();
    const BASE_URL = 'http://localhost:3000';

    try {
        // --- SCENE 1: THE VILLAIN (0:00 - 0:15) ---
        console.log('🎬 Scene 1: The Villain...');
        await page.goto(`${BASE_URL}/assets/docs/Acme_Solar_Facility.pdf`);
        await page.waitForTimeout(2000);
        for (let i = 0; i < 4; i++) {
            await page.mouse.wheel(0, 400);
            await page.waitForTimeout(2000);
        }
        await page.waitForTimeout(3000);

        // --- SCENE 2: THE HERO (0:15 - 0:35) ---
        console.log('🎬 Scene 2: The Hero...');
        await page.goto(BASE_URL);

        // Wait for the main visual anchor
        await page.locator('text=/HELIX/i').first().waitFor({ timeout: 15000 });
        console.log('✅ Landing Page Loaded');

        const launchBtn = page.getByRole('button', { name: /Launch Terminal/i }).first();
        await launchBtn.hover();
        await page.waitForTimeout(2000);
        await launchBtn.click();

        // Wait for CommandCenter to load
        await page.locator('text="COMMAND CENTER"').first().waitFor({ timeout: 15000 });
        await page.locator('.glass-panel').first().waitFor({ timeout: 10000 });

        console.log('✅ Command Center Loaded');
        await page.mouse.move(500, 300); // Hover over rows
        await page.waitForTimeout(2000);
        await page.mouse.move(500, 450);
        await page.waitForTimeout(2000);
        await page.mouse.move(500, 600);
        await page.waitForTimeout(2000);

        // --- SCENE 3: DIGITAL LOANS (0:35 - 1:00) ---
        console.log('🎬 Scene 3: Provenance...');
        const acmeRow = page.locator('tr').filter({ hasText: 'ACME SOLAR' }).first();
        await acmeRow.click();
        await page.getByRole('button', { name: /OPEN WORKSPACE/i }).first().waitFor();
        await page.waitForTimeout(1000);
        await page.getByRole('button', { name: /OPEN WORKSPACE/i }).first().click();

        // Initial view is Delta Engine (DiffViewer)
        await page.locator('text=/Delta Engine/i').first().waitFor({ timeout: 15000 });
        await page.waitForTimeout(2000);

        // Hover on Provenance in the Delta Card
        await page.locator('text=/Provenance Located/i').first().hover();
        await page.waitForTimeout(4000);

        // Transition to the full workspace
        console.log('🔄 Transitioning to Full Workspace...');
        await page.getByRole('button', { name: /Apply Amendment/i }).first().click();
        await page.locator('text=/Trust Cells/i').first().waitFor({ timeout: 15000 });
        await page.waitForTimeout(3000);

        // Hover on Confidence Badge (HIGH)
        await page.locator('text=/HIGH/i').first().hover({ force: true });
        await page.waitForTimeout(5000);

        // --- SCENE 4: ESG INNOVATION (1:00 - 1:30) ---
        console.log('🎬 Scene 4: ESG...');
        await page.getByTitle('Back to Command Center').first().click();
        await page.locator('text="COMMAND CENTER"').first().waitFor();
        await page.waitForTimeout(2000);

        const heliosRow = page.locator('tr').filter({ hasText: 'HELIOS WIND' }).first();
        await heliosRow.click();
        await page.getByRole('button', { name: /OPEN WORKSPACE/i }).first().click();
        await page.locator('text=/SLL/i').first().waitFor({ timeout: 15000 });
        await page.waitForTimeout(3000);

        await page.mouse.wheel(0, 400);
        await page.waitForTimeout(3000);

        // Match "KPMG" (verifier) or "Verified"
        await page.locator('text=/KPMG/i').first().hover();
        await page.waitForTimeout(4000);

        await page.locator('text=/-5 bps/i').first().hover();
        await page.waitForTimeout(5000);

        // --- SCENE 5: RISK & BREACH (1:30 - 1:55) ---
        console.log('🎬 Scene 5: Risk...');
        await page.getByTitle('Back to Command Center').first().click();
        await page.locator('text="COMMAND CENTER"').first().waitFor();
        await page.waitForTimeout(2000);

        const titanRow = page.locator('tr').filter({ hasText: 'TITAN INFRA' }).first();
        await titanRow.click();
        await page.getByRole('button', { name: /OPEN WORKSPACE/i }).first().click();
        await page.locator('text=/Breach/i').first().waitFor({ timeout: 15000 });
        await page.waitForTimeout(4000);

        await page.locator('text=/5.28x/i').first().hover(); // Breach value
        await page.waitForTimeout(4000);

        await page.locator('text=/CRITICAL COVENANT BREACH/i').first().hover();
        await page.waitForTimeout(4000);

        await page.getByRole('button', { name: /Initiate Remediation/i }).first().hover();
        await page.waitForTimeout(5000);

        // --- SCENE 6: ROI & CLOSE (1:55 - 2:20) ---
        console.log('🎬 Scene 6: Close...');
        await page.getByTitle('Back to Command Center').first().click();
        await page.locator('text="COMMAND CENTER"').first().waitFor();
        await page.waitForTimeout(2000);

        await page.getByRole('button', { name: /Commercial ROI/i }).first().click();
        await page.locator('text=/Impact Analysis/i').first().waitFor({ timeout: 15000 });
        await page.waitForTimeout(6000);

        await page.getByRole('button', { name: /EXPORT PACK/i }).first().click();
        await page.waitForTimeout(2000);
        await page.getByRole('button', { name: /Generate DD Pack/i }).first().click();
        await page.locator('text=/LMA CERTIFIED COPY/i').first().waitFor({ timeout: 15000 });
        await page.waitForTimeout(3000);

        await page.mouse.wheel(0, 800); // Show watermark
        await page.waitForTimeout(8000);

        console.log('✅ Recording Complete!');
    } catch (error) {
        console.error('❌ Error during recording:', error);
        await page.screenshot({ path: path.join(__dirname, 'recordings', 'error_debug.png'), fullPage: true });
        console.log('📸 Debug screenshot saved to recordings/error_debug.png');
    } finally {
        await context.close();
        await browser.close();
    }
}

recordDemo();
