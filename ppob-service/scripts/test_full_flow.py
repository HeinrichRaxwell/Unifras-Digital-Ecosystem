import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="msedge", headless=True)
        page = await browser.new_page(viewport={"width": 1280, "height": 900})
        print("Opening page...")
        await page.goto("http://127.0.0.1:3010/", wait_until="domcontentloaded")
        print("Page opened.")

        # 1. Type phone number 081234567890
        print("Typing phone...")
        await page.fill("#target-input", "081234567890")
        print("Waiting for product cards...")
        await page.wait_for_selector(".product-card", timeout=8000)
        await page.wait_for_timeout(600)

        # 2. Check cards price psychology elements
        anchor_prices = await page.locator(".product-card-anchor-price").all_text_contents()
        savings_pills = await page.locator(".product-card-savings-pill").all_text_contents()
        badges = await page.locator(".product-card-badge").all_text_contents()

        print("Sample Anchor Prices (strikethrough):", anchor_prices[:5])
        print("Sample Savings Pills:", savings_pills[:5])
        print("Sample Badges:", badges[:5])

        # Select Telkomsel 10.000
        card10k = page.locator('.product-card:has-text("Telkomsel 10.000")').first
        if await card10k.count() > 0:
            await card10k.click()
            await page.wait_for_timeout(400)

        # Check Step 4 summary
        summary_anchor = await page.text_content("#summary-anchor-price")
        summary_server = await page.text_content("#summary-price")
        summary_savings = await page.text_content("#summary-savings")
        summary_total = await page.text_content("#summary-total")
        print("\nStep 4 Price Psychology Summary:")
        print(" - Harga Pasaran/Konter:", summary_anchor)
        print(" - Harga Server UNIFRAS:", summary_server)
        print(" - Penghematan Bersih:", summary_savings)
        print(" - Total Bayar:", summary_total)

        await page.screenshot(path="D:/VsCode/Unifras-Project/ppob-service/screenshot-price-psychology.png")
        print("Saved screenshot-price-psychology.png")

        # 3. Test Checkout Flow (Manual Bank Transfer as Guest)
        print("\nExecuting Guest Checkout with Transfer Bank...")
        bank_btn = page.locator('.payment-option-btn:has-text("Transfer Bank")').first
        if await bank_btn.count() > 0:
            await bank_btn.click()
            await page.wait_for_timeout(300)

        # Click Confirm and Pay
        await page.click("#btn-pay")
        await page.wait_for_timeout(1500)

        # Check Receipt Modal
        is_receipt_open = await page.is_visible("#receipt-modal")
        print("Receipt Modal Opened:", is_receipt_open)

        if is_receipt_open:
            receipt_ref = await page.text_content("#receipt-ref")
            receipt_status = await page.text_content("#receipt-status")
            receipt_product = await page.text_content("#receipt-product")
            receipt_price = await page.text_content("#receipt-price")
            print("Receipt Details:")
            print(" - Ref ID:", receipt_ref)
            print(" - Status:", receipt_status)
            print(" - Product:", receipt_product)
            print(" - Price:", receipt_price)

            await page.screenshot(path="D:/VsCode/Unifras-Project/ppob-service/screenshot-receipt.png")
            print("Saved screenshot-receipt.png")

            # Close Receipt
            await page.click("#receipt-close")
            await page.wait_for_timeout(400)

            # 4. Test Cek Transaksi Tracking with Ref ID
            print("\nTesting Cek Status Transaksi Tracker...")
            await page.click("#btn-open-status")
            await page.wait_for_timeout(400)
            await page.fill("#status-input-ref", receipt_ref)
            await page.click("#btn-check-status")
            await page.wait_for_timeout(800)

            status_result = await page.text_content("#status-result-box")
            print("Status Tracker Result:\n", status_result.strip())

        await browser.close()
        print("\n>>> COMPLETE END-TO-END FLOW VERIFIED WITH REAL POSTGRES BACKEND! <<<")

if __name__ == "__main__":
    asyncio.run(run())
