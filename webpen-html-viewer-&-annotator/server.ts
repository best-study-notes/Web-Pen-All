import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // 1. API proxy route to load ANY website without CORS or Frame restriction issues
  app.get("/api/proxy", async (req, res) => {
    const targetUrl = req.query.url as string;
    if (!targetUrl) {
      return res.status(400).send("URL parameter is required");
    }

    let urlString = targetUrl.trim();
    if (!/^https?:\/\//i.test(urlString)) {
      urlString = 'https://' + urlString;
    }

    try {
      const response = await fetch(urlString, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
        }
      });

      if (!response.ok) {
        return res.status(response.status).send(`Failed to fetch website (${response.status})`);
      }

      let html = await response.text();

      // Parse the base URL of the website
      const parsedUrl = new URL(urlString);
      
      // Inject <base href="..."> so relative paths (css/images/scripts) load from the actual website domain!
      const baseTag = `<base href="${parsedUrl.origin}${parsedUrl.pathname}" />`;
      
      // Inject safety scripts to prevent frame breaking, handle targets, and capture clicks
      const scriptTag = `
        <script>
          // Prevent iframe breakout
          window.onbeforeunload = function() { return null; };
          window.preventIframeBreakout = true;
          
          // Inject standard style overrides
          const style = document.createElement('style');
          style.innerHTML = 'img { max-width: 100% !important; }';
          document.head.appendChild(style);
          
          // Force links to load inside this iframe frame
          document.addEventListener('DOMContentLoaded', () => {
            document.querySelectorAll('a').forEach(a => {
              if (a.target === '_blank') a.target = '_self';
            });
          });
        </script>
      `;

      // Insert baseTag and scriptTag into HTML head or body
      if (html.includes('<head>')) {
        html = html.replace('<head>', `<head>${baseTag}${scriptTag}`);
      } else if (html.includes('<HEAD>')) {
        html = html.replace('<HEAD>', `<HEAD>${baseTag}${scriptTag}`);
      } else if (html.includes('<html>')) {
        html = html.replace('<html>', `<html><head>${baseTag}${scriptTag}</head>`);
      } else {
        html = baseTag + scriptTag + html;
      }

      // Configure permissive embedding headers
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Content-Security-Policy', "default-src * 'unsafe-inline' 'unsafe-eval' data: blob:; frame-ancestors *");
      res.setHeader('X-Frame-Options', 'ALLOWALL');

      res.send(html);
    } catch (error: any) {
      console.error("Proxy error:", error);
      res.status(500).send(`Error loading website: ${error.message}`);
    }
  });

  // 2. Vite middleware setup for Development/Production running
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
