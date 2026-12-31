window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const RANK_THRESHOLDS = [0, 30, 65, 100]; // Rango 0 -> 1 -> 2 -> 3

  const COMPANIONS = [
    {
      id: 'miziano',
      name: 'Miziano Tesiano',
      shortName: 'Miziano',
      icon: '💻',
      location: 'Afuera del DIIT · 100s',
      perkId: 'exam_hints',
      perkLabel: 'Pistas en todos los exámenes (Rango 3)',
      idleReply: [
        'Meté ejercicios todos los días, acordate: PCS es materia filtro.',
        '¿Ya fuiste al Aula 134? Llegá antes de las 08:00.',
        'Con el grupo firme no te baja ni el final más bravo.'
      ]
    },
    {
      id: 'mica',
      name: 'Mica (DIIT)',
      shortName: 'Mica',
      icon: '📚',
      location: 'Afuera del DIIT · 100s',
      perkId: 'library_boost',
      perkLabel: '+20% progreso extra al estudiar en Biblioteca (Rango 3)',
      idleReply: [
        '¡Nos vemos en la Leopoldo Marechal!',
        'Cuando resumís con apuntes de El Mástil rinde muchísimo más.',
        '¡Vamos a aprobar todo el ingreso juntos!'
      ]
    },
    {
      id: 'nahu',
      name: 'Nahu (DIIT)',
      shortName: 'Nahu',
      icon: '💸',
      location: 'Afuera del DIIT · 100s',
      perkId: 'discount',
      perkLabel: '25% de descuento en Buffet y El Mástil (Rango 3)',
      idleReply: [
        'Si necesitás ahorrar, fijate si te conviene comer en casa.',
        'Cuando nos hicimos amigos en el Buffet ya nos tratan como VIP.',
        'Cuidá las faltas: más de 4 y quedás afuera del examen.'
      ]
    },
    {
      id: 'lucia',
      name: 'Lucía (Comunicación)',
      shortName: 'Lucía',
      icon: '🎙️',
      location: 'Corredor Central',
      perkId: 'extra_allowance',
      perkLabel: '+$1.500 extra de viático diario al dormir (Rango 3)',
      idleReply: [
        '¡Después pasá por Radio Universidad FM 89.1!',
        'La gente de la facu se re copa para las notas.',
        '¡Gracias por bancarme con las entrevistas del campus!'
      ]
    },
    {
      id: 'kovac',
      name: 'Kovac',
      shortName: 'Kovac',
      icon: '📱',
      location: 'Plaza de San Justo',
      perkId: 'kovac_vip',
      perkLabel: '+25% recompensa en eventos diarios (Rango 3)',
      idleReply: [
        '¿Ya revisaste el muro de KovacApp hoy? [P]',
        'Estoy preparando la próxima actualización de la app.',
        '¡Gracias por sumar gente desde San Justo!'
      ]
    },
    {
      id: 'brenda',
      name: 'Brenda (Arq.)',
      shortName: 'Brenda',
      icon: '🎨',
      location: 'Plaza de San Justo',
      perkId: 'plaza_discount',
      perkLabel: '25% de descuento en Kiosco La Peatonal (Rango 3)',
      idleReply: [
        '¡La luz de la tarde sobre la Catedral es increíble!',
        'Cuando quieras traete un mate y dibujamos.',
        'En La Peatonal ya nos hacen precio de amigos.'
      ]
    },
    {
      id: 'gabo',
      name: 'Gabo (Tutor)',
      shortName: 'Gabo',
      icon: '📐',
      location: 'Plaza de San Justo',
      perkId: 'free_tutor',
      perkLabel: 'Repasos de ejercicios GRATIS en la Plaza (Rango 3)',
      idleReply: [
        'Practicar un ejercicio por día te ahorra horas antes del final.',
        'Si te trabás en algún tema del cronograma, traelo a la plaza.',
        '¡Vas re bien con el Ingreso!'
      ]
    }
  ];

  // Eventos de historia por rango (0 -> 1 -> 2) con 2-3 decisiones cada uno
  const RANK_EVENTS = {
    miziano: [
      {
        key: 'miziano_e0',
        text: 'PCS es materia filtro. Si no practicás código y diagramas desde el primer día, te pasa por arriba. ¿Vos venís mentalizado o recién arrancás?',
        choices: [
          {
            label: '“Pasame tips para sobrevivir al ingreso”',
            reply: 'Así me gusta. Anotá: no faltes a más de 4 clases, llegá puntual a las 08:00 y no subestimes la Biblioteca.',
            affinity: 32,
            effects: { minutes: 15 }
          },
          {
            label: '“Te invito un café y lo charlamos” (-$1.000)',
            reply: '¡Sos un crack! Con un café de por medio te cuento todos los secretos del DIIT.',
            affinity: 40,
            requiresMoney: 1000,
            effects: { money: -1000, energy: 10, minutes: 20 }
          },
          {
            label: '“Nah, seguro es re fácil”',
            reply: 'Uf, famoso último dicho de ingresante... Igual te banco, cuando te golpee la realidad vení que te ayudo.',
            affinity: 15,
            effects: {}
          }
        ]
      },
      {
        key: 'miziano_e1',
        text: 'Che, estoy medio bajón… casi dejo la carrera el cuatrimestre pasado por PCS. ¿Vos pensás que vale la pena seguir?',
        choices: [
          {
            label: '“Obvio, si te trabás lo resolvemos en grupo”',
            reply: 'Gracias posta. A veces uno necesita escuchar eso para no soltar la toalla. Me re levantaste el ánimo.',
            affinity: 36,
            effects: { energy: -5, minutes: 25, libraryBoostSubject: 'matematica', libraryBoostHours: 1 }
          },
          {
            label: '“Hacé una pausa, dormí bien y seguí”',
            reply: 'Tenés razón, quemarse no sirve de nada. Vamos a meterle con cabeza.',
            affinity: 28,
            effects: { energy: 5, minutes: 15 }
          }
        ]
      },
      {
        key: 'miziano_e2',
        text: 'Te veo re enchufado con el ingreso de Ingeniería. Tengo un resumen secreto de trampas típicas de examen… ¿cómo lo encaramos?',
        choices: [
          {
            label: '“Repasémoslo juntos ahora mismo”',
            reply: '¡Listo! Desde ahora cuando rindas cualquier examen te voy a dejar pistas clave en el margen.',
            affinity: 38,
            effects: { minutes: 30, libraryBoostSubject: 'geometria', libraryBoostHours: 1.5 }
          },
          {
            label: '“Guardalo para cuando rindamos”',
            reply: 'Dale, confiá en mí: el día del examen vas a tener mis pistas listas.',
            affinity: 35,
            effects: {}
          }
        ]
      }
    ],
    mica: [
      {
        key: 'mica_e0',
        text: 'Coincido con Miziano Tesiano, PCS te liquida si te dormís. Para el ingreso de Ingeniería (Matemática, Geometría y Seminario), ir a la Biblioteca te salva la vida.',
        choices: [
          {
            label: '“¿Armamos grupo fijo de Biblioteca?”',
            reply: '¡Re sí! Si nos organizamos y traemos apuntes de El Mástil, metemos todo de una.',
            affinity: 32,
            effects: { libraryBoostSubject: 'matematica', libraryBoostHours: 0.5 }
          },
          {
            label: '“Todavía no fui, ¿me guiás?”',
            reply: 'Queda entre el 400s y el Gimnasio Fangio. Te recomiendo ir con hambre, sueño y baño llenos porque cada sesión son hasta 3 horas.',
            affinity: 26,
            effects: {}
          }
        ]
      },
      {
        key: 'mica_e1',
        text: '¡Nooo! Se me volaron todas las hojas del apunte de Geometría con el viento en el corredor central. ¿Me das una mano?',
        choices: [
          {
            label: '“Corramos a juntarlas todas”',
            reply: '¡Qué genio/a! Juntamos casi todas y de paso repasamos los teoremas.',
            affinity: 38,
            effects: { energy: -8, minutes: 20, libraryBoostSubject: 'geometria', libraryBoostHours: 1 }
          },
          {
            label: '“Te paso mis notas de clase”',
            reply: 'Me salvás el cuatrimestre. Te debo una.',
            affinity: 32,
            effects: { minutes: 10 }
          }
        ]
      },
      {
        key: 'mica_e2',
        text: 'Ya agarré un método buenísimo para estudiar el doble en la Leopoldo Marechal. ¿Querés que te lo comparta?',
        choices: [
          {
            label: '“¡Sí, enseñame el método!”',
            reply: '¡Hecho! Desde hoy cada vez que estudies en la Biblioteca rendís +20% más.',
            affinity: 40,
            effects: { minutes: 25, libraryBoostSubject: 'seminario', libraryBoostHours: 1 }
          },
          {
            label: '“Mostrame con mates después”',
            reply: 'Obvio, ya te queda activo el bonus para cuando vayas a estudiar.',
            affinity: 35,
            effects: { hunger: 10, energy: 10 }
          }
        ]
      }
    ],
    nahu: [
      {
        key: 'nahu_e0',
        text: 'Las aulas del ingreso están acá arriba en el DIIT (134, 136 y 138). ¡Eso sí, no te patines toda la plata el primer día!',
        choices: [
          {
            label: '“¿Dónde se come barato?”',
            reply: 'En tu depto es gratis desde la heladera, y si te quedás en la facu pedí medialunas o café en el Buffet.',
            affinity: 30,
            effects: {}
          },
          {
            label: '“¿Te pinta juntar para un apunte?” (-$1.000)',
            reply: '¡Qué buen compañero! Me guardo tu contacto para sacar promos en El Mástil y el Buffet.',
            affinity: 40,
            requiresMoney: 1000,
            effects: { money: -1000, libraryBoostSubject: 'matematica', libraryBoostHours: 0.5 }
          }
        ]
      },
      {
        key: 'nahu_e1',
        text: '¡Uh, me quedé sin efectivo justo antes de comprar una fotocopia urgente en El Mástil! ¿Me hacés la segunda?',
        choices: [
          {
            label: '“Te presto $1.000 sin drama”',
            reply: 'Sos de fierro. Apenas cobre te lo devuelvo… ¡y mirá, ya te consigo descuento con los pibes del Buffet!',
            affinity: 40,
            requiresMoney: 1000,
            effects: { money: -1000 }
          },
          {
            label: '“Te acompaño a ver si Carlos te fía”',
            reply: '¡Buena idea! Carlos nos conoce, seguro nos aguanta hasta mañana.',
            affinity: 25,
            effects: { minutes: 15 }
          }
        ]
      },
      {
        key: 'nahu_e2',
        text: '¡Buenas noticias! Me encargué de los combos del grupo con la gente del Buffet y El Mástil. ¿Lo activamos para vos?',
        choices: [
          {
            label: '“¡De una, sos el mejor!”',
            reply: 'Listo: desde ahora tenés 25% de descuento en el Buffet y en El Mástil.',
            affinity: 38,
            effects: { money: 1000 }
          },
          {
            label: '“Convidamos unas medialunas”',
            reply: '¡Obvio! Ahí tenés el descuento activado en ambos locales.',
            affinity: 38,
            effects: { hunger: 20, energy: 10 }
          }
        ]
      }
    ],
    lucia: [
      {
        key: 'lucia_e0',
        text: '¡Hola! Soy Lucía de Comunicación. Estoy armando una nota para Radio Universidad sobre cómo sobreviven los ingresantes del DIIT. ¿Te copa contestar?',
        choices: [
          {
            label: '“Sí, dale con la entrevista”',
            reply: '¡Genial! Me encantó tu onda. Con tu testimonio seguro me aprueban el programa.',
            affinity: 35,
            effects: { money: 1500, minutes: 20 }
          },
          {
            label: '“Contame vos primero el chisme del campus”',
            reply: '¡Jaja! Dicen que un ingresante se durmió en el 200 y lo tuvieron que llevar entre cuatro a Enfermería.',
            affinity: 28,
            effects: { minutes: 10 }
          }
        ]
      },
      {
        key: 'lucia_e1',
        text: 'Necesito un toque técnico para el especial del Ingreso de Ingeniería en FM 89.1. ¿Me das una mano con el guión?',
        choices: [
          {
            label: '“Sí, armamos el bloque juntos”',
            reply: '¡Quedó espectacular! El productor nos pasó un pequeño incentivo por la ayuda.',
            affinity: 38,
            effects: { money: 2000, energy: -10, minutes: 30 }
          },
          {
            label: '“Te tiro las frases icónicas del DIIT”',
            reply: '¡Oro puro! Abrir el programa diciendo “PCS es materia filtro” va a ser un éxito.',
            affinity: 30,
            effects: { minutes: 15 }
          }
        ]
      },
      {
        key: 'lucia_e2',
        text: '¡El programa la rompió! Querían contratar a alguien para colaborar con notas cortas de estudiantes cada día. ¿Te prendés?',
        choices: [
          {
            label: '“¡Sí, me re sirve para los viáticos!”',
            reply: '¡Trato hecho! A partir de hoy cobrás +$1.500 extra de viático cada día al dormir.',
            affinity: 40,
            effects: { money: 1500 }
          },
          {
            label: '“Lo hago por el amor al campus (y la plata)”',
            reply: '¡Jaja, crack! Ya quedó sumado el +$1.500 extra a tu viático diario.',
            affinity: 38,
            effects: { money: 1500, energy: 10 }
          }
        ]
      }
    ],
    kovac: [
      {
        key: 'kovac_e0',
        text: '¡Armé KovacApp desde mi compu para que nadie esté perdido en el Ingreso! ¿Qué función le sumarías primero?',
        choices: [
          {
            label: '“Un mapa de Wi-Fi que funcione posta”',
            reply: '¡Genial! Primera parada: Dirección de Alumnos, obvio.',
            affinity: 34,
            effects: { money: 600, minutes: 15 }
          },
          {
            label: '“Avisos de eventos en la Plaza y la facu”',
            reply: '¡Re buena idea! Ya te habilité el botón de evento del día en la app.',
            affinity: 36,
            effects: { energy: 8, minutes: 15 }
          }
        ]
      },
      {
        key: 'kovac_e1',
        text: 'Se cayó el server de KovacApp justo antes de una expo en San Justo. ¿Me hacés la segunda probando los mensajes?',
        choices: [
          {
            label: '“Sí, testeamos todos los chats ahora”',
            reply: '¡Sos un/a genio/a! Quedó andando diez puntos. Te paso un café.',
            affinity: 38,
            effects: { energy: 12, minutes: 25 }
          },
          {
            label: '“Revisá los logs y reiniciá con calma”',
            reply: 'Clave no entrar en pánico. Era un índice faltante, ¡ya volvió!',
            affinity: 32,
            effects: { money: 800, minutes: 20 }
          }
        ]
      },
      {
        key: 'kovac_e2',
        text: '¡KovacApp llegó a 1.000 usuarios en La Matanza! ¿Querés ser co-embajador/a oficial del campus?',
        choices: [
          {
            label: '“¡De una, sumo a todo el DIIT!”',
            reply: '¡Hecho! Desde hoy cobrás +25% extra en recompensas de eventos diarios.',
            affinity: 40,
            effects: { money: 1500 }
          },
          {
            label: '“Solo si me das badge verificado”',
            reply: '¡Trato cerrado! Ya tenés tu +25% en eventos diarios activo.',
            affinity: 38,
            effects: { money: 1200, energy: 10 }
          }
        ]
      }
    ],
    brenda: [
      {
        key: 'brenda_e0',
        text: '¡Hola! Vengo a dibujar la Plaza de San Justo todas las tardes. ¿Te gusta la arquitectura del barrio?',
        choices: [
          {
            label: '“La Catedral y la plaza son un diez”',
            reply: '¡Sí! Me encanta la mezcla de ladrillo antiguo y árboles enormes.',
            affinity: 34,
            effects: { energy: 10, minutes: 15 }
          },
          {
            label: '“Te compro un café en La Peatonal” (-$1.000)',
            reply: '¡Ay qué gesto! Así da gusto croquizar al sol.',
            affinity: 40,
            requiresMoney: 1000,
            effects: { money: -1000, energy: 18, hunger: 10, minutes: 20 }
          }
        ]
      },
      {
        key: 'brenda_e1',
        text: 'Me faltan dos láminas para la entrega de Representación Gráfica… ¿me ayudás a elegir la mejor paleta?',
        choices: [
          {
            label: '“Tonos cálidos del atardecer en Arieta”',
            reply: '¡Quedó espectacular! El profe me va a felicitar seguro.',
            affinity: 38,
            effects: { energy: -5, minutes: 20 }
          },
          {
            label: '“Verde UNLaM y dorado como contraste”',
            reply: '¡Muy original! Re identifica al barrio.',
            affinity: 35,
            effects: { money: 700, minutes: 15 }
          }
        ]
      },
      {
        key: 'brenda_e2',
        text: 'Le hice el cartel pintado a mano al Kiosco La Peatonal y me dieron tarjeta de descuento para amigos. ¿La querés?',
        choices: [
          {
            label: '“¡Sí, me salva la merienda!”',
            reply: '¡Listo! Desde hoy tenés 25% de descuento en Kiosco La Peatonal.',
            affinity: 40,
            effects: { hunger: 15, energy: 10 }
          },
          {
            label: '“¡Sos una capa, gracias!”',
            reply: '¡A disfrutar esos helados y facturas con descuento!',
            affinity: 38,
            effects: { energy: 15 }
          }
        ]
      }
    ],
    gabo: [
      {
        key: 'gabo_e0',
        text: 'Armé un cuadernillo con ejercicios típicos del cronograma de Matemática y Geometría. ¿Cómo la llevás?',
        choices: [
          {
            label: '“Me sirve practicar más rápido”',
            reply: 'La clave es leer el enunciado una vez y marcar datos. ¡Te voy a ayudar!',
            affinity: 35,
            effects: { tutorPts: 3, minutes: 20 }
          },
          {
            label: '“Recién arranco, pero le meto onda”',
            reply: 'Perfecto, arrancar temprano te da ventaja sobre medio curso.',
            affinity: 30,
            effects: { energy: 8 }
          }
        ]
      },
      {
        key: 'gabo_e1',
        text: 'Un pibe de la 136 no entendía Pitágoras y me pidió una mano. ¿Nos sumamos los dos a explicarle?',
        choices: [
          {
            label: '“Sí, explicando uno aprende el doble”',
            reply: '¡Tal cual! Ahora vos también lo tenés re claro para el examen.',
            affinity: 38,
            effects: { tutorPts: 4, energy: -6, minutes: 25 }
          },
          {
            label: '“Te tiro el dibujo del triángulo”',
            reply: '¡Con un buen gráfico sale solo! Tremendo equipo.',
            affinity: 32,
            effects: { tutorPts: 2, minutes: 15 }
          }
        ]
      },
      {
        key: 'gabo_e2',
        text: 'Che, nos re llevamos bien estudiando en la plaza. ¿Para qué te voy a cobrar los repasos si ya somos grupo?',
        choices: [
          {
            label: '“¡Sos un tipazo, mil gracias!”',
            reply: 'Listo: desde ahora todos los repasos de ejercicios en la Plaza son GRATIS.',
            affinity: 40,
            effects: { tutorPts: 5 }
          },
          {
            label: '“Te lo compenso con unos mates”',
            reply: '¡Trato hecho! Repasos gratis siempre que me cruces.',
            affinity: 38,
            effects: { tutorPts: 4, energy: 10 }
          }
        ]
      }
    ]
  };

  const DAILY_EVENTS = [
    {
      id: 'de_620_rush',
      icon: '🚌',
      title: 'El 620 viene repleto',
      text: 'En la parada de San Justo el colectivo 620 llega hasta las manos. ¿Subís apretado o esperás el siguiente?',
      choices: [
        { label: 'Subir igual y llegar rápido', reply: 'Te colgaste del pasamanos pero llegaste puntual.', effects: { energy: -10, minutes: 5 } },
        { label: 'Esperar el próximo (20 min)', reply: 'Viajaste sentado y re tranquilo.', effects: { energy: 10, minutes: 20 } }
      ]
    },
    {
      id: 'de_billete',
      icon: '💵',
      title: '¡Hallazgo en la vereda!',
      text: 'Al bajar hacia la plaza ves un billete de $2.000 medio tapado por hojas secas. Nadie alrededor.',
      choices: [
        { label: 'Guardarlo para fotocopias', reply: 'Te salvó el presupuesto de la semana (+$2.000).', effects: { money: 2000 } },
        { label: 'Usarlo para invitar facturas al grupo', reply: '¡Quedaste como un/a ídolo/a! Subiste energía y ánimo.', effects: { hunger: 20, energy: 15, affinityAll: 6 } }
      ]
    },
    {
      id: 'de_apunte_suelto',
      icon: '📄',
      title: 'Apuntes volando por el viento',
      text: 'Un estudiante se tropezó en el corredor y se le mezclaron todas las hojas del Ingreso.',
      choices: [
        { label: 'Ayudarlo a ordenar todo', reply: 'Te lo agradeció y te pasó un resumen clave (+4 pts comprensión).', effects: { tutorPts: 4, energy: -6, minutes: 15 } },
        { label: 'Juntar dos y seguir apurado', reply: 'Un buen gesto rápido sin perder tiempo.', effects: { energy: 2, minutes: 5 } }
      ]
    },
    {
      id: 'de_radio_trivia',
      icon: '🎙️',
      title: 'Trivia relámpago de FM 89.1',
      text: 'Te cruzan con el micrófono en la entrada: "¿Cuántas faltas máximas tiene el Ingreso?"',
      choices: [
        { label: '“¡4 faltas, con 5 quedás afuera!”', reply: '¡Correcto! Ganaste un voucher para el Buffet (+$1.500).', effects: { money: 1500, energy: 5 } },
        { label: '“Eh… ¿10?”', reply: '¡Uy, no! Te dieron una calco de consuelo y risas.', effects: { energy: 4 } }
      ]
    },
    {
      id: 'de_medialunas',
      icon: '🥐',
      title: 'Promo sorpresa en el Buffet',
      text: 'Sacaron una bandeja recién horneada de medialunas tibias antes de que se forme fila.',
      choices: [
        { label: 'Aprovechar la promo (-$700)', reply: '¡Riquísimas! Energía y hambre arriba.', effects: { money: -700, hunger: 32, energy: 14 } },
        { label: 'Seguir de largo y cuidar el bolsillo', reply: 'Autocontrol universitario nivel 10.', effects: { money: 300 } }
      ]
    },
    {
      id: 'de_encuesta',
      icon: '📋',
      title: 'Encuesta rápida de KovacApp',
      text: 'Están haciendo una encuesta de 5 minutos sobre hábitos de estudio en La Matanza.',
      choices: [
        { label: 'Contestar con sinceridad', reply: 'Te agradecieron con una recarga simbólica (+$1.200).', effects: { money: 1200, minutes: 10 } },
        { label: 'Pedir el link para compartirla', reply: 'Te sentiste parte de la comunidad (+6 afinidad con todos).', effects: { affinityAll: 6, minutes: 5 } }
      ]
    },
    {
      id: 'de_firulais_cookie',
      icon: '🐶',
      title: 'Firulais encontró una galletita',
      text: 'El perrito del campus te mira con ojos gigantes esperando una caricia antes de clase.',
      choices: [
        { label: 'Mimar a Firulais un rato', reply: 'Se puso a girar de alegría. ¡Te recargaste de buena vibra!', effects: { energy: 18, minutes: 10 } },
        { label: 'Sacarle foto para KovacApp', reply: '¡Llenaste de likes el muro del campus!', effects: { money: 500, affinityAll: 4 } }
      ]
    },
    {
      id: 'de_corte_luz',
      icon: '⚡',
      title: 'Se cortó el Wi-Fi por 15 minutos',
      text: 'Caída momentánea de red cerca del 100s. Todos miran el techo confundidos.',
      choices: [
        { label: 'Aprovechar y repasar en papel', reply: '¡Concentración total! (+4 pts comprensión).', effects: { tutorPts: 4, energy: -4, minutes: 15 } },
        { label: 'Salir al patio a tomar aire', reply: 'Relajaste la vista y volviste renovado.', effects: { energy: 15, minutes: 15 } }
      ]
    },
    {
      id: 'de_torneo_futbol',
      icon: '⚽',
      title: 'Picadito relámpago en las canchas',
      text: 'Falta uno para completar un 5 vs 5 en el sector deportivo. ¿Te sumás un rato?',
      choices: [
        { label: 'Jugar 20 minutos', reply: '¡Metiste un golazo! Gastaste energía pero estás feliz.', effects: { energy: -14, hunger: -10, affinityAll: 8, minutes: 20 } },
        { label: 'Mirar y alentar desde afuera', reply: 'Buen clima y cero cansancio.', effects: { energy: 8, minutes: 15 } }
      ]
    },
    {
      id: 'de_mate_plaza',
      icon: '🧉',
      title: 'Ronda de mates en la plaza',
      text: 'Un grupo de ingresantes comparte mates cerca de la fuente y te invitan a sentarte.',
      choices: [
        { label: 'Sumarte a la ronda', reply: 'Charlaste de profes, aulas y tips de estudio.', effects: { hunger: 12, energy: 12, bladder: -8, tutorPts: 2, minutes: 20 } },
        { label: 'Saludar y seguir tu ruta', reply: 'Seguís enfocado/a en tus objetivos del día.', effects: { energy: 4 } }
      ]
    },
    {
      id: 'de_changa',
      icon: '💻',
      title: 'Mini-changa de diseño/PC',
      text: 'Un vecino de San Justo necesita ayuda para ordenar un archivo de planilla urgente.',
      choices: [
        { label: 'Resolverlo en 30 min', reply: '¡Excelente! Te pagó $2.500 en mano.', effects: { money: 2500, energy: -10, minutes: 30 } },
        { label: 'Pasarle el contacto a otro compa', reply: 'Todos te agradecieron la onda (+6 afinidad).', effects: { affinityAll: 6 } }
      ]
    },
    {
      id: 'de_resumen_dios',
      icon: '📚',
      title: 'Apareció el "Resumen Legendario"',
      text: 'En el banco de la biblioteca alguien dejó una copia extra de ejercicios resueltos del cronograma.',
      choices: [
        { label: 'Estudiar los ejercicios clave', reply: '¡Oro puro para el examen! (+5 pts comprensión).', effects: { tutorPts: 5, energy: -8, minutes: 25 } },
        { label: 'Llevarlo a Bedelía', reply: 'Buena acción: la bedel te convidó un café (+15% energía).', effects: { energy: 15, affinityAll: 5 } }
      ]
    },
    {
      id: 'de_shopping_promo',
      location: 'shopping',
      icon: '🛍️',
      title: 'Cupón sorpresa en el Shopping',
      text: 'Te regalan un cupón de descuento en el Patio de Comidas de San Justo Shopping.',
      choices: [
        { label: 'Usarlo en un licuado y papas', reply: '¡Qué golazo! (+25% hambre, +20% energía).', effects: { hunger: 25, energy: 20 } },
        { label: 'Canjearlo por saldo en efectivo', reply: '¡Ahorro inteligente! (+$1.800).', effects: { money: 1800 } }
      ]
    },
    {
      id: 'de_estacion_tren',
      location: 'estacion',
      icon: '🚂',
      title: 'Feria relámpago en el Andén',
      text: 'Llegó un cajón de revistas y libros técnicos en Estación San Justo.',
      choices: [
        { label: 'Ojear los resúmenes de ingreso', reply: '¡Te llevaste buenos tips! (+4 pts comprensión).', effects: { tutorPts: 4, minutes: 15 } },
        { label: 'Ayudar a bajar las cajas', reply: 'Don Jorge te invitó churros y te dio +$1.600.', effects: { money: 1600, hunger: 18 } }
      ]
    },
    {
      id: 'de_parque_truco',
      location: 'parque',
      icon: '🌳',
      title: 'Ronda abierta en Parque San Justo',
      text: 'Están armando una rueda de mates y truco bajo la sombra en el parque.',
      choices: [
        { label: 'Sumarte unos minutos', reply: '¡Qué buen clima! (+20% energía, +6 afinidad grupal).', effects: { energy: 20, affinityAll: 6, minutes: 20 } },
        { label: 'Aprovechar para trotar una vuelta', reply: 'Recargaste cabeza y cuerpo (+15% energía, +$600 hallazgo).', effects: { energy: 15, money: 600, minutes: 15 } }
      ]
    },
    {
      id: 'de_arcade_torneo',
      location: 'arcade',
      icon: '🕹️',
      title: 'Fichas gratis en el Arcade',
      text: '¡Nacho está regalando fichas promocionales por el aniversario del ciber!',
      choices: [
        { label: 'Jugar una ronda demo', reply: '¡Te ganaste un cupón de +$1.500 y buena onda!', effects: { money: 1500, energy: 10 } },
        { label: 'Charlar con los speedrunners', reply: 'Aprendiste un par de trucos (+3 pts comprensión, +10% energía).', effects: { tutorPts: 3, energy: 10 } }
      ]
    },
    {
      id: 'de_bar_muzza',
      location: 'bar',
      icon: '🍕',
      title: 'Degustación en El Farol',
      text: '¡Acaban de sacar una fugazzeta rellena de prueba en la barra de El Farol!',
      choices: [
        { label: 'Probar una porción caliente', reply: '¡Increíble! (+30% hambre, +15% energía).', effects: { hunger: 30, energy: 15 } },
        { label: 'Dar una mano con el reparto interno', reply: 'Tano te tiró +$1.200 de propina.', effects: { money: 1200, energy: -6 } }
      ]
    }
  ];

  const ZONE_LABELS = {
    campus: '🏫 Campus UNLaM',
    plaza: '🌳 Plaza de San Justo',
    bar: '🍕 Pizzería El Farol',
    arcade: '🕹️ Arcade San Justo',
    shopping: '🛍️ San Justo Shopping',
    estacion: '🚂 Estación San Justo',
    parque: '🌳 Parque San Justo',
    home: '🏠 Mi Departamento'
  };

  function getSceneZone(sceneId) {
    if (!sceneId) return 'campus';
    if (sceneId === 'departamento' || sceneId === 'casa_amigo') return 'home';
    if (sceneId === 'plaza_san_justo') return 'plaza';
    if (sceneId === 'bar_san_justo') return 'bar';
    if (sceneId === 'arcade_san_justo') return 'arcade';
    if (sceneId === 'shopping_san_justo') return 'shopping';
    if (sceneId === 'estacion_san_justo') return 'estacion';
    if (sceneId === 'parque_san_justo') return 'parque';
    return 'campus';
  }

  const EVENT_ZONE_MAP = {
    de_620_rush: 'plaza',
    de_billete: 'plaza',
    de_encuesta: 'plaza',
    de_mate_plaza: 'plaza',
    de_changa: 'plaza'
  };
  DAILY_EVENTS.forEach(function (ev) {
    if (!ev.location) ev.location = EVENT_ZONE_MAP[ev.id] || 'campus';
  });

  function dailyHangoutEvent(comp, day) {
    return {
      key: comp.id + '_daily_' + day,
      text: '¿Cómo venís con la cursada hoy? ¿Tenés un ratito para el grupo?',
      choices: [
        {
          label: '“Tomemos unos mates y charlemos”',
          reply: '¡Qué bien vienen unos mates en el campus para despejar!',
          affinity: 15,
          effects: { hunger: 12, energy: 10, bladder: -8, minutes: 20 }
        },
        {
          label: '“Repasemos juntos un toque”',
          reply: '¡Buenísimo! Entre dos sale mucho más rápido.',
          affinity: 18,
          effects: { energy: -8, minutes: 25, libraryBoostSubject: 'matematica', libraryBoostHours: 0.5 }
        },
        {
          label: '“Paso rápido, nos vemos después”',
          reply: 'Dale, metele con todo y cualquier cosa chiflame.',
          affinity: 5,
          effects: {}
        }
      ]
    };
  }

  const MAIN_QUESTS = [
    {
      id: 'q_meet_group',
      title: 'Conocé al grupo afuera del DIIT',
      desc: 'Hablá con Miziano Tesiano, Mica y Nahu afuera del edificio 100s.',
      reward: 1500
    },
    {
      id: 'q_first_class',
      title: 'Arrancá la cursada y tus apuntes',
      desc: 'Tomá tu primera clase de Matemática (Aula 134) y comprá un apunte en El Mástil.',
      reward: 2000
    },
    {
      id: 'q_library_bond',
      title: 'Grupo de estudio en acción',
      desc: 'Estudiá en la Biblioteca y alcanzá Rango 1 con al menos 2 compañeros.',
      reward: 2000
    },
    {
      id: 'q_pass_math',
      title: 'Aprobar Matemática',
      desc: 'Completá las 6 clases y aprobá el examen en el Aula 134 (DIIT).',
      reward: 3000
    },
    {
      id: 'q_pass_geo',
      title: 'Aprobar Geometría',
      desc: 'Aprobá Geometría (Aula 136) y alcanzá Rango 2 con 2 compañeros.',
      reward: 3500
    },
    {
      id: 'q_graduate',
      title: 'Ingresante Oficial del DIIT',
      desc: 'Aprobá Seminario (Aula 138) y cerrá el Ingreso con el grupo. ¡Próximo desafío: PCS!',
      reward: 5000
    }
  ];

  const SIDE_QUESTS = [
    {
      id: 'sq_buffet',
      title: 'Pausa en el Buffet',
      desc: 'Comprá algo para comer o tomar en el Buffet / Comedor UNLaM.',
      reward: 1000
    },
    {
      id: 'sq_lucia',
      title: 'Entrevista para Radio UNLaM',
      desc: 'Hablá con Lucía en el Corredor Central y completá su primer evento.',
      reward: 1500
    },
    {
      id: 'sq_library_6h',
      title: 'Maratón de Biblioteca',
      desc: 'Acumulá 6 horas totales de estudio en la Biblioteca Leopoldo Marechal.',
      reward: 2000
    },
    {
      id: 'sq_best_friend',
      title: 'Amistad de Facultad',
      desc: 'Alcanzá Rango 3 con cualquier compañero para desbloquear su ventaja.',
      reward: 3000
    },
    {
      id: 'sq_fabri',
      title: 'Wi-Fi a tope en Alumnos',
      desc: 'Visitá Dirección de Alumnos (Económicas 309–349) y charlá con Fabri.',
      reward: 1500
    },
    {
      id: 'sq_plaza',
      title: 'Tarde en San Justo',
      desc: 'Tomá el bondi a la Plaza de San Justo y conocé a Kovac.',
      reward: 1500
    },
    {
      id: 'sq_kovacapp',
      title: 'Red de Contactos',
      desc: 'Sumá al menos 5 contactos en KovacApp ([P]).',
      reward: 2000
    },
    {
      id: 'sq_good_notes',
      title: 'Apuntes de Oro',
      desc: 'Lográ un resultado destacado (≥75%) tomando apuntes y ejercicios en clase.',
      reward: 2000
    },
    {
      id: 'sq_pins',
      title: 'Coleccionista UNLaM',
      desc: 'Encontrá 4 pines dorados escondidos por el campus y la Plaza.',
      reward: 2500
    },
    {
      id: 'sq_hoops',
      title: 'Crack del Deporte',
      desc: 'Meté al menos 3 de 5 en Tiros Libres (Gimnasio) o Penales (Cancha Norte).',
      reward: 2000
    },
    {
      id: 'sq_upgrade',
      title: 'Depto Equipado',
      desc: 'Comprá cualquier mejora permanente en Feria Arieta o desde tu PC.',
      reward: 2000
    },
    {
      id: 'sq_meetup',
      title: 'Juntada en la Marechal',
      desc: 'Organizá una juntada de estudio en Biblioteca o salida a la Plaza.',
      reward: 2000
    },
    {
      id: 'sq_host',
      title: 'Noche en tu depto',
      desc: 'Invitá a alguien a tu departamento o estudiá en la casa de un amigo.',
      reward: 2000
    },
    {
      id: 'sq_bar_job',
      title: 'Primer sueldo en San Justo',
      desc: 'Trabajá un turno de mozo/a en Pizzería & Bar El Farol (Peatonal Arieta).',
      reward: 2000
    },
    {
      id: 'sq_pizza_date',
      title: 'Salida a El Farol',
      desc: 'Invitá a alguien a comer pizza en Pizzería & Bar El Farol.',
      reward: 2500
    },
    {
      id: 'sq_arcade',
      title: 'Rey del Ciber San Justo',
      desc: 'Visitá el Arcade & Ciber y conseguí al menos 10 pts en Caza-Bugs DIIT.',
      reward: 2500
    },
    {
      id: 'sq_gifts',
      title: 'Detalle con onda',
      desc: 'Comprá un regalo (alfajores, flores o llavero) y dáselo a un compañero.',
      reward: 2000
    },
    {
      id: 'sq_jobs',
      title: 'Laburante del Campus',
      desc: 'Completá al menos 2 encargos del Tablón de Changas en una cartelera.',
      reward: 2500
    },
    {
      id: 'sq_shopping',
      title: 'Tarde en San Justo Shopping',
      desc: 'Visitá San Justo Shopping y mirá una película en el Cine.',
      reward: 2500
    },
    {
      id: 'sq_club',
      title: 'Espíritu Universitario',
      desc: 'Unite a un Club Extracurricular hablando con Prof. Laura en la entrada.',
      reward: 2000
    },
    {
      id: 'sq_memory',
      title: 'Mente Brillante',
      desc: 'Completá el Memotest de Fórmulas UNLaM en Biblioteca o tu PC.',
      reward: 2000
    },
    {
      id: 'sq_estacion',
      title: 'Hallazgo en el Andén',
      desc: 'Visitá Estación San Justo y comprá un libro usado en la Feria.',
      reward: 2500
    },
    {
      id: 'sq_adopt_pet',
      title: 'Nuevo compañero peludo',
      desc: 'Adoptá a Michi en Estación San Justo y llevalo a tu depto.',
      reward: 2000
    },
    {
      id: 'sq_rhythm',
      title: 'Ritmo de Estación',
      desc: 'Llegá al menos a la Ronda 5 en Ritmo en el Andén.',
      reward: 2500
    },
    {
      id: 'sq_truco',
      title: 'Maestro del Envido',
      desc: 'Ganá 2 manos de Truco Argentino contra El Cabezón en el Parque.',
      reward: 2500
    },
    {
      id: 'sq_freestyle',
      title: 'Rey de la Glorieta',
      desc: 'Ganá una batalla de Freestyle contra Klan en Parque San Justo.',
      reward: 2500
    },
    {
      id: 'sq_bank',
      title: 'Inversor Universitario',
      desc: 'Generá $1.000 o más en intereses del Banco UNLaM (Plazo Fijo +8%).',
      reward: 2000
    }
  ];

  const QUEST_ZONE_MAP = {
    sq_plaza: 'plaza',
    sq_kovacapp: 'plaza',
    sq_upgrade: 'plaza',
    sq_host: 'home',
    sq_bar_job: 'bar',
    sq_pizza_date: 'bar',
    sq_arcade: 'arcade',
    sq_shopping: 'shopping',
    sq_estacion: 'estacion',
    sq_adopt_pet: 'estacion',
    sq_rhythm: 'estacion',
    sq_truco: 'parque',
    sq_freestyle: 'parque'
  };
  MAIN_QUESTS.forEach(function (q) { q.location = 'campus'; });
  SIDE_QUESTS.forEach(function (q) { q.location = QUEST_ZONE_MAP[q.id] || 'campus'; });

  const DAILY_CHALLENGE_POOL = [
    { id: 'dc_study', icon: '📚', label: 'Cursá, estudiá o hacé una changa hoy' },
    { id: 'dc_social', icon: '💬', label: 'Charlá, regalá o hacé un plan con alguien hoy' },
    { id: 'dc_game', icon: '🕹️', label: 'Jugá cualquier minijuego (Deporte/Arcade/Truco) hoy' },
    { id: 'dc_photo', icon: '📸', label: 'Sacá una foto con [F] hoy' },
    { id: 'dc_food', icon: '🧉', label: 'Comprá comida o tomá unos mates hoy' },
    { id: 'dc_explore', icon: '🚌', label: 'Visitá cualquier barrio de San Justo hoy' }
  ];

  const LEVEL_TITLES = [
    'Ingresante Curioso',
    'Sobreviviente del 620',
    'Habitué de la Marechal',
    'Referente del DIIT',
    'Leyenda de la UNLaM'
  ];

  const CLUBS = [
    {
      id: 'prog',
      icon: '💻',
      name: 'Club de Programación & Robótica',
      shortName: 'Programación',
      desc: '+2 pts de comprensión extra en cada clase y desafío del Polo Tecnológico.'
    },
    {
      id: 'deporte',
      icon: '⚽',
      name: 'Club Deportivo UNLaM',
      shortName: 'Deportivo',
      desc: '-25% desgaste de hambre y sueño todo el día + $500 extra en deportes.'
    },
    {
      id: 'arte',
      icon: '🎭',
      name: 'Club de Arte, Radio y Prensa',
      shortName: 'Arte & Prensa',
      desc: '+$1.000 extra de viático diario al dormir y +20% ganancia de afinidad.'
    }
  ];

  const COLLECTIBLE_PINS = [
    { id: 'pin_diit', label: 'DIIT Piso 1 (134–140)' },
    { id: 'pin_magna', label: 'Sector 200s · Aula Magna' },
    { id: 'pin_econ', label: 'Sector 300s · Económicas' },
    { id: 'pin_biblio', label: 'Biblioteca Leopoldo Marechal' },
    { id: 'pin_teatro', label: 'Teatro Universidad' },
    { id: 'pin_natatorio', label: 'Natatorio y Vestuarios' },
    { id: 'pin_polo', label: 'Polo Tecnológico' },
    { id: 'pin_plaza', label: 'Plaza de San Justo' },
    { id: 'pin_arcade', label: 'Arcade & Ciber San Justo' },
    { id: 'pin_shopping', label: 'San Justo Shopping' },
    { id: 'pin_estacion', label: 'Estación San Justo' },
    { id: 'pin_parque', label: 'Parque & Truco San Justo' }
  ];

  const JOB_BOARD = [
    {
      id: 'job_copiado',
      icon: '📄',
      title: 'Anillado express en El Mástil',
      desc: '+$2.000 · -12% energía · 40 min',
      reply: '¡Quedaron impecables las guías anilladas! Carlos te pagó $2.000 en mano.',
      effects: { money: 2000, energy: -12, minutes: 40 }
    },
    {
      id: 'job_pc',
      icon: '💻',
      title: 'Soporte PC en Lab 131',
      desc: '+$2.600 · +2 pts comprensión · -14% energía · 50 min',
      reply: 'Actualizaste los drivers y salvaste la práctica del turno tarde. (+$2.600 y +2 pts).',
      effects: { money: 2600, tutorPts: 2, energy: -14, minutes: 50 }
    },
    {
      id: 'job_delivery',
      icon: '🚲',
      title: 'Reparto de viandas en San Justo',
      desc: '+$2.400 · -15% energía · -10% hambre · 45 min',
      reply: 'Volaste por Arieta entregando viandas calentitas. ¡Te llevaste $2.400!',
      effects: { money: 2400, energy: -15, hunger: -10, minutes: 45 }
    },
    {
      id: 'job_tutor',
      icon: '📐',
      title: 'Tutoría express de ingreso',
      desc: '+$2.200 · +3 pts comprensión · -10% energía · 45 min',
      reply: 'Explicando funciones terminaste entendiéndolas mejor vos también (+$2.200 y +3 pts).',
      effects: { money: 2200, tutorPts: 3, energy: -10, minutes: 45 }
    },
    {
      id: 'job_photo',
      icon: '📸',
      title: 'Cobertura fotográfica en Américas',
      desc: '+$2.500 · +6 afinidad grupal · -10% energía · 40 min',
      reply: 'Las fotos quedaron de revista para la web universitaria (+$2.500 y buena onda).',
      effects: { money: 2500, affinityAll: 6, energy: -10, minutes: 40 }
    },
    {
      id: 'job_qa',
      icon: '📱',
      title: 'Testeo QA para KovacApp',
      desc: '+$3.000 · +2 pts comprensión · -16% energía · 60 min',
      reply: 'Encontraste tres bugs críticos antes del deploy. Kovac te transfirió $3.000 al toque.',
      effects: { money: 3000, tutorPts: 2, energy: -16, minutes: 60 }
    }
  ];

  const TRIVIA_BANK = [
    { q: '¿Cómo se llama la Biblioteca central de la UNLaM?', options: ['Leopoldo Marechal', 'Jorge Luis Borges', 'Manuel Belgrano'], answer: 0 },
    { q: '¿Qué calle icónica concentra la entrada principal de la UNLaM?', options: ['Av. Rivadavia', 'Florencio Varela', 'Av. Corrientes'], answer: 1 },
    { q: '¿Qué significa la sigla DIIT en la UNLaM?', options: ['Depto. de Ingeniería e Investigaciones Tecnológicas', 'Dirección Interna de Informática Técnica', 'Depto. de Idiomas Internacionales'], answer: 0 },
    { q: '¿Qué colectivo es un clásico para moverse entre San Justo y la UNLaM?', options: ['Línea 620', 'Línea 152', 'Línea 60'], answer: 0 },
    { q: '¿Cómo se llama la plataforma virtual oficial de la UNLaM?', options: ['MIeL', 'MoodleX', 'CampusGo'], answer: 0 },
    { q: '¿Cuál es el nombre de la radio universitaria de la UNLaM?', options: ['FM 89.1 Radio Universidad', 'FM 102.5 Campus Rock', 'AM 990 La Matanza'], answer: 0 },
    { q: '¿Cuántas faltas máximas podés tener en cada materia del Ingreso?', options: ['2 faltas', '4 faltas', '6 faltas'], answer: 1 },
    { q: '¿Qué peatonal conecta la Plaza de San Justo con bares y comercios?', options: ['Peatonal Florida', 'Peatonal Arieta', 'Peatonal Lavalle'], answer: 1 },
    { q: '¿Qué gimnasio lleva el nombre de un quíntuple campeón de F1?', options: ['Gimnasio Fangio', 'Gimnasio Maradona', 'Gimnasio Gálvez'], answer: 0 },
    { q: 'En el campus, ¿qué mascota perruna te levanta el ánimo al acariciarla?', options: ['Toby', 'Firulais', 'Roco'], answer: 1 },
    { q: '¿En qué sector están las aulas del Ingreso (134, 136 y 138)?', options: ['Económicas PB', 'DIIT Piso 1 (134–140)', 'Salud 500s'], answer: 1 },
    { q: 'Según Miziano Tesiano, ¿qué materia es "materia filtro"?', options: ['PCS', 'Historia', 'Deportes'], answer: 0 }
  ];

  const STORY_CHAPTERS = [
    {
      id: 'ch_01',
      num: 1,
      triggerDay: 1,
      icon: '🎒',
      title: 'El Primer Día en el DIIT',
      speaker: 'Miziano, Mica y Nahu',
      text: 'Arranca tu Ingreso en Ingeniería. Entre el mate, el ruido de los pasillos del 100s y los carteles de aulas, el grupo se junta para trazar el plan de las próximas semanas. ¿Cuál va a ser tu foco?',
      choices: [
        {
          label: '“Enfoque total en ejercicios y apuntes” (+4 pts comprensión)',
          reply: 'Miziano te choca el puño: “Así se arranca. Con 6 clases cada 2 días no hay tiempo que regalar”.',
          effects: { tutorPts: 4 }
        },
        {
          label: '“Armemos un grupo inseparable desde hoy” (+10 afinidad grupal)',
          reply: 'Mica sonríe: “¡Obvio! En la UNLaM solo se sobrevive más fácil en equipo”.',
          effects: { affinityAll: 10 }
        },
        {
          label: '“Primero organizo la plata y los viáticos” (+$1.500)',
          reply: 'Nahu te pasa unos tips de ahorro en el Buffet y El Mástil: “Clave no patinarse todo el día 1”.',
          effects: { money: 1500 }
        }
      ]
    },
    {
      id: 'ch_02',
      num: 2,
      triggerDay: 2,
      icon: '🔎',
      title: 'El Misterio del Apunte Perdido',
      speaker: 'Mica y Nahu',
      text: '¡Alarma en tu primer día libre! Desapareció la carpeta con ejercicios resueltos de Matemática antes de la próxima clase. Hay tres pistas sobre dónde pudo quedar.',
      choices: [
        {
          label: '“Revisar en El Mástil con Nahu” (+4 pts, +$1.000)',
          reply: 'Carlos la había guardado bajo el mostrador y encima te regaló una promo de fotocopias.',
          effects: { tutorPts: 4, money: 1000 }
        },
        {
          label: '“Rastrear la Biblioteca con Mica” (+1.5h Biblioteca)',
          reply: 'La carpeta no estaba, pero encontraron un libro de práctica oro puro y adelantaron un montón.',
          effects: { libraryBoostSubject: 'matematica', libraryBoostHours: 1.5 }
        },
        {
          label: '“Armar un resumen propio desde cero” (+6 pts, -8% energía)',
          reply: 'Te quemaste un poco las pestañas, pero ahora entendés cada paso del cronograma como un pro.',
          effects: { tutorPts: 6, energy: -8 }
        }
      ]
    },
    {
      id: 'ch_03',
      num: 4,
      triggerDay: 4,
      icon: '📱',
      title: 'Rumores en KovacApp',
      speaker: 'Kovac',
      text: 'Una cuenta anónima llamada @el_filtro_diit empezó a publicar en KovacApp que el primer examen es imposible y que ya se bajó medio curso. Todo el mundo está nervioso.',
      choices: [
        {
          label: '“Desmentirlo con datos reales junto a Kovac” (+10 afinidad, post)',
          reply: 'Publicaron la guía real de ejercicios y el muro estalló de agradecimientos. ¡Calmaste a medio DIIT!',
          effects: { affinityAll: 10 },
          kovacPost: { authorId: 'kovac', text: '🚨 Desmentido @el_filtro_diit: con 6 clases, apuntes y Biblioteca se aprueba re bien. ¡No aflojen!' }
        },
        {
          label: '“Hacer un bloque aclaratorio en FM 89.1 con Lucía” (+$2.000, +8 afinidad)',
          reply: '¡Gran movida! El programa aclaró las fechas reales y te pagaron el incentivo de columna.',
          effects: { money: 2000, affinityAll: 8 }
        },
        {
          label: '“Silenciar el ruido y practicar ejercicios” (+5 pts)',
          reply: 'Dejaste el drama para el muro y metiste una práctica impecable para el parcial.',
          effects: { tutorPts: 5 }
        }
      ]
    },
    {
      id: 'ch_04',
      num: 6,
      triggerDay: 6,
      icon: '🎨',
      title: 'La Apuesta de Peatonal Arieta',
      speaker: 'Brenda y Gabo',
      text: 'En el día libre entre cursadas, Brenda y Gabo arman un desafío amistoso en Plaza de San Justo: croquis rápidos de la Catedral contra acertijos de lógica cronometrados.',
      choices: [
        {
          label: '“Competir por el pozo del torneo” (+$2.500, -10% energía)',
          reply: '¡Ganaste en el desempate final! La tribuna de la plaza te ovacionó y te llevaste el premio.',
          effects: { money: 2500, energy: -10 }
        },
        {
          label: '“Practicar teoremas mano a mano con Gabo” (+6 pts, +10% energía)',
          reply: 'Entre risas y aire libre sacaste ejercicios que en el aula parecían imposibles.',
          effects: { tutorPts: 6, energy: 10 }
        },
        {
          label: '“Invitar la ronda de mates y mirar el show” (+15% energía, +12 afinidad)',
          reply: 'A veces frenar un poco recarga todo. La tarde en San Justo salió diez puntos.',
          effects: { energy: 15, affinityAll: 12 }
        }
      ]
    },
    {
      id: 'ch_05',
      num: 8,
      triggerDay: 8,
      icon: '⚡',
      title: 'Crisis Pre-Parcial',
      speaker: 'Nahu',
      text: 'Mitad del camino. Nahu se sienta cabizbajo en el patio central: no le cierran los ejercicios y amaga con abandonar el ingreso antes de que llegue el examen.',
      choices: [
        {
          label: '“Sentarnos a explicarle paso por paso” (+5 pts, +14 afinidad, -8% energía)',
          reply: 'Nahu se iluminó al destrabar la primera ecuación: “¡Gracias posta! No me voy a bajar nada”.',
          effects: { tutorPts: 5, affinityAll: 14, energy: -8 }
        },
        {
          label: '“Invitarlo a despejar con pizza/café” (-$800, +20% energía, +18 afinidad)',
          reply: 'El grupo completo se sumó y volvieron con pilas recargadas para la recta final.',
          requiresMoney: 800,
          effects: { money: -800, energy: 20, affinityAll: 18 }
        },
        {
          label: '“Darle una charla motivadora estilo Miziano” (+12 afinidad, +10% energía)',
          reply: '“PCS y el ingreso se ganan insistiendo un día más”. Nahu volvió a agarrar la birome.',
          effects: { affinityAll: 12, energy: 10 }
        }
      ]
    },
    {
      id: 'ch_06',
      num: 10,
      triggerDay: 10,
      icon: '🎙️',
      title: 'Noche de Radio y Confesiones',
      speaker: 'Lucía',
      text: 'Se acercan los exámenes y Lucía te invita a co-conducir el especial “Sobrevivir al Ingreso” en FM 89.1 Radio Universidad. Hay micrófono abierto para todo el campus.',
      choices: [
        {
          label: '“Contar anécdotas bizarras del campus” (+$2.200, +12 afinidad, post)',
          reply: 'La historia de Fabri jugando Injustice 2 y Firulais fue tendencia en toda La Matanza.',
          effects: { money: 2200, affinityAll: 12 },
          kovacPost: { authorId: 'lucia', text: '🎙️ ¡Récord de oyentes en FM 89.1 con el especial de anécdotas del Ingreso! Son lo más.' }
        },
        {
          label: '“Dar tips concretos de estudio y faltas” (+4 pts, +$1.500)',
          reply: 'Varios ingresantes llamaron agradeciendo los consejos para no quedar libres.',
          effects: { tutorPts: 4, money: 1500 }
        },
        {
          label: '“Dedicarle un saludo especial al grupo” (+20% energía, +15 afinidad)',
          reply: 'Todos escucharon el programa desde la plaza y te llenaron el chat de corazones.',
          effects: { energy: 20, affinityAll: 15 }
        }
      ]
    },
    {
      id: 'ch_07',
      num: 12,
      triggerDay: 12,
      icon: '🔥',
      title: 'La Previa del Primer Examen',
      speaker: 'Grupo de Estudio',
      text: 'Mañana es el gran Día 13. La ansiedad flota en el aire entre las mesas del patio y cada uno elige su ritual de última tarde antes de entrar al aula.',
      choices: [
        {
          label: '“Maratón en Biblioteca” (+2h Matemática, +4 pts, -12% energía)',
          reply: 'Cerraron todos los temas pendientes. ¡Entrás afiladísimo/a al examen!',
          effects: { libraryBoostSubject: 'matematica', libraryBoostHours: 2, tutorPts: 4, energy: -12 }
        },
        {
          label: '“Cena tranquila con el grupo” (+30% energía, +25% hambre, +10 afinidad)',
          reply: 'Bajaron diez cambios con fideos y risas. Dormir bien vale oro antes de rendir.',
          effects: { energy: 30, hunger: 25, affinityAll: 10 }
        },
        {
          label: '“Repaso express + siesta estratégica” (+35% energía, +3 pts)',
          reply: 'Fórmula ganadora: mente fresca y conceptos clave bien fijados.',
          effects: { energy: 35, tutorPts: 3 }
        }
      ]
    },
    {
      id: 'ch_08',
      num: 14,
      triggerDay: 14,
      icon: '🏛️',
      title: 'Proyecto DIIT + Arquitectura',
      speaker: 'Brenda y Miziano',
      text: 'Tras la adrenalina del primer parcial, Brenda y Miziano proponen armar una maqueta digital 3D de la UNLaM para una muestra abierta en el campus.',
      choices: [
        {
          label: '“Programar la parte técnica” (+$3.000, +5 pts, -12% energía)',
          reply: '¡Tu código corrió sin un solo bug en la demo! El departamento te otorgó un reconocimiento.',
          effects: { money: 3000, tutorPts: 5, energy: -12 }
        },
        {
          label: '“Diseñar los planos geométricos” (+2h Geometría, +12 afinidad)',
          reply: 'Ángulos, áreas y perspectivas te quedaron clarísimos para el resto de la cursada.',
          effects: { libraryBoostSubject: 'geometria', libraryBoostHours: 2, affinityAll: 12 }
        },
        {
          label: '“Coordinar la presentación del equipo” (+$1.800, +16 afinidad)',
          reply: 'Todos aplaudieron la organización y el equipo quedó más unido que nunca.',
          effects: { money: 1800, affinityAll: 16 }
        }
      ]
    },
    {
      id: 'ch_09',
      num: 16,
      triggerDay: 16,
      icon: '🎸',
      title: 'Festival Acústico de San Justo',
      speaker: 'Santi y Brenda',
      text: '¡Sábado de fiesta barrial! Santi y Brenda armaron un fogón acústico en la Plaza San Martín con música en vivo, feria de emprendedores y todo el grupo de la UNLaM.',
      choices: [
        {
          label: '“Subirse a cantar / hacer palmas” (+35% energía, +16 afinidad, post)',
          reply: '¡La plaza entera cantó el estribillo! Noche inolvidable en San Justo.',
          effects: { energy: 35, affinityAll: 16 },
          kovacPost: { authorId: 'santi', text: '🎸 ¡Tremendo festival acústico en Plaza San Martín con toda la banda de la UNLaM!' }
        },
        {
          label: '“Dar una mano en el puesto de la feria” (+$2.800, +10 afinidad)',
          reply: 'Vendieron todo en una hora y repartieron las ganancias con sonrisa gigante.',
          effects: { money: 2800, affinityAll: 10 }
        },
        {
          label: '“Charlar de proyectos futuros bajo las luces” (+5 pts, +20% energía)',
          reply: 'Entre metas y carreras nuevas saliste con la motivación por las nubes.',
          effects: { tutorPts: 5, energy: 20 }
        }
      ]
    },
    {
      id: 'ch_10',
      num: 18,
      triggerDay: 18,
      icon: '🎓',
      title: 'Recta Final del Ingreso',
      speaker: 'Todo el Grupo',
      text: '¡Último capítulo de las Crónicas del Ingreso! Ya recorriste aulas, la Biblioteca, el Polo, la Radio y la Plaza. Todos brindan en el patio central por el último tirón.',
      choices: [
        {
          label: '“Pacto de estudio para cerrar invictos” (+2h Seminario, +6 pts, +15 afinidad)',
          reply: 'Sellaron el juramento de llegar juntos al primer año de la carrera. ¡A dejar todo!',
          effects: { libraryBoostSubject: 'seminario', libraryBoostHours: 2, tutorPts: 6, affinityAll: 15 }
        },
        {
          label: '“Foto histórica para KovacApp” (+$3.500, +20% energía, +20 afinidad, post)',
          reply: 'La foto rompió el récord de likes de KovacApp en La Matanza. ¡Recuerdo eterno!',
          effects: { money: 3500, energy: 20, affinityAll: 20 },
          kovacPost: { authorId: 'miziano', text: '🎓 Foto oficial del mejor grupo del Ingreso UNLaM. ¡Nos vemos adentro de la carrera!' }
        },
        {
          label: '“Festejar en grande con el grupo” (+40% energía, +30% hambre, +20 afinidad)',
          reply: '¡Pizzas, risas y anécdotas para contar toda la cursada!',
          effects: { energy: 40, hunger: 30, affinityAll: 20 }
        }
      ]
    },
    {
      id: 'ch_11',
      num: 11,
      triggerDay: 20,
      icon: '🚂',
      title: 'El Tren de las 18 en San Justo',
      speaker: 'Mora y Don Jorge',
      text: 'En el andén de Estación San Justo suena la guitarra de Mora mientras Don Jorge abre una caja recién llegada de libros antiguos del DIIT. ¿Cómo aprovechás la tarde?',
      choices: [
        {
          label: '“Ayudar a catalogar los libros” (+2h Geometría, +$2.200)',
          reply: 'Entre apuntes viejos encontraste resoluciones buenísimas y te llevaste tu pago.',
          effects: { libraryBoostSubject: 'geometria', libraryBoostHours: 2, money: 2200 }
        },
        {
          label: '“Armar un acústico improvisado con Mora” (+30% energía, +16 afinidad, post)',
          reply: '¡Los pasajeros aplaudieron desde el tren! La tarde se llenó de buena vibra.',
          effects: { energy: 30, affinityAll: 16 },
          kovacPost: { authorId: 'mora_tren', text: '🎵 ¡Qué temazos salieron hoy en el andén de Estación San Justo!' }
        },
        {
          label: '“Compartir churros y charlar” (+35% hambre, +20% energía, +12 afinidad)',
          reply: 'Churros calentitos con dulce de leche mientras cae el sol sobre las vías.',
          effects: { hunger: 35, energy: 20, affinityAll: 12 }
        }
      ]
    },
    {
      id: 'ch_12',
      num: 12,
      triggerDay: 22,
      icon: '💻',
      title: 'Hackathon del Polo Tecnológico',
      speaker: 'Miziano y Kira',
      text: 'El Polo Tecnológico abrió una maratón express de 3 horas para armar una app útil para ingresantes. Miziano y Kira te quieren como capitán del equipo.',
      choices: [
        {
          label: '“Liderar el código del backend” (+$3.800, +5 pts, -12% energía)',
          reply: '¡Primer puesto en la categoría Ingreso! El premio en efectivo vino espectacular.',
          effects: { money: 3800, tutorPts: 5, energy: -12 }
        },
        {
          label: '“Armar la demo y defender la idea” (+$2.600, +18 afinidad, post)',
          reply: '¡El jurado se copó con el pitch! KovacApp ya quiere integrarlo.',
          effects: { money: 2600, affinityAll: 18 },
          kovacPost: { authorId: 'kira', text: '💻 ¡Ganamos la Hackathon del Polo Tecnológico con el mejor equipo del DIIT!' }
        },
        {
          label: '“Probar cada flujo con calma” (+6 pts comprensión, +10% energía)',
          reply: 'Cero bugs en vivo. Aprendiste lógica y trabajo en equipo para el resto de la carrera.',
          effects: { tutorPts: 6, energy: 10 }
        }
      ]
    },
    {
      id: 'ch_13',
      num: 13,
      triggerDay: 24,
      icon: '🎬',
      title: 'Noche de Estreno en el Shopping',
      speaker: 'Sofi y Brenda',
      text: 'Sofi consiguió entradas adelantadas en Cine San Justo y armó una salida sorpresa con todo el grupo después de la cursada.',
      choices: [
        {
          label: '“Llevar pochoclos gigantes para todos” (-$1.000, +40% energía, +22 afinidad)',
          reply: '¡Te ovacionaron antes de que empiece el tráiler! Alta noche grupal.',
          requiresMoney: 1000,
          effects: { money: -1000, energy: 40, affinityAll: 22 }
        },
        {
          label: '“Hacer crítica de la peli para KovacApp” (+$2.800, +14 afinidad, post)',
          reply: 'Tu reseña se llenó de comentarios y hasta te invitaron el próximo combo.',
          effects: { money: 2800, affinityAll: 14 },
          kovacPost: { authorId: 'sofi_cine', text: '🎬 ¡Reseña oficial del estreno en San Justo Shopping: 10/10 con pochoclos!' }
        },
        {
          label: '“Quedarse charlando de la carrera al salir” (+5 pts, +25% energía)',
          reply: 'Saliste motivadísimo/a y con la cabeza despejada.',
          effects: { tutorPts: 5, energy: 25 }
        }
      ]
    },
    {
      id: 'ch_14',
      num: 14,
      triggerDay: 26,
      icon: '📐',
      title: 'La Previa de Geometría',
      speaker: 'Mica y Gabo',
      text: 'La recta final de las materias teóricas pide cabeza fría. Mica y Gabo arman un simulacro relámpago de parcial en la Leopoldo Marechal.',
      choices: [
        {
          label: '“Rendir el simulacro a fondo” (+2h Geometría, +6 pts, -10% energía)',
          reply: '¡Aprobaste el simulacro con margen! Ahora vas al examen con total confianza.',
          effects: { libraryBoostSubject: 'geometria', libraryBoostHours: 2, tutorPts: 6, energy: -10 }
        },
        {
          label: '“Corregir ejercicios en pareja” (+16 afinidad, +4 pts)',
          reply: 'Explicando se fija el doble. ¡Tremendo trabajo en dupla!',
          effects: { affinityAll: 16, tutorPts: 4 }
        },
        {
          label: '“Descansar bien y tomar unos mates” (+35% energía, +25% hambre)',
          reply: 'Mente fresca vale más que trasnochar. ¡Excelente decisión!',
          effects: { energy: 35, hunger: 25 }
        }
      ]
    },
    {
      id: 'ch_15',
      num: 15,
      triggerDay: 28,
      icon: '🌟',
      title: 'Rumbo al Primer Año',
      speaker: 'Todo el Grupo',
      text: 'Llegaste al capítulo final de las Crónicas del Ingreso. Desde el primer viaje en el 620 hasta el andén, la plaza, el shopping y el DIIT: ya sos parte para siempre de la UNLaM.',
      choices: [
        {
          label: '“Brindar por toda la cursada” (+$4.500, +40% energía, +25 afinidad, post)',
          reply: '¡Salud por los amigos, los logros y el camino que recién empieza!',
          effects: { money: 4500, energy: 40, affinityAll: 25 },
          kovacPost: { authorId: 'kovac', text: '🌟 ¡Histórico! Cerramos los 15 capítulos de las Crónicas del Ingreso UNLaM. ¡Aguante San Justo!' }
        },
        {
          label: '“Sellar el último repaso de Seminario” (+2h Seminario, +8 pts, +15 afinidad)',
          reply: 'Preparación impecable para cerrar el Ingreso por la puerta grande.',
          effects: { libraryBoostSubject: 'seminario', libraryBoostHours: 2, tutorPts: 8, affinityAll: 15 }
        },
        {
          label: '“Celebrar con una fiesta en Arieta” (+$3.000, +35% hambre, +25 afinidad)',
          reply: '¡Pizza, música y risas hasta la medianoche en San Justo!',
          effects: { money: 3000, hunger: 35, affinityAll: 25 }
        }
      ]
    }
  ];

  const CHAPTER_ZONE_MAP = {
    ch_04: 'plaza',
    ch_09: 'plaza',
    ch_11: 'estacion',
    ch_13: 'shopping'
  };
  STORY_CHAPTERS.forEach(function (ch) {
    ch.location = CHAPTER_ZONE_MAP[ch.id] || 'campus';
    ch.locationLabel = ZONE_LABELS[ch.location] || ZONE_LABELS.campus;
  });

  const ACHIEVEMENTS = [
    { id: 'fabri_wifi', icon: '📶', title: 'Wi-Fi de Alumnos', desc: 'Conociste a Fabri y tiraste una pelea de Injustice 2 en Dirección de Alumnos.' },
    { id: 'pet_dog', icon: '🐶', title: 'Amigo de Firulais', desc: 'Acariciaste al perrito del campus de la UNLaM.' },
    { id: 'mate_lover', icon: '🧉', title: 'Cebador Oficial', desc: 'Compraste el Termo y Mate y cebaste unos mates en la facu.' },
    { id: 'rain_walker', icon: '🌧️', title: 'Lluvia de San Justo', desc: 'Caminaste por el campus bajo la lluvia.' },
    { id: 'first_class', icon: '📐', title: 'Primer Día de Cursada', desc: 'Asististe a tu primera clase del Ingreso en el DIIT.' },
    { id: 'library_rat', icon: '📚', title: 'Ratón de Biblioteca', desc: 'Estudiaste en la Biblioteca Leopoldo Marechal.' },
    { id: 'pass_out', icon: '🚑', title: 'Siesta Universitaria', desc: 'Te quedaste dormido (0%) y un equipo te rescató a Enfermería.' },
    { id: 'ingreso_grad', icon: '🎓', title: 'Ingresante Oficial', desc: 'Aprobaste Matemática, Geometría y Seminario.' },
    { id: 'plaza_visit', icon: '🌳', title: 'Vecino de San Justo', desc: 'Visitaste la Plaza General San Martín de San Justo.' },
    { id: 'kovacapp_5', icon: '📱', title: 'Influencer UNLaM', desc: 'Conectaste con 5 personas en KovacApp.' },
    { id: 'class_ace', icon: '📝', title: 'Mejor Promedio', desc: 'Sacaste comprensión sobresaliente tomando apuntes y ejercicios en clase.' },
    { id: 'daily_survivor', icon: '🎲', title: 'Imprevistos de Cursada', desc: 'Resolviste 3 eventos aleatorios diarios.' },
    { id: 'liuca_six_seven', icon: '🚪', title: 'Six Seveeeen', desc: 'Entraste al salón random donde estaba Liuca y te sacó rajando.' },
    { id: 'buchu_ten', icon: '💯', title: 'Saqué 10', desc: 'Acompañaste a Buchu desde la malnacida curva hasta su 10 en PEB.' },
    { id: 'gym_bro', icon: '🏋️', title: 'Orgullo del Fangio', desc: 'Entrenaste en el Gimnasio Fangio o nadaste en el Natatorio.' },
    { id: 'radio_star', icon: '🎙️', title: 'Voz de FM 89.1', desc: 'Participaste en una columna en vivo de Radio Universidad.' },
    { id: 'polo_dev', icon: '💻', title: 'Dev del Polo', desc: 'Completaste un desafío de programación en el Polo Tecnológico.' },
    { id: 'pin_hunter', icon: '🏅', title: 'Coleccionista UNLaM', desc: 'Encontraste al menos 4 pines dorados UNLaM.' },
    { id: 'hoops_champ', icon: '🏀', title: 'Crack del Deporte', desc: 'Metiste 3 o más en Tiros Libres del Fangio o Penales de Cancha Norte.' },
    { id: 'theater_star', icon: '🎭', title: 'Estrella del Teatro', desc: 'Fuiste a una función o actuaste en el Teatro Universidad.' },
    { id: 'scholar_talk', icon: '🎤', title: 'Asistente de Jornadas', desc: 'Asististe a una charla en el Salón de las Américas.' },
    { id: 'home_upgrades', icon: '🏠', title: 'Depto Equipado', desc: 'Compraste tu primera mejora permanente en Feria Arieta.' },
    { id: 'campus_photographer', icon: '📸', title: 'Fotógrafo UNLaM', desc: 'Sacaste una foto del campus para compartir en KovacApp.' },
    { id: 'campus_romance', icon: '💘', title: 'Amor en la UNLaM', desc: 'Alcanzaste "Onda especial" coqueteando con alguien del campus.' },
    { id: 'home_host', icon: '🔑', title: 'Anfitrión de San Justo', desc: 'Invitaste a un compañero a pasar el rato en tu departamento.' },
    { id: 'library_squad', icon: '📚', title: 'Juntada en la Marechal', desc: 'Organizaste una juntada grupal en la Biblioteca.' },
    { id: 'friend_house_study', icon: '🏡', title: 'Estudio en lo de un Amigo', desc: 'Fuiste a estudiar a la casa de un amigo.' },
    { id: 'bar_worker', icon: '🍕', title: 'Laburante de San Justo', desc: 'Hiciste tu primer turno de trabajo en Pizzería El Farol.' },
    { id: 'pizza_date', icon: '💑', title: 'Noche de Pizza', desc: 'Saliste a comer pizza con alguien en Pizzería El Farol.' },
    { id: 'true_love', icon: '❤️', title: 'Pareja Oficial', desc: 'Alcanzaste el estado "Pareja" (80+ romance) con alguien.' },
    { id: 'millionaire_student', icon: '💰', title: 'Ahorro Universitario', desc: 'Juntaste $25.000 o más en tu billetera.' },
    { id: 'story_master', icon: '📖', title: 'Crónicas de la UNLaM', desc: 'Completaste al menos 5 capítulos de la historia principal.' },
    { id: 'arcade_king', icon: '🕹️', title: 'Rey de Caza-Bugs', desc: 'Lograste 12 o más puntos en Caza-Bugs DIIT (Arcade San Justo).' },
    { id: 'trivia_champ', icon: '🧠', title: 'Cerebro UNLaM', desc: 'Acertaste 4 o más preguntas en Trivia UNLaM Express.' },
    { id: 'gift_giver', icon: '🎁', title: 'Buen Detalle', desc: 'Le diste un regalo a un compañero del campus.' },
    { id: 'campus_hustler', icon: '💼', title: 'Changuero Oficial', desc: 'Completaste 3 encargos del Tablón de Changas.' },
    { id: 'movie_buff', icon: '🎬', title: 'Cinéfilo de San Justo', desc: 'Fuiste a ver una película al Cine de San Justo Shopping.' },
    { id: 'club_member', icon: '🏅', title: 'Orgullo de Club', desc: 'Te uniste a un Club Extracurricular de la UNLaM.' },
    { id: 'memory_master', icon: '🃏', title: 'Memoria Fotográfica', desc: 'Completaste el Memotest de Fórmulas en 10 movimientos o menos.' },
    { id: 'streak_5', icon: '🔥', title: 'Racha Imparable', desc: 'Estudiaste o cursaste 5 días seguidos.' },
    { id: 'pet_parent', icon: '🐱', title: 'Familia Completa', desc: 'Adoptaste al gatito Michi para tu departamento.' },
    { id: 'rhythm_star', icon: '🎵', title: 'Estrella del Andén', desc: 'Llegaste a la Ronda 5 o más en Ritmo en el Andén.' },
    { id: 'bookworm', icon: '📚', title: 'Cazador de Libros', desc: 'Compraste un libro usado de estudio en Estación San Justo.' },
    { id: 'unlam_legend', icon: '⭐', title: 'Leyenda de la UNLaM', desc: 'Alcanzaste el Nivel 5 de XP Universitario.' },
    { id: 'truco_master', icon: '🃏', title: 'Quiero Retruco', desc: 'Ganaste 2 manos de Truco Argentino en Parque San Justo.' },
    { id: 'freestyle_king', icon: '🎤', title: 'Flow de San Justo', desc: 'Ganaste una batalla de Freestyle contra Klan.' },
    { id: 'daily_hat_trick', icon: '🎯', title: 'Hat-Trick Diario', desc: 'Completaste los 3 desafíos diarios en un mismo día.' },
    { id: 'smart_investor', icon: '🏦', title: 'Plazo Fijo Pro', desc: 'Juntaste $1.000 o más en intereses del Banco UNLaM.' }
  ];

  function calcRank(affinity) {
    let r = 0;
    for (let i = 1; i < RANK_THRESHOLDS.length; i++) {
      if (affinity >= RANK_THRESHOLDS[i]) r = i;
    }
    return r;
  }

  function createStory() {
    const relations = {};
    COMPANIONS.forEach(function (c) {
      relations[c.id] = {
        affinity: 0,
        rank: 0,
        romance: 0,
        lastFlirtDay: -1,
        met: false,
        eventsDone: [],
        lastHangoutDay: -1
      };
    });

    const social = {
      homeGuestId: null,
      homeGuestDay: -1,
      friendHouseHostId: null,
      friendHouseDoneDay: -1,
      activeMeetup: null, // { kind: 'biblioteca'|'plaza', companionId, day, done }
      didMeetup: false,
      didHostOrVisit: false
    };

    function getRomanceStatus(rom) {
      const r = rom || 0;
      if (r >= 80) return '❤️ Pareja';
      if (r >= 40) return '💕 Onda especial';
      if (r >= 15) return '😊 Buena onda';
      return '👋 Amistad';
    }

    const completedQuests = {};
    const achievements = {};
    const dailyEventsDone = {};
    const chaptersDone = {};
    const collectedPins = {};
    const activityDays = {
      workout: -1,
      radio: -1,
      polo: -1,
      theater: -1,
      americas: -1,
      hoops: -1,
      photo: -1,
      home_study: -1,
      bar_shift: -1,
      arcade: -1,
      trivia: -1,
      job: -1,
      cinema: -1,
      wheel: -1,
      memory: -1,
      rhythm: -1,
      pet_cat: -1,
      truco: -1,
      freestyle: -1
    };
    let clubId = null;
    const streak = { count: 0, lastDay: -1 };
    const pet = { adopted: false, name: 'Michi' };
    let xp = 0;
    const dailyChallenges = { day: 1, done: {} };
    const liuca = {
      roomId: null,
      triggered: false,
      lockedRoomId: null
    };
    const buchu = {
      pebTriggerDay: 3 + Math.floor(Math.random() * 4),
      pebAskedDay: null,
      gotTenSeen: false
    };
    const stats = {
      buffetPurchases: 0,
      apuntePurchases: 0,
      libraryHoursTotal: 0,
      metFabri: 0,
      visitedPlaza: 0,
      classAceCount: 0,
      dailyEventsCount: 0,
      kovacContacts: 1,
      hoopsBest: 0,
      upgradesOwned: 0,
      barShifts: 0,
      pizzaDates: 0,
      arcadeBest: 0,
      triviaBest: 0,
      giftsGiven: 0,
      jobsCompleted: 0,
      moviesWatched: 0,
      memoryBest: 0,
      memoryWins: 0,
      visitedShopping: 0,
      rhythmBest: 0,
      booksBought: 0,
      visitedEstacion: 0,
      trucoWins: 0,
      freestyleWins: 0,
      bankInterestTotal: 0,
      dailyHatTricks: 0
    };

    function getNextPendingChapter(day, sceneZone) {
      const d = Math.max(1, day || 1);
      for (let i = 0; i < STORY_CHAPTERS.length; i++) {
        const ch = STORY_CHAPTERS[i];
        if (chaptersDone[ch.id] !== undefined) continue;
        if (d < ch.triggerDay) return null;
        if (sceneZone && ch.location !== sceneZone) return null;
        return ch;
      }
      return null;
    }

    function resolveChapter(chapterId, choiceIdx) {
      const ch = STORY_CHAPTERS.find(function (c) { return c.id === chapterId; });
      if (!ch || chaptersDone[chapterId] !== undefined) return null;
      const idx = (typeof choiceIdx === 'number' && ch.choices[choiceIdx]) ? choiceIdx : 0;
      const picked = ch.choices[idx];
      chaptersDone[chapterId] = idx;
      const eff = Object.assign({}, picked.effects || {});
      if (eff.money && eff.money > 0 && hasPerk('kovac_vip')) {
        eff.money = Math.round(eff.money * 1.25);
      }
      if (eff.affinityAll) {
        Object.keys(relations).forEach(function (cid) {
          relations[cid].affinity = Math.min(120, relations[cid].affinity + eff.affinityAll);
          relations[cid].rank = calcRank(relations[cid].affinity);
        });
      }
      return {
        chapter: ch,
        reply: picked.reply,
        effects: eff,
        kovacPost: picked.kovacPost ? Object.assign({}, picked.kovacPost) : null,
        chaptersCompletedCount: Object.keys(chaptersDone).length
      };
    }

    function getChaptersState(day, sceneZone) {
      const d = Math.max(1, day || 1);
      const next = getNextPendingChapter(d);
      return STORY_CHAPTERS.map(function (ch) {
        const done = chaptersDone[ch.id] !== undefined;
        const availableNow = !!(next && next.id === ch.id);
        return Object.assign({}, ch, {
          done,
          unlocked: d >= ch.triggerDay,
          availableNow,
          canPlayHere: !!(availableNow && (!sceneZone || ch.location === sceneZone))
        });
      });
    }

    function isDailyEventDone(day) {
      return !!dailyEventsDone[String(day || 1)];
    }

    function getDailyEvent(day, sceneZone) {
      const d = Math.max(1, day || 1);
      const pool = sceneZone
        ? DAILY_EVENTS.filter(function (ev) { return ev.location === sceneZone; })
        : DAILY_EVENTS;
      if (!pool.length) {
        return { day: d, done: true, event: null };
      }
      const idx = (d * 5 + 1) % pool.length;
      return {
        day: d,
        done: isDailyEventDone(d),
        event: pool[idx]
      };
    }

    function resolveDailyEvent(day, choiceIdx, sceneZone) {
      const info = getDailyEvent(day, sceneZone);
      if (info.done || !info.event) return null;
      dailyEventsDone[String(info.day)] = true;
      stats.dailyEventsCount += 1;
      const ch = info.event.choices[choiceIdx] || info.event.choices[0];
      const eff = Object.assign({}, ch.effects || {});
      if (eff.money && eff.money > 0 && hasPerk('kovac_vip')) {
        eff.money = Math.round(eff.money * 1.25);
      }
      if (eff.affinityAll) {
        Object.keys(relations).forEach(function (cid) {
          relations[cid].affinity = Math.min(120, relations[cid].affinity + eff.affinityAll);
          relations[cid].rank = calcRank(relations[cid].affinity);
        });
      }
      return {
        title: info.event.icon + ' ' + info.event.title,
        reply: ch.reply,
        effects: eff,
        dailyEventsCount: stats.dailyEventsCount
      };
    }

    function boostAffinity(compId, pts) {
      const rel = relations[compId];
      if (!rel) return null;
      const prevRank = rel.rank;
      const mult = clubId === 'arte' ? 1.2 : 1;
      const add = Math.round((pts || 0) * mult);
      rel.affinity = Math.min(120, rel.affinity + add);
      rel.rank = calcRank(rel.affinity);
      return { affinity: rel.affinity, rank: rel.rank, rankUp: rel.rank > prevRank };
    }

    function setClub(id) {
      if (!CLUBS.some(function (c) { return c.id === id; })) return null;
      clubId = id;
      return getClub();
    }

    function getClub() {
      return CLUBS.find(function (c) { return c.id === clubId; }) || null;
    }

    function hasClub(id) {
      return clubId === id;
    }

    function recordProductiveDay(day) {
      const d = Math.max(1, Math.floor(day || 1));
      if (streak.lastDay === d) {
        return { count: streak.count, reached5: streak.count >= 5 };
      }
      if (streak.lastDay === d - 1) {
        streak.count += 1;
      } else {
        streak.count = 1;
      }
      streak.lastDay = d;
      return { count: streak.count, reached5: streak.count >= 5 };
    }

    function recordMemoryWin(moves) {
      const m = Math.max(6, Math.floor(moves || 6));
      stats.memoryWins += 1;
      const isNew = stats.memoryBest === 0 || m < stats.memoryBest;
      if (isNew) stats.memoryBest = m;
      return { best: stats.memoryBest, newBest: isNew, wins: stats.memoryWins };
    }

    function recordRhythmScore(round) {
      const r = Math.max(0, Math.floor(round || 0));
      const isNew = r > stats.rhythmBest;
      if (isNew) stats.rhythmBest = r;
      return { best: stats.rhythmBest, newBest: isNew };
    }

    function adoptPet(name) {
      pet.adopted = true;
      pet.name = name || 'Michi';
      return Object.assign({}, pet);
    }

    function hasPet() {
      return !!pet.adopted;
    }

    function getPet() {
      return Object.assign({}, pet);
    }

    function getLevelInfo() {
      const lvl = Math.min(5, Math.floor(xp / 100) + 1);
      const title = LEVEL_TITLES[lvl - 1] || LEVEL_TITLES[0];
      return {
        xp,
        level: lvl,
        title,
        xpInLevel: lvl >= 5 ? 100 : (xp % 100),
        xpNext: 100
      };
    }

    function addXP(amount) {
      const add = Math.max(0, Math.round(amount || 0));
      const prevLvl = getLevelInfo().level;
      xp += add;
      const info = getLevelInfo();
      return Object.assign({}, info, {
        added: add,
        leveledUp: info.level > prevLvl,
        levelsGained: Math.max(0, info.level - prevLvl)
      });
    }

    function boostRomance(compId, pts) {
      const rel = relations[compId];
      if (!rel) return null;
      const prev = rel.romance || 0;
      rel.romance = Math.min(100, prev + (pts || 0));
      return {
        romance: rel.romance,
        status: getRomanceStatus(rel.romance),
        unlockedSpecial: prev < 40 && rel.romance >= 40
      };
    }

    function getFlirtOptions(compId) {
      const comp = getCompanionById(compId);
      if (!comp) return null;
      return {
        speaker: comp.name + ' · ' + getRomanceStatus(relations[compId].romance),
        text: 'Te acercás con buena onda… ¿qué le decís a ' + comp.shortName + '?',
        choices: [
          { idx: 0, label: '✨ “Me encanta cruzarme con vos en la facu”', locked: false },
          { idx: 1, label: '😄 “¿Sos una integral? Porque me re cuesta resolver sin vos”', locked: false },
          { idx: 2, label: '☕ “¿Después nos escapamos por un café solos?”', locked: false }
        ]
      };
    }

    function applyFlirt(compId, choiceIdx, day) {
      const comp = getCompanionById(compId);
      const rel = relations[compId];
      if (!comp || !rel) return null;
      rel.met = true;
      const d = day || 1;
      const alreadyToday = rel.lastFlirtDay === d;
      const romGains = [14, 18, 22];
      const affGains = [8, 10, 12];
      const romGain = alreadyToday ? 2 : (romGains[choiceIdx] || 14);
      const affGain = alreadyToday ? 2 : (affGains[choiceIdx] || 8);
      if (!alreadyToday) rel.lastFlirtDay = d;

      const prevRom = rel.romance || 0;
      rel.romance = Math.min(100, prevRom + romGain);
      rel.affinity = Math.min(120, rel.affinity + affGain);
      rel.rank = calcRank(rel.affinity);

      const replies = {
        0: '¡Ay qué dulce! A mí también me alegra un montón verte cada día en la UNLaM 💕',
        1: 'JAJAJA ¡tremendo levante universitario! Te ganaste una sonrisa enorme 😄',
        2: 'Re sí, me encanta el plan. Cuando quieras vamos por ese café o pasamos por tu depto ☕💕'
      };
      const status = getRomanceStatus(rel.romance);
      return {
        speaker: comp.name,
        reply: (alreadyToday ? '(*se ríe sonrojado/a*) Otra vez tirando facha hoy… ' : '') + (replies[choiceIdx] || replies[0]) + ' (' + status + ' · ' + rel.romance + '/100)',
        romance: rel.romance,
        romanceGain: romGain,
        affinityGain: affGain,
        status,
        unlockedSpecial: prevRom < 40 && rel.romance >= 40
      };
    }

    function getDeepChatTopics(compId) {
      const comp = getCompanionById(compId);
      if (!comp) return null;
      return {
        speaker: comp.name + ' · Charla',
        text: 'Se quedan charlando un rato entre pasillos… ¿de qué hablan?',
        choices: [
          { idx: 0, label: '🎯 “¿Qué sueño tenés cuando te recibas?”', reply: 'Me encantaría laburar en proyectos que sirvan posta y acordarme siempre de esta época en San Justo.', aff: 10 },
          { idx: 1, label: '😂 “Contame la anécdota más graciosa de la facu”', reply: '¡Una vez un pibe se quedó dormido en plena cursada del 200 y lo tuvimos que llevar entre cuatro a Enfermería!', aff: 8 },
          { idx: 2, label: '🌳 “¿Cuál es tu rincón favorito del barrio?”', reply: 'Entre el corredor central al atardecer y la Plaza de San Justo con unos mates, no hay con qué darle.', aff: 10 }
        ]
      };
    }

    // --- Salidas, invitaciones a casa, casa de amigos y juntadas ---
    function setHomeGuest(compId, day) {
      if (!getCompanionById(compId)) return false;
      social.homeGuestId = compId;
      social.homeGuestDay = day || 1;
      social.didHostOrVisit = true;
      return true;
    }

    function getHomeGuest(day) {
      if (!social.homeGuestId || social.homeGuestDay !== (day || 1)) return null;
      return getCompanionById(social.homeGuestId);
    }

    function clearHomeGuest() {
      social.homeGuestId = null;
      social.homeGuestDay = -1;
    }

    function setFriendHouseHost(compId) {
      if (!getCompanionById(compId)) return false;
      social.friendHouseHostId = compId;
      return true;
    }

    function getFriendHouseHost() {
      return getCompanionById(social.friendHouseHostId || 'miziano');
    }

    function canStudyAtFriendHouse(day) {
      return social.friendHouseDoneDay !== (day || 1);
    }

    function markFriendHouseStudied(day) {
      social.friendHouseDoneDay = day || 1;
      social.didHostOrVisit = true;
    }

    function ensureDailyChallengesDay(day) {
      const d = Math.max(1, Math.floor(day || 1));
      if (dailyChallenges.day !== d) {
        dailyChallenges.day = d;
        dailyChallenges.done = {};
      }
      return d;
    }

    function getDailyChallenges(day) {
      const d = ensureDailyChallengesDay(day);
      const list = [];
      for (let i = 0; i < 3; i++) {
        const def = DAILY_CHALLENGE_POOL[(d + i * 2) % DAILY_CHALLENGE_POOL.length];
        list.push(Object.assign({}, def, { done: !!dailyChallenges.done[def.id] }));
      }
      const doneCount = list.filter(function (x) { return x.done; }).length;
      return {
        day: d,
        list,
        doneCount,
        total: 3,
        allDone: doneCount >= 3
      };
    }

    function completeDailyChallenge(type, day) {
      const cur = getDailyChallenges(day);
      const match = cur.list.find(function (x) { return x.id === type; });
      if (!match || match.done) return null;
      dailyChallenges.done[type] = true;
      const after = getDailyChallenges(day);
      if (after.allDone) stats.dailyHatTricks += 1;
      return {
        completed: match,
        doneCount: after.doneCount,
        allThreeNow: after.allDone,
        reward: 800,
        bonusAll: after.allDone ? 1500 : 0
      };
    }

    function scheduleMeetup(kind, compId, day) {
      if (!getCompanionById(compId)) return null;
      const validKind = (kind === 'plaza' || kind === 'bar' || kind === 'arcade' || kind === 'shopping' || kind === 'parque') ? kind : 'biblioteca';
      social.activeMeetup = {
        kind: validKind,
        companionId: compId,
        day: day || 1,
        done: false
      };
      return Object.assign({}, social.activeMeetup);
    }

    function getActiveMeetup(day) {
      if (!social.activeMeetup || social.activeMeetup.day !== (day || 1)) return null;
      return Object.assign({}, social.activeMeetup);
    }

    function completeMeetup(day) {
      if (!social.activeMeetup || social.activeMeetup.day !== (day || 1)) return false;
      social.activeMeetup.done = true;
      social.didMeetup = true;
      return true;
    }

    // --- Liuca (salón random bloqueado para siempre) ---
    function initLiucaRoom(roomId, force) {
      if (force) {
        liuca.roomId = roomId || null;
        liuca.triggered = false;
        liuca.lockedRoomId = null;
      } else if (!liuca.roomId && roomId) {
        liuca.roomId = roomId;
      }
      return getLiucaState();
    }

    function getLiucaState() {
      return {
        roomId: liuca.roomId,
        triggered: liuca.triggered,
        lockedRoomId: liuca.lockedRoomId
      };
    }

    function lockLiucaRoom() {
      liuca.triggered = true;
      liuca.lockedRoomId = liuca.roomId;
      return getLiucaState();
    }

    function isRoomLocked(roomId) {
      return !!(roomId && liuca.lockedRoomId && liuca.lockedRoomId === roomId);
    }

    // --- Pines coleccionables & actividades diarias (Gimnasio/Natatorio, Radio, Polo) ---
    function hasPin(pinId) {
      return !!collectedPins[pinId];
    }

    function getCollectedPinsCount() {
      return Object.keys(collectedPins).filter(function (k) { return !!collectedPins[k]; }).length;
    }

    function collectPin(pinId) {
      const def = COLLECTIBLE_PINS.find(function (p) { return p.id === pinId; });
      if (!def || collectedPins[pinId]) return { ok: false, count: getCollectedPinsCount(), total: COLLECTIBLE_PINS.length };
      collectedPins[pinId] = true;
      const count = getCollectedPinsCount();
      return {
        ok: true,
        pin: def,
        count,
        total: COLLECTIBLE_PINS.length,
        completedAll: count >= COLLECTIBLE_PINS.length
      };
    }

    function canDoActivity(kind, day) {
      if (!activityDays.hasOwnProperty(kind)) return false;
      return activityDays[kind] !== (day || 1);
    }

    function markActivityDone(kind, day) {
      if (!activityDays.hasOwnProperty(kind)) return;
      activityDays[kind] = day || 1;
    }

    function isFitToday(day) {
      return activityDays.workout === (day || 1);
    }

    // --- Buchu (curva -> PEB -> Saqué 10) ---
    function getBuchuState() {
      return {
        pebTriggerDay: buchu.pebTriggerDay,
        pebAskedDay: buchu.pebAskedDay,
        gotTenSeen: buchu.gotTenSeen
      };
    }

    function setBuchuTriggerDay(d) {
      if (typeof d === 'number' && d >= 2) {
        buchu.pebTriggerDay = Math.floor(d);
      }
    }

    function getBuchuInteraction(day) {
      const d = day || 1;
      if (d < buchu.pebTriggerDay) {
        return {
          phase: 'curve',
          speaker: 'Buchu',
          text: 'Maldicion viejo, no puedo hallar el area bajo esta malnacida curva',
          choices: null
        };
      }
      if (buchu.pebAskedDay !== null && d >= buchu.pebAskedDay + 1) {
        return {
          phase: 'grade',
          speaker: 'Buchu',
          text: '¡Ey! Justo te cruzaba en el pasillo. ¿Qué onda?',
          choices: [
            { idx: 0, id: 'prog', label: '💻 Preguntarle cómo le fue en el parcial de PEB (programación)' },
            { idx: 1, id: 'curve', label: '📈 Preguntarle por la curva de Análisis' },
            { idx: 2, id: 'other', label: '🧉 Charlar de la cursada' }
          ]
        };
      }
      return {
        phase: 'peb_nervous',
        speaker: 'Buchu',
        text: '¡Qué hacés viejo! Ando con la cabeza a mil hoy. ¿De qué querés hablar?',
        choices: [
          { idx: 0, id: 'prog', label: '💻 Preguntarle por programación (PEB)' },
          { idx: 1, id: 'curve', label: '📈 Preguntarle por la curva de Análisis' },
          { idx: 2, id: 'other', label: '🧉 Preguntarle cómo viene la semana' }
        ]
      };
    }

    function applyBuchuChoice(day, choiceIdx) {
      const d = day || 1;
      const inter = getBuchuInteraction(d);
      if (!inter.choices) {
        return { speaker: 'Buchu', reply: inter.text, gotTen: false };
      }
      const ch = inter.choices[choiceIdx] || inter.choices[0];
      if (inter.phase === 'peb_nervous') {
        if (ch.id === 'prog') {
          if (buchu.pebAskedDay === null) buchu.pebAskedDay = d;
          return {
            speaker: 'Buchu',
            reply: 'Mañana dan las notas del parcial de PEB, me quedé hasta el ultimo segundo, que nervios! Seguro me saqué un 2',
            gotTen: false
          };
        }
        if (ch.id === 'curve') {
          return {
            speaker: 'Buchu',
            reply: 'Maldicion viejo, no puedo hallar el area bajo esta malnacida curva... ya probé sustitución y partes y nada.',
            gotTen: false
          };
        }
        return {
          speaker: 'Buchu',
          reply: 'Sobreviviendo a puro café del Buffet y repasos eternos en el DIIT.',
          gotTen: false
        };
      }
      // phase === 'grade'
      if (ch.id === 'prog') {
        buchu.gotTenSeen = true;
        return {
          speaker: 'Buchu',
          reply: 'Saqué 10',
          gotTen: true
        };
      }
      if (ch.id === 'curve') {
        return {
          speaker: 'Buchu',
          reply: 'La malnacida curva todavía me debe una explicación, pero hoy estoy demasiado contento como para enojarme.',
          gotTen: false
        };
      }
      return {
        speaker: 'Buchu',
        reply: 'Hoy amerita festejar con unas empanadas del Buffet o un helado en la Plaza de San Justo.',
        gotTen: false
      };
    }

    function unlockAchievement(id) {
      const def = ACHIEVEMENTS.find(function (a) { return a.id === id; });
      if (!def || achievements[id]) return null;
      achievements[id] = true;
      return Object.assign({}, def);
    }

    function hasPerk(perkId) {
      return COMPANIONS.some(function (c) {
        return c.perkId === perkId && relations[c.id] && relations[c.id].rank >= 3;
      });
    }

    function recordAction(type, amount) {
      if (type === 'bought_buffet') stats.buffetPurchases += (amount || 1);
      if (type === 'bought_apunte') stats.apuntePurchases += (amount || 1);
      if (type === 'met_fabri') stats.metFabri += (amount || 1);
      if (type === 'visited_plaza') stats.visitedPlaza += (amount || 1);
      if (type === 'class_ace') stats.classAceCount += (amount || 1);
      if (type === 'kovac_contacts') stats.kovacContacts = Math.max(stats.kovacContacts, amount || 0);
      if (type === 'bought_upgrade') stats.upgradesOwned += (amount || 1);
      if (type === 'bar_shift') stats.barShifts += (amount || 1);
      if (type === 'pizza_date') stats.pizzaDates += (amount || 1);
      if (type === 'gift_given') stats.giftsGiven += (amount || 1);
      if (type === 'job_done') stats.jobsCompleted += (amount || 1);
      if (type === 'movie_watched') stats.moviesWatched += (amount || 1);
      if (type === 'visited_shopping') stats.visitedShopping += (amount || 1);
      if (type === 'book_bought') stats.booksBought += (amount || 1);
      if (type === 'visited_estacion') stats.visitedEstacion += (amount || 1);
      if (type === 'truco_win') stats.trucoWins += (amount || 1);
      if (type === 'freestyle_win') stats.freestyleWins += (amount || 1);
      if (type === 'bank_interest') stats.bankInterestTotal += (amount || 0);
      if (type === 'studied_library') {
        stats.libraryHoursTotal = Math.round((stats.libraryHoursTotal + (amount || 1)) * 10) / 10;
      }
    }

    function recordHoopsScore(score) {
      const s = Math.max(0, Math.floor(score || 0));
      const isNew = s > stats.hoopsBest;
      if (isNew) stats.hoopsBest = s;
      return { best: stats.hoopsBest, newBest: isNew };
    }

    function recordArcadeScore(score) {
      const s = Math.max(0, Math.floor(score || 0));
      const isNew = s > stats.arcadeBest;
      if (isNew) stats.arcadeBest = s;
      return { best: stats.arcadeBest, newBest: isNew };
    }

    function recordTriviaScore(score) {
      const s = Math.max(0, Math.floor(score || 0));
      const isNew = s > stats.triviaBest;
      if (isNew) stats.triviaBest = s;
      return { best: stats.triviaBest, newBest: isNew };
    }

    function getDailyJobs(day) {
      const d = Math.max(1, day || 1);
      const out = [];
      for (let i = 0; i < 3; i++) {
        out.push(JOB_BOARD[(d + i * 2) % JOB_BOARD.length]);
      }
      return out;
    }

    function getCompanionById(id) {
      return COMPANIONS.find(function (c) { return c.id === id; }) || null;
    }

    function getInteraction(storyId, ctx) {
      const comp = getCompanionById(storyId);
      const rel = relations[storyId];
      if (!comp || !rel) return null;
      const c = ctx || {};
      const day = c.day || 1;
      const evList = RANK_EVENTS[storyId] || [];

      // Si hay un evento de rango disponible para el rango actual y aún no se jugó
      const rankEv = evList[rel.rank];
      if (rankEv && rel.eventsDone.indexOf(rankEv.key) === -1) {
        return {
          storyId,
          speaker: comp.name + ' · Rango ' + rel.rank,
          text: rankEv.text,
          eventKey: rankEv.key,
          isRankEvent: true,
          choices: rankEv.choices.map(function (ch, idx) {
            const locked = !!(ch.requiresMoney && (c.money || 0) < ch.requiresMoney);
            return { idx, label: ch.label, locked };
          })
        };
      }

      // Si todavía no habló hoy, ofrecer encuentro diario
      if (rel.lastHangoutDay !== day) {
        const dEv = dailyHangoutEvent(comp, day);
        return {
          storyId,
          speaker: comp.name + ' · Rango ' + rel.rank,
          text: dEv.text,
          eventKey: dEv.key,
          isRankEvent: false,
          choices: dEv.choices.map(function (ch, idx) {
            return { idx, label: ch.label, locked: false };
          })
        };
      }

      // Ya interactuó hoy
      const pool = comp.idleReply;
      const txt = pool[day % pool.length];
      return {
        storyId,
        speaker: comp.name + ' · Rango ' + rel.rank,
        text: txt,
        choices: null
      };
    }

    function applyChoice(storyId, choiceIdx, eventKey, day) {
      const comp = getCompanionById(storyId);
      const rel = relations[storyId];
      if (!comp || !rel) return null;

      let ev = null;
      let isRankEvent = false;
      const evList = RANK_EVENTS[storyId] || [];
      for (let i = 0; i < evList.length; i++) {
        if (evList[i].key === eventKey) {
          ev = evList[i];
          isRankEvent = true;
          break;
        }
      }
      if (!ev) {
        ev = dailyHangoutEvent(comp, day || 1);
      }

      const ch = ev.choices[choiceIdx] || ev.choices[0];
      rel.met = true;
      rel.lastHangoutDay = day || 1;
      if (isRankEvent && rel.eventsDone.indexOf(ev.key) === -1) {
        rel.eventsDone.push(ev.key);
      }

      const prevRank = rel.rank;
      rel.affinity = Math.min(120, rel.affinity + (ch.affinity || 0));
      rel.rank = calcRank(rel.affinity);
      const rankUp = rel.rank > prevRank;
      const perkUnlocked = (rankUp && rel.rank >= 3) ? comp.perkLabel : null;

      return {
        speaker: comp.name,
        reply: ch.reply,
        affinityGain: ch.affinity || 0,
        rankUp,
        newRank: rel.rank,
        perkUnlocked,
        effects: ch.effects || {}
      };
    }

    function countRankAtLeast(minRank) {
      return COMPANIONS.filter(function (c) {
        return relations[c.id].rank >= minRank;
      }).length;
    }

    function getQuestProgress(qId, ctx) {
      const ac = (ctx && ctx.academics) || {};
      const nd = (ctx && ctx.needs) || {};
      const grades = ac.grades || {};
      const totalLib = stats.libraryHoursTotal || (
        ac.librarySessions
          ? (ac.librarySessions.matematica || 0) + (ac.librarySessions.geometria || 0) + (ac.librarySessions.seminario || 0)
          : 0
      );
      const metDIIT = ['miziano', 'mica', 'nahu'].filter(function (id) { return relations[id].met; }).length;
      const hasApunte = stats.apuntePurchases > 0 || (Array.isArray(nd.inventory) && nd.inventory.some(function (it) { return it.id && it.id.indexOf('apunte_') === 0; }));
      const tookClass = (ac.classesAttended || 0) >= 1 || ac.stage === 'exam_scheduled' || ac.stage === 'graduated' || grades.matematica !== undefined;

      switch (qId) {
        case 'q_meet_group':
          return { done: metDIIT >= 3, progress: metDIIT + '/3' };
        case 'q_first_class':
          return { done: tookClass && hasApunte, progress: (tookClass ? 1 : 0) + (hasApunte ? 1 : 0) + '/2' };
        case 'q_library_bond': {
          const r1 = countRankAtLeast(1);
          return { done: totalLib >= 1 && r1 >= 2, progress: 'Lib ' + (totalLib >= 1 ? '✓' : '0h') + ' · Amigos ' + Math.min(2, r1) + '/2' };
        }
        case 'q_pass_math':
          return { done: grades.matematica !== undefined, progress: grades.matematica !== undefined ? '✓' : '0/1' };
        case 'q_pass_geo': {
          const r2 = countRankAtLeast(2);
          return { done: grades.geometria !== undefined && r2 >= 2, progress: 'Geo ' + (grades.geometria !== undefined ? '✓' : '0/1') + ' · R2 ' + Math.min(2, r2) + '/2' };
        }
        case 'q_graduate':
          return { done: ac.stage === 'graduated', progress: ac.stage === 'graduated' ? '✓' : '0/1' };
        case 'sq_buffet':
          return { done: stats.buffetPurchases >= 1, progress: Math.min(1, stats.buffetPurchases) + '/1' };
        case 'sq_lucia':
          return { done: relations.lucia.eventsDone.indexOf('lucia_e0') !== -1, progress: relations.lucia.eventsDone.indexOf('lucia_e0') !== -1 ? '✓' : '0/1' };
        case 'sq_library_6h':
          return { done: totalLib >= 6, progress: Math.min(6, Math.round(totalLib * 10) / 10) + '/6h' };
        case 'sq_best_friend':
          return { done: countRankAtLeast(3) >= 1, progress: Math.min(1, countRankAtLeast(3)) + '/1' };
        case 'sq_fabri':
          return { done: stats.metFabri >= 1, progress: Math.min(1, stats.metFabri) + '/1' };
        case 'sq_plaza':
          return { done: stats.visitedPlaza >= 1 && relations.kovac && relations.kovac.met, progress: ((stats.visitedPlaza >= 1 ? 1 : 0) + (relations.kovac && relations.kovac.met ? 1 : 0)) + '/2' };
        case 'sq_kovacapp':
          return { done: stats.kovacContacts >= 5, progress: Math.min(5, stats.kovacContacts) + '/5' };
        case 'sq_good_notes':
          return { done: stats.classAceCount >= 1, progress: Math.min(1, stats.classAceCount) + '/1' };
        case 'sq_pins': {
          const pc = getCollectedPinsCount();
          return { done: pc >= 4, progress: Math.min(4, pc) + '/4' };
        }
        case 'sq_hoops':
          return { done: stats.hoopsBest >= 3, progress: Math.min(3, stats.hoopsBest) + '/3' };
        case 'sq_upgrade':
          return { done: stats.upgradesOwned >= 1, progress: Math.min(1, stats.upgradesOwned) + '/1' };
        case 'sq_meetup':
          return { done: !!social.didMeetup, progress: (social.didMeetup ? 1 : 0) + '/1' };
        case 'sq_host':
          return { done: !!social.didHostOrVisit, progress: (social.didHostOrVisit ? 1 : 0) + '/1' };
        case 'sq_bar_job':
          return { done: stats.barShifts >= 1, progress: Math.min(1, stats.barShifts) + '/1' };
        case 'sq_pizza_date':
          return { done: stats.pizzaDates >= 1, progress: Math.min(1, stats.pizzaDates) + '/1' };
        case 'sq_arcade':
          return { done: stats.arcadeBest >= 10, progress: Math.min(10, stats.arcadeBest) + '/10' };
        case 'sq_gifts':
          return { done: stats.giftsGiven >= 1, progress: Math.min(1, stats.giftsGiven) + '/1' };
        case 'sq_jobs':
          return { done: stats.jobsCompleted >= 2, progress: Math.min(2, stats.jobsCompleted) + '/2' };
        case 'sq_shopping':
          return { done: stats.visitedShopping >= 1 && stats.moviesWatched >= 1, progress: ((stats.visitedShopping >= 1 ? 1 : 0) + (stats.moviesWatched >= 1 ? 1 : 0)) + '/2' };
        case 'sq_club':
          return { done: !!clubId, progress: (clubId ? 1 : 0) + '/1' };
        case 'sq_memory':
          return { done: stats.memoryWins >= 1, progress: Math.min(1, stats.memoryWins) + '/1' };
        case 'sq_estacion':
          return { done: stats.visitedEstacion >= 1 && stats.booksBought >= 1, progress: ((stats.visitedEstacion >= 1 ? 1 : 0) + (stats.booksBought >= 1 ? 1 : 0)) + '/2' };
        case 'sq_adopt_pet':
          return { done: !!pet.adopted, progress: (pet.adopted ? 1 : 0) + '/1' };
        case 'sq_rhythm':
          return { done: stats.rhythmBest >= 5, progress: Math.min(5, stats.rhythmBest) + '/5' };
        case 'sq_truco':
          return { done: stats.trucoWins >= 2, progress: Math.min(2, stats.trucoWins) + '/2' };
        case 'sq_freestyle':
          return { done: stats.freestyleWins >= 1, progress: Math.min(1, stats.freestyleWins) + '/1' };
        case 'sq_bank':
          return { done: stats.bankInterestTotal >= 1000, progress: '$' + Math.min(1000, Math.round(stats.bankInterestTotal)) + '/$1000' };
        default:
          return { done: false, progress: '0/1' };
      }
    }

    function evaluateQuests(ctx) {
      const newlyCompleted = [];
      let totalReward = 0;

      // Misiones principales (solo se desbloquea/reclama en orden)
      for (let i = 0; i < MAIN_QUESTS.length; i++) {
        const q = MAIN_QUESTS[i];
        if (completedQuests[q.id]) continue;
        const st = getQuestProgress(q.id, ctx);
        if (st.done) {
          completedQuests[q.id] = true;
          totalReward += q.reward;
          newlyCompleted.push({ id: q.id, title: q.title, reward: q.reward, isMain: true });
        } else {
          break; // mantener orden de la cadena principal
        }
      }

      // Misiones secundarias (en paralelo)
      SIDE_QUESTS.forEach(function (q) {
        if (completedQuests[q.id]) return;
        const st = getQuestProgress(q.id, ctx);
        if (st.done) {
          completedQuests[q.id] = true;
          totalReward += q.reward;
          newlyCompleted.push({ id: q.id, title: q.title, reward: q.reward, isMain: false });
        }
      });

      return { newlyCompleted, totalReward };
    }

    function getState(ctx) {
      const sceneZone = (ctx && ctx.sceneZone) ? ctx.sceneZone : ((ctx && ctx.sceneId) ? getSceneZone(ctx.sceneId) : 'campus');
      let activeMain = null;
      const mainList = MAIN_QUESTS.map(function (q) {
        const done = !!completedQuests[q.id];
        const prog = getQuestProgress(q.id, ctx);
        const item = Object.assign({}, q, { done, progress: prog.progress, locationLabel: ZONE_LABELS[q.location] || ZONE_LABELS.campus });
        if (!done && !activeMain) activeMain = item;
        return item;
      });
      const sideList = SIDE_QUESTS.map(function (q) {
        const done = !!completedQuests[q.id];
        const prog = getQuestProgress(q.id, ctx);
        return Object.assign({}, q, { done, progress: prog.progress, locationLabel: ZONE_LABELS[q.location] || ZONE_LABELS.campus });
      });
      const localMainQuests = mainList.filter(function (q) { return q.location === sceneZone; });
      const localSideQuests = sideList.filter(function (q) { return q.location === sceneZone; });
      const activeLocalQuest =
        localMainQuests.find(function (q) { return !q.done; }) ||
        localSideQuests.find(function (q) { return !q.done; }) ||
        null;
      const companions = COMPANIONS.map(function (c) {
        const r = relations[c.id];
        const nextThresh = RANK_THRESHOLDS[r.rank + 1] || RANK_THRESHOLDS[3];
        return Object.assign({}, c, {
          affinity: r.affinity,
          rank: r.rank,
          romance: r.romance || 0,
          romanceStatus: getRomanceStatus(r.romance || 0),
          met: r.met,
          nextThreshold: nextThresh,
          perkActive: r.rank >= 3
        });
      });
      const achList = ACHIEVEMENTS.map(function (a) {
        return Object.assign({}, a, { unlocked: !!achievements[a.id] });
      });
      const unlockedCount = achList.filter(function (a) { return a.unlocked; }).length;
      const chaptersList = getChaptersState(ctx && ctx.day, sceneZone);
      const chaptersDoneCount = chaptersList.filter(function (c) { return c.done; }).length;
      return {
        currentZone: sceneZone,
        currentZoneLabel: ZONE_LABELS[sceneZone] || ZONE_LABELS.campus,
        activeMain,
        activeLocalQuest,
        localMainQuests,
        localSideQuests,
        mainQuests: mainList,
        sideQuests: sideList,
        companions,
        achievements: achList,
        unlockedCount,
        chapters: chaptersList,
        chaptersDoneCount,
        chaptersTotal: STORY_CHAPTERS.length,
        nextChapter: getNextPendingChapter(ctx && ctx.day),
        nextLocalChapter: getNextPendingChapter(ctx && ctx.day, sceneZone),
        perks: {
          exam_hints: hasPerk('exam_hints'),
          library_boost: hasPerk('library_boost'),
          discount: hasPerk('discount'),
          extra_allowance: hasPerk('extra_allowance'),
          kovac_vip: hasPerk('kovac_vip'),
          plaza_discount: hasPerk('plaza_discount'),
          free_tutor: hasPerk('free_tutor')
        },
        dailyEventsCount: stats.dailyEventsCount,
        collectedPins: Object.assign({}, collectedPins),
        pinsCount: getCollectedPinsCount(),
        pinsTotal: COLLECTIBLE_PINS.length,
        hoopsBest: stats.hoopsBest,
        arcadeBest: stats.arcadeBest,
        triviaBest: stats.triviaBest,
        giftsGiven: stats.giftsGiven,
        jobsCompleted: stats.jobsCompleted,
        moviesWatched: stats.moviesWatched,
        memoryBest: stats.memoryBest,
        memoryWins: stats.memoryWins,
        rhythmBest: stats.rhythmBest,
        trucoWins: stats.trucoWins,
        freestyleWins: stats.freestyleWins,
        bankInterestTotal: stats.bankInterestTotal,
        dailyChallenges: getDailyChallenges(ctx && ctx.day),
        booksBought: stats.booksBought,
        pet: getPet(),
        levelInfo: getLevelInfo(),
        club: getClub(),
        clubId,
        streak: Object.assign({}, streak),
        social: Object.assign({}, social),
        storyComplete: !!completedQuests.q_graduate
      };
    }

    function serialize() {
      const relCopy = {};
      Object.keys(relations).forEach(function (k) {
        relCopy[k] = Object.assign({}, relations[k], {
          eventsDone: relations[k].eventsDone.slice()
        });
      });
      return {
        relations: relCopy,
        completedQuests: Object.assign({}, completedQuests),
        achievements: Object.assign({}, achievements),
        dailyEventsDone: Object.assign({}, dailyEventsDone),
        chaptersDone: Object.assign({}, chaptersDone),
        collectedPins: Object.assign({}, collectedPins),
        activityDays: Object.assign({}, activityDays),
        clubId,
        streak: Object.assign({}, streak),
        pet: getPet(),
        xp,
        dailyChallenges: { day: dailyChallenges.day, done: Object.assign({}, dailyChallenges.done) },
        liuca: getLiucaState(),
        buchu: getBuchuState(),
        social: Object.assign({}, social, {
          activeMeetup: social.activeMeetup ? Object.assign({}, social.activeMeetup) : null
        }),
        stats: Object.assign({}, stats)
      };
    }

    function restore(data) {
      if (!data || typeof data !== 'object') return;
      if (data.relations && typeof data.relations === 'object') {
        Object.keys(relations).forEach(function (k) {
          const r = data.relations[k];
          if (!r) return;
          relations[k] = {
            affinity: typeof r.affinity === 'number' ? r.affinity : 0,
            rank: typeof r.rank === 'number' ? r.rank : calcRank(r.affinity || 0),
            romance: typeof r.romance === 'number' ? r.romance : 0,
            lastFlirtDay: typeof r.lastFlirtDay === 'number' ? r.lastFlirtDay : -1,
            met: !!r.met,
            eventsDone: Array.isArray(r.eventsDone) ? r.eventsDone.slice() : [],
            lastHangoutDay: typeof r.lastHangoutDay === 'number' ? r.lastHangoutDay : -1
          };
        });
      }
      Object.keys(completedQuests).forEach(function (k) { delete completedQuests[k]; });
      if (data.completedQuests && typeof data.completedQuests === 'object') {
        Object.keys(data.completedQuests).forEach(function (k) {
          if (data.completedQuests[k]) completedQuests[k] = true;
        });
      }
      Object.keys(achievements).forEach(function (k) { delete achievements[k]; });
      if (data.achievements && typeof data.achievements === 'object') {
        Object.keys(data.achievements).forEach(function (k) {
          if (data.achievements[k]) achievements[k] = true;
        });
      }
      Object.keys(dailyEventsDone).forEach(function (k) { delete dailyEventsDone[k]; });
      if (data.dailyEventsDone && typeof data.dailyEventsDone === 'object') {
        Object.keys(data.dailyEventsDone).forEach(function (k) {
          if (data.dailyEventsDone[k]) dailyEventsDone[k] = true;
        });
      }
      Object.keys(chaptersDone).forEach(function (k) { delete chaptersDone[k]; });
      if (data.chaptersDone && typeof data.chaptersDone === 'object') {
        Object.keys(data.chaptersDone).forEach(function (k) {
          if (typeof data.chaptersDone[k] === 'number') chaptersDone[k] = data.chaptersDone[k];
        });
      }
      Object.keys(collectedPins).forEach(function (k) { delete collectedPins[k]; });
      if (data.collectedPins && typeof data.collectedPins === 'object') {
        Object.keys(data.collectedPins).forEach(function (k) {
          if (data.collectedPins[k]) collectedPins[k] = true;
        });
      }
      if (data.activityDays && typeof data.activityDays === 'object') {
        ['workout', 'radio', 'polo', 'theater', 'americas', 'hoops', 'photo', 'home_study', 'bar_shift', 'arcade', 'trivia', 'job', 'cinema', 'wheel', 'memory', 'rhythm', 'pet_cat', 'truco', 'freestyle'].forEach(function (k) {
          activityDays[k] = typeof data.activityDays[k] === 'number' ? data.activityDays[k] : -1;
        });
      } else {
        ['workout', 'radio', 'polo', 'theater', 'americas', 'hoops', 'photo', 'home_study', 'bar_shift', 'arcade', 'trivia', 'job', 'cinema', 'wheel', 'memory', 'rhythm', 'pet_cat', 'truco', 'freestyle'].forEach(function (k) {
          activityDays[k] = -1;
        });
      }
      if (data.dailyChallenges && typeof data.dailyChallenges === 'object') {
        dailyChallenges.day = typeof data.dailyChallenges.day === 'number' ? Math.max(1, Math.floor(data.dailyChallenges.day)) : 1;
        dailyChallenges.done = (data.dailyChallenges.done && typeof data.dailyChallenges.done === 'object') ? Object.assign({}, data.dailyChallenges.done) : {};
      } else {
        dailyChallenges.day = 1;
        dailyChallenges.done = {};
      }
      if (data.pet && typeof data.pet === 'object') {
        pet.adopted = !!data.pet.adopted;
        pet.name = data.pet.name || 'Michi';
      } else {
        pet.adopted = false;
        pet.name = 'Michi';
      }
      xp = typeof data.xp === 'number' ? Math.max(0, Math.round(data.xp)) : 0;
      clubId = typeof data.clubId === 'string' && CLUBS.some(function (c) { return c.id === data.clubId; }) ? data.clubId : null;
      if (data.streak && typeof data.streak === 'object') {
        streak.count = typeof data.streak.count === 'number' ? Math.max(0, Math.floor(data.streak.count)) : 0;
        streak.lastDay = typeof data.streak.lastDay === 'number' ? Math.floor(data.streak.lastDay) : -1;
      } else {
        streak.count = 0;
        streak.lastDay = -1;
      }
      if (data.liuca && typeof data.liuca === 'object') {
        liuca.roomId = data.liuca.roomId || null;
        liuca.triggered = !!data.liuca.triggered;
        liuca.lockedRoomId = data.liuca.lockedRoomId || null;
      } else {
        liuca.roomId = null;
        liuca.triggered = false;
        liuca.lockedRoomId = null;
      }
      if (data.buchu && typeof data.buchu === 'object') {
        buchu.pebTriggerDay = typeof data.buchu.pebTriggerDay === 'number' ? Math.max(2, Math.floor(data.buchu.pebTriggerDay)) : 3;
        buchu.pebAskedDay = typeof data.buchu.pebAskedDay === 'number' ? Math.floor(data.buchu.pebAskedDay) : null;
        buchu.gotTenSeen = !!data.buchu.gotTenSeen;
      }
      if (data.social && typeof data.social === 'object') {
        social.homeGuestId = data.social.homeGuestId || null;
        social.homeGuestDay = typeof data.social.homeGuestDay === 'number' ? data.social.homeGuestDay : -1;
        social.friendHouseHostId = data.social.friendHouseHostId || null;
        social.friendHouseDoneDay = typeof data.social.friendHouseDoneDay === 'number' ? data.social.friendHouseDoneDay : -1;
        social.activeMeetup = data.social.activeMeetup ? Object.assign({}, data.social.activeMeetup) : null;
        social.didMeetup = !!data.social.didMeetup;
        social.didHostOrVisit = !!data.social.didHostOrVisit;
      } else {
        social.homeGuestId = null;
        social.homeGuestDay = -1;
        social.friendHouseHostId = null;
        social.friendHouseDoneDay = -1;
        social.activeMeetup = null;
        social.didMeetup = false;
        social.didHostOrVisit = false;
      }
      if (data.stats && typeof data.stats === 'object') {
        stats.buffetPurchases = data.stats.buffetPurchases || 0;
        stats.apuntePurchases = data.stats.apuntePurchases || 0;
        stats.libraryHoursTotal = data.stats.libraryHoursTotal || 0;
        stats.metFabri = data.stats.metFabri || 0;
        stats.visitedPlaza = data.stats.visitedPlaza || 0;
        stats.classAceCount = data.stats.classAceCount || 0;
        stats.dailyEventsCount = data.stats.dailyEventsCount || 0;
        stats.kovacContacts = typeof data.stats.kovacContacts === 'number' ? data.stats.kovacContacts : 1;
        stats.hoopsBest = data.stats.hoopsBest || 0;
        stats.upgradesOwned = data.stats.upgradesOwned || 0;
        stats.barShifts = data.stats.barShifts || 0;
        stats.pizzaDates = data.stats.pizzaDates || 0;
        stats.arcadeBest = data.stats.arcadeBest || 0;
        stats.triviaBest = data.stats.triviaBest || 0;
        stats.giftsGiven = data.stats.giftsGiven || 0;
        stats.jobsCompleted = data.stats.jobsCompleted || 0;
        stats.moviesWatched = data.stats.moviesWatched || 0;
        stats.memoryBest = data.stats.memoryBest || 0;
        stats.memoryWins = data.stats.memoryWins || 0;
        stats.visitedShopping = data.stats.visitedShopping || 0;
        stats.rhythmBest = data.stats.rhythmBest || 0;
        stats.booksBought = data.stats.booksBought || 0;
        stats.visitedEstacion = data.stats.visitedEstacion || 0;
        stats.trucoWins = data.stats.trucoWins || 0;
        stats.freestyleWins = data.stats.freestyleWins || 0;
        stats.bankInterestTotal = data.stats.bankInterestTotal || 0;
        stats.dailyHatTricks = data.stats.dailyHatTricks || 0;
      }
    }

    return {
      getInteraction,
      applyChoice,
      evaluateQuests,
      recordAction,
      recordHoopsScore,
      recordArcadeScore,
      recordTriviaScore,
      recordMemoryWin,
      recordRhythmScore,
      adoptPet,
      hasPet,
      getPet,
      addXP,
      getLevelInfo,
      getDailyChallenges,
      completeDailyChallenge,
      recordProductiveDay,
      setClub,
      getClub,
      hasClub,
      getDailyJobs,
      unlockAchievement,
      isDailyEventDone,
      getDailyEvent,
      resolveDailyEvent,
      getNextPendingChapter,
      resolveChapter,
      getChaptersState,
      boostAffinity,
      boostRomance,
      getRomanceStatus,
      getFlirtOptions,
      applyFlirt,
      getDeepChatTopics,
      getCompanionDef: getCompanionById,
      setHomeGuest,
      getHomeGuest,
      clearHomeGuest,
      setFriendHouseHost,
      getFriendHouseHost,
      canStudyAtFriendHouse,
      markFriendHouseStudied,
      scheduleMeetup,
      getActiveMeetup,
      completeMeetup,
      initLiucaRoom,
      getLiucaState,
      lockLiucaRoom,
      isRoomLocked,
      hasPin,
      getCollectedPinsCount,
      collectPin,
      canDoActivity,
      markActivityDone,
      isFitToday,
      getBuchuState,
      setBuchuTriggerDay,
      getBuchuInteraction,
      applyBuchuChoice,
      hasPerk,
      getState,
      serialize,
      restore
    };
  }

  ns.Story = {
    COMPANIONS,
    MAIN_QUESTS,
    SIDE_QUESTS,
    COLLECTIBLE_PINS,
    CLUBS,
    LEVEL_TITLES,
    DAILY_CHALLENGE_POOL,
    JOB_BOARD,
    TRIVIA_BANK,
    DAILY_EVENTS,
    ZONE_LABELS,
    getSceneZone,
    STORY_CHAPTERS,
    ACHIEVEMENTS,
    RANK_THRESHOLDS,
    createStory
  };
})(window.UNLaM);
