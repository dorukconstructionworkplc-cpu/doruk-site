import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs'; import crypto from 'node:crypto'; import { DatabaseSync } from 'node:sqlite';
fs.copyFileSync('functions/api/[[path]].js', process.env.TMPDIR+'/api.mjs'); const { onRequest } = await import(process.env.TMPDIR+'/api.mjs');
test('payment, email, duplicates, verification', async () => {
  const sql = new DatabaseSync(':memory:'); sql.exec(fs.readFileSync('schema.sql','utf8'));
  const DB = { prepare: q => ({ bind: (...a) => ({ first: async () => sql.prepare(q).get(...a), run: async () => sql.prepare(q).run(...a) }) }) };
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const env = { DB, TELEBIRR_ENABLED: 'true', BASE_URL: 'https://t', WEB_URL: 'https://w?', FABRIC_APP_ID: 'a', APP_SECRET: 'b', MERCHANT_APP_ID: 'c', MERCHANT_CODE: 'd', SITE_URL: 'https://s', PRIVATE_KEY: privateKey.export({ type: 'pkcs8', format: 'pem' }) };
  let answer = {};
  globalThis.fetch = async (url, o) => {
    const b = JSON.parse(o.body);
    if (url.endsWith('token')) return Response.json({ token: 'T' });
    const flat = { ...b, ...b.biz_content }; const text = Object.keys(flat).filter(k => !['sign','sign_type','biz_content'].includes(k)).sort().map(k => k+'='+flat[k]).join('&');
    assert(crypto.verify('sha256', Buffer.from(text), { key: publicKey, padding: crypto.constants.RSA_PKCS1_PSS_PADDING, saltLength: 32 }, Buffer.from(b.sign, 'base64')));
    return Response.json({ biz_content: url.endsWith('preOrder') ? { prepay_id: 'P' } : answer });
  };
  const req = (p, init, e = env) => onRequest({ request: new Request('https://s' + p, init), env: e });
  const buy = (phone, email = 'a@example.com') => req('/api/orders', { method: 'POST', body: JSON.stringify({ phone, email }) });
  assert.equal((await req('/api/orders', { method: 'POST' }, {})).status, 503);
  assert.equal((await buy('+251911000009', 'not-an-email')).status, 400);
  assert.equal((await buy('+251911000009', '')).status, 400);
  const a = await (await buy('+251911000001', ' Buyer@Example.COM ')).json();
  assert.match(a.checkoutUrl, /^https:\/\/w\?appid=c&merch_code=d&nonce_str=\w{32}&prepay_id=P&timestamp=\d+&sign=[^&%]+&sign_type=SHA256WithRSA&version=1\.0&trade_type=Checkout$/); // demo format, raw sign
  assert.equal(sql.prepare('SELECT email FROM orders WHERE id=?').get(a.id).email, 'buyer@example.com');
  assert.equal((await buy('+251911000001')).status, 409);
  const st = (o, s = o.secret) => req(`/api/orders/${o.id}`, { headers: { 'x-order-secret': s } });
  const status = async o => (await (await st(o)).json()).status;
  const ok = id => ({ order_status: 'PAY_SUCCESS', merch_order_id: id, total_amount: '500.00', trans_currency: 'ETB', trans_id: 'T1' });
  assert.equal(await status(a), 'pending');
  answer = { ...ok(a.id), total_amount: '5' }; assert.equal(await status(a), 'pending'); // wrong amount
  answer = { ...ok(a.id), order_status: 'PAY_FAILED' }; assert.equal(await status(a), 'pending'); // failed payment
  answer = ok(a.id); assert.equal((await st(a, 'bad')).status, 404); assert.equal(await status(a), 'paid');
  assert.equal(sql.prepare('SELECT tx FROM orders WHERE id=?').get(a.id).tx, 'T1');
  const b = await (await buy('+251911000002')).json();
  answer = ok(b.id); assert.equal((await st(b)).status, 500); // reused transaction rejected
});
