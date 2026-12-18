import { createClient } from "@sanity/client";
import fs from "node:fs";
import path from "node:path";

const client = createClient({
  projectId: "322gfyp6",
  dataset: "production",
  apiVersion: "2026-09-29",
  perspective: "published",
  useCdn: false,
});

const BASE_URL = "https://www.acizamora.org";
const DEFAULT_IMAGE = `${BASE_URL}/logo.png`;

const distDir = path.resolve("dist");
const baseHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf8");

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function injectMeta(html, { title, description, image, url }) {
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  const img = escapeHtml(image);
  const u = escapeHtml(url);

  let out = html.replace(/<title>.*?<\/title>/s, `<title>${t}</title>`);
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/s,
    `<meta name="description" content="${d}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/s,
    `<meta property="og:title" content="${t}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/s,
    `<meta property="og:description" content="${d}" />`
  );
  out = out.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/s,
    `<meta property="og:image" content="${img}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/s,
    `<meta property="og:url" content="${u}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/s,
    `<meta name="twitter:title" content="${t}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/s,
    `<meta name="twitter:description" content="${d}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/s,
    `<meta name="twitter:image" content="${img}" />`
  );
  return out;
}

async function main() {
  const publications = await client.fetch(
    `*[_type == "publication" && defined(slug.current)]{
      "slug": slug.current,
      title,
      summary,
      "cover": cover{ "url": asset->url },
      interviewee,
      series,
      kind
    }`
  );

  const testimonials = await client.fetch(
    `*[_type == "testimonial" && defined(slug.current)]{
      "slug": slug.current,
      quote
    }`
  );

  for (const pub of publications) {
    const title =
      pub.series === "cafe" && pub.interviewee
        ? `Tomando un café con ${pub.interviewee}`
        : pub.title;
    const description = pub.summary || "";
    const image = pub.cover?.url
      ? pub.cover.url.includes("cdn.sanity.io")
        ? `${pub.cover.url}?w=1200&h=630&fit=crop&fm=jpg&q=80`
        : pub.cover.url.startsWith("/")
          ? `${BASE_URL}${pub.cover.url}`
          : pub.cover.url
      : pub.series === "cafe"
        ? `${BASE_URL}/cafe_con.jpg`
        : DEFAULT_IMAGE;
    const url = `${BASE_URL}/noticias/${pub.slug}/`;
    const html = injectMeta(baseHtml, { title, description, image, url });

    const dir = path.join(distDir, "noticias", pub.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
  }

  for (const t of testimonials) {
    const title = "Testimonio anónimo";
    const description = t.quote || "";
    const url = `${BASE_URL}/testimonios/${t.slug}/`;
    const html = injectMeta(baseHtml, { title, description, image: DEFAULT_IMAGE, url });

    const dir = path.join(distDir, "testimonios", t.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), html);
  }

  console.log(
    `Prerendered ${publications.length} publications and ${testimonials.length} testimonials.`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});