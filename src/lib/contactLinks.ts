export function normalizeBangladeshPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (/^01\d{9}$/.test(digits)) return `880${digits.slice(1)}`;
  if (/^8801\d{9}$/.test(digits)) return digits;
  if (/^1\d{9}$/.test(digits)) return `880${digits}`;
  return "";
}

export function buildPhoneHref(phone: string) {
  const digits = normalizeBangladeshPhone(phone);
  return digits ? `tel:+${digits}` : "";
}

export function buildWhatsAppHref(phone: string, message: string) {
  const digits = normalizeBangladeshPhone(phone);
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(message)}` : "";
}

export function buildMessengerHref(profile: string) {
  const value = profile.trim().replace(/^@/, "");
  if (!value) return "";
  if (/^\d+$/.test(value)) return `https://m.me/${value}`;

  const looksLikeUrl = /^[a-z][a-z\d+.-]*:\/\//i.test(value) || value.includes("/") || value.startsWith("www.");
  if (!looksLikeUrl && /^[a-z\d.]+$/i.test(value)) return `https://m.me/${value}`;

  try {
    const url = new URL(value.includes("://") ? value : `https://${value}`);
    const host = url.hostname.toLowerCase();
    if (host !== "facebook.com" && !host.endsWith(".facebook.com")) return "";

    if (url.pathname.toLowerCase().endsWith("/profile.php") || url.pathname.toLowerCase() === "/profile.php") {
      const id = url.searchParams.get("id");
      return id && /^\d+$/.test(id) ? `https://m.me/${id}` : "";
    }

    const username = url.pathname.split("/").filter(Boolean)[0];
    return username && /^[a-z\d.]+$/i.test(username) ? `https://m.me/${username}` : "";
  } catch {
    return "";
  }
}
