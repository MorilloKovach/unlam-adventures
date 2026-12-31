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
    { id: 'termo_mate', icon: '🧉', name: 'Termo y Mate UNLaM', desc: 'Recargable gratis en dispensers de agua caliente (3 cebadas · Energía +16, Hambre +8)', price: 3800, kind: 'gear' },
    { id: 'caja_alfajores', icon: '🍫', name: 'Caja de alfajores artesanales', desc: 'Regalo para un compañero (+25 afinidad, +22 romance)', price: 2000, kind: 'gift' }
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
    { id: 'termo_mate', icon: '🧉', name: 'Termo y Mate UNLaM', desc: 'Recargable gratis en dispensers de agua caliente (3 cebadas · Energía +16, Hambre +8)', price: 3800, kind: 'gear' },
    { id: 'ramo_flores', icon: '🌹', name: 'Ramo de flores de Arieta', desc: 'Regalo romántico para un compañero (+25 afinidad, +28 romance)', price: 1800, kind: 'gift' }
  ];

  const BAZAR_ITEMS = [
    { id: 'cafetera', icon: '☕', name: 'Cafetera Express', desc: 'Comer en tu depto también recupera +30% energía', price: 6500, kind: 'gear' },
    { id: 'colchon', icon: '🛏️', name: 'Colchón Ortopédico', desc: 'Al dormir amanecés con 90% hambre y 90% baño', price: 8000, kind: 'gear' },
    { id: 'notebook', icon: '💻', name: 'Notebook de Estudio', desc: 'Estudiá desde tu escritorio en casa (+1.5h Biblio y +2 pts)', price: 11000, kind: 'gear' },
    { id: 'bicicleta', icon: '🚲', name: 'Bicicleta Urbana', desc: '+22% velocidad en exterior y viajes a la mitad de tiempo', price: 9500, kind: 'gear' }
  ];

  const BAR_ITEMS = [
    { id: 'pizza_muzza', icon: '🍕', name: 'Pizza de Muzzarella', desc: 'Hambre +65 · Energía +15', price: 2800, effects: { hunger: 65, energy: 15 } },
    { id: 'pizza_fuga', icon: '🧀', name: 'Fugazzeta rellena', desc: 'Hambre +75 · Energía +20', price: 3400, effects: { hunger: 75, energy: 20 } },
    { id: 'limonada', icon: '🍋', name: 'Limonada con menta', desc: 'Energía +24 · Baño -14', price: 1400, effects: { energy: 24, bladder: -14 } },
    { id: 'picada', icon: '🥨', name: 'Picada Universitaria', desc: 'Hambre +85 · Energía +25 · Baño -6', price: 4200, effects: { hunger: 85, energy: 25, bladder: -6 } }
  ];

  const ARCADE_ITEMS = [
    { id: 'energia_gamer', icon: '🥤', name: 'Bebida Gamer', desc: 'Energía +30 · Baño -14', price: 1500, effects: { energy: 30, bladder: -14 } },
    { id: 'pancho_ciber', icon: '🌭', name: 'Super Pancho del Ciber', desc: 'Hambre +48 · Energía +10', price: 1900, effects: { hunger: 48, energy: 10 } },
    { id: 'llavero_unlam', icon: '🔑', name: 'Llavero Edición UNLaM', desc: 'Regalo para un compañero (+25 afinidad, +18 romance)', price: 1500, kind: 'gift' },
    { id: 'auriculares', icon: '🎧', name: 'Auriculares Noise-Canceling', desc: '+25% progreso extra al estudiar en Biblioteca o desde casa', price: 7500, kind: 'gear' },
    { id: 'mochila_xl', icon: '🎒', name: 'Mochila Ergonómica XL', desc: '-25% desgaste de energía y hambre al correr', price: 6800, kind: 'gear' }
  ];

  const SHOPPING_FOOD_ITEMS = [
    { id: 'combo_burger', icon: '🍔', name: 'Combo Doble Cheddar', desc: 'Hambre +80 · Energía +18 · Baño -8', price: 3200, effects: { hunger: 80, energy: 18, bladder: -8 } },
    { id: 'papas_cheddar', icon: '🍟', name: 'Papas con Cheddar y Bacon', desc: 'Hambre +48 · Energía +10', price: 2100, effects: { hunger: 48, energy: 10 } },
    { id: 'licuado_frutal', icon: '🍓', name: 'Licuado Frutal Grande', desc: 'Energía +28 · Hambre +12 · Baño -14', price: 1600, effects: { energy: 28, hunger: 12, bladder: -14 } },
    { id: 'brownie_helado', icon: '🍨', name: 'Brownie con Helado', desc: 'Hambre +35 · Energía +30', price: 2400, effects: { hunger: 35, energy: 30 } },
    { id: 'peluche_shopping', icon: '🧸', name: 'Peluche del Shopping', desc: 'Regalo especial (+30 afinidad, +32 romance)', price: 2600, kind: 'gift' }
  ];

  const SHOPPING_TECH_ITEMS = [
    { id: 'powerbank', icon: '⚡', name: 'Powerbank 20.000mAh', desc: '+25% paga extra en changas, El Farol, Radio y Polo', price: 7200, kind: 'gear' },
    { id: 'zapatillas', icon: '👟', name: 'Zapatillas Running Pro', desc: '+18% velocidad al caminar/correr en TODOS los mapas', price: 8500, kind: 'gear' },
    { id: 'reloj_smart', icon: '⌚', name: 'Reloj Inteligente UNLaM', desc: '+12s extra en exámenes y ejercicios de clase', price: 9000, kind: 'gear' }
  ];

  const FERIA_LIBROS_ITEMS = [
    { id: 'libro_algebra', icon: '📘', name: 'Manual Usado de Álgebra', desc: 'Boost inmediato: +2h Biblio y +4 pts en Matemática', price: 3500, kind: 'gear' },
    { id: 'libro_geometria', icon: '📗', name: 'Compendio de Geometría', desc: 'Boost inmediato: +2h Biblio y +4 pts en Geometría', price: 3500, kind: 'gear' },
    { id: 'libro_oratoria', icon: '📙', name: 'Guía de Lectura y Seminario', desc: 'Boost inmediato: +2h Biblio y +4 pts en Seminario', price: 3500, kind: 'gear' },
    { id: 'vinilo_retro', icon: '💿', name: 'Vinilo de Rock Nacional', desc: 'Regalo especial (+28 afinidad, +26 romance)', price: 2400, kind: 'gift' }
  ];

  const CARRITO_ESTACION_ITEMS = [
    { id: 'churros_ddl', icon: '🥖', name: 'Docena de Churros c/ DDL', desc: 'Hambre +46 · Energía +18', price: 1800, effects: { hunger: 46, energy: 18 } },
    { id: 'chipa_caliente', icon: '🧀', name: 'Bolsa de Chipá Calentito', desc: 'Hambre +38 · Energía +12', price: 1500, effects: { hunger: 38, energy: 12 } },
    { id: 'cafe_anden', icon: '☕', name: 'Café de Andén bien cargado', desc: 'Energía +30 · Baño -12', price: 1100, effects: { energy: 30, bladder: -12 } }
  ];

  const PARRILLA_ITEMS = [
    { id: 'choripan', icon: '🌭', name: 'Choripán Completo c/ Chimi', desc: 'Hambre +62 · Energía +16', price: 2100, effects: { hunger: 62, energy: 16 } },
    { id: 'bondiola', icon: '🥪', name: 'Sándwich de Bondiola a la Parrilla', desc: 'Hambre +78 · Energía +22', price: 2900, effects: { hunger: 78, energy: 22 } },
    { id: 'empanada_disco', icon: '🥟', name: 'Empanadas Fritas al Disco (x2)', desc: 'Hambre +46 · Energía +14', price: 1800, effects: { hunger: 46, energy: 14 } },
    { id: 'mate_imperial', icon: '🧉', name: 'Mate Imperial de Calabaza', desc: 'Regalo premium (+32 afinidad, +30 romance)', price: 2800, kind: 'gift' }
  ];

  const GIFT_IDS = {
    ramo_flores: { affinity: 25, romance: 28, label: 'Ramo de flores de Arieta' },
    caja_alfajores: { affinity: 25, romance: 22, label: 'Caja de alfajores artesanales' },
    llavero_unlam: { affinity: 25, romance: 18, label: 'Llavero Edición UNLaM' },
    peluche_shopping: { affinity: 30, romance: 32, label: 'Peluche del Shopping' },
    vinilo_retro: { affinity: 28, romance: 26, label: 'Vinilo de Rock Nacional' },
    mate_imperial: { affinity: 32, romance: 30, label: 'Mate Imperial de Calabaza' }
  };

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
      subtitle: 'Peatonal Arieta · Plaza de San Justo (20% OFF finde)',
      items: KIOSCO_PLAZA_ITEMS
    },
    bazar_arieta: {
      id: 'bazar_arieta',
      title: 'Feria & Bazar Arieta',
      subtitle: 'Mejoras permanentes para tu departamento y movilidad',
      items: BAZAR_ITEMS
    },
    bar_el_farol: {
      id: 'bar_el_farol',
      title: 'Pizzería & Bar El Farol',
      subtitle: 'Peatonal Arieta · San Justo (20% OFF fines de semana)',
      items: BAR_ITEMS
    },
    arcade_kiosco: {
      id: 'arcade_kiosco',
      title: 'Kiosco Gamer & Mejoras',
      subtitle: 'Arcade & Ciber San Justo · Snacks, regalos y equipamiento (20% OFF finde)',
      items: ARCADE_ITEMS
    },
    shopping_food: {
      id: 'shopping_food',
      title: 'Patio de Comidas · Shopping',
      subtitle: 'San Justo Shopping · Combos y regalos (20% OFF fines de semana)',
      items: SHOPPING_FOOD_ITEMS
    },
    shopping_tech: {
      id: 'shopping_tech',
      title: 'Tienda Tech & Campus',
      subtitle: 'San Justo Shopping · Mejoras permanentes de cursada y movilidad',
      items: SHOPPING_TECH_ITEMS
    },
    feria_libros: {
      id: 'feria_libros',
      title: 'Feria de Libros Usados',
      subtitle: 'Estación San Justo · Boosts de estudio y vinilos clásicos',
      items: FERIA_LIBROS_ITEMS
    },
    carrito_estacion: {
      id: 'carrito_estacion',
      title: 'Carrito de la Estación',
      subtitle: 'Andén San Justo · Churros, chipá y café al paso',
      items: CARRITO_ESTACION_ITEMS
    },
    parrilla_parque: {
      id: 'parrilla_parque',
      title: 'Parrilla Don Tito',
      subtitle: 'Parque San Justo · Choripán, bondiola y Mate Imperial',
      items: PARRILLA_ITEMS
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
    let bankBalance = typeof o.bankBalance === 'number' ? Math.max(0, Math.round(o.bankBalance)) : 0;
    let bankInterestEarned = typeof o.bankInterestEarned === 'number' ? Math.max(0, Math.round(o.bankInterestEarned)) : 0;
    let lastBankInterest = 0;
    let mateCharges = typeof o.mateCharges === 'number' ? Math.max(0, Math.min(3, Math.floor(o.mateCharges))) : 0;
    const inventory = Array.isArray(o.inventory) ? o.inventory.slice() : [];

    function hasMate() {
      return inventory.some(function (it) { return it.id === 'termo_mate'; });
    }

    function hasUpgrade(id) {
      return inventory.some(function (it) { return it.id === id; });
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
      const runPackMul = (f.isRunning && hasUpgrade('mochila_xl')) ? 0.75 : 1;
      const runMulH = f.isRunning ? (1.25 * runPackMul) : 1;
      const runMulE = f.isRunning ? (1.35 * runPackMul) : 1;
      const nightMulE = f.isNight ? 1.2 : 1;
      const fitMul = f.isFit ? 0.65 : 1;
      const clubMul = f.isSportClub ? 0.75 : 1;

      hunger = clampStat(hunger - hours * 4.8 * runMulH * fitMul * clubMul);
      energy = clampStat(energy - hours * 5.4 * runMulE * nightMulE * fitMul * clubMul);
      bladder = clampStat(bladder - hours * 5.8);
    }

    function buyItem(shopType, itemId, discountFactor) {
      const shop = SHOPS[shopType];
      if (!shop) return { ok: false, reason: 'Local inexistente' };
      const item = shop.items.find(function (it) { return it.id === itemId; });
      if (!item) return { ok: false, reason: 'Producto no encontrado' };
      if (item.kind === 'gear' && inventory.some(function (e) { return e.id === item.id; })) {
        return { ok: false, reason: 'Ya tenés ' + item.name + ' en tu equipamiento.' };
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
      const hadCafetera = hasUpgrade('cafetera');
      if (hadCafetera) energy = clampStat(energy + 30);
      return { hadCafetera };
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
      if (hasUpgrade('colchon')) {
        hunger = Math.max(90, hunger);
        bladder = Math.max(90, bladder);
      } else {
        hunger = Math.max(35, hunger - 15);
        bladder = Math.max(35, bladder - 20);
      }
      if (newDay) {
        lastBankInterest = 0;
        if (bankBalance > 0) {
          lastBankInterest = Math.round(bankBalance * 0.08);
          bankBalance += lastBankInterest;
          bankInterestEarned += lastBankInterest;
        }
        const total = 3500 + (extraAllowance || 0);
        money += total;
        return total;
      }
      return 0;
    }

    function bankDeposit(amount) {
      const a = Math.max(0, Math.round(amount || 0));
      if (a <= 0 || money < a) {
        return { ok: false, reason: 'No te alcanza el saldo en tu billetera.' };
      }
      money -= a;
      bankBalance += a;
      return { ok: true, amount: a, bankBalance, money };
    }

    function bankWithdraw(amount) {
      const a = amount !== undefined ? Math.min(bankBalance, Math.max(0, Math.round(amount))) : bankBalance;
      if (a <= 0) {
        return { ok: false, reason: 'No tenés saldo en el Plazo Fijo.' };
      }
      bankBalance -= a;
      money += a;
      return { ok: true, amount: a, bankBalance, money };
    }

    function getLastBankInterest() {
      return lastBankInterest;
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

    function getGifts() {
      return inventory.filter(function (it) {
        return !!GIFT_IDS[it.id] && it.qty > 0;
      }).map(function (it) {
        return Object.assign({}, it, GIFT_IDS[it.id]);
      });
    }

    function consumeItem(itemId) {
      const idx = inventory.findIndex(function (it) { return it.id === itemId && it.qty > 0; });
      if (idx === -1) return { ok: false };
      const it = inventory[idx];
      const copy = Object.assign({}, it);
      it.qty -= 1;
      if (it.qty <= 0) inventory.splice(idx, 1);
      return { ok: true, item: copy };
    }

    function grantGift(giftId) {
      const def = GIFT_IDS[giftId];
      if (!def) return { ok: false };
      const allShopItems = BUFFET_ITEMS.concat(KIOSCO_PLAZA_ITEMS, ARCADE_ITEMS, SHOPPING_FOOD_ITEMS, FERIA_LIBROS_ITEMS, PARRILLA_ITEMS);
      const itemDef = allShopItems.find(function (it) { return it.id === giftId; });
      const icon = itemDef ? itemDef.icon : '🎁';
      const existing = inventory.find(function (e) { return e.id === giftId; });
      if (existing) {
        existing.qty += 1;
      } else {
        inventory.push({ id: giftId, name: def.label, icon, qty: 1 });
      }
      return { ok: true, id: giftId, name: def.label, icon };
    }

    function getState() {
      return {
        hunger: Math.round(hunger),
        energy: Math.round(energy),
        bladder: Math.round(bladder),
        money,
        moneyFormatted: formatMoney(money),
        bankBalance,
        bankBalanceFormatted: formatMoney(bankBalance),
        bankInterestEarned,
        lastBankInterest,
        hasMate: hasMate(),
        mateCharges,
        upgrades: ['cafetera', 'colchon', 'notebook', 'bicicleta', 'auriculares', 'mochila_xl', 'powerbank', 'zapatillas', 'reloj_smart'].filter(hasUpgrade),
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
        bankBalance,
        bankInterestEarned,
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
      bankBalance = typeof data.bankBalance === 'number' ? Math.max(0, Math.round(data.bankBalance)) : 0;
      bankInterestEarned = typeof data.bankInterestEarned === 'number' ? Math.max(0, Math.round(data.bankInterestEarned)) : 0;
      lastBankInterest = 0;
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
      hasUpgrade,
      getGifts,
      consumeItem,
      grantGift,
      refillMate,
      drinkMate,
      addMoney,
      bankDeposit,
      bankWithdraw,
      getLastBankInterest,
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
    ARCADE_ITEMS,
    SHOPPING_FOOD_ITEMS,
    SHOPPING_TECH_ITEMS,
    FERIA_LIBROS_ITEMS,
    CARRITO_ESTACION_ITEMS,
    PARRILLA_ITEMS,
    GIFT_IDS,
    SHOPS,
    formatMoney,
    computeLibrarySession,
    createNeeds
  };
})(window.UNLaM);
