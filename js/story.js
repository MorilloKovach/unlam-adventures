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
    }
  ];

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
      desc: 'Completá las 16 clases y aprobá el examen en el Aula 134 (DIIT).',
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
    }
  ];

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
    { id: 'buchu_ten', icon: '💯', title: 'Saqué 10', desc: 'Acompañaste a Buchu desde la malnacida curva hasta su 10 en PEB.' }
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
        met: false,
        eventsDone: [],
        lastHangoutDay: -1
      };
    });

    const completedQuests = {};
    const achievements = {};
    const dailyEventsDone = {};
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
      kovacContacts: 1
    };

    function isDailyEventDone(day) {
      return !!dailyEventsDone[String(day || 1)];
    }

    function getDailyEvent(day) {
      const d = Math.max(1, day || 1);
      const idx = (d * 5 + 1) % DAILY_EVENTS.length;
      return {
        day: d,
        done: isDailyEventDone(d),
        event: DAILY_EVENTS[idx]
      };
    }

    function resolveDailyEvent(day, choiceIdx) {
      const info = getDailyEvent(day);
      if (info.done) return null;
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
      rel.affinity = Math.min(120, rel.affinity + (pts || 0));
      rel.rank = calcRank(rel.affinity);
      return { affinity: rel.affinity, rank: rel.rank, rankUp: rel.rank > prevRank };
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
      if (type === 'studied_library') {
        stats.libraryHoursTotal = Math.round((stats.libraryHoursTotal + (amount || 1)) * 10) / 10;
      }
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
      let activeMain = null;
      const mainList = MAIN_QUESTS.map(function (q) {
        const done = !!completedQuests[q.id];
        const prog = getQuestProgress(q.id, ctx);
        const item = Object.assign({}, q, { done, progress: prog.progress });
        if (!done && !activeMain) activeMain = item;
        return item;
      });
      const sideList = SIDE_QUESTS.map(function (q) {
        const done = !!completedQuests[q.id];
        const prog = getQuestProgress(q.id, ctx);
        return Object.assign({}, q, { done, progress: prog.progress });
      });
      const companions = COMPANIONS.map(function (c) {
        const r = relations[c.id];
        const nextThresh = RANK_THRESHOLDS[r.rank + 1] || RANK_THRESHOLDS[3];
        return Object.assign({}, c, {
          affinity: r.affinity,
          rank: r.rank,
          met: r.met,
          nextThreshold: nextThresh,
          perkActive: r.rank >= 3
        });
      });
      const achList = ACHIEVEMENTS.map(function (a) {
        return Object.assign({}, a, { unlocked: !!achievements[a.id] });
      });
      const unlockedCount = achList.filter(function (a) { return a.unlocked; }).length;
      return {
        activeMain,
        mainQuests: mainList,
        sideQuests: sideList,
        companions,
        achievements: achList,
        unlockedCount,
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
        liuca: getLiucaState(),
        buchu: getBuchuState(),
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
      if (data.stats && typeof data.stats === 'object') {
        stats.buffetPurchases = data.stats.buffetPurchases || 0;
        stats.apuntePurchases = data.stats.apuntePurchases || 0;
        stats.libraryHoursTotal = data.stats.libraryHoursTotal || 0;
        stats.metFabri = data.stats.metFabri || 0;
        stats.visitedPlaza = data.stats.visitedPlaza || 0;
        stats.classAceCount = data.stats.classAceCount || 0;
        stats.dailyEventsCount = data.stats.dailyEventsCount || 0;
        stats.kovacContacts = typeof data.stats.kovacContacts === 'number' ? data.stats.kovacContacts : 1;
      }
    }

    return {
      getInteraction,
      applyChoice,
      evaluateQuests,
      recordAction,
      unlockAchievement,
      isDailyEventDone,
      getDailyEvent,
      resolveDailyEvent,
      boostAffinity,
      initLiucaRoom,
      getLiucaState,
      lockLiucaRoom,
      isRoomLocked,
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
    DAILY_EVENTS,
    ACHIEVEMENTS,
    RANK_THRESHOLDS,
    createStory
  };
})(window.UNLaM);
