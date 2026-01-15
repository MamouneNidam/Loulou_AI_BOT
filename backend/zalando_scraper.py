import re
from playwright.async_api import async_playwright

ZALANDO_SEARCH_URL = "https://www.zalando.fr/catalogue/"


def extract_price(price_text: str) -> float | None:
    """Extract numeric price from text like '49,95 €'."""
    if not price_text:
        return None
    cleaned = price_text.replace(" ", "").replace(",", ".").replace("€", "").replace("EUR", "")
    match = re.search(r"(\d+\.?\d*)", cleaned)
    if match:
        return float(match.group(1))
    return None


async def search_zalando(query: str, max_price: int = None, limit: int = 6) -> list[dict]:
    """Search Zalando for products using Playwright."""
    clean_query = query.strip().strip('"\'').strip()
    url = f"{ZALANDO_SEARCH_URL}?q={clean_query.replace(' ', '+')}"


    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(
                headless=True,
                args=['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
            )
            context = await browser.new_context(
                user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
                locale="fr-FR",
                viewport={"width": 1920, "height": 1080},
            )
            page = await context.new_page()

            await page.goto(url, timeout=60000)

            # Accept cookies if popup appears
            try:
                cookie_btn = await page.wait_for_selector("[id*='cookie'] button, [class*='cookie'] button, button[id*='accept']", timeout=3000)
                if cookie_btn:
                    await cookie_btn.click()
            except:
                pass

            # Wait for products
            try:
                await page.wait_for_selector("article", timeout=10000)
            except:
                await page.wait_for_timeout(3000)

            products = []
            articles = await page.query_selector_all("article")

            for article in articles[:limit * 2]:
                try:
                    # Get link
                    link = await article.query_selector("a[href*='/']")
                    if not link:
                        continue

                    href = await link.get_attribute("href") or ""
                    if not href.startswith("http"):
                        href = "https://www.zalando.fr" + href

                    # Get image
                    img = await article.query_selector("img")
                    if not img:
                        continue

                    image_url = await img.get_attribute("src") or await img.get_attribute("data-src") or ""
                    if not image_url or "placeholder" in image_url:
                        continue

                    # Get name from alt or aria-label
                    name = await img.get_attribute("alt") or ""
                    if not name:
                        name_el = await article.query_selector("[class*='name'], [class*='title'], h3, h4")
                        if name_el:
                            name = await name_el.inner_text()
                    name = name or "Article Zalando"

                    # Get price
                    price_el = await article.query_selector("[class*='price'] span, [class*='Price']")
                    price_text = ""
                    if price_el:
                        price_text = await price_el.inner_text()
                    price_value = extract_price(price_text)

                    if not image_url:
                        continue

                    # Filter by max price
                    if max_price and price_value and price_value > max_price:
                        continue

                    products.append({
                        "name": name[:50] + "..." if len(name) > 50 else name,
                        "price": price_text.strip() or "Prix non disponible",
                        "price_value": price_value,
                        "url": href,
                        "image_url": image_url
                    })

                    if len(products) >= limit:
                        break

                except Exception as e:
                    print(f"[Zalando] Erreur parsing: {e}")
                    continue

            await browser.close()
            print(f"[Zalando] Produits retenus: {len(products)}")
            return products

    except Exception as e:
        print(f"[Zalando] Erreur: {e}")
        return []


def format_zalando_results(products: list[dict], query: str) -> str:
    """Format products for chat response."""
    if not products:
        return f"Désolé, j'ai pas trouvé de '{query}' sur Zalando. Essaie avec un autre terme ?"

    result = f"J'ai trouvé ça pour '{query}' sur Zalando :\n\n"

    for i, product in enumerate(products[:3], 1):
        result += f"{i}. {product['name']}\n"
        result += f"   Prix : {product['price']}\n"

    result += "\n👉 Regarde le widget 'Inspirations' pour voir les produits !"

    return result
