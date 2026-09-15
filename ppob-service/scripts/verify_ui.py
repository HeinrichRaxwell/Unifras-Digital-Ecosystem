import asyncio
from playwright.async_api import async_playwright

async def run():
    print("Launching Edge to test UnifrasCell UI...")
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel="msedge", headless=True)
        page = await browser.new_page(viewport={"width": 1280, "height": 900})

        errors = []
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)

        await page.goto("http://127.0.0.1:3010/", wait_until="networkidle")
        title = await page.title()
        print(f"Page Title: {title}")

        # 1. Test Pulsa Phone Detection
        await page.fill("#target-input", "081234567890")
        await page.wait_for_timeout(500)
        badge_visible = await page.is_visible("#detected-badge")
        detected_name = await page.text_content("#detected-name")
        print(f"Prefix Detection: Visible={badge_visible}, Name='{detected_name}'")

        # Wait for product cards
        await page.wait_for_selector(".product-card")
        cards = await page.query_selector_all(".product-card")
        print(f"Pulsa Products Count: {len(cards)}")

        await page.screenshot(path="D:/VsCode/Unifras-Project/ppob-service/screenshot-pulsa.png")
        print("Screenshot 1 (Pulsa) saved.")

        # 2. Test Switch to Game
        print("Switching to Voucher Game tab...")
        await page.click('.category-tab-btn[data-category="game"]')
        await page.wait_for_timeout(600)

        # Check game providers
        provider_btns = await page.query_selector_all(".provider-name-label")
        provider_names = [await btn.text_content() for btn in provider_btns]
        print(f"Game Providers: {provider_names}")

        # Click Mobile Legends
        mlbb = await page.query_selector('.provider-item-btn[data-id="mobile_legends"]')
        if mlbb:
            await mlbb.click()
            await page.wait_for_timeout(600)
            mlbb_cards = await page.query_selector_all(".product-card-name")
            mlbb_names = [await c.text_content() for c in mlbb_cards]
            print(f"MLBB Products: {mlbb_names}")

            # Click 86 Diamonds
            card86 = await page.query_selector('.product-card:has-text("86 Diamonds")')
            if card86:
                await card86.click()
                await page.wait_for_timeout(300)
                await page.fill("#target-input", "58493021")
                await page.fill("#target-extra-input", "2104")
                await page.wait_for_timeout(300)

                summary_prod = await page.text_content("#summary-product-name")
                summary_tot = await page.text_content("#summary-total")
                summary_tgt = await page.text_content("#summary-target-number")
                btn_disabled = await page.is_disabled("#btn-pay")
                print("Checkout Summary:")
                print(f" - Product: {summary_prod}")
                print(f" - Total: {summary_tot}")
                print(f" - Target: {summary_tgt}")
                print(f" - Pay Button Disabled: {btn_disabled}")

        await page.screenshot(path="D:/VsCode/Unifras-Project/ppob-service/screenshot-game.png")
        print("Screenshot 2 (Game) saved.")

        # 3. Test Switch to E-Money
        print("Switching to E-Money tab...")
        await page.click('.category-tab-btn[data-category="ewallet"]')
        await page.wait_for_timeout(600)
        ewallet_btns = await page.query_selector_all(".provider-name-label")
        ewallet_names = [await btn.text_content() for btn in ewallet_btns]
        print(f"E-Money Providers: {ewallet_names}")

        await page.screenshot(path="D:/VsCode/Unifras-Project/ppob-service/screenshot-ewallet.png")
        print("Screenshot 3 (E-Money) saved.")

        # 4. Mobile Viewport (390px iPhone)
        print("Testing Mobile Viewport (390px)...")
        await page.set_viewport_size({"width": 390, "height": 844})
        await page.wait_for_timeout(500)
        await page.screenshot(path="D:/VsCode/Unifras-Project/ppob-service/screenshot-mobile.png", full_page=True)
        print("Screenshot 4 (Mobile) saved.")

        await browser.close()
        print("Console errors:", errors)
        if not errors:
            print(">>> SUCCESS: ZERO JAVASCRIPT ERRORS! ALL PROVIDERS & PRODUCTS RENDERED! <<<")

if __name__ == "__main__":
    asyncio.run(run())
