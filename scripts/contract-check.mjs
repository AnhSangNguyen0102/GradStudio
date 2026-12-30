// Sends every example of docs/api/ and every check of BACKEND.md section 5 to the real server.
// As in the PA#4 marking run, each contract file and each BACKEND.md check starts on a fresh seed.
//
//   DATABASE_URL=postgres://… node scripts/contract-check.mjs [part of a file name…]
//
// It RESETS the database in DATABASE_URL. JWT_SECRET is random and UPLOAD_DIR a temporary folder.
// FAIL: another status or content type, or a field shown is missing. NOTE: the same fields with
// another value (a message, the order of a list) or fields the example does not show.
// `…` stands for anything.
import { spawn, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SERVER = path.join(ROOT, 'server');
const PORT = process.env.PORT || '3901';
const BASE = `http://127.0.0.1:${PORT}`;
if (!process.env.DATABASE_URL) {
  console.error('Set DATABASE_URL to a database that may be reset.');
  process.exit(2);
}
const env = {
  ...process.env,
  PORT,
  JWT_SECRET: `${randomUUID()}${randomUUID()}`,
  UPLOAD_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'gradstudio-contract-')),
};

const ANY = '\u0000any';
const MORE = '\u0000more';

const isoTime = (v) => (/^\d{4}-\d\d-\d\dT[\d:.]+Z$/.test(v) ? new Date(v).toISOString() : v);

// Turns the `…` of an example into markers, so that the rest can be parsed as JSON.
function parseExample(text) {
  let out = '';
  let inString = false;
  const stack = [];
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (inString) {
      out += c;
      if (c === '\\') out += text[(i += 1)];
      else if (c === '"') inString = false;
    } else if (c === '…') {
      const before = out.trimEnd().at(-1);
      if (before === ':') out += JSON.stringify(ANY);
      else out += stack.at(-1) === '[' ? JSON.stringify(MORE) : `${JSON.stringify(MORE)}: 1`;
    } else {
      if (c === '"') inString = true;
      if (c === '{' || c === '[') stack.push(c);
      if (c === '}' || c === ']') stack.pop();
      out += c;
    }
  }
  return JSON.parse(out);
}

function diff(want, got, at = 'body') {
  if (want === ANY || want === '…' || want === '<jwt>')
    return got === undefined ? [`${at}: missing`] : [];
  if (Array.isArray(want)) {
    if (!Array.isArray(got)) return [`${at}: not a list`];
    const open = want.at(-1) === MORE;
    const items = open ? want.slice(0, -1) : want;
    const out = items.flatMap((w, i) => diff(w, got[i], `${at}[${i}]`));
    if (!open && got.length !== items.length)
      out.push(`${at}: ${got.length} items, shown ${items.length}`);
    return out;
  }
  if (want && typeof want === 'object') {
    if (!got || typeof got !== 'object') return [`${at}: not an object`];
    const keys = Object.keys(want).filter((k) => k !== MORE);
    const out = keys.flatMap((k) => diff(want[k], got[k], `${at}.${k}`));
    if (!(MORE in want))
      for (const k of Object.keys(got)) if (!(k in want)) out.push(`${at}.${k}: not shown`);
    return out;
  }
  return isoTime(want) === isoTime(got)
    ? []
    : [`${at}: shown ${JSON.stringify(want)}, got ${JSON.stringify(got)}`];
}

const blocksOf = (md) =>
  [...md.matchAll(/^```(http|sh)\r?\n([\s\S]*?)^```/gm)].map((m) => ({
    lang: m[1],
    text: m[2].replace(/\r/g, ''),
    line: md.slice(0, m.index).split('\n').length,
  }));

function splitHttp(text) {
  const [head, ...rest] = text.split('\n\n');
  const [first, ...headerLines] = head.split('\n').filter(Boolean);
  const headers = Object.fromEntries(
    headerLines.map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]),
  );
  return { first, headers, body: rest.join('\n\n').trim() };
}

const accounts = {};
async function tokenOf(name) {
  if (!accounts[name]) {
    const res = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: `${name}@gradstudio.test`, password: `${name}-demo` }),
    });
    accounts[name] = (await res.json()).token;
  }
  return accounts[name];
}
async function withToken(value) {
  const m = value.match(/\{\{token:(\w+)\}\}/);
  return m ? value.replace(m[0], await tokenOf(m[1])) : value;
}

const MAGIC = {
  png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  jpg: [0xff, 0xd8, 0xff, 0xe0],
  pdf: [...Buffer.from('%PDF-1.4\n')],
  html: [...Buffer.from('<!doctype html><html></html>')],
};
// {{file:name:size}}: a file of that size whose first bytes fit its extension.
function makeFile(spec) {
  const [, name, size, unit] = spec.match(/\{\{file:(.+):(\d+)(B|KB|MB)\}\}/);
  const bytes = Buffer.alloc(Number(size) * { B: 1, KB: 1024, MB: 1024 * 1024 }[unit]);
  Buffer.from(MAGIC[name.split('.').pop()] || []).copy(bytes);
  return { name, bytes };
}

