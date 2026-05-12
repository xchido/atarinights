import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Allow known social media and search crawlers through immediately
  // (prevents 403 from any downstream bot-filtering/rate-limiting middleware)
  const ALLOWED_CRAWLERS = [
    'facebookexternalhit',
    'Twitterbot',
    'LinkedInBot',
    'Slackbot',
    'WhatsApp',
    'Googlebot',
    'bingbot',
    'DuckDuckBot',
    'Applebot',
    'PinterestBot',
  ];

  app.use((req, res, next) => {
    const ua = req.headers['user-agent'] || '';
    const isCrawler = ALLOWED_CRAWLERS.some(bot => ua.includes(bot));
    if (isCrawler) {
      // Skip all bot-filtering/rate-limiting for known crawlers
      return next();
    }
    next();
  });

  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app);
  registerOAuthRoutes(app);

  // Sitemap.xml — dynamically generated from all routes, venues, and blog posts
  app.get('/sitemap.xml', async (_req, res) => {
    try {
      const { getSitemapVenues } = await import('../db');
      const { getSitemapBlogPosts } = await import('../../shared/blogData');
      const venueRows = await getSitemapVenues();
      const blogPosts = getSitemapBlogPosts();
      const baseUrl = 'https://atarinights.com';
      const today = new Date().toISOString().split('T')[0];

      // Static pages — all public routes
      const staticPages = [
        { loc: '/', priority: '1.0', changefreq: 'weekly' },
        { loc: '/browse', priority: '0.9', changefreq: 'weekly' },
        { loc: '/events', priority: '0.8', changefreq: 'weekly' },
        { loc: '/blog', priority: '0.8', changefreq: 'weekly' },
        { loc: '/submit', priority: '0.6', changefreq: 'monthly' },
        { loc: '/submit-event', priority: '0.6', changefreq: 'monthly' },
        { loc: '/about', priority: '0.5', changefreq: 'monthly' },
        { loc: '/privacy', priority: '0.3', changefreq: 'yearly' },
        { loc: '/contact', priority: '0.4', changefreq: 'yearly' },
      ];

      let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
      xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

      // Static pages
      for (const page of staticPages) {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}${page.loc}</loc>\n`;
        xml += `    <lastmod>${today}</lastmod>\n`;
        xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
        xml += `    <priority>${page.priority}</priority>\n`;
        xml += `  </url>\n`;
      }

      // Dynamic venue pages
      for (const venue of venueRows) {
        const lastmod = venue.updatedAt ? venue.updatedAt.toISOString().split('T')[0] : today;
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/venue/${venue.slug}</loc>\n`;
        xml += `    <lastmod>${lastmod}</lastmod>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.8</priority>\n`;
        xml += `  </url>\n`;
      }

      // Dynamic blog post pages
      for (const post of blogPosts) {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/blog/${post.slug}</loc>\n`;
        xml += `    <lastmod>${post.date}</lastmod>\n`;
        xml += `    <changefreq>monthly</changefreq>\n`;
        xml += `    <priority>0.7</priority>\n`;
        xml += `  </url>\n`;
      }

      xml += `</urlset>`;

      res.set('Content-Type', 'application/xml');
      res.set('Cache-Control', 'public, max-age=3600'); // cache for 1 hour
      res.send(xml);
    } catch (err) {
      console.error('[Sitemap] Error generating sitemap:', err);
      res.status(500).send('Error generating sitemap');
    }
  });
  // OG Image generation API
  app.get('/api/og/blog/:slug', async (req, res) => {
    try {
      const { handleOgImageRequest } = await import('../ogImage');
      const result = await handleOgImageRequest(req.params.slug);
      if (result.redirect) {
        res.redirect(result.status, result.redirect);
      } else {
        res.status(result.status).json({ error: result.error });
      }
    } catch (err) {
      console.error('[OG Image API] Error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Admin endpoint to trigger OG image pre-generation
  app.post('/api/og/generate-all', async (req, res) => {
    try {
      const { preGenerateAllOgImages } = await import('../ogImage');
      // Run in background, don't block the response
      preGenerateAllOgImages().catch(err => console.error('[OG Image] Pre-gen error:', err));
      res.json({ message: 'OG image generation started in background' });
    } catch (err) {
      console.error('[OG Image API] Error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
