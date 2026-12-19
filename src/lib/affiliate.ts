// Botões legados também estão gravados dentro do HTML editorial.
export function markAffiliateLinks(html: string) {
  return html.replace(/<a\s[^>]*>/gi, tag => {
    if (!/\shref=["']https?:\/\/(?:[\w-]+\.)*(?:shopee\.com\.br|collshp\.com)\//i.test(tag)) return tag;
    const clean = tag.replace(/\srel=["'][^"']*["']/gi, "");
    return clean.slice(0, -1) + ' rel="sponsored nofollow noreferrer">';
  });
}
