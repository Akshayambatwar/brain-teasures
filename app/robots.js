export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin", "/admin-login", "/cart"],
    },
    sitemap: "https://brain-teasers.co.in/sitemap.xml",
  };
}
