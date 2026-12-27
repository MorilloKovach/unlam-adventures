window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const BUFFET_ITEMS = [
    { id: 'cafe', icon: '☕', name: 'Café con leche', desc: 'Energía +22 · Hambre +12 · Baño -12', price: 1200, effects: { hunger: 12, energy: 22, bladder: -12 } },
    { id: 'medialunas', icon: '🥐', name: 'Dos medialunas', desc: 'Hambre +24 · Energía +6', price: 1400, effects: { hunger: 24, energy: 6 } },
    { id: 'sandwich', icon: '🥪', name: 'Sándwich de miga', desc: 'Hambre +42 · Energía +8', price: 2500, effects: { hunger: 42, energy: 8 } },
    { id: 'empanadas', icon: '🥟', name: 'Empanadas (x3)', desc: 'Hambre +55 · Energía +10', price: 3200, effects: { hunger: 55, energy: 10 } },
    { id: 'menu', icon: '🍽️', name: 'Menú Universitario', desc: 'Hambre +80 · Energía +20 · Baño -8', price: 4500, effects: { hunger: 80, energy: 20, bladder: -8 } },
    { id: 'energizante', icon: '⚡', name: 'Energizante', desc: 'Energía +38 · Baño -18', price: 2200, effects: { energy: 38, bladder: -18 } }
  ];

  const COPIADO_ITEMS = [
    { id: 'apunte_analisis', icon: '📄', name: 'Apunte Análisis Matemático I', desc: 'Fotocopias anilladas (DIIT)', price: 2000, kind: 'note' },
    { id: 'apunte_algo', icon: '📄', name: 'Apunte Algoritmos y Programación', desc: 'Guía teórica y práctica', price: 2200, kind: 'note' },
    { id: 'apunte_historia', icon: '📄', name: 'Apunte Historia Social', desc: 'Lecturas obligatorias (Humanidades)', price: 1800, kind: 'note' },
    { id: 'apunte_fisica', icon: '📄', name: 'Cuadernillo de Física I', desc: 'Problemas resueltos y fórmulas', price: 2400, kind: 'note' },
    { id: 'guia_parciales', icon: '📄', name: 'Guía de Parciales Resueltos', desc: 'Exámenes de años anteriores', price: 3000, kind: 'note' },
    { id: 'cuaderno', icon: '📓', name: 'Cuaderno UNLaM + Birome', desc: 'Para tomar apuntes en clase', price: 1600, kind: 'supply' }
  ];

  const SHOPS = {
    buffet: {
      id: 'buffet',
      title: 'Buffet / Comedor UNLaM',
      subtitle: 'Comida, café y bebidas para recuperar energía y hambre',
      items: BUFFET_ITEMS
    },
    copiado: {
      id: 'copiado',
      title: 'Centro de Copiado El Mástil',
      subtitle: 'Apuntes anillados, cuadernillos y útiles para cursar',
      items: COPIADO_ITEMS
    }
  };

  function clampStat(v) {
    return Math.max(0, Math.min(100, v));
  }

  function formatMoney(n) {
    return '$' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function createNeeds(opts) {
    const o = opts || {};
    let hunger = o.hunger !== undefined ? clampStat(o.hunger) : 100;
    let energy = o.energy !== undefined ? clampStat(o.energy) : 100;
    let bladder = o.bladder !== undefined ? clampStat(o.bladder) : 100;
    let money = o.money !== undefined ? o.money : 12000;
    const inventory = Array.isArray(o.inventory) ? o.inventory.slice() : [];

    function advance(gameMinutesDelta, flags) {
      if (!gameMinutesDelta || gameMinutesDelta <= 0) return;
      const f = flags || {};
      const hours = gameMinutesDelta / 60;
      const runMulH = f.isRunning ? 1.25 : 1;
      const runMulE = f.isRunning ? 1.35 : 1;
      const nightMulE = f.isNight ? 1.2 : 1;

      hunger = clampStat(hunger - hours * 4.8 * runMulH);
      energy = clampStat(energy - hours * 5.4 * runMulE * nightMulE);
      bladder = clampStat(bladder - hours * 5.8);
    }

    function buyItem(shopType, itemId) {
      const shop = SHOPS[shopType];
      if (!shop) return { ok: false, reason: 'Local inexistente' };
      const item = shop.items.find(function (it) { return it.id === itemId; });
      if (!item) return { ok: false, reason: 'Producto no encontrado' };
      if (money < item.price) {
        return { ok: false, reason: 'No te alcanza el dinero (' + formatMoney(item.price) + ').' };
      }

      money -= item.price;

      if (item.effects) {
        if (item.effects.hunger) hunger = clampStat(hunger + item.effects.hunger);
        if (item.effects.energy) energy = clampStat(energy + item.effects.energy);
        if (item.effects.bladder) bladder = clampStat(bladder + item.effects.bladder);
      } else {
        const existing = inventory.find(function (e) { return e.id === item.id; });
        if (existing) {
          existing.qty += 1;
        } else {
          inventory.push({ id: item.id, name: item.name, icon: item.icon, qty: 1 });
        }
      }

      return { ok: true, item };
    }

    function eatHome() {
      hunger = clampStat(hunger + 45);
      bladder = clampStat(bladder - 5);
    }

    function useToilet() {
      bladder = 100;
    }

    function restHour() {
      energy = clampStat(energy + 18);
      hunger = clampStat(hunger - 4);
      bladder = clampStat(bladder - 5);
    }

    function sleepRecovery(newDay) {
      energy = 100;
      hunger = Math.max(35, hunger - 15);
      bladder = Math.max(35, bladder - 20);
      if (newDay) {
        money += 3500;
        return 3500;
      }
      return 0;
    }

    function medicalRecovery() {
      energy = 55;
      hunger = Math.max(25, hunger);
      bladder = Math.max(25, bladder);
    }

    function applyLibraryCost(cost, limitingStat) {
      const c = Math.max(0, cost || 0);
      hunger = clampStat(hunger - c);
      bladder = clampStat(bladder - c);
      energy = clampStat(energy - c);
      if (limitingStat === 'energy' && energy <= 0) {
        energy = 1; // Corta la sesión por sueño antes de desmayarse en medio del modal
      }
    }

    function isExhausted() {
      return energy <= 0;
    }

    function getState() {
      return {
        hunger: Math.round(hunger),
        energy: Math.round(energy),
        bladder: Math.round(bladder),
        money,
        moneyFormatted: formatMoney(money),
        inventory: inventory.map(function (it) { return Object.assign({}, it); }),
        lowHunger: hunger <= 20,
        lowEnergy: energy <= 20,
        lowBladder: bladder <= 20
      };
    }

    return {
      advance,
      buyItem,
      eatHome,
      useToilet,
      restHour,
      sleepRecovery,
      medicalRecovery,
      applyLibraryCost,
      isExhausted,
      getState
    };
  }

  // Sesión de estudio en Biblioteca: hasta 3h (consume 60% de hambre, sueño y baño = 20% por hora)
  function computeLibrarySession(state, minutesNow) {
    const h = state.hunger;
    const e = state.energy;
    const b = state.bladder;
    const minVal = Math.min(h, e, b);
    let limitingStat = 'bladder';
    if (h <= b && h <= e) limitingStat = 'hunger';
    else if (e <= b && e <= h) limitingStat = 'energy';
    else limitingStat = 'bladder';

    const reasonMap = {
      bladder: 'tener muchas ganas de ir al baño',
      hunger: 'tener demasiada hambre',
      energy: 'tener demasiado sueño'
    };
    const labelMap = {
      bladder: 'baño',
      hunger: 'hambre',
      energy: 'sueño'
    };

    if (minVal < 5) {
      return {
        canStudy: false,
        actualHours: 0,
        durationMin: 0,
        cost: 0,
        cutShort: true,
        limitingStat,
        cutReason: reasonMap[limitingStat],
        reason: 'Tenés ' + labelMap[limitingStat] + ' demasiado bajo (' + Math.round(minVal) + '%) para estudiar.'
      };
    }

    const hoursByNeeds = Math.min(3, Math.floor((minVal / 20) * 4) / 4);
    const closeMin = 22 * 60 + 55;
    const m = minutesNow !== undefined ? minutesNow : (10 * 60);
    const hoursUntilClose = Math.max(0, (closeMin - m) / 60);
    const cappedByClose = Math.floor(hoursUntilClose * 4) / 4;
    const actualHours = Math.min(hoursByNeeds, cappedByClose);

    if (actualHours < 0.25) {
      return {
        canStudy: false,
        actualHours: 0,
        durationMin: 0,
        cost: 0,
        cutShort: true,
        limitingStat: 'close',
        cutReason: 'cierre de la biblioteca',
        reason: 'La biblioteca está por cerrar (23:00). Volvé mañana.'
      };
    }

    const limitedByClose = cappedByClose < hoursByNeeds;
    const finalLimit = limitedByClose ? 'close' : limitingStat;
    const cost = Math.round(actualHours * 20);
    return {
      canStudy: true,
      actualHours,
      durationMin: Math.round(actualHours * 60),
      cost,
      cutShort: actualHours < 3,
      limitingStat: finalLimit,
      limitingValue: Math.round(minVal),
      cutReason: limitedByClose ? 'el cierre de la biblioteca' : reasonMap[limitingStat]
    };
  }

  ns.Needs = {
    BUFFET_ITEMS,
    COPIADO_ITEMS,
    SHOPS,
    formatMoney,
    computeLibrarySession,
    createNeeds
  };
})(window.UNLaM);
