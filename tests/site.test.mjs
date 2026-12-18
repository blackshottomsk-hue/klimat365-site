// Run against a local production build with "PORT=3225 node --test tests/site.test.mjs".
import assert from "node:assert/strict";
import test from "node:test";

const local = "http://127.0.0.1:" + (process.env.PORT || "3000");
const domain = "https://klimat365.ru";

async function read(path) {
  const res = await fetch(local + path, { redirect: "manual" });
  assert.equal(res.status, 200, path);
  return res.text();
}

test("all sitemap pages have canonical URLs and internal links resolve", async () => {
  const sitemap = await read("/sitemap.xml");
  const urls = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), m => new URL(m[1]));
  const paths = new Set(urls.map(url => url.pathname));
  assert.ok(paths.has("/kalkulyator"));
  const links = new Set();
  for (const url of urls) {
    assert.equal(url.origin, domain);
    const page = await read(url.pathname);
    const canonical = page.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canonical, url.pathname);
    assert.equal(new URL(canonical).href, url.href);
    for (const [, href] of page.matchAll(/<a\b[^>]*?href="([^"]+)"/g)) {
      const target = new URL(href, url);
      if (target.origin === domain) links.add(target.pathname);
    }
  }
  for (const path of links) if (!paths.has(path)) await read(path);
  console.log(urls.length, "pages,", links.size, "internal destinations");
});

test("installation rates agree on both price tables", async () => {
  for (const path of ["/ceny", "/uslugi/montazh-kondicionerov"]) {
    const rows = (await read(path)).match(/<tr\b.*?<\/tr>/gs);
    for (const [area, price] of [[25, 17000], [35, 19000], [50, 22000], [70, 26000]]) {
      const row = rows.find(text => text.includes("до " + area + " м²"));
      assert.ok(row?.replace(/\s/g, "").includes("от" + price + "₽"), path + " " + area);
    }
  }
});

test("contact form rejects missing consent and invalid phone numbers", async () => {
  for (const data of [{phone: "0000000000", consent: false}, {phone: "123", consent: true},
    {phone: {}, consent: true}, {phone: "not a phone", consent: true}]) {
    const res = await fetch(local + "/api/send-contact", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({name: "", comment: "", ...data}),
    });
    assert.equal(res.status, 400);
  }
});
