import { expect, test } from "@playwright/test";
import { markAffiliateLinks } from "../src/lib/affiliate";

const base = "http://127.0.0.1:3004";
const site = "https://www.entreluar.com.br";

test("robots e sitemap apresentam páginas públicas canônicas", async ({ request }) => {
  const robots = await request.get(base + "/robots.txt");
  expect(robots.status()).toBe(200);
  expect((await robots.text()).trim().replace(/\n+/g, "\n")).toBe(
    ["User-Agent: *", "Allow: /", "Disallow: /admin/", "Disallow: /api/", "Sitemap: " + site + "/sitemap.xml"].join("\n")
  );
  const xml = await request.get(base + "/sitemap.xml");
  expect(xml.status()).toBe(200);
  const urls = [...(await xml.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  const dates = [...(await xml.text()).matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map(m => m[1]);
  expect(dates.length).toBe(urls.length);
  expect(dates.every(value => Number.isFinite(Date.parse(value)))).toBeTruthy();
  expect(new Set(dates).size).toBeGreaterThan(1);
  expect(urls.every(url => new URL(url).origin === site)).toBe(true);
  expect(new Set(urls).size).toBe(urls.length);
  for (const slug of ["pele-cabelo", "menopausa-bem-estar", "relacoes-desejo", "familia-filhos", "recomecos-liberdade"]) {
    expect(urls).toContain(site + "/temas/" + slug);
  }
  for (const section of ["blog", "resenhas", "vitrine", "pilulas"]) {
    expect(urls.some(url => url.startsWith(site + "/" + section + "/"))).toBeTruthy();
  }
  expect(urls.some(url => /\/blog\/[a-f0-9]{8}-[a-f0-9]{4}-/.test(url))).toBeFalsy();
});

test("canônico e Open Graph apontam ao endereço final com www", async ({ request }) => {
  for (const path of ["/", "/blog", "/vitrine", "/sobre"]) {
    const response = await request.get(base + path);
    expect(response.status()).toBe(200);
    const html = await response.text();
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const openGraph = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1];
    for (const url of [canonical, openGraph]) {
      expect(url).toBeDefined();
      expect(new URL(url!).href).toBe(site + path);
    }
  }
});

test("links de compra no HTML mantêm as fontes editoriais intactas", () => {
  const source = '<a href="https://jornal.usp.br/">Fonte</a>';
  expect(markAffiliateLinks(source)).toBe(source);
  for (const host of ["s.shopee.com.br", "collshp.com"]) {
    const html = markAffiliateLinks('<a href="https://' + host + '/x" rel="noopener">Loja</a>');
    expect(html).toContain('rel="sponsored nofollow noreferrer"');
    expect(markAffiliateLinks(html)).toBe(html);
  }
});

test("a carta preserva a campanha, permite repetir após erro e confirma duplicatas", async ({ page }) => {
  await page.route("**/api/track", route => route.fulfill({ status: 204 }));
  let calls = 0;
  await page.route("**/api/subscribe", async route => {
    expect(route.request().postDataJSON()).toMatchObject({ email: "teste@example.org", utm_source: "instagram", source: "instagram" });
    calls++;
    await route.fulfill(calls === 1 ? { status: 429, json: { error: "Limite" } } : { json: { message: "Já estava na roda." } });
  });
  await page.goto(base + "/?utm_source=instagram");
  const section = page.locator('[aria-labelledby="weekly-letter-title"]');
  await section.getByPlaceholder("Seu melhor email").fill("teste@example.org");
  await section.getByText("Quero receber").click();
  await expect(section.getByRole("alert")).toBeVisible();
  await section.getByText("Quero receber").click();
  await expect(section.getByRole("status")).toHaveText("Já estava na roda.");
});
