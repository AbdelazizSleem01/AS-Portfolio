export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin',
        '/Dashboard',
        '/visits',
        '/contacts',
        '/Subscribe-Page',
        '/pending-questions',
        '/api/',
      ],
    },
    sitemap: 'https://as-portfolio-ten.vercel.app/sitemap.xml',
  };
}
