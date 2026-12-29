window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const BUFFET_ITEMS = [
    { id: 'cafe', icon: '☕', name: 'Café con leche', desc: 'Energía +22 · Hambre +12 · Baño -12', price: 1200, effects: { hunger: 12, energy: 22, bladder: -12 } },
    { id: 'medialunas', icon: '🥐', name: 'Dos medialunas', desc: 'Hambre +24 · Energía +6', price: 1400, effects: { hunger: 24, energy: 6 } },
    { id: 'sandwich', icon: '🥪', name: 'Sándwich de miga', desc: 'Hambre +42 · Energía +8', price: 2500, effects: { hunger: 42, energy: 8 } },
    { id: 'empanadas', icon: '🥟', name: 'Empanadas (x3)', desc: 'Hambre +55 · Energía +10', price: 3200, effects: { hunger: 55, energy: 10 } },
    { id: 'menu', icon: '🍽️', name: 'Menú Universitario', desc: 'Hambre +80 · Energía +20 · Baño -8', price: 4500, effects: { hunger: 80, energy: 20, bladder: -8 } },
    { id: 'energizante', icon: '⚡', name: 'Energizante', desc: 'Energía +38 · Baño -18', price: 2200, effects: { energy: 38, bladder: -18 } },
    { id: 'termo_mate', icon: '🧉', name: 'Termo y Mate UNLaM', desc: 'Recargable gratis en dispensers de agua caliente (3 cebadas · Energía +16, Hambre +8)', price: 3800, kind: 'gear' }
  ];

  const COPIADO_ITEMS = [
    { id: 'apunte_analisis', icon: '📄', name: 'Apunte Análisis Matemático I', desc: 'Fotocopias anilladas (DIIT)', price: 2000, kind: 'note' },
    { id: 'apunte_algo', icon: '📄', name: 'Apunte Algoritmos y Programación', desc: 'Guía teórica y práctica', price: 2200, kind: 'note' },
    { id: 'apunte_historia', icon: '📄', name: 'Apunte Historia Social', desc: 'Lecturas obligatorias (Humanidades)', price: 1800, kind: 'note' },
    { id: 'apunte_fisica', icon: '📄', name: 'Cuadernillo de Física I', desc: 'Problemas resueltos y fórmulas', price: 2400, kind: 'note' },
    { id: 'guia_parciales', icon: '📄', name: 'Guía de Parciales Resueltos', desc: 'Exámenes de años anteriores', price: 3000, kind: 'note' },
    { id: 'cuaderno', icon: '📓', name: 'Cuaderno UNLaM + Birome', desc: 'Para tomar apuntes en clase', price: 1600, kind: 'supply' }
  ];

  const KIOSCO_PLAZA_ITEMS = [
    { id: 'alfajor', icon: '🍫', name: 'Alfajor triple', desc: 'Hambre +22 · Energía +8', price: 900, effects: { hunger: 22, energy: 8 } },
    { id: 'facturas', icon: '🥐', name: 'Docena media de facturas', desc: 'Hambre +38 · Energía +10', price: 1600, effects: { hunger: 38, energy: 10 } },
    { id: 'helado', icon: '🍦', name: 'Helado artesanal (2 bochas)', desc: 'Hambre +26 · Energía +24 · Baño -6', price: 2100, effects: { hunger: 26, energy: 24, bladder: -6 } },
    { id: 'gaseosa', icon: '🥤', name: 'Gaseosa bien fría', desc: 'Energía +18 · Baño -16', price: 1100, effects: { energy: 18, bladder: -16 } },
    { id: 'cafe_arieta', icon: '☕', name: 'Café al paso de Arieta', desc: 'Energía +24 · Hambre +8 · Baño -12', price: 1000, effects: { energy: 24, hunger: 8, bladder: -12 } },
    { id: 'termo_mate', icon: '🧉', name: 'Termo y Mate UNLaM', desc: 'Recargable gratis en dispensers de agua caliente (3 cebadas · Energía +16, Hambre +8)', price: 3800, kind: 'gear' }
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
    },
    kiosco_plaza: {
      id: 'kiosco_plaza',
      title: 'Kiosco & Heladería La Peatonal',
      subtitle: 'Peatonal Arieta · Plaza de San Justo',
      items: KIOSCO_PLAZA_ITEMS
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
    let mateCharges = typeof o.mateCharges === 'number' ? Math.max(0, Math.min(3, Math.floor(o.mateCharges))) : 0;
    const inventory = Array.isArray(o.inventory) ? o.inventory.slice() : [];

    function hasMate() {
      return inventory.some(function (it) { return it.id === 'termo_mate'; });
    }

    function refillMate() {
      if (!hasMate()) {
        return { ok: false, reason: 'Todavía no tenés Termo y Mate. Compralo en el Buffet.' };
      }
      mateCharges = 3;
      return { ok: true, mateCharges: 3 };
    }

    function drinkMate() {
      if (!hasMate()) {
        return { ok: false, reason: 'No tenés Termo y Mate.' };
      }
      if (mateCharges <= 0) {
        return { ok: false, reason: 'Se acabó el agua caliente. Recargalo en un dispenser del campus o en tu cocina.' };
      }
      mateCharges -= 1;
      energy = clampStat(energy + 16);
      hunger = clampStat(hunger + 8);
      bladder = clampStat(bladder - 10);
      return { ok: true, mateCharges };
    }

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

    function buyItem(shopType, itemId, discountFactor) {
      const shop = SHOPS[shopType];
      if (!shop) return { ok: false, reason: 'Local inexistente' };
      const item = shop.items.find(function (it) { return it.id === itemId; });
      if (!item) return { ok: false, reason: 'Producto no encontrado' };
      if (item.kind === 'gear' && inventory.some(function (e) { return e.id === item.id; })) {
        return { ok: false, reason: 'Ya tenés tu Termo y Mate en la mochila.' };
      }
      const factor = (discountFactor && discountFactor > 0 && discountFactor < 1) ? discountFactor : 1;
      const finalPrice = Math.round(item.price * factor);
      if (money < finalPrice) {
        return { ok: false, reason: 'No te alcanza el dinero (' + formatMoney(finalPrice) + ').' };
      }

      money -= finalPrice;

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
        if (item.id === 'termo_mate') {
          mateCharges = 3;
        }
      }

      return { ok: true, item, paidPrice: finalPrice };
    }

    function addMoney(amount) {
      money = Math.max(0, Math.round(money + (amount || 0)));
      return money;
    }

    function adjustStats(eff) {
      if (!eff) return;
      if (eff.hunger) hunger = clampStat(hunger + eff.hunger);
      if (eff.energy) energy = clampStat(energy + eff.energy);
      if (eff.bladder) bladder = clampStat(bladder + eff.bladder);
      if (eff.money) addMoney(eff.money);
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

    function sleepRecovery(newDay, extraAllowance) {
      energy = 100;
      hunger = Math.max(35, hunger - 15);
      bladder = Math.max(35, bladder - 20);
      if (newDay) {
        const total = 3500 + (extraAllowance || 0);
        money += total;
        return total;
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
        hasMate: hasMate(),
        mateCharges,
        inventory: inventory.map(function (it) { return Object.assign({}, it); }),
        lowHunger: hunger <= 20,
        lowEnergy: energy <= 20,
        lowBladder: bladder <= 20
      };
    }

    function serialize() {
      return {
        hunger,
        energy,
        bladder,
        money,
        mateCharges,
        inventory: inventory.map(function (it) { return Object.assign({}, it); })
      };
    }

    function restore(data) {
      if (!data || typeof data !== 'object') return;
      if (typeof data.hunger === 'number') hunger = clampStat(data.hunger);
      if (typeof data.energy === 'number') energy = clampStat(data.energy);
      if (typeof data.bladder === 'number') bladder = clampStat(data.bladder);
      if (typeof data.money === 'number') money = Math.max(0, Math.round(data.money));
      mateCharges = typeof data.mateCharges === 'number' ? Math.max(0, Math.min(3, Math.floor(data.mateCharges))) : 0;
      inventory.length = 0;
      if (Array.isArray(data.inventory)) {
        data.inventory.forEach(function (it) {
          if (it && it.id) inventory.push({ id: it.id, name: it.name, icon: it.icon, qty: it.qty || 1 });
        });
      }
    }

    return {
      advance,
      buyItem,
      hasMate,
      refillMate,
      drinkMate,
      addMoney,
      adjustStats,
      eatHome,
      useToilet,
      restHour,
      sleepRecovery,
      medicalRecovery,
      applyLibraryCost,
      isExhausted,
      getState,
      serialize,
      restore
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
