(function (ns) {
  'use strict';

  function boot() {
    const canvas = document.getElementById('game-canvas');
    const saved = ns.Character.loadCharacter();
    const initialChar = saved || ns.Character.defaultCharacter('male');

    let ui = null;
    const engine = ns.createEngine(canvas, {
      onSceneChange: function (scene) {
        if (ui) ui.onSceneChange(scene);
      },
      onInteract: function (speaker, text) {
        if (ui) ui.onInteract(speaker, text);
      },
      onHintChange: function (text) {
        if (ui) ui.onHintChange(text);
      },
      onKey: function (e) {
        return ui ? ui.handleGlobalKey(e) : false;
      }
    });

    engine.setPlayerConfig(initialChar);
    ui = ns.createUI(engine, initialChar, !!saved);
    engine.start();
    ui.openInitial();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.UNLaM);
