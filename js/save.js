window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const STORAGE_KEY = 'unlam_adventures_save_v1';

  function getStorage() {
    try {
      if (typeof localStorage !== 'undefined') return localStorage;
    } catch (err) {}
    return null;
  }

  function save(snapshot) {
    const st = getStorage();
    if (!st || !snapshot) return false;
    try {
      st.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      return true;
    } catch (err) {
      return false;
    }
  }

  function load() {
    const st = getStorage();
    if (!st) return null;
    try {
      const raw = st.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.clock) return null;
      return parsed;
    } catch (err) {
      return null;
    }
  }

  function hasSave() {
    return !!load();
  }

  function clear() {
    const st = getStorage();
    if (!st) return;
    try {
      st.removeItem(STORAGE_KEY);
    } catch (err) {}
  }

  function getSummary(snapshot) {
    const data = snapshot || load();
    if (!data) return null;
    const name = (data.character && data.character.name) || 'Estudiante';
    const day = (data.clock && data.clock.day) || 1;
    const time = (data.clock && ns.Time) ? ns.Time.formatTime(data.clock.minutes || 0) : '';
    const sceneName = (data.scene && data.scene.sceneName) || 'Mi Departamento';
    return name + ' · Día ' + day + (time ? ' (' + time + ')' : '') + ' · ' + sceneName;
  }

  ns.Save = {
    STORAGE_KEY,
    save,
    load,
    hasSave,
    clear,
    getSummary
  };
})(window.UNLaM);
