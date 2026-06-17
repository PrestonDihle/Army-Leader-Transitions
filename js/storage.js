/* =============================================================================
 * storage.js — On-device persistence (localStorage) + export/import.
 * Nothing ever leaves the browser. All keys live under one namespace so a
 * single export/import round-trips the user's entire workspace.
 * Attaches to window.ALT.storage.
 * ===========================================================================*/
(function (root) {
  'use strict';
  var ALT = root.ALT = root.ALT || {};
  var NS = 'alt.v1.';                 // namespace prefix for all keys
  var available = (function () {
    try {
      var k = NS + '__test__';
      localStorage.setItem(k, '1'); localStorage.removeItem(k);
      return true;
    } catch (e) { return false; }
  })();

  var mem = {};                       // fallback if localStorage is blocked

  function raw(key) { return NS + key; }

  function get(key, fallback) {
    try {
      var v = available ? localStorage.getItem(raw(key)) : (raw(key) in mem ? mem[raw(key)] : null);
      return v == null ? fallback : JSON.parse(v);
    } catch (e) { return fallback; }
  }

  function set(key, value) {
    var s = JSON.stringify(value);
    try {
      if (available) localStorage.setItem(raw(key), s);
      else mem[raw(key)] = s;
    } catch (e) { mem[raw(key)] = s; }
    if (typeof onChange === 'function') onChange(key, value);
  }

  function remove(key) {
    if (available) localStorage.removeItem(raw(key));
    delete mem[raw(key)];
  }

  function keys() {
    var out = [];
    if (available) {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(NS) === 0) out.push(k.slice(NS.length));
      }
    } else {
      for (var mk in mem) if (mk.indexOf(NS) === 0) out.push(mk.slice(NS.length));
    }
    return out;
  }

  var onChange = null;
  function setOnChange(fn) { onChange = fn; }

  /* ---- Context (position / level / direction) ---------------------------- */
  function getContext() {
    return get('context', { position: null, level: null, direction: 'in' });
  }
  function setContext(ctx) { set('context', ctx); }

  /* ---- Per-context scoping ----------------------------------------------- */
  // Most workspace data (checklists, timeline, notes) is scoped to the active
  // context so a CDR/BN workspace is distinct from a PL/PLT workspace.
  function scope(ctx) {
    return (ctx.position || 'none') + '.' + (ctx.level || 'none') + '.' + (ctx.direction || 'in');
  }
  function scopedGet(ctx, key, fallback) { return get(scope(ctx) + '.' + key, fallback); }
  function scopedSet(ctx, key, value)    { set(scope(ctx) + '.' + key, value); }

  /* ---- Export / Import --------------------------------------------------- */
  function exportAll() {
    var data = {};
    keys().forEach(function (k) { data[k] = get(k, null); });
    return {
      app: 'Army Leader Transitions',
      version: 1,
      exported: new Date().toISOString(),
      data: data
    };
  }

  function download() {
    var blob = new Blob([JSON.stringify(exportAll(), null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    var stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = 'leader-transition-' + stamp + '.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function importObject(obj) {
    if (!obj || !obj.data) throw new Error('Unrecognized backup file.');
    Object.keys(obj.data).forEach(function (k) { set(k, obj.data[k]); });
    return true;
  }

  function clearAll() {
    keys().forEach(function (k) { remove(k); });
  }

  ALT.storage = {
    available: available,
    get: get, set: set, remove: remove, keys: keys,
    getContext: getContext, setContext: setContext,
    scope: scope, scopedGet: scopedGet, scopedSet: scopedSet,
    exportAll: exportAll, download: download, importObject: importObject, clearAll: clearAll,
    setOnChange: setOnChange
  };
})(window);
