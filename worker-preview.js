import html from "./index.html";
import stemFeatures from "./stem-features.js";

const headers = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { ...headers, "Allow": "GET, HEAD" }
      });
    }

    let body;
    let contentType;

    if (url.pathname === "/" || url.pathname === "/index.html") {
      body = html;
      contentType = "text/html; charset=utf-8";
    } else if (url.pathname === "/stem-features.js") {
      body = stemFeatures;
      contentType = "text/javascript; charset=utf-8";
    } else {
      return new Response("Not Found", {
        status: 404,
        headers
      });
    }

    return new Response(request.method === "HEAD" ? null : body, {
      status: 200,
      headers: {
        ...headers,
        "Content-Type": contentType
      }
    });
  }
};
