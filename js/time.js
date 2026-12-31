window.UNLaM = window.UNLaM || {};

(function (ns) {
  'use strict';

  const DAY_MINUTES = 1440;
  const BASE_MINUTES_PER_SEC = 2; // 1 hora de juego = 30s reales en 1x (más tranquilo)
  const MORNING_START = 7 * 60;   // 07:00
  const DAY_START = 8 * 60;       // 08:00
  const SUNSET_START = 18 * 60;   // 18:00
  const NIGHT_START = 20 * 60;    // 20:00
  const CURFEW_WARN = 22 * 60 + 30; // 22:30
  const CURFEW = 23 * 60;         // 23:00
  const WAKE_MINUTES = 5 * 60;    // 05:00

  const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const WEEKDAYS_FULL = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  function getWeekday(day) {
    const idx = Math.max(0, (Math.floor(day || 1) - 1) % 7);
    return {
      idx,
      short: WEEKDAYS[idx],
      full: WEEKDAYS_FULL[idx],
      isWeekend: idx >= 5
    };
  }

  const WEATHERS = [
    { id: 'sunny', label: 'Soleado', icon: '☀️' },
    { id: 'cloudy', label: 'Nublado', icon: '⛅' },
    { id: 'rain', label: 'Lluvia', icon: '🌧️' }
  ];

  function getWeatherById(id) {
    return WEATHERS.find(function (w) { return w.id === id; }) || WEATHERS[0];
  }

  function rollWeatherId() {
    const r = Math.random();
    if (r < 0.55) return 'sunny';
    if (r < 0.80) return 'cloudy';
    return 'rain';
  }

  function normalizeMinutes(m) {
    let v = m % DAY_MINUTES;
    if (v < 0) v += DAY_MINUTES;
    return v;
  }

  function formatTime(minutes) {
    const m = Math.floor(normalizeMinutes(minutes));
    const hh = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    return hh + ':' + mm;
  }

  function getPhase(minutes) {
    const m = normalizeMinutes(minutes);
    if (m < MORNING_START) return { id: 'night', label: 'Madrugada', icon: '🌙' };
    if (m < DAY_START) return { id: 'dawn', label: 'Amanecer', icon: '🌅' };
    if (m < SUNSET_START) return { id: 'day', label: 'Día', icon: '☀️' };
    if (m < NIGHT_START) return { id: 'sunset', label: 'Atardecer', icon: '🌇' };
    return { id: 'night', label: 'Noche', icon: '🌙' };
  }

  function isMorningRush(minutes) {
    const m = normalizeMinutes(minutes);
    return m >= MORNING_START && m < DAY_START + 5; // 07:00–08:05
  }

  function isCurfewWarning(minutes) {
    const m = normalizeMinutes(minutes);
    return m >= CURFEW_WARN && m < CURFEW;
  }

  function isCurfew(minutes) {
    const m = normalizeMinutes(minutes);
    return m >= CURFEW;
  }

  function isCampusOpen(minutes) {
    const m = normalizeMinutes(minutes);
    return m >= WAKE_MINUTES && m < CURFEW;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(t) {
    return Math.max(0, Math.min(1, t));
  }

  function getLighting(minutes, isOutdoor) {
    const m = normalizeMinutes(minutes);
    const lampsOn = m >= (18 * 60 + 15) || m < (7 * 60 + 45);
    const outScale = isOutdoor ? 1 : 0.25;

    let r = 12, g = 20, b = 48, alpha = 0;

    if (m < 415) {
      // 00:00–06:55: noche plena
      r = 12; g = 20; b = 48; alpha = 0.56;
    } else if (m < 450) {
      // 06:55–07:30: noche → amanecer cálido
      const t = clamp01((m - 415) / 35);
      r = lerp(12, 245, t);
      g = lerp(20, 140, t);
      b = lerp(48, 88, t);
      alpha = lerp(0.56, 0.24, t);
    } else if (m < 480) {
      // 07:30–08:00: amanecer → día pleno
      const t = clamp01((m - 450) / 30);
      r = lerp(245, 255, t);
      g = lerp(140, 210, t);
      b = lerp(88, 170, t);
      alpha = lerp(0.24, 0, t);
    } else if (m < 1080) {
      // 08:00–18:00: día normal
      r = 255; g = 255; b = 255; alpha = 0;
    } else if (m < 1155) {
      // 18:00–19:15: baja el sol (atardecer dorado/naranja)
      const t = clamp01((m - 1080) / 75);
      r = 232; g = 112; b = 46;
      alpha = lerp(0, 0.30, t);
    } else if (m < 1230) {
      // 19:15–20:30: crepúsculo → noche
      const t = clamp01((m - 1155) / 75);
      r = lerp(232, 12, t);
      g = lerp(112, 20, t);
      b = lerp(46, 48, t);
      alpha = lerp(0.30, 0.56, t);
    } else {
      // 20:30–24:00: noche plena
      r = 12; g = 20; b = 48; alpha = 0.56;
    }

    return {
      r: Math.round(r),
      g: Math.round(g),
      b: Math.round(b),
      alpha: alpha * outScale,
      lampsOn
    };
  }

  function createClock(opts) {
    const o = opts || {};
    let day = o.day || 1;
    let minutes = o.minutes !== undefined ? o.minutes : WAKE_MINUTES;
    let speedMult = o.speedMult !== undefined ? o.speedMult : 1; // 1, 3, 0
    let weatherId = o.weather && WEATHERS.some(function (w) { return w.id === o.weather; }) ? o.weather : 'sunny';

    function rollWeather() {
      weatherId = rollWeatherId();
      return weatherId;
    }

    function advance(dt) {
      if (speedMult <= 0) return false;
      minutes += dt * BASE_MINUTES_PER_SEC * speedMult;
      if (minutes >= DAY_MINUTES) {
        minutes -= DAY_MINUTES;
        day += 1;
        rollWeather();
        return true;
      }
      return false;
    }

    function setMinutes(m) {
      minutes = normalizeMinutes(m);
    }

    function addMinutes(delta) {
      minutes += delta;
      while (minutes >= DAY_MINUTES) {
        minutes -= DAY_MINUTES;
        day += 1;
        rollWeather();
      }
      while (minutes < 0) {
        minutes += DAY_MINUTES;
        day = Math.max(1, day - 1);
      }
    }

    function sleepToMorning() {
      // Si ya es madrugada antes de las 06:50, despierta el mismo día; si no, al día siguiente
      if (minutes >= WAKE_MINUTES) {
        day += 1;
        rollWeather();
      }
      minutes = WAKE_MINUTES;
    }

    function sleepToDay(targetDay) {
      if (targetDay && targetDay > day) {
        day = targetDay;
        minutes = WAKE_MINUTES;
        rollWeather();
        return;
      }
      sleepToMorning();
    }

    function cycleSpeed() {
      if (speedMult === 1) speedMult = 3;
      else if (speedMult === 3) speedMult = 6;
      else if (speedMult === 6) speedMult = 0;
      else speedMult = 1;
      return speedMult;
    }

    function getWeather() {
      return getWeatherById(weatherId);
    }

    function setWeather(id) {
      if (WEATHERS.some(function (w) { return w.id === id; })) {
        weatherId = id;
      }
      return getWeather();
    }

    function getState() {
      const phase = getPhase(minutes);
      const weekday = getWeekday(day);
      return {
        day,
        weekday,
        isWeekend: weekday.isWeekend,
        minutes,
        formatted: formatTime(minutes),
        phase,
        weather: getWeather(),
        speedMult,
        isMorningRush: isMorningRush(minutes),
        isCurfewWarning: isCurfewWarning(minutes),
        isCurfew: isCurfew(minutes),
        isCampusOpen: isCampusOpen(minutes)
      };
    }

    function serialize() {
      return { day, minutes, speedMult, weather: weatherId };
    }

    function restore(data) {
      if (!data || typeof data !== 'object') return;
      if (typeof data.day === 'number' && data.day >= 1) day = Math.floor(data.day);
      if (typeof data.minutes === 'number') minutes = normalizeMinutes(data.minutes);
      if (typeof data.speedMult === 'number' && [0, 1, 3, 6].indexOf(data.speedMult) !== -1) speedMult = data.speedMult;
      if (typeof data.weather === 'string' && WEATHERS.some(function (w) { return w.id === data.weather; })) {
        weatherId = data.weather;
      }
    }

    return {
      advance,
      setMinutes,
      addMinutes,
      sleepToMorning,
      sleepToDay,
      cycleSpeed,
      getWeather,
      setWeather,
      getState,
      serialize,
      restore,
      getDay: function () { return day; },
      getMinutes: function () { return minutes; },
      getSpeedMult: function () { return speedMult; }
    };
  }

  ns.Time = {
    BASE_MINUTES_PER_SEC,
    WAKE_MINUTES,
    MORNING_START,
    DAY_START,
    SUNSET_START,
    CURFEW_WARN,
    CURFEW,
    WEATHERS,
    WEEKDAYS,
    getWeekday,
    formatTime,
    getPhase,
    isMorningRush,
    isCurfewWarning,
    isCurfew,
    isCampusOpen,
    getLighting,
    createClock
  };
})(window.UNLaM);
