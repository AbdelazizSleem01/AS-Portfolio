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
    sitemap: 'https://abdelaziz-sleem.vercel.app/sitemap.xml',
  };
}
