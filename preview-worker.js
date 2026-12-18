export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    const contentType = response.headers.get("content-type") || "";

    if (request.method !== "GET" || !contentType.includes("text/html")) {
      return response;
    }

    const html = await response.text();
    const keyPattern = /const SUPABASE_KEY\s*=\s*"sb_publishable_[^"]+";/;
    if (!keyPattern.test(html)) {
      return new Response("Preview blocked: production data access could not be disabled safely.", {
        status: 503,
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }
      });
    }

    const safeHtml = html
      .replace(keyPattern, 'const SUPABASE_KEY="";')
      .replace('<input id="email" type="text"', '<input id="email" type="text" disabled')
      .replace('<input id="password" type="password"', '<input id="password" type="password" disabled')
      .replace(
        '<button type="submit" id="loginButton">Đăng nhập</button>',
        '<button type="submit" id="loginButton" disabled>Đăng nhập (Preview)</button>'
      )
      .replace(
        "Website đang chờ cấu hình thông tin kết nối Supabase.",
        "Bản Preview chỉ dùng để kiểm tra giao diện; đăng nhập và kết nối dữ liệu thật đã được tắt."
      );

    const headers = new Headers(response.headers);
    headers.set("cache-control", "no-store");
    return new Response(safeHtml, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  }
};
