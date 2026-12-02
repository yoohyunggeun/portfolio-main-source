// Only local work-list URLs and known query fields can be used for navigation.
export function workListReturn(value: string | string[] | undefined, recordId: number) {
  const fallbackPage = Math.max(1, Math.ceil(recordId / 6));
  const fallback = fallbackPage === 1 ? "/work/all" : `/work/all?page=${fallbackPage}`;
  if (typeof value !== "string" || value.length > 1200) return fallback;
  try {
    const url = new URL(value, "https://work-list.invalid");
    if (!value.startsWith("/work/all") || url.origin !== "https://work-list.invalid" || url.pathname !== "/work/all") return fallback;
    const params = new URLSearchParams();
    const q = url.searchParams.get("q")?.trim().slice(0, 100);
    const type = url.searchParams.get("type");
    const page = url.searchParams.get("page");
    if (q) params.set("q", q);
    if (type && ["dev", "build", "security", "report", "support"].includes(type)) params.set("type", type);
    if (page && /^\d{1,4}$/.test(page) && Number(page) > 1) params.set("page", String(Number(page)));
    return params.size ? `/work/all?${params}` : "/work/all";
  } catch { return fallback; }
}
