/**
 * @conduction/docusaurus-preset/plugins/features-page
 *
 * Adds a `/features` route to every Conduction docs site. The feature list
 * is regenerated FROM `openspec/specs/` at docs-build time (so the page is
 * always current with the specs and never depends on a hand-maintained
 * artefact); it falls back to a committed `docs/features.json` only on
 * deploys that ship without `openspec/`.
 *
 * The route renders the brand `<FeaturesPage />` component, which in turn
 * maps each entry to a `<FeatureItem>` inside `<FeatureGrid>`. Every entry
 * is rendered with status `stable` (the extractor only emits specs whose
 * frontmatter declares `status: implemented` or `status: reviewed`, both
 * of which map to the mint hex bullet).
 *
 * Options:
 *   path         string  route path (default '/features')
 *   featuresFile string  path to features.json (default 'features.json',
 *                        resolved against `siteDir` — i.e. the directory
 *                        holding `docusaurus.config.js`)
 *   title        string  page title (default 'Features')
 *   intro        string  optional intro paragraph rendered above the grid
 *   repoUrl      string  the app's repository (https://github.com/<org>/<repo>);
 *                        defaults to the site's organizationName/projectName.
 *                        A repo-relative docsUrl (`openspec/specs/<slug>/spec.md`)
 *                        links to that file on `branch` there, because a
 *                        relative href resolves under /features/ and 404s.
 *   branch       string  branch for those links (default 'main')
 *   disable      boolean skip the plugin entirely (the consuming site can
 *                        keep the entry in `createConfig({featuresPage:
 *                        {disable: true}})` instead of yanking the plugin)
 *
 * No-op when the resolved `featuresFile` doesn't exist on disk. This
 * keeps the plugin safe to enable across the fleet before every app has
 * adopted the workflow stage that produces the file.
 */

const fs = require('fs');
const path = require('path');
const {extractFeatures} = require('./extractFeatures');

function loadFeatures(absPath) {
  try {
    if (!fs.existsSync(absPath)) return null;
    const raw = fs.readFileSync(absPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

/**
 * The repository base URL for repo-relative docs links, or null when unknown.
 */
function repoBaseUrl(siteConfig = {}, options = {}) {
  if (options.repoUrl) return String(options.repoUrl).replace(/\/+$/, '');
  if (siteConfig.organizationName && siteConfig.projectName) {
    return `https://github.com/${siteConfig.organizationName}/${siteConfig.projectName}`;
  }
  return null;
}

/**
 * Point a repo-relative docsUrl at the file on GitHub. Absolute URLs and
 * site paths (starting with '/') stay as they are; without a repo base the
 * link is dropped rather than rendered as a 404.
 */
function resolveDocsUrl(docsUrl, repoBase, branch = 'main') {
  if (!docsUrl) return docsUrl;
  const url = String(docsUrl);
  if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('/') || url.startsWith('#')) return url;
  if (!repoBase) return undefined;
  return `${repoBase}/blob/${branch}/${url.replace(/^\.\//, '')}`;
}

function featuresPagePlugin(context, options = {}) {
  if (options.disable === true) return {name: 'conduction-features-page'};

  const featuresFile = options.featuresFile || 'features.json';
  const absPath = path.isAbsolute(featuresFile)
    ? featuresFile
    : path.resolve(context.siteDir, featuresFile);

  /* Generate-at-consume: derive the feature list from the app's
     openspec/specs at build time so the page is always current. siteDir is
     the docs/ dir holding docusaurus.config.js, so the specs live one level
     up at ../openspec/specs. The committed featuresFile is a fallback for
     deploys that ship without openspec/. */
  const specsDir = options.specsDir
    ? path.resolve(context.siteDir, options.specsDir)
    : path.resolve(context.siteDir, '..', 'openspec', 'specs');

  const extracted = extractFeatures(specsDir) || loadFeatures(absPath);
  if (extracted === null) {
    /* Neither openspec/specs nor a committed features.json is available
       (e.g. the app has no done specs yet). Stay silent rather than
       build-fail. */
    return {name: 'conduction-features-page'};
  }

  const repoBase = repoBaseUrl(context.siteConfig, options);
  const branch = options.branch || 'main';
  const features = extracted.map((f) => ({
    ...f,
    docsUrl: resolveDocsUrl(f.docsUrl, repoBase, branch),
  }));

  const routePath = options.path || '/features';
  const title = options.title || 'Features';
  const intro = options.intro || null;

  return {
    name: 'conduction-features-page',

    async loadContent() {
      return {features, title, intro};
    },

    async contentLoaded({content, actions}) {
      const dataPath = await actions.createData(
        'conduction-features-page.json',
        JSON.stringify(content)
      );
      actions.addRoute({
        path: routePath,
        component: require.resolve('../components/FeaturesPage/FeaturesPage.jsx'),
        exact: true,
        modules: {data: dataPath},
      });
    },
  };
}

module.exports = featuresPagePlugin;
module.exports.resolveDocsUrl = resolveDocsUrl;
module.exports.repoBaseUrl = repoBaseUrl;
