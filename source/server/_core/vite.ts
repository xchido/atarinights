import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";
import { injectMetaTags } from "./metaTags";

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );

      // Inject dynamic OG/Twitter meta tags based on the URL
      template = await injectMetaTags(template, url);

      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

/**
 * Serve the SPA in production mode.
 *
 * IMPORTANT: The deployment platform may serve the built index.html directly
 * for SPA fallback, bypassing the Express catch-all. To ensure dynamic meta
 * tags work, we register EXPLICIT routes for every page type BEFORE
 * express.static. These routes read index.html, inject meta tags, and return
 * the modified HTML. The platform routes these to Express because they match
 * explicit route patterns.
 */
export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  const indexPath = path.resolve(distPath, "index.html");

  /**
   * Helper: read index.html, inject meta tags for the given URL, and send.
   */
  async function serveWithMetaTags(urlPath: string, res: express.Response) {
    try {
      let html = await fs.promises.readFile(indexPath, "utf-8");
      html = await injectMetaTags(html, urlPath);
      res.status(200).set({ "Content-Type": "text/html" }).end(html);
    } catch (err) {
      console.error("[serveStatic] Error injecting meta tags:", err);
      res.sendFile(indexPath);
    }
  }

  // ── Explicit page routes (registered BEFORE express.static) ──
  // These ensure the deployment platform routes page requests through Express
  // so we can inject dynamic meta tags, JSON-LD, and noscript content.

  // Blog post pages: /blog/:slug
  app.get("/blog/:slug", (req, res) => {
    serveWithMetaTags(`/blog/${req.params.slug}`, res);
  });

  // Blog listing page: /blog
  app.get("/blog", (_req, res) => {
    serveWithMetaTags("/blog", res);
  });

  // Venue detail pages: /venue/:slug
  app.get("/venue/:slug", (req, res) => {
    serveWithMetaTags(`/venue/${req.params.slug}`, res);
  });

  // Events listing page: /events
  app.get("/events", (_req, res) => {
    serveWithMetaTags("/events", res);
  });

  // Browse/directory page: /browse
  app.get("/browse", (_req, res) => {
    serveWithMetaTags("/browse", res);
  });

  // About page: /about
  app.get("/about", (_req, res) => {
    serveWithMetaTags("/about", res);
  });

  // Homepage: /
  app.get("/", (_req, res) => {
    serveWithMetaTags("/", res);
  });

  // Submit pages
  app.get("/submit", (_req, res) => {
    serveWithMetaTags("/submit", res);
  });

  app.get("/submit-event", (_req, res) => {
    serveWithMetaTags("/submit-event", res);
  });

  // Privacy page
  app.get("/privacy", (_req, res) => {
    serveWithMetaTags("/privacy", res);
  });

  // Contact page
  app.get("/contact", (_req, res) => {
    serveWithMetaTags("/contact", res);
  });

  // ── Static assets (JS, CSS, images, etc.) ──
  app.use(express.static(distPath));

  // ── Catch-all fallback for any other routes ──
  app.use("*", async (_req, res) => {
    serveWithMetaTags(_req.originalUrl, res);
  });
}
