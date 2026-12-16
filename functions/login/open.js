/* Browser chooser for the company entry page, opened from the BGC file reader (/login/open).
   Holds no shipment data and reads nothing: two links only. To remove it: delete this file and its one line in functions/_middleware.js.
   It lives under /login so that the offline cache (sw.js) never stores it. */
const SITE = "certificate.somooil.gov.iq/ords/f?p=98000:55";
const to = pkg => `intent://${SITE}#Intent;scheme=https;package=${pkg};S.browser_fallback_url=${encodeURIComponent("https://" + SITE)};end`;
const PAGE = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>اختر المتصفح</title>
<style>:root{color-scheme:light dark}*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#08323b;color:#fff;font:17px/1.6 "IBM Plex Sans Arabic",Tahoma,sans-serif;padding:24px}
main{width:100%;max-width:420px;display:grid;gap:14px}h1{font-size:28px;line-height:1.2;margin:0}p{margin:0;color:#b9d9dd;font-size:15px}
a{display:flex;align-items:center;justify-content:center;min-height:60px;border-radius:12px;background:#86dbe3;color:#05252b;font-weight:700;font-size:19px;text-decoration:none}a.o{background:none;color:#fff;border:1px solid #4b7f89;font-size:16px;min-height:50px}a:focus-visible{outline:3px solid #fff;outline-offset:2px}</style></head>
<body><main><h1>افتح موقع الشركة في</h1><a id="c" href="${to("com.android.chrome")}">Chrome</a><a id="e" href="${to("com.microsoft.emmx")}">Microsoft Edge</a><a class="o" href="https://${SITE}">هنا في هذه الصفحة</a><p>البيانات منسوخة. بعد الدخول افتح صفحة الإدخال واضغط الإشارة <bdi>BGC</bdi>.</p><p><bdi>Eng. Mohammed Saeed</bdi></p></main>
<script>if(!/Android/i.test(navigator.userAgent)){document.getElementById("c").remove();document.getElementById("e").remove();}</script></body></html>`;

export const onRequestGet = () => new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", "referrer-policy": "no-referrer" } });
