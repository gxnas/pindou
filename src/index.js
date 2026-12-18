/**
 * 拼豆图纸生成器 · Cloudflare Workers 入口
 *
 * 静态文件交给 Workers Assets（env.ASSETS）处理；
 * Worker 本身只做两件事：
 *   1. 给所有响应补充安全响应头
 *   2. 无扩展名的路径未命中时回退到首页，避免深层链接 404
 *
 * 图像上传、配色计算全部在浏览器本地完成，Worker 不接收用户图片。
 */

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
};

// 带点号且后缀像文件扩展名的路径不做首页回退
const LOOKS_LIKE_FILE = /\.[a-z0-9]{1,8}$/i;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    let response = await env.ASSETS.fetch(request);

    if (response.status === 404 && !LOOKS_LIKE_FILE.test(url.pathname)) {
      response = await env.ASSETS.fetch(new URL('/index.html', request.url));
    }

    const headers = new Headers(response.headers);
    for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
      headers.set(key, value);
    }
    if (url.pathname === '/' || url.pathname === '/index.html') {
      headers.set('Cache-Control', 'public, max-age=3600');
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
