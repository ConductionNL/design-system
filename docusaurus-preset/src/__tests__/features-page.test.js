const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const plugin = require('../plugins/features-page.js');

const {resolveDocsUrl, repoBaseUrl} = plugin;

test('a repo-relative docsUrl links to the file on GitHub', () => {
  assert.strictEqual(
    resolveDocsUrl('openspec/specs/rbac-scopes/spec.md', 'https://github.com/ConductionNL/openregister'),
    'https://github.com/ConductionNL/openregister/blob/main/openspec/specs/rbac-scopes/spec.md',
  );
  assert.strictEqual(
    resolveDocsUrl('./openspec/specs/a/spec.md', 'https://github.com/O/r', 'development'),
    'https://github.com/O/r/blob/development/openspec/specs/a/spec.md',
  );
});

test('absolute URLs and site paths stay as they are', () => {
  assert.strictEqual(resolveDocsUrl('https://example.org/x', 'https://github.com/O/r'), 'https://example.org/x');
  assert.strictEqual(resolveDocsUrl('/docs/Features/search', 'https://github.com/O/r'), '/docs/Features/search');
  assert.strictEqual(resolveDocsUrl(undefined, 'https://github.com/O/r'), undefined);
});

test('without a repository a relative docsUrl is dropped instead of 404ing', () => {
  assert.strictEqual(resolveDocsUrl('openspec/specs/a/spec.md', null), undefined);
});

test('the repository comes from repoUrl, else organizationName/projectName', () => {
  assert.strictEqual(repoBaseUrl({organizationName: 'ConductionNL', projectName: 'openregister'}, {}), 'https://github.com/ConductionNL/openregister');
  assert.strictEqual(repoBaseUrl({organizationName: 'ConductionNL', projectName: 'x'}, {repoUrl: 'https://github.com/ConductionNL/dossiq/'}), 'https://github.com/ConductionNL/dossiq');
  assert.strictEqual(repoBaseUrl({}, {}), null);
});

test('the plugin hands the page GitHub links for a committed features.json', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'features-page-'));
  fs.writeFileSync(path.join(dir, 'features.json'), JSON.stringify([
    {slug: 'rbac-scopes', title: 'RBAC', docsUrl: 'openspec/specs/rbac-scopes/spec.md'},
  ]));
  const p = plugin(
    {siteDir: dir, siteConfig: {organizationName: 'ConductionNL', projectName: 'openregister'}},
    {specsDir: path.join(dir, 'no-specs-here')},
  );
  const content = await p.loadContent();
  assert.strictEqual(content.features[0].docsUrl, 'https://github.com/ConductionNL/openregister/blob/main/openspec/specs/rbac-scopes/spec.md');
});
