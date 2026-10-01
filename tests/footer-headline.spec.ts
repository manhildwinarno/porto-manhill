import { test, expect } from '@playwright/test';

test('footer headline visible after scroll', async ({ page }) => {
  await page.goto('http://localhost:3000');
  
  // Scroll to footer
  await page.locator('footer').scrollIntoViewIfNeeded();
  
  // Wait for animation
  await page.waitForTimeout(1500);
  
  // Check headline chars have opacity > 0
  const chars = page.locator('.footer-char');
  const count = await chars.count();
  expect(count).toBeGreaterThan(0);
  
  const firstChar = chars.first();
  const opacity = await firstChar.evaluate(el => window.getComputedStyle(el).opacity);
  expect(parseFloat(opacity)).toBeGreaterThan(0.5);
  
  // Screenshot
  await page.screenshot({ path: 'screenshots/footer-headline-visible.png', fullPage: true });
});
