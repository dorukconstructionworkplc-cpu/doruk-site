// Token, preOrder and signing follow Telebirr's ET_DEMO_NODE.
// Checked against C2B_WebCheckoutDemo: token, preOrder fields, trade_type "Checkout", signing and checkout URL match it.
// queryOrder (not in the demo) verified in the sandbox: path and method name work; an unpaid order returns
// biz_content {merch_order_id, order_status:'WAIT_PAY', trans_currency:'ETB', total_amount:'500.00', trans_id:''}.
// STILL UNVERIFIED: the paid response (order_status 'PAY_SUCCESS'? which field holds the transaction id?).
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const nonce = () => crypto.randomUUID().replace(/-/g, '').toUpperCase();
const now = () => String(Math.floor(Date.now() / 1000));
const ready = e => e.TELEBIRR_ENABLED === 'true' && e.DB && ['BASE_URL','WEB_URL','FABRIC_APP_ID','APP_SECRET','MERCHANT_APP_ID','MERCHANT_CODE','PRIVATE_KEY','SITE_URL'].every(k => e[k]);
async function sign(obj, pem) {
  const flat = { ...obj, ...obj.biz_content };
  const text = Object.keys(flat).filter(k => !['sign','sign_type','biz_content'].includes(k)).sort().map(k => k + '=' + flat[k]).join('&');
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----|\\n|\s/g, '')), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSA-PSS', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'RSA-PSS', saltLength: 32 }, key, new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}
async function post(env, path, body, token) {
  const r = await fetch(env.BASE_URL + path, { method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json', 'X-APP-Key': env.FABRIC_APP_ID, ...(token && { Authorization: token }) } });
  if (!r.ok) throw Error('Telebirr HTTP ' + r.status);
  return r.json();
}
async function call(env, path, method, biz) {
  const { token } = await post(env, '/payment/v1/token', { appSecret: env.APP_SECRET });
  const req = { timestamp: now(), nonce_str: nonce(), method, version: '1.0', biz_content: { appid: env.MERCHANT_APP_ID, merch_code: env.MERCHANT_CODE, ...biz } };
  req.sign = await sign(req, env.PRIVATE_KEY); req.sign_type = 'SHA256WithRSA';
  return (await post(env, '/payment/v1/merchant/' + path, req, token)).biz_content || {};
}
async function checkout(env, id) {
  const { prepay_id } = await call(env, 'preOrder', 'payment.preorder', { trade_type: 'Checkout', merch_order_id: id, title: 'RGG package access', total_amount: '500', trans_currency: 'ETB', timeout_express: '120m', notify_url: env.SITE_URL + '/api/notify' }); // same fields as the official demo
  if (!prepay_id) throw Error('No prepay_id');
  const m = { appid: env.MERCHANT_APP_ID, merch_code: env.MERCHANT_CODE, nonce_str: nonce(), prepay_id, timestamp: now() };
  // Built raw, in the demo's order: its createCheckoutUrl does not percent-encode the signature.
  return env.WEB_URL + ['appid=' + m.appid, 'merch_code=' + m.merch_code, 'nonce_str=' + m.nonce_str, 'prepay_id=' + m.prepay_id, 'timestamp=' + m.timestamp, 'sign=' + await sign(m, env.PRIVATE_KEY), 'sign_type=SHA256WithRSA', 'version=1.0', 'trade_type=Checkout'].join('&');
}
// Only Telebirr's server-side answer can mark an order paid.
async function settle(env, o) {
  if (o.status === 'paid') return 'paid';
  const v = await call(env, 'queryOrder', 'payment.queryorder', { merch_order_id: o.id });
  if (v.order_status !== 'WAIT_PAY') console.log('QO', JSON.stringify(v));
  const tx = v.trans_id || v.payment_order_id;
  if (v.order_status !== 'PAY_SUCCESS' || v.merch_order_id !== o.id || Number(v.total_amount) !== 500 || v.trans_currency !== 'ETB' || !tx) return o.status;
  await env.DB.prepare("UPDATE orders SET status='paid', tx=? WHERE id=?").bind(tx, o.id).run();
  return 'paid';
}
export async function onRequest({ request, env }) {
  const path = new URL(request.url).pathname, unavailable = () => json({ error: 'Online payment is not available yet. Please contact us.' }, 503);
  try {
    if (!ready(env)) return unavailable();
    const find = id => env.DB.prepare('SELECT * FROM orders WHERE id=?').bind(id).first();
    if (path === '/api/notify' && request.method === 'POST') {
      const b = await request.json(), o = await find(String((b.data || b).merch_order_id));
      if (o) await settle(env, o); // body is only a hint
      return json({ success: true });
    }
    if (path === '/api/orders' && request.method === 'POST') {
      const { phone, email: rawEmail } = await request.json().catch(() => ({})), email = String(rawEmail || '').trim().toLowerCase();
      if (!/^\+251[79]\d{8}$/.test(phone)) return json({ error: 'Enter a number like +2519XXXXXXXX.' }, 400);
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: 'Enter a valid email address.' }, 400);
      await env.DB.prepare("UPDATE orders SET status='expired' WHERE phone=? AND status='pending' AND created<?").bind(phone, Date.now() - 72e5).run();
      const id = nonce(), secret = nonce() + nonce();
      try { await env.DB.prepare("INSERT INTO orders (id,secret,phone,email,status,created) VALUES (?,?,?,?,'pending',?)").bind(id, secret, phone, email, Date.now()).run(); }
      catch { return json({ error: 'This number already has a payment. Use the same browser, or contact us.' }, 409); }
      try { return json({ id, secret, checkoutUrl: await checkout(env, id) }, 201); }
      catch (e) { await env.DB.prepare('DELETE FROM orders WHERE id=?').bind(id).run(); throw e; }
    }
    const m = path.match(/^\/api\/orders\/(\w+)$/);
    if (!m || request.method !== 'GET') return json({ error: 'Not found' }, 404);
    const o = await find(m[1]);
    if (!o || request.headers.get('x-order-secret') !== o.secret) return json({ error: 'Order not found.' }, 404);
    return json({ status: await settle(env, o) });
  } catch (e) { console.error(e.message); return json({ error: 'Something went wrong. Do not pay again; contact us.', debug: String(e.message) }, 500); }
}
