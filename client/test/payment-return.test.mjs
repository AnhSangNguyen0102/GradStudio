// From the repo root: node --test client/test/payment-return.test.mjs
// For a rebuilt client/dist: node client/test/payment-return.test.mjs --preview
// Set CHROME_PATH if Chrome/Chromium is installed elsewhere.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer, preview } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const production = process.argv.includes('--preview');
const browser =
  process.env.CHROME_PATH ||
  {
    win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  }[process.platform] ||
  'chromium';

const callback = '/thanh-toan/ket-qua';
const list = '/lich-chup-cua-toi';
const cases = [
  ['deposit', list, 'Thanh toán thành công'],
  ['detail', list + '/GS-1021', 'Thanh toán thành công'],
  ['remainder', '/bookings/GS-1021/gallery', 'Thanh toán 70% còn lại thành công'],
  ['cancel', list, 'Đã hủy thanh toán'],
  ['invalid', callback, 'Chữ ký thanh toán không hợp lệ'],
  ['conflict', callback, 'Khung giờ vừa được đặt trước'],
  ['error', callback, 'Không thể xác nhận thanh toán'],
  ['missing', callback, 'Thiếu thông tin giao dịch'],
  ['leave', list, 'Lịch chụp của tôi'],
];

// Runs before the real app in a fresh page for each case. Only the API is simulated.
async function checkPage(name, expectedPath, notice) {
  const user = { id: 'u-customer2', name: 'Minh', role: 'customer' };
  localStorage.setItem('gradstudio_auth', JSON.stringify({ token: 'demo', user }));
  const requests = [];
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const json = (body, status = 200) => Response.json(body, { status });
  const send = window.fetch.bind(window);
  const payment = {
    bookingId: 'GS-1021',
    phase: name === 'remainder' ? 'remainder' : 'deposit',
    amount: name === 'remainder' ? 483000 : 207000,
    status: name === 'cancel' ? 'cancelled' : 'succeeded',
  };

  let resume;
  let listRequested = false;
  const pending = new Promise((resolve) => {
    resume = resolve;
  });
  window.fetch = async (url, options) => {
    const path = new URL(url, location.href).pathname;
    if (!path.startsWith('/api/')) return send(url, options);
    if (path === '/api/auth/me') return json({ user });
    if (path === '/api/payments/vnpay-return') {
      requests.push({ method: options.method, body: JSON.parse(options.body) });
      // Let StrictMode replay the effect before the server answers.
      await pending;
      if (name === 'invalid') return json({ error: { code: 'INVALID_SIGNATURE' } }, 400);
      if (name === 'conflict') return json({ error: { code: 'SLOT_CONFLICT' } }, 409);
      if (name === 'error') return json({ error: { code: 'SERVER_ERROR' } }, 500);
      const flag = name === 'cancel' ? 'cancelled' : 'success';
      return json({ redirectUrl: expectedPath + '?payment=' + flag + '&paymentId=test' });
    }
    if (path === '/api/payments/test') return json({ payment });
    if (path.endsWith('/photos'))
      return json({
        bookingId: payment.bookingId,
        photos: [],
        bookingStatus: 'BOOKED',
        paymentStatus: 'FULLY_PAID',
      });
    if (path === '/api/bookings/GS-1021')
      return json({
        booking: {
          id: payment.bookingId,
          date: '2026-10-24',
          status: 'BOOKED',
          paymentStatus: 'DEPOSIT_PAID',
        },
      });
    if (path === '/api/bookings') {
      listRequested = true;
      return json({ bookings: [] });
    }
    if (path === '/api/reminders') return json({ reminders: [] });
    return json({}, 404);
  };

  async function until(condition) {
    const deadline = performance.now() + 5000;
    while (!condition()) {
      if (performance.now() > deadline) throw Error('Timed out');
      await sleep(25);
    }
  }

  let failure;
  try {
    if (name !== 'missing') await until(() => requests.length > 0);
    if (name === 'leave') {
      document.querySelector('a[href="/lich-chup-cua-toi"]').click();
      // The URL changes before React unmounts the old page and runs cleanup.
      await until(() => listRequested && location.pathname === expectedPath);
    }
    resume();
    await until(
      () => location.pathname === expectedPath && document.body?.innerText.includes(notice),
    );
    // A late response must not take the customer back to the payment result.
    if (name === 'leave') {
      await sleep(200);
      if (location.search || location.pathname !== expectedPath) throw Error('Late redirect');
    }
  } catch (err) {
    failure = err.message + ' at ' + location.pathname + '\n' + document.body?.innerText;
  }
  await send('/__result', { method: 'POST', body: JSON.stringify({ requests, failure }) });
}

test('VNPay return in ' + (production ? 'preview' : 'StrictMode'), async (t) => {
  const html = await readFile(root + (production ? 'dist/index.html' : 'index.html'), 'utf8');
  let current, report;
  function setup(server) {
    server.middlewares.use(async (req, res, next) => {
      const path = req.url.split('?')[0];
      if (path === '/__result') {
        let body = '';
        for await (const chunk of req) body += chunk;
        res.end();
        report(JSON.parse(body));
        return;
      }
      // No test request may reach the development API proxy.
      if (path.startsWith('/api/')) return res.writeHead(503).end();
      if (path !== callback) return next();
      const page = production ? html : await server.transformIndexHtml(req.url, html);
      const script =
        '<script>(' + checkPage.toString() + ')(...' + JSON.stringify(current) + ')</script>';
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(page.replace('<head>', '<head>' + script));
    });
  }

  const options = { host: '127.0.0.1', port: 0 };
  const config = {
    root,
    cacheDir: 'node_modules/.vite-payment-return',
    server: options,
    preview: options,
    plugins: [{ name: 'payment-fixtures', configureServer: setup, configurePreviewServer: setup }],
  };
  const server = production ? await preview(config) : await createServer(config);
  t.after(() => server.close());
  if (!production) await server.listen();
  const base = 'http://127.0.0.1:' + server.httpServer.address().port;

  for (const scenario of cases) {
    const [name] = scenario;
    if (t.signal.aborted) break;
    await t.test(name, { timeout: 15000 }, async (subtest) => {
      current = scenario;
      const params = {
        vnp_TxnRef: name,
        vnp_Amount: name === 'remainder' ? '48300000' : '20700000',
      };
      const query = new URLSearchParams(name === 'missing' ? {} : params);
      query.set('ignored', '1');
      const result = new Promise((resolve, reject) => {
        report = resolve;
        const chrome = spawn(
          browser,
          [
            '--headless',
            '--incognito',
            '--disable-background-networking',
            '--no-first-run',
            base + callback + '?' + query,
          ],
          { windowsHide: true, stdio: 'ignore' },
        );
        subtest.after(() => chrome.kill());
        chrome.once('error', reject);
        chrome.once('exit', (code) => reject(Error('Chrome exited before reporting: ' + code)));
      });
      const { requests, failure } = await result;
      assert.deepEqual(requests, name === 'missing' ? [] : [{ method: 'POST', body: { params } }]);
      assert.ok(!failure, failure);
    });
  }
});
