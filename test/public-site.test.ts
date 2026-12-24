import { expect, it } from 'vitest';

import { publicSiteOf } from '../src/setup';

it.each([
  ['https://github.com/mue', 'github.com'],
  ['http://old.example.org:8080/a?b=c', 'old.example.org'],
  ['https://münchen.de', 'xn--mnchen-3ya.de'],
])('knows the site of %s', (address, site) => {
  expect(publicSiteOf(address)).toBe(site);
});

it.each([
  '/newtab.html',
  'github.com',
  'chrome://settings',
  'chrome-extension://abc/newtab.html',
  'file:///etc/passwd',
  'javascript:alert(1)',
  'http://localhost:3000',
  'http://127.0.0.1',
  'http://127.1',
  'http://0x7f.0.0.1',
  'http://2130706433',
  'http://[::1]/',
  'http://192.168.0.1.nip.io',
  'http://router.lan',
  'http://nas',
  'http://localhost.',
  'https://google.com@evil.example.com',
])('refuses %s', (address) => {
  expect(publicSiteOf(address)).toBeUndefined();
});
