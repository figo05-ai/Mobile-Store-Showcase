import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const SCREENSHOTS_DIR = path.resolve(process.cwd(), 'screenshots');

const RESPONSIVE_VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

const RESPONSIVE_ROUTES = ['/', '/pos', '/inventory', '/repairs', '/shifts', '/finance', '/architecture'];

test.beforeAll(async () => {
  if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
  }
});

test.describe('Mobile Store — Interactive Demo End-to-End User Journeys', () => {
  test('Journey 1: Shell Navigation & Arabic RTL Verification', async ({ page }, testInfo) => {
    await page.goto('/');

    // Verify RTL and Arabic document language
    const htmlDir = await page.getAttribute('html', 'dir');
    const htmlLang = await page.getAttribute('html', 'lang');
    expect(htmlDir).toBe('rtl');
    expect(htmlLang).toBe('ar');

    // Verify Top Demo Banner
    await expect(page.locator('text=بيئة تجريبية تفاعلية')).toBeVisible();

    // Verify Dashboard Cards
    await expect(page.locator('text=لوحة المؤشرات والرقابة')).toBeVisible();
    await expect(page.locator('text=مبيعات الفرع اليوم')).toBeVisible();

    // Capture Dashboard screenshot
    const viewportName = testInfo.project.name.includes('Mobile') ? 'mobile' : 'desktop';
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `${viewportName}-01-dashboard.png`),
      fullPage: false,
    });

    // Responsive guard: every route must fit all four release viewports.
    for (const viewport of RESPONSIVE_VIEWPORTS) {
      await page.setViewportSize(viewport);
      for (const route of RESPONSIVE_ROUTES) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(120);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        expect(
          overflow,
          `${route} overflows ${viewport.width}px viewport by ${overflow}px`
        ).toBeLessThanOrEqual(1);
      }
    }
  });

  test('Journey 2: POS Cashier Checkout & ESC/POS Virtual Receipt', async ({ page }, testInfo) => {
    await page.goto('/pos');

    await expect(page.locator('text=سلة الكاشير الحالية')).toBeVisible();

    // Click "إضافة" on first available product
    const addButtons = page.locator('button:has-text("إضافة")');
    await addButtons.first().click();

    // Verify item added to cart
    await expect(page.locator('text=1 أصناف')).toBeVisible();

    // Capture POS Counter screenshot
    const viewportName = testInfo.project.name.includes('Mobile') ? 'mobile' : 'desktop';
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `${viewportName}-02-pos-terminal.png`),
      fullPage: false,
    });

    // Proceed to checkout
    await page.click('button:has-text("متابعة الدفع والتحصيل")');
    await expect(page.locator('text=إتمام عملية الدفع وإصدار الفاتورة')).toBeVisible();

    // Capture Checkout Modal screenshot
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `${viewportName}-03-checkout-modal.png`),
      fullPage: false,
    });

    // Confirm checkout
    await page.click('button:has-text("تأكيد وطباعة الفاتورة")');

    // Verify Thermal Receipt Modal pops up
    await expect(page.locator('text=معاينة إيصال الكاشير الحراري')).toBeVisible();
    await expect(page.locator('text=MOBILE STORE — موبايل ستور')).toBeVisible();

    // Capture Thermal Receipt screenshot
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `${viewportName}-04-thermal-receipt.png`),
      fullPage: false,
    });

    // Close receipt modal via Escape key
    await page.keyboard.press('Escape');
  });

  test('Journey 3: Serialized Inventory & Instant Warranty Lookup', async ({ page }, testInfo) => {
    await page.goto('/inventory');

    await expect(page.locator('text=المخزون وأرقام السيريال')).toBeVisible();

    // Switch to Warranty Lookup tab
    await page.click('button:has-text("التحقق من الضمان")');
    await expect(page.locator('text=التحقق الفوري من سريان ضمان الجهاز')).toBeVisible();

    // Click check warranty
    await page.click('button:has-text("فحص صلاحية الضمان")');
    await expect(page.locator('span:has-text("ساري الضمان")').first()).toBeVisible();

    // Capture Warranty Lookup screenshot
    const viewportName = testInfo.project.name.includes('Mobile') ? 'mobile' : 'desktop';
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `${viewportName}-05-warranty-lookup.png`),
      fullPage: false,
    });
  });

  test('Journey 4: Repair Workshop & Diagnostic Sticker', async ({ page }, testInfo) => {
    await page.goto('/repairs');

    await expect(page.locator('text=مختبر الصيانة وإدارة الأجهزة')).toBeVisible();
    await expect(page.locator('text=REP-200045')).toBeVisible();

    // Click thermal printer icon on first ticket
    const printButtons = page.locator('button[title*="معاينة ملصق الصيانة"]');
    if ((await printButtons.count()) > 0) {
      await printButtons.first().click();
      await expect(page.locator('text=ملصق فحص الصيانة الحراري')).toBeVisible();

      // Capture Repair Sticker screenshot
      const viewportName = testInfo.project.name.includes('Mobile') ? 'mobile' : 'desktop';
      await page.screenshot({
        path: path.join(SCREENSHOTS_DIR, `${viewportName}-06-repair-label.png`),
        fullPage: false,
      });

      await page.keyboard.press('Escape');
    }
  });

  test('Journey 5: Cashier Shifts & Settlement Reconciliation', async ({ page }, testInfo) => {
    await page.goto('/shifts');

    await expect(page.locator('text=ورديات الكاشير والمطابقة النقدية')).toBeVisible();
    await expect(page.locator('text=الرصيد النقدي المتوقع بالدرج الآن')).toBeVisible();

    // Capture Shift Settlement screenshot
    const viewportName = testInfo.project.name.includes('Mobile') ? 'mobile' : 'desktop';
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `${viewportName}-07-shifts-reconciliation.png`),
      fullPage: false,
    });
  });

  test('Journey 6: Multi-Treasury & Financial Movements', async ({ page }, testInfo) => {
    await page.goto('/finance');

    await expect(page.locator('text=الخزائن المالية والحسابات')).toBeVisible();
    await expect(page.locator('text=إجمالي السيولة المالية')).toBeVisible();

    // Capture Finance screenshot
    const viewportName = testInfo.project.name.includes('Mobile') ? 'mobile' : 'desktop';
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `${viewportName}-08-treasury-finance.png`),
      fullPage: false,
    });
  });

  test('Journey 7: Architecture & Engineering Showcase', async ({ page }, testInfo) => {
    await page.goto('/architecture');

    await expect(
      page.getByRole('heading', { level: 1, name: /هندسة النظام وحدود المعرض/ })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'المنتج التجاري مقابل هذا المعرض' })
    ).toBeVisible();

    // Capture Architecture screenshot
    const viewportName = testInfo.project.name.includes('Mobile') ? 'mobile' : 'desktop';
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, `${viewportName}-09-architecture.png`),
      fullPage: false,
    });
  });
});
