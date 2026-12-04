/* v72.5.23: módulo compartido. Las variantes de teléfono, IVA y rangos de antigüedad
   conservan el resultado de hoy. Unificar esos comportamientos espera decisión de AP. */
(function (root) {
  'use strict';
  function floorToCents(value) {
    const cents = (Number(value) || 0) * 100;
    return Math.floor(Number.isFinite(cents) ? Number(cents.toPrecision(15)) : cents) / 100;
  }
  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, function (c) {
      return ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c];
    });
  }
  const PAYMENT_BREAKDOWN_BUCKET = {
    ivaInteres: 'iva',
    ivaMoratorio: 'iva',
    iva: 'iva',
    commission: 'comisiones',
    moratorio: 'moratorios',
    moratorioSinInteres: 'moratorios',
    interes: 'ordinarios',
    ordinarioSinInteres: 'ordinarios',
    capital: 'capital',
    capital_prepay: 'capital'
  };
  function bisectInstallment(simulate, low, high) {
    for (let i = 0; i < 60; i++) {
      const mid = (low + high) / 2;
      if (simulate(mid) > 0.005) low = mid;
      else high = mid;
    }
    return high;
  }

  /* Teléfonos. v72.5.23: normalizePhone es la regla del CRM (quita 00 y el prefijo 52/521,
     y rechaza caracteres inválidos). La interfaz CRM conserva phoneCrmE164 (E.164 o null).
     phoneDigitsOnly queda como la variante anterior de solo dígitos, sin usarse en búsquedas.
     phoneSearchKey aplica la regla CRM sin lanzar: si hay caracteres inválidos devuelve ''.
     Las búsquedas comparan clave-normalizada contra clave-normalizada y no reescriben lo guardado. */
  function phoneDigitsOnly(value) {
    return String(value || '').replace(/\D/g, '');
  }
  function phoneCrmStore(value) {
    if (value && !/^[+\d\s().-]+$/.test(String(value))) {
      const e = new Error('El teléfono sólo admite dígitos, espacios, paréntesis, guiones y prefijo +.');
      e.code = 'invalid_phone';
      throw e;
    }
    let digits = String(value || '').replace(/\D/g, '');
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.length === 13 && digits.startsWith('521')) digits = digits.slice(3);
    else if (digits.length === 12 && digits.startsWith('52')) digits = digits.slice(2);
    return digits;
  }
  function normalizePhone(value) {
    return phoneCrmStore(value);
  }
  function phoneSearchKey(value) {
    try { return normalizePhone(value); } catch (error) { return ''; }
  }
  function phoneCrmE164(raw) {
    if (typeof raw !== 'string') return null;
    var input = raw.trim();
    if (!input || input.length > 35 || !/^\+?[0-9 ()-]+$/.test(input)) return null;
    var value = input.replace(/[ ()-]/g, '');
    if (/^[0-9]{10}$/.test(value)) value = '+52' + value;
    if (!/^\+[1-9][0-9]{7,14}$/.test(value)) return null;
    if (value.indexOf('+52') === 0 && value.length !== 13) return null;
    if (value.indexOf('+1') === 0 && value.length !== 12) return null;
    return {e164: value, digits: value.slice(1)};
  }

  /* IVA desde la configuración.
     Parámetros explícitos, pendientes de decisión de AP:
     - nullFallback: si rules es null, dispersión usa 0.16 y cartera usa 0.
     - concept: 'interest' | 'moratory' | 'commission'.
     - ignoreGlobalSwitch: las comisiones ignoran el interruptor general de IVA (como hoy).
     - requireNonNegative: dispersión exige tasa >= 0; cartera acepta cualquier tasa finita. */
  const PULZZO_IVA_RULES_527 = 'v72.5.27';
  function pulzzoMoneyRulesVersion(p) {
    if (!p) return '';
    return String(p.moneyRulesVersion || (p.application && p.application.moneyRulesVersion) || (p.offer && p.offer.moneyRulesVersion) || '');
  }
  function pulzzoIsIva527(p) {
    return pulzzoMoneyRulesVersion(p) === PULZZO_IVA_RULES_527;
  }
  function pulzzoIvaSnapshotOf(p) {
    if (!p) return null;
    return p.ivaSnapshot || (p.application && p.application.ivaSnapshot) || (p.offer && p.offer.ivaSnapshot) || null;
  }
  function pulzzoConfiguredIvaRules() {
    try {
      if (typeof configResolveRules === 'function') return configResolveRules(null);
    } catch (error) {
      try { console.error('Pulzzo', error); } catch (_log) {}
    }
    return {ivaEnabled: true, ivaRate: 0.16, ivaInterestEnabled: true, ivaMoratoryEnabled: true};
  }
  function pulzzoCaptureIvaSnapshot(p) {
    if (!p || !pulzzoIsIva527(p)) return null;
    if (pulzzoIvaSnapshotOf(p)) return pulzzoIvaSnapshotOf(p);
    const rules = pulzzoConfiguredIvaRules() || {};
    const rate = Number(rules.ivaRate);
    const snap = {
      enabled: rules.ivaEnabled !== false,
      rate: Number.isFinite(rate) && rate >= 0 ? rate : 0.16,
      interestEnabled: rules.ivaInterestEnabled !== false,
      moratoryEnabled: rules.ivaMoratoryEnabled !== false
    };
    p.ivaSnapshot = snap;
    const a = p.application || (p.application = {});
    a.ivaSnapshot = snap;
    if (p.offer) p.offer.ivaSnapshot = snap;
    return snap;
  }
  function pulzzoApplyIvaSnapshotToRules(p, rules) {
    if (!pulzzoIsIva527(p)) return rules;
    const snap = pulzzoIvaSnapshotOf(p) || pulzzoCaptureIvaSnapshot(p);
    const base = rules && typeof rules === 'object' ? rules : pulzzoConfiguredIvaRules();
    const copy = Object.assign({}, base);
    if (snap) {
      copy.ivaEnabled = snap.enabled !== false;
      copy.ivaRate = snap.rate;
      copy.ivaInterestEnabled = snap.interestEnabled !== false;
      copy.ivaMoratoryEnabled = snap.moratoryEnabled !== false;
    }
    copy.__pulzzoIva527 = true;
    return copy;
  }

  function ivaRateFromConfig(rules, options) {
    options = options || {};
    const nullFallback = Object.prototype.hasOwnProperty.call(options, 'nullFallback') ? options.nullFallback : 0.16;
    if (rules === null) return nullFallback;
    if (rules === undefined) {
      return Object.prototype.hasOwnProperty.call(options, 'undefinedFallback') ? options.undefinedFallback : nullFallback;
    }
    const concept = options.concept || 'interest';
    const ignoreGlobalSwitch = options.ignoreGlobalSwitch === true || concept === 'commission';
    if (rules.__pulzzoIva527 && rules.ivaEnabled === false) return 0;
    if (!ignoreGlobalSwitch && rules.ivaEnabled === false) return 0;
    if (concept === 'interest' && rules.ivaInterestEnabled === false) return 0;
    if (concept === 'moratory' && rules.ivaMoratoryEnabled === false) return 0;
    const rate = Number(rules.ivaRate);
    if (options.requireNonNegative) return Number.isFinite(rate) && rate >= 0 ? rate : 0.16;
    return Number.isFinite(rate) ? rate : 0.16;
  }

  /* v72.5.24 (ítem 9): rangos de primer nivel fijos en todos los reportes:
     al corriente, 1–30, 31–60, 61–89, 90+.
     Cobranza conserva un desglose dentro de 1–30. Los tramos configurables
     (agingBreaks) siguen partiendo ese desglose cuando caen entre 1 y 29.
     Por omisión [7, 30, 60, 90] → 1–7 y 8–30.
     Los cortes 60 y 90 ya no mueven los rangos de primer nivel 31–60, 61–89 y 90+. */
  function agingBreakdownInside30(breaks) {
    const fallback = [7, 30, 60, 90];
    const arr = Array.isArray(breaks) ? breaks.map(Number) : fallback;
    const ok = arr.length === 4 && arr.every((n, i) => Number.isInteger(n) && n > 0 && n <= 365 && (i === 0 || n > arr[i - 1]));
    const source = ok ? arr : fallback;
    const cuts = [];
    for (const n of source) {
      if (n >= 1 && n < 30 && !cuts.includes(n)) cuts.push(n);
    }
    cuts.sort((a, b) => a - b);
    const pieces = [];
    let start = 1;
    const ids = ['d7', 'd8', 'd8b', 'd8c'];
    for (const cut of cuts) {
      pieces.push({id: ids[pieces.length] || ('d8x' + pieces.length), label: start + '–' + cut, min: start, max: cut});
      start = cut + 1;
    }
    if (start <= 30) pieces.push({id: ids[pieces.length] || ('d8x' + pieces.length), label: start + '–30', min: start, max: 30});
    return pieces;
  }
  function agingCobranzaSpec(breaks) {
    return [
      {id: 'current', label: 'Al corriente', min: 0, max: 0},
      {id: 'd30', label: '1–30', min: 1, max: 30, breakdown: agingBreakdownInside30(breaks)},
      {id: 'd60', label: '31–60', min: 31, max: 60},
      {id: 'd89', label: '61–89', min: 61, max: 89},
      {id: 'd90', label: '90+', min: 90, max: Infinity}
    ];
  }

  function agingFilterOptions(spec) {
    const options = [['all', 'Todos']];
    for (const s of spec || []) {
      options.push([s.id, s.id === 'current' ? s.label + ' (0)' : s.label]);
      for (const child of s.breakdown || []) options.push([child.id, '· ' + child.label]);
    }
    return options;
  }
  function agingMatchesFilter(dpd, filter, spec) {
    if (!filter || filter === 'all') return true;
    const n = Number(dpd) || 0;
    const wanted = filter === 'd91' ? 'd90' : filter;
    for (const s of spec || []) {
      if (s.id === wanted) return n >= s.min && n <= s.max;
      for (const child of s.breakdown || []) {
        if (child.id === wanted) return n >= child.min && n <= child.max;
      }
    }
    return false;
  }
  function agingDashboardSpec() {
    return [
      {id: 'current', label: 'Al corriente', min: 0, max: 0, color: '#20C7D4'},
      {id: 'd30', label: '1–30', min: 1, max: 30, color: '#64748B'},
      {id: 'd60', label: '31–60', min: 31, max: 60, color: '#64748B'},
      {id: 'd89', label: '61–89', min: 61, max: 89, color: '#64748B'},
      {id: 'd90', label: '90+', min: 90, max: Infinity, color: '#64748B'}
    ];
  }

  const api = {
    floorToCents, escapeHtml, PAYMENT_BREAKDOWN_BUCKET, bisectInstallment,
    phoneDigitsOnly, phoneCrmStore, phoneCrmE164, normalizePhone, phoneSearchKey,
    ivaRateFromConfig, pulzzoIsIva527, pulzzoCaptureIvaSnapshot, pulzzoApplyIvaSnapshotToRules, pulzzoMoneyRulesVersion,
    agingCobranzaSpec, agingDashboardSpec, agingFilterOptions, agingMatchesFilter
  };
  root.PulzzoMoney = api;
  if (typeof globalThis !== 'undefined') globalThis.PulzzoMoney = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
