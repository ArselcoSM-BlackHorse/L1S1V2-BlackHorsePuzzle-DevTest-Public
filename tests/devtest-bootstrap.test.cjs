const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const config = fs.readFileSync(path.join(root, 'configURL.js'), 'utf8');
const bootstrap = fs.readFileSync(path.join(root, 'sandboxRoundOneBootstrap.js'), 'utf8');
const origin = 'https://arselcosm-blackhorse.github.io';
const project = '/L1S1V2-BlackHorsePuzzle-DevTest-Public/';

function run({ actualOrigin = origin, pathname = project, controlled = false, changeConfig, onBanner } = {}) {
  const window = { location: { origin: actualOrigin, pathname } };
  const context = {
    window, navigator: { serviceWorker: controlled ? { controller: {} } : {} },
    document: {
      addEventListener(name, callback) { if (onBanner && name === 'DOMContentLoaded') callback(); },
      createElement: () => ({ style: {} }),
      body: { appendChild: banner => onBanner(banner) }
    }, console: { error() {} }
  };
  vm.runInNewContext(config, context);
  if (changeConfig) changeConfig(window);
  vm.runInNewContext(bootstrap, context);
  return window;
}

test('DevTest defaults to the dedicated Sandbox backend and paid test mode', () => {
  for (const pathname of [project, `${project}index.html`]) {
    const window = run({ pathname });
    assert.equal(window.BACKEND_URL, 'https://backend-xsollablackhorsepuzzle.onrender.com');
    assert.equal(window.SandboxRuntime.mode, 'sandbox');
    assert.equal(window.SandboxRuntime.paidRoundIntegration, true);
    assert.equal(window.SandboxBootstrapError, undefined);
  }
});

test('the compact banner keeps the Sandbox warning and configuration errors visible', () => {
  let banner;
  run({ onBanner: value => { banner = value; } });
  assert.match(banner.textContent, /SANDBOX.*NO REAL MONEY/);
  assert.match(banner.style.cssText, /left:max\(8px,calc\(50vw - 75vh \+ 8px\)\)/);
  assert.match(banner.style.cssText, /max-width:min\(24vw,36vh\)/);
  assert.match(banner.style.cssText, /pointer-events:none/);
  run({ controlled: true, onBanner: value => { banner = value; } });
  assert.match(banner.textContent, /not configured safely/);
});

test('DevTest never falls back to Live on wrong origin, path, backend, or service worker', () => {
  for (const options of [
    { actualOrigin: 'https://arselco.com' },
    { pathname: '/other/' },
    { controlled: true },
    { changeConfig: window => { window.SANDBOX_PAYMENT_BACKEND_URL = 'https://arselco.com'; } }
  ]) {
    const window = run(options);
    assert.equal(window.BACKEND_URL, '');
    assert.equal(window.SandboxRuntime.mode, 'sandbox');
    assert.match(window.SandboxBootstrapError, /not configured safely/);
  }
});

test('DevTest HTML starts guarded and does not send Live analytics', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /Sandbox test bootstrap could not be loaded/);
  assert.doesNotMatch(html, /googletagmanager\.com/);
});

test('installed DevTest launches inside the GitHub Pages project', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'site.webmanifest'), 'utf8'));
  const base = `${origin}${project}site.webmanifest`;
  for (const relative of [manifest.start_url, manifest.scope, manifest.shortcuts[0].url]) {
    assert.equal(new URL(relative, base).href, `${origin}${project}`);
  }
});
