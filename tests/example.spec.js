const { test, expect } = require('@playwright/test');

test('navigate to rahulshettyacademy.com', async ({ page }) => {
  await page.goto('https://rahulshettyacademy.com/');
  await expect(page).toHaveTitle(/Rahul Shetty Academy/);
});
