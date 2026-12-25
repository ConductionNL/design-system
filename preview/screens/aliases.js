/* Old board names resolve to their current names, from board-aliases.json (screens-src/board-aliases.json,
   copied here by build.py). Boards were renamed from Dutch to English; an old link, gallery anchor or compdiff
   row keeps working through this map.

     screensAliases.resolve(map, 'DqZaakTaken')          'DqCaseTasks'
     screensAliases.resolve(map, 'dossiq-DqZaakTaken')   'dossiq-DqCaseTasks'   (a gallery anchor)
     screensAliases.resolve(map, 'dossiq/DqZaakTaken')   'dossiq/DqCaseTasks'   (a board id)

   A key the caller already knows is never resolved, so an alias cannot shadow a board that exists.
   Loaded as a script in the gallery and board pages, and with require() by compdiff. */
(function (root) {
  function resolve(map, key, known) {
    if (!map || !key || (known && known(key))) return key;
    var ids = map.ids || {}, boards = map.boards || {};
    if (Object.prototype.hasOwnProperty.call(ids, key)) return ids[key];
    var seps = ['/', '-'];
    for (var i = 0; i < seps.length; i++) {
      var at = key.lastIndexOf(seps[i]);
      if (at > 0 && Object.prototype.hasOwnProperty.call(boards, key.slice(at + 1))) {
        return key.slice(0, at + 1) + boards[key.slice(at + 1)];
      }
    }
    return Object.prototype.hasOwnProperty.call(boards, key) ? boards[key] : key;
  }
  function load(base) {
    if (typeof fetch !== 'function') return Promise.resolve(null);
    return fetch((base || '') + 'board-aliases.json', { credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  var api = { resolve: resolve, load: load };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.screensAliases = api;
})(this);
