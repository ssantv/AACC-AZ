export function parseYouTubeId(url) {
  if (!url) return null;
  const patterns = [
    /youtu\.be\/([\w-]{6,})/,
    /youtube\.com\/watch\?(?:.*&)?v=([\w-]{6,})/,
    /youtube\.com\/(?:embed|shorts|live)\/([\w-]{6,})/,
  ];
  for (const pattern of patterns) {
    const match = String(url).match(pattern);
    if (match) return match[1];
  }
  return null;
}
