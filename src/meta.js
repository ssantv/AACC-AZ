const DEFAULT_TITLE = "ACI Zamora";
const DEFAULT_DESCRIPTION =
  "AciZamora, Asociación de Altas Capacidades Intelectuales en Zamora";
const DEFAULT_IMAGE = "https://www.acizamora.org/logo.png";

function setMeta(name, content, property = false) {
  const selector = property
    ? `meta[property="${name}"]`
    : `meta[name="${name}"]`;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    if (property) el.setAttribute("property", name);
    else el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function setPageMeta({ title, description, image, url }) {
  const finalTitle = title || DEFAULT_TITLE;
  document.title = finalTitle;
  setMeta("description", description || DEFAULT_DESCRIPTION);
  setMeta("og:title", finalTitle, true);
  setMeta("og:description", description || DEFAULT_DESCRIPTION, true);
  setMeta("og:image", image || DEFAULT_IMAGE, true);
  if (url) setMeta("og:url", url, true);
  setMeta("twitter:title", finalTitle);
  setMeta("twitter:description", description || DEFAULT_DESCRIPTION);
  setMeta("twitter:image", image || DEFAULT_IMAGE);
}

export function resetPageMeta() {
  setPageMeta({
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    image: DEFAULT_IMAGE,
    url: "https://www.acizamora.org/",
  });
}