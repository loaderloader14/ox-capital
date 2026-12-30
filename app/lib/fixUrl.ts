// Makes a saved link safe to use in a button. "meet.google.com/abc" becomes "https://meet.google.com/abc".
// Without the https:// the browser treats the link as a page on our own site and shows a 404.
export function fixUrl(v?: string | null): string {
  const t = (v || "").trim();
  if (!t) return "";
  if (/^https?:\/\//i.test(t) || /^(mailto|tel):/i.test(t)) return t;
  return "https://" + t.replace(/^\/+/, "");
}
