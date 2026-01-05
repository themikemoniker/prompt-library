export function slugifyTag(value: string) {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length === 0) {
    return `tag-${Math.random().toString(36).slice(2, 7)}`;
  }
  return slug;
}
