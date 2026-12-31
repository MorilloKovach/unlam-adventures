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
      onInteract: function (speaker, text, onClose) {
        if (ui) ui.onInteract(speaker, text, onClose);
      },
      onChoiceDialogue: function (interaction, onPick) {
        if (ui) ui.onChoiceDialogue(interaction, onPick);
      },
      onStoryUpdate: function (state) {
        if (ui) ui.onStoryUpdate(state);
      },
      onKovacUpdate: function (state) {
        if (ui) ui.onKovacUpdate(state);
      },
      onStartClass: function (session) {
        if (ui) ui.onStartClass(session);
      },
      onStartMinigame: function (kind) {
        if (ui) ui.onStartMinigame(kind);
      },
      onStartArcade: function (kind) {
        if (ui) ui.onStartArcade(kind);
      },
      onBanner: function (title, sub) {
        if (ui) ui.onBanner(title, sub);
      },
      onClockUpdate: function (state) {
        if (ui) ui.onClockUpdate(state);
      },
      onNeedsUpdate: function (state) {
        if (ui) ui.onNeedsUpdate(state);
      },
      onAcademicsUpdate: function (state) {
        if (ui) ui.onAcademicsUpdate(state);
      },
      onOpenStudy: function () {
        if (ui) ui.onOpenStudy();
      },
      onStartExam: function (access) {
        if (ui) ui.onStartExam(access);
      },
      onOpenShop: function (shopType) {
        if (ui) ui.onOpenShop(shopType);
      },
      onPassOutRescue: function (speaker, text, onDone) {
        if (ui) ui.onPassOutRescue(speaker, text, onDone);
      },
      onApartmentDoor: function (state) {
        if (ui) ui.onApartmentDoor(state);
      },
      onBedInteract: function (state) {
        if (ui) ui.onBedInteract(state);
      },
      onWardrobeInteract: function () {
        if (ui) ui.onWardrobeInteract();
      },
      onGuardCatch: function (speaker, text, onDone) {
        if (ui) ui.onGuardCatch(speaker, text, onDone);
      },
      onGameOver: function (info, summary) {
        if (ui) ui.onGameOver(info, summary);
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
