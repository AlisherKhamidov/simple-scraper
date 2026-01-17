export function normalize(url, data) {
  return {
    url,
    title: data.title?.trim() || null,
    description: data.description?.trim() || null,
    scraped_at: new Date(),
  };
}
