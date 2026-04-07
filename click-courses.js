const { chromium } = require('playwright');

async function navigateAndClickCourses() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  try {
    console.log('Navigating to Rahul Shetty Academy...');
    await page.goto('https://rahulshettyacademy.com');

    console.log('Page loaded. Title:', await page.title());

    // Look for "Courses" link/button
    const coursesLink = page.locator('text=Courses').first();
    const coursesVisible = await coursesLink.isVisible();

    if (coursesVisible) {
      console.log('Found Courses link, clicking...');
      await coursesLink.click();
      await page.waitForLoadState();
      console.log('Navigated to:', await page.url());
      console.log('Page title:', await page.title());
    } else {
      console.log('Courses link not found, looking for alternatives...');
      // Try other selectors
      const altSelectors = [
        'a[href*="courses"]',
        'a[href*="Courses"]',
        '[data-testid*="course"]',
        'button:has-text("Courses")'
      ];

      for (const selector of altSelectors) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            console.log(`Found element with selector: ${selector}`);
            await element.click();
            await page.waitForLoadState();
            console.log('Clicked and navigated to:', await page.url());
            break;
          }
        } catch (e) {
          // Continue
        }
      }
    }

    // Keep browser open for viewing
    console.log('Browser open for 15 seconds...');
    await new Promise(resolve => setTimeout(resolve, 15000));

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await browser.close();
    console.log('Browser closed.');
  }
}

navigateAndClickCourses();