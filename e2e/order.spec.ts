import { test, expect } from "@playwright/test";

test("customer can place an order end to end", async ({ page }) => {
  // Home page loads with products
  await page.goto("/");
  await expect(page.locator(".product-card").first()).toBeVisible({ timeout: 15_000 });

  // Click the first in-stock product
  const cards = page.locator(".product-card");
  const count = await cards.count();
  let clicked = false;
  for (let i = 0; i < count; i++) {
    const card = cards.nth(i);
    const soldOut = await card.locator(".sold-out-overlay").count();
    if (soldOut === 0) {
      await card.click();
      clicked = true;
      break;
    }
  }
  expect(clicked).toBe(true);

  // Product page — add to cart
  await expect(page.locator(".product-detail")).toBeVisible({ timeout: 10_000 });
  await page.click("button:has-text('Thêm vào giỏ hàng')");
  await expect(page.locator(".cart-count")).toContainText("1");

  // Go to cart
  await page.click(".site-header__cart");
  await expect(page.locator(".cart-item").first()).toBeVisible();
  await page.click("button:has-text('Tiến hành thanh toán')");

  // Checkout form
  await page.fill("input[type='text']", "Nguyen Van A");
  await page.locator("input[type='tel']").fill("0901234567");
  await page.locator("input[type='email']").fill("test@example.com");
  // address is 4th text input (index 3)
  const inputs = page.locator("input[type='text']");
  await inputs.nth(1).fill("123 Nguyen Hue, Ho Chi Minh");

  await page.click("button:has-text('Đặt hàng')");

  // Confirmation page
  await expect(page.locator(".confirmation__code")).toBeVisible({ timeout: 15_000 });
  const code = await page.locator(".confirmation__code").textContent();
  expect(code).toMatch(/^TO-/);
});
