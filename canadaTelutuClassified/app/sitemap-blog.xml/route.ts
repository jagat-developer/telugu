import { NextResponse } from 'next/server';

export async function GET() {
  const baseUrl = 'https://canadateluguclassifieds.com';

  const blogPosts = [
    { url: '/blog/how-to-find-jobs-in-canada', date: '2026-04-28' },
    { url: '/blog/best-areas-for-telugu-families-in-toronto', date: '2026-04-28' },
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${blogPosts
    .map(
      (post) => `
  <url>
    <loc>${baseUrl}${post.url}</loc>
    <lastmod>${post.date}</lastmod>
  </url>`
    )
    .join('')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate',
    },
  });
}
