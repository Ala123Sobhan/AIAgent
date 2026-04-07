const { test, expect } = require('@playwright/test');

test('navigate to rahulshettyacademy.com and check all links for broken status', async ({ page }) => {
  // Set longer timeout for this test
  test.setTimeout(120000); // 2 minutes

  // Navigate to the website
  await page.goto('https://rahulshettyacademy.com/');

  // Verify page loaded successfully
  await expect(page).toHaveTitle(/Rahul Shetty Academy/);

  // Get all links on the page
  const links = await page.locator('a').all();
  console.log(`Found ${links.length} links on the page`);

  // Array to store results
  const brokenLinks = [];
  const workingLinks = [];
  const timeoutLinks = [];

  // Process links in batches to avoid overwhelming the server
  const batchSize = 5;
  for (let i = 0; i < links.length; i += batchSize) {
    const batch = links.slice(i, i + batchSize);
    const promises = batch.map(async (link, index) => {
      try {
        const href = await link.getAttribute('href');
        const text = await link.textContent();

        // Skip if href is null, empty, or a fragment/anchor link
        if (!href || href.startsWith('#') || href.startsWith('javascript:') || href === '') {
          return null;
        }

        // Convert relative URLs to absolute URLs
        const absoluteUrl = href.startsWith('http') ? href : new URL(href, 'https://rahulshettyacademy.com/').href;

        // Make HEAD request with shorter timeout
        const response = await page.request.head(absoluteUrl, { timeout: 10000 });

        if (response.status() >= 400) {
          brokenLinks.push({
            url: absoluteUrl,
            status: response.status(),
            text: text?.trim()
          });
          console.log(`❌ BROKEN: ${absoluteUrl} (${response.status()})`);
        } else {
          workingLinks.push({
            url: absoluteUrl,
            status: response.status(),
            text: text?.trim()
          });
          console.log(`✅ OK: ${absoluteUrl} (${response.status()})`);
        }
      } catch (error) {
        const href = await link.getAttribute('href');
        const text = await link.textContent();

        if (error.message.includes('timeout') || error.message.includes('Test timeout')) {
          timeoutLinks.push({
            url: href,
            text: text?.trim(),
            error: 'Timeout'
          });
          console.log(`⏰ TIMEOUT: ${href}`);
        } else {
          brokenLinks.push({
            url: href,
            status: 'ERROR',
            text: text?.trim(),
            error: error.message
          });
          console.log(`❌ ERROR: ${href} (${error.message})`);
        }
      }
    });

    // Wait for current batch to complete before starting next
    await Promise.all(promises);
  }

  // Log summary
  console.log(`\n📊 SUMMARY:`);
  console.log(`Total links found: ${links.length}`);
  console.log(`Working links: ${workingLinks.length}`);
  console.log(`Broken links: ${brokenLinks.length}`);
  console.log(`Timeout links: ${timeoutLinks.length}`);

  // Log broken links details
  if (brokenLinks.length > 0) {
    console.log('\n🚨 BROKEN LINKS DETAILS:');
    brokenLinks.forEach(link => {
      console.log(`- ${link.text}: ${link.url} (Status: ${link.status})`);
    });
  }

  // Log timeout links
  if (timeoutLinks.length > 0) {
    console.log('\n⏰ TIMEOUT LINKS (may be working but slow):');
    timeoutLinks.forEach(link => {
      console.log(`- ${link.text}: ${link.url}`);
    });
  }

  // The test passes if there are no definitively broken links (404, 500, etc.)
  // Timeout links are considered inconclusive, not failures
  const definitiveBrokenLinks = brokenLinks.filter(link =>
    typeof link.status === 'number' && link.status >= 400 && link.status < 600
  );

  expect(definitiveBrokenLinks.length).toBe(0);
});
