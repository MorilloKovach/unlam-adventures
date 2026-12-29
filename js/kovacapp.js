window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const CONTACTS = [
    {
      id: 'kovac',
      name: 'Kovac',
      handle: '@kovac.dev',
      icon: '📱',
      bio: 'Creador de KovacApp · Vecino de San Justo',
      location: 'Plaza de San Justo',
      introDM: '¡Ey! Bienvenido/a a KovacApp 🚀 A medida que conozcas gente en la UNLaM y en la Plaza de San Justo se te van a sumar acá.',
      dmPrompt: '¿Qué pensás de la primera versión de KovacApp?',
      dmChoices: [
        { label: '“¡Está buenísima para conectar la facu!”', reply: '¡Gracias crack! Estoy agregando más funciones cada semana.', effects: { energy: 5 } },
        { label: '“¿Cuándo agregás filtro de PCS?”', reply: 'JAJA decile a Miziano Tesiano que me pase los requerimientos.', effects: { money: 400 } }
      ]
    },
    {
      id: 'miziano',
      name: 'Miziano Tesiano',
      handle: '@miziano_diit',
      icon: '💻',
      bio: 'Sobreviviente de PCS · DIIT 100s',
      location: 'Afuera del DIIT · 100s',
      introDM: 'Ya te agregué. Recordatorio diario: PCS es materia filtro.',
      dmPrompt: '¿Cómo venís con los ejercicios de hoy?',
      dmChoices: [
        { label: '“Metiéndole con los apuntes de clase”', reply: 'Bien ahí. Anotar lo clave en el aula te salva en el examen.', effects: { energy: 5 } },
        { label: '“Necesito café urgente”', reply: 'Pasate por el Buffet o tomate unos mates.', effects: { hunger: 5 } }
      ]
    },
    {
      id: 'mica',
      name: 'Mica (DIIT)',
      handle: '@mica.estudia',
      icon: '📚',
      bio: 'Fan de la Biblioteca Leopoldo Marechal',
      location: 'Afuera del DIIT · 100s',
      introDM: '¡Qué bueno encontrarte en KovacApp! Nos vemos en la Marechal 📖',
      dmPrompt: '¿Sale sesión de Biblioteca esta semana?',
      dmChoices: [
        { label: '“Obvio, llevo el apunte anillado”', reply: 'Con apunte de El Mástil rinde muchísimo más. ¡Éxitos!', effects: { energy: 5 } },
        { label: '“Primero paso por la Plaza a despejarme”', reply: 'Re sano, estudiar quemado no sirve.', effects: { energy: 10 } }
      ]
    },
    {
      id: 'nahu',
      name: 'Nahu (DIIT)',
      handle: '@nahu.ahorro',
      icon: '💸',
      bio: 'Embajador oficial de promos del Buffet',
      location: 'Afuera del DIIT · 100s',
      introDM: 'Agregado/a. Si hay 2×1 en medialunas te aviso por acá.',
      dmPrompt: 'Data clave: ¿cuánta plata querés ahorrar?',
      dmChoices: [
        { label: '“Todo lo que pueda”', reply: 'Comé en tu depto y recargá el termo en los dispensers.', effects: { money: 500 } },
        { label: '“Pasame el tip de La Peatonal”', reply: 'En Arieta el café al paso es barato y te levanta al toque.', effects: { energy: 6 } }
      ]
    },
    {
      id: 'lucia',
      name: 'Lucía (Radio)',
      handle: '@lucia.fm891',
      icon: '🎙️',
      bio: 'Productora en Radio Universidad FM 89.1',
      location: 'Corredor Central',
      introDM: '¡Hola! Te sumé para futuras notas de Radio Universidad 🎙️',
      dmPrompt: '¿De qué tema deberíamos hablar hoy en el aire?',
      dmChoices: [
        { label: '“Del perrito Firulais del campus”', reply: '¡Rating asegurado! Mañana lo entrevistamos.', effects: { money: 600 } },
        { label: '“De cómo sobrevivir al 620 en hora pico”', reply: 'Un clásico de San Justo. ¡Buenísima idea!', effects: { energy: 8 } }
      ]
    },
    {
      id: 'fabri',
      name: 'Fabri',
      handle: '@fabri.wifi',
      icon: '📶',
      bio: 'Especialista en señal Wi-Fi de Alumnos & Injustice 2',
      location: 'Dirección de Alumnos (300s)',
      introDM: '¡Ya te tengo! Cuando quieras revancha en Injustice 2 caete por Alumnos.',
      dmPrompt: '¿Quién gana: Batman con preparación o Superman?',
      dmChoices: [
        { label: '“Batman siempre gana”', reply: 'Sabés mucho. Te ganaste mi respeto gamer.', effects: { energy: 8 } },
        { label: '“Superman de una”', reply: 'Polemicaza. Traé el celu con batería y lo definimos.', effects: { energy: 6 } }
      ]
    },
    {
      id: 'brenda',
      name: 'Brenda (Arq.)',
      handle: '@brenda.croquis',
      icon: '🎨',
      bio: 'Dibujando San Justo en tinta y acuarela',
      location: 'Plaza de San Justo',
      introDM: '¡Hola! Te dejo un saludo desde la Peatonal Arieta 🎨',
      dmPrompt: '¿Qué rincón te gusta más para dibujar?',
      dmChoices: [
        { label: '“La Catedral desde la plaza”', reply: '¡Es mi vista favorita! Te guardo un lugar en el banco.', effects: { energy: 8 } },
        { label: '“El corredor central de la UNLaM”', reply: 'Tiene una re perspectiva con los canteros.', effects: { money: 300 } }
      ]
    },
    {
      id: 'gabo',
      name: 'Gabo (Tutor)',
      handle: '@gabo.mate',
      icon: '📐',
      bio: 'Clases de apoyo en Plaza de San Justo',
      location: 'Plaza de San Justo',
      introDM: '¡Buenas! Si te trabás con ejercicios, pasate por la plaza y lo vemos.',
      dmPrompt: 'Pregunta rápida: ¿cuánto es 7² - 9?',
      dmChoices: [
        { label: '“40”', reply: '¡Exacto! Venís afilado/a para el examen.', effects: { energy: 5 } },
        { label: '“38”', reply: 'Casi: 7² = 49, menos 9 = 40. ¡A practicar!', effects: {} }
      ]
    },
    {
      id: 'santi',
      name: 'Santi (Música)',
      handle: '@santi.acordes',
      icon: '🎸',
      bio: 'Acústicos al atardecer en Plaza San Martín',
      location: 'Plaza de San Justo',
      introDM: '¡Gracias por escuchar un rato en la plaza! 🎶',
      dmPrompt: '¿Qué tema tocamos la próxima tarde?',
      dmChoices: [
        { label: '“Algo bien tranqui para bajar el estrés”', reply: 'Sale un acústico suave apenas baje el sol.', effects: { energy: 10 } },
        { label: '“Rock nacional bien arriba”', reply: '¡De una! Se arma fogón simbólico en Arieta.', effects: { energy: 12 } }
      ]
    },
    {
      id: 'rolo',
      name: 'Rolo',
      handle: '@rolo.jaque',
      icon: '♟️',
      bio: 'Club de ajedrez informal · San Justo',
      location: 'Plaza de San Justo',
      introDM: 'Cuando quieras otra partida de estrategia, avisame por acá ♟️',
      dmPrompt: '¿Cuál es tu apertura preferida?',
      dmChoices: [
        { label: '“Apertura italiana, clásica”', reply: 'Excelente elección, desarrollo rápido y seguro.', effects: { energy: 6 } },
        { label: '“Salgo improvisando”', reply: 'Como en los parciales, jaja. ¡Me gusta tu valentía!', effects: { energy: 8 } }
      ]
    },
    {
      id: 'buchu',
      name: 'Buchu',
      handle: '@buchu.peb',
      icon: '📈',
      bio: 'Luchando contra integrales y parciales de PEB',
      location: 'Biblioteca Leopoldo Marechal',
      introDM: '¡Che viejo! Ya te tengo en KovacApp. Si descubrís el área bajo esa malnacida curva avisame.',
      dmPrompt: '¿Vos también rendís PEB o todavía estás con el Ingreso?',
      dmChoices: [
        { label: '“Metiendo el Ingreso a full”', reply: '¡Éxitos viejo! Después cuando llegues a PEB preparate para sudar.', effects: { energy: 5 } },
        { label: '“Suerte con esa integral”', reply: 'Gracias, la voy a necesitar más que el café del Buffet.', effects: { energy: 6 } }
      ]
    }
  ];

  const PLAYER_POST_TEMPLATES = [
    'Sobreviviendo al ingreso de Ingeniería en la UNLaM 💻',
    'Unos mates en la Plaza de San Justo 🧉🌳',
    'Buscando grupo para repasar ejercicios 📐',
    'Confirmado: el Wi-Fi de Alumnos vuela 📶'
  ];

  const INITIAL_POSTS = [
    { id: 'p_init_1', authorId: 'kovac', authorName: 'Kovac', handle: '@kovac.dev', icon: '📱', text: '¡Lanzamos KovacApp v1.0! Conectá con tus compañeros de la UNLaM y la Plaza de San Justo.', likes: 18, day: 1 },
    { id: 'p_init_2', authorId: 'miziano', authorName: 'Miziano Tesiano', handle: '@miziano_diit', icon: '💻', text: 'Recordatorio de la semana: PCS es materia filtro. No se duerman en los laureles.', likes: 27, day: 1 },
    { id: 'p_init_3', authorId: 'fabri', authorName: 'Fabri', handle: '@fabri.wifi', icon: '📶', text: 'Acá en Dirección de Alumnos cargando Wi-Fi para meter ranked en Injustice 2 🔥', likes: 15, day: 1 },
    { id: 'p_init_4', authorId: 'brenda', authorName: 'Brenda (Arq.)', handle: '@brenda.croquis', icon: '🎨', text: 'Tarde hermosa en la Plaza de San Justo dibujando la Catedral. ¡Pasen a saludar!', likes: 12, day: 1 },
    { id: 'p_init_5', authorId: 'lucia', authorName: 'Lucía (Radio)', handle: '@lucia.fm891', icon: '🎙️', text: 'Hoy a la tarde en FM 89.1: especial "Firulais, el perro más querido del campus".', likes: 31, day: 1 }
  ];

  function createKovacApp() {
    let unlocked = { kovac: true };
    let posts = INITIAL_POSTS.map(function (p) { return Object.assign({}, p); });
    let likedPosts = {};
    let chats = {};
    let dmAnswered = {};
    let lastPostDay = -1;
    let lastPingDay = {};
    let unreadCount = 1;
    let nextPostSeq = 100;

    function getContactDef(id) {
      return CONTACTS.find(function (c) { return c.id === id; }) || null;
    }

    function ensureChat(id) {
      if (!Array.isArray(chats[id])) chats[id] = [];
      return chats[id];
    }

    // Mensaje de bienvenida inicial de Kovac
    ensureChat('kovac').push({ from: 'them', text: getContactDef('kovac').introDM, day: 1 });

    function unlockContact(contactId, day) {
      const def = getContactDef(contactId);
      if (!def) return null;
      if (unlocked[contactId]) return null;
      unlocked[contactId] = true;
      ensureChat(contactId).push({ from: 'them', text: def.introDM, day: day || 1 });
      unreadCount += 1;
      return def;
    }

    function addSystemPost(authorId, text, day) {
      const def = getContactDef(authorId) || { id: authorId, name: authorId, handle: '@' + authorId, icon: '💬' };
      const post = {
        id: 'p_sys_' + (nextPostSeq++),
        authorId: def.id,
        authorName: def.name,
        handle: def.handle,
        icon: def.icon,
        text: String(text || ''),
        likes: 3 + Math.floor(Math.random() * 8),
        day: day || 1
      };
      posts.unshift(post);
      if (posts.length > 30) posts.length = 30;
      unreadCount += 1;
      return post;
    }

    function likePost(postId) {
      const post = posts.find(function (p) { return p.id === postId; });
      if (!post) return { ok: false };
      if (likedPosts[postId]) {
        return { ok: false, alreadyLiked: true, likes: post.likes };
      }
      likedPosts[postId] = true;
      post.likes += 1;
      return { ok: true, authorId: post.authorId, likes: post.likes };
    }

    function publishPlayerPost(templateIdx, playerName, day) {
      const d = day || 1;
      if (lastPostDay === d) {
        return { ok: false, reason: 'Ya publicaste hoy en KovacApp. Volvé mañana.' };
      }
      const txt = PLAYER_POST_TEMPLATES[templateIdx] || PLAYER_POST_TEMPLATES[0];
      lastPostDay = d;
      const unlockedCount = Object.keys(unlocked).length;
      const post = {
        id: 'p_me_' + (nextPostSeq++),
        authorId: 'player',
        authorName: (playerName || 'Estudiante'),
        handle: '@vos.unlam',
        icon: '🎓',
        text: txt,
        likes: Math.min(12, 2 + unlockedCount),
        day: d
      };
      posts.unshift(post);
      if (posts.length > 30) posts.length = 30;
      return { ok: true, post };
    }

    function replyDM(contactId, choiceIdx, day) {
      const def = getContactDef(contactId);
      if (!def || !unlocked[contactId]) return { ok: false, reason: 'Contacto bloqueado' };
      const d = day || 1;
      const ansKey = contactId + '_' + d;
      if (dmAnswered[ansKey]) return { ok: false, reason: 'Ya respondiste este mensaje hoy.' };
      const ch = def.dmChoices[choiceIdx] || def.dmChoices[0];
      const thread = ensureChat(contactId);
      thread.push({ from: 'me', text: ch.label.replace(/[“”]/g, ''), day: d });
      thread.push({ from: 'them', text: ch.reply, day: d });
      if (thread.length > 24) thread.splice(0, thread.length - 24);
      dmAnswered[ansKey] = true;
      return { ok: true, reply: ch.reply, effects: ch.effects || {}, contact: def };
    }

    function pingContact(contactId, day) {
      const def = getContactDef(contactId);
      if (!def || !unlocked[contactId]) return { ok: false, reason: 'Contacto bloqueado' };
      const d = day || 1;
      if (lastPingDay[contactId] === d) return { ok: false, reason: 'Ya le mandaste saludo hoy.' };
      lastPingDay[contactId] = d;
      const thread = ensureChat(contactId);
      const reply = '¡Qué onda! Gracias por el saludo 👋 Nos cruzamos por ' + def.location + '.';
      thread.push({ from: 'me', text: '👋 ¡Hola ' + def.name.split(' ')[0] + '!', day: d });
      thread.push({ from: 'them', text: reply, day: d });
      if (thread.length > 24) thread.splice(0, thread.length - 24);
      return { ok: true, reply, affinityBonus: 8, contact: def };
    }

    function pushDailyDM(day) {
      const ids = Object.keys(unlocked).filter(function (id) { return !!getContactDef(id); });
      if (ids.length === 0) return null;
      const pickId = ids[(day || 1) % ids.length];
      const def = getContactDef(pickId);
      const thread = ensureChat(pickId);
      const hasPromptToday = thread.some(function (m) { return m.day === day && m.text === def.dmPrompt; });
      if (!hasPromptToday) {
        thread.push({ from: 'them', text: def.dmPrompt, day: day || 1 });
        unreadCount += 1;
      }
      return def;
    }

    function markAllRead() {
      unreadCount = 0;
    }

    function getState(day) {
      const d = day || 1;
      const contactList = CONTACTS.map(function (c) {
        const isUnl = !!unlocked[c.id];
        const ansKey = c.id + '_' + d;
        return {
          id: c.id,
          name: c.name,
          handle: c.handle,
          icon: c.icon,
          bio: c.bio,
          location: c.location,
          unlocked: isUnl,
          canPingToday: isUnl && lastPingDay[c.id] !== d,
          pendingDM: isUnl && !dmAnswered[ansKey],
          dmPrompt: c.dmPrompt,
          dmChoices: c.dmChoices.map(function (ch, idx) { return { idx, label: ch.label }; }),
          messages: ensureChat(c.id).slice()
        };
      });
      return {
        unreadCount,
        contacts: contactList,
        unlockedCount: contactList.filter(function (c) { return c.unlocked; }).length,
        totalContacts: CONTACTS.length,
        posts: posts.map(function (p) { return Object.assign({}, p, { liked: !!likedPosts[p.id] }); }),
        canPostToday: lastPostDay !== d,
        postTemplates: PLAYER_POST_TEMPLATES.slice()
      };
    }

    function serialize() {
      const chatsCopy = {};
      Object.keys(chats).forEach(function (k) {
        chatsCopy[k] = chats[k].map(function (m) { return Object.assign({}, m); });
      });
      return {
        unlocked: Object.assign({}, unlocked),
        posts: posts.map(function (p) { return Object.assign({}, p); }),
        likedPosts: Object.assign({}, likedPosts),
        chats: chatsCopy,
        dmAnswered: Object.assign({}, dmAnswered),
        lastPostDay,
        lastPingDay: Object.assign({}, lastPingDay),
        unreadCount,
        nextPostSeq
      };
    }

    function restore(data) {
      if (!data || typeof data !== 'object') return;
      unlocked = (data.unlocked && typeof data.unlocked === 'object') ? Object.assign({ kovac: true }, data.unlocked) : { kovac: true };
      if (Array.isArray(data.posts)) posts = data.posts.map(function (p) { return Object.assign({}, p); });
      likedPosts = (data.likedPosts && typeof data.likedPosts === 'object') ? Object.assign({}, data.likedPosts) : {};
      chats = {};
      if (data.chats && typeof data.chats === 'object') {
        Object.keys(data.chats).forEach(function (k) {
          if (Array.isArray(data.chats[k])) {
            chats[k] = data.chats[k].map(function (m) { return Object.assign({}, m); });
          }
        });
      }
      dmAnswered = (data.dmAnswered && typeof data.dmAnswered === 'object') ? Object.assign({}, data.dmAnswered) : {};
      lastPostDay = typeof data.lastPostDay === 'number' ? data.lastPostDay : -1;
      lastPingDay = (data.lastPingDay && typeof data.lastPingDay === 'object') ? Object.assign({}, data.lastPingDay) : {};
      unreadCount = typeof data.unreadCount === 'number' ? data.unreadCount : 0;
      nextPostSeq = typeof data.nextPostSeq === 'number' ? data.nextPostSeq : 100;
    }

    return {
      unlockContact,
      addSystemPost,
      likePost,
      publishPlayerPost,
      replyDM,
      pingContact,
      pushDailyDM,
      markAllRead,
      getState,
      serialize,
      restore
    };
  }

  ns.KovacApp = {
    CONTACTS,
    PLAYER_POST_TEMPLATES,
    createKovacApp
  };
})(window.UNLaM);
