import assert from 'node:assert/strict';
import { attr, classifyLinkStatus, explainHttpStatus } from '../api/_lib/seoAudit';

assert.equal(attr('<meta name="description" content="A useful page">', 'name'), 'description');
assert.equal(attr('<meta name="description" content="A useful page">', 'content'), 'A useful page');
assert.equal(attr("<a href='/tools' title='Tools'>", 'href'), '/tools');
assert.equal(attr('<img alt=logo src=/logo.svg>', 'alt'), 'logo');
assert.equal(attr('<meta NAME="robots" CONTENT="noindex">', 'content'), 'noindex');
assert.equal(attr('<meta name="robots">', 'content'), '');
assert.equal(attr('<meta data-name="robots">', 'name'), '');

assert.equal(classifyLinkStatus(200), 'ok');
assert.equal(classifyLinkStatus(204), 'ok');
assert.equal(classifyLinkStatus(301), 'redirect');
assert.equal(classifyLinkStatus(399), 'redirect');
assert.equal(classifyLinkStatus(404), 'broken');
assert.equal(classifyLinkStatus(403), 'verify');
assert.equal(classifyLinkStatus(429), 'verify');
assert.equal(classifyLinkStatus(503), 'broken');
assert.equal(classifyLinkStatus(0), 'unreachable');

assert.match(explainHttpStatus(404), /Not Found/);
assert.match(explainHttpStatus(418), /I'm a teapot/);
assert.match(explainHttpStatus(429), /rate-limiting/);
assert.match(explainHttpStatus(503), /Service Unavailable/);

console.log('SEO auditor HTML parsing and link-status classification tests passed.');
