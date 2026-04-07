const { chromium } = require('playwright');

async function navigateToCourse() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  try {
    console.log('Navigating to Rahul Shetty Academy...');
    await page.goto('https://rahulshettyacademy.com');

    console.log('Page title:', await page.title());

    // Wait for page to load and find course links
    await page.waitForLoadState();

    // Look for course links - try different selectors
    const courseSelectors = [
      'a[href*="course"]',
      'a[href*="Course"]',
      'a[href*="training"]',
      'a[href*="Training"]',
      'a:has-text("Course")',
      'a:has-text("Training")',
      'a:has-text("Program")'
    ];

    let courseLinks = [];
    for (const selector of courseSelectors) {
      try {
        const links = await page.locator(selector).all();
        if (links.length > 0) {
          courseLinks = links;
          console.log(`Found ${links.length} course links with selector: ${selector}`);
          break;
        }
      } catch (e) {
        // Continue to next selector
      }
    }

    if (courseLinks.length > 0) {
      // Get details of first few courses
      for (let i = 0; i < Math.min(3, courseLinks.length); i++) {
        const text = await courseLinks[i].textContent();
        const href = await courseLinks[i].getAttribute('href');
        console.log(`${i + 1}. Course: ${text?.trim()} -> ${href}`);
      }

      // Click on the first course
      console.log('Clicking on first course...');
      await courseLinks[0].click();

      // Wait for navigation
      await page.waitForLoadState();
      console.log('Navigated to:', await page.url());
      console.log('Course page title:', await page.title());

      // Keep browser open for 10 seconds to see the result
      console.log('Browser will stay open for 10 seconds...');
      await new Promise(resolve => setTimeout(resolve, 10000));
    } else {
      console.log('No course links found. Taking screenshot for debugging...');
      await page.screenshot({ path: 'debug-screenshot.png' });
      console.log('Screenshot saved as debug-screenshot.png');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await browser.close();
  }
}

navigateToCourse();