async function curlRequest(text) {
  const line = text.replace(/\\\n/g, ' ');
  const url = line.match(/https?:\/\/[^\s/]+(\/\S+)/)[1];
  const form = new FormData();
  for (const [, field, value] of line.matchAll(/-F "(\w+)=([^"]*)"/g)) {
    if (!value.startsWith('@')) form.append(field, value);
    else {
      const [spec, type] = value.slice(1).split(';type=');
      const file = makeFile(spec);
      form.append(field, new Blob([file.bytes], { type }), file.name);
    }
  }
  const headers = { Authorization: await withToken(line.match(/Authorization: ([^"]+)"/)[1]) };
  return { label: `POST ${url} (curl)`, url, init: { method: 'POST', headers, body: form } };
}

async function httpRequest(text) {
  const { first, headers, body } = splitHttp(text);
  const [method, ...target] = first.split(' ');
  for (const k of Object.keys(headers)) headers[k] = await withToken(headers[k]);
  return {
    label: first,
    url: target.join(' '),
    init: { method, headers, body: body || undefined },
  };
}

async function runPart(part) {
  let failed = 0;
  let sent = 0;
  const blocks = blocksOf(part.md);
  for (let i = 0; i < blocks.length; i += 1) {
    const ask = blocks[i];
    const answer = blocks[i + 1];
    const isAnswer = (b) => b?.lang === 'http' && b.text.startsWith('HTTP/');
    if (isAnswer(ask) || !isAnswer(answer)) continue; // commands with no answer block (S2, R9)
    const { label, url, init } = await (ask.lang === 'sh' ? curlRequest : httpRequest)(ask.text);
    const res = await fetch(BASE + url, init);
    const want = splitHttp(answer.text);
    const problems = [];
    const wantStatus = Number(want.first.split(' ')[1]);
    if (res.status !== wantStatus) problems.push(`status ${res.status}, shown ${wantStatus}`);
    const type = want.headers['Content-Type'];
    if (type && !String(res.headers.get('content-type')).startsWith(type))
      problems.push(`content type ${res.headers.get('content-type')}, shown ${type}`);
    const raw = await res.text();
    if (want.body && !want.body.startsWith('#')) {
      const got = raw && type === 'application/json' ? JSON.parse(raw) : undefined;
      problems.push(...diff(parseExample(want.body), got));
    }
    sent += 1;
    const real = problems.filter((p) => /^status|^content type|: (missing|not a)/.test(p));
    if (real.length > 0) failed += 1;
    if (problems.length > 0) {
      const mark = real.length > 0 ? 'FAIL' : 'NOTE';
      console.log(`${mark} ${part.name}:${part.offset + ask.line} ${label}`);
      problems.slice(0, 6).forEach((p) => console.log(`       ${p}`));
    }
  }
  console.log(`${failed ? 'FAIL' : 'ok  '} ${part.name}: ${sent - failed}/${sent}`);
  return failed;
}

async function onFreshSeed(part) {
  const seed = spawnSync(process.execPath, ['src/db/seed.js'], { cwd: SERVER, env });
  if (seed.status !== 0) throw new Error(`seed failed: ${seed.stderr}`);
  const server = spawn(process.execPath, ['src/index.js'], { cwd: SERVER, env, stdio: 'inherit' });
  try {
    for (let i = 0; ; i += 1) {
      const up = await fetch(`${BASE}/api/services`).then(
        (r) => r.ok,
        () => false,
      );
      if (up) break;
      if (i > 100) throw new Error('server did not answer');
      await new Promise((done) => setTimeout(done, 100));
    }
    return await runPart(part);
  } finally {
    const gone = new Promise((done) => server.once('exit', done));
    server.kill();
    await gone;
  }
}

const parts = fs
  .readdirSync(path.join(ROOT, 'docs/api'))
  .filter((f) => /^\d\d-.*\.md$/.test(f))
  .map((f) => ({
    name: `docs/api/${f}`,
    md: fs.readFileSync(path.join(ROOT, 'docs/api', f), 'utf8'),
    offset: 0,
  }));

const backend = fs.readFileSync(path.join(ROOT, 'BACKEND.md'), 'utf8');
const section5 = backend.split(/^## 5\. /m)[1].split(/^## 6\. /m)[0];
for (const check of section5.split(/^### /m).slice(1)) {
  const title = check.split('\n')[0].trim();
  const offset = backend.slice(0, backend.indexOf(`### ${title}`)).split('\n').length - 1;
  parts.push({ name: `BACKEND.md ${title}`, md: check, offset });
}

const wanted = process.argv.slice(2);
let failures = 0;
for (const part of parts) {
  if (wanted.length === 0 || wanted.some((w) => part.name.includes(w)))
    failures += await onFreshSeed(part);
}
fs.rmSync(env.UPLOAD_DIR, { recursive: true, force: true });
console.log(
  failures === 0
    ? 'Every example got its status and its fields.'
    : `${failures} example(s) differ.`,
);
process.exitCode = failures === 0 ? 0 : 1;
