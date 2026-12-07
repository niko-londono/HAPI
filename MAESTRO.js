/**
 * MAESTRO.js
 * Motor de datos, cálculos financieros y lógica de negocio para el Portafolio HAPI (Bolsa y Crypto).
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.HapiEngine = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // --- DATOS MAESTROS ---

  // Valores mensuales de estados de cuenta Apex/HAPI:
  // [mes, valor_cierre, depositos, retiros_bakkt, dividendos_y_cargos]
  const D = [
    ['2025-06', 294.4,  288.98,  0,     0.29],
    ['2025-07', 491.26, 188,     0,     0.29],
    ['2025-08', 519.03, 0,       0,     0],
    ['2025-09', 1055.6, 485,     0,     0.41],
    ['2025-10', 1226.68,160,     60.6,  0.56],
    ['2025-11', 2905.77,1780.01, 124.55,0],
    ['2025-12', 4311.83,1680,    202,   2.84],
    ['2026-01', 4507.97,382.34,  162.58,0],
    ['2026-02', 5207.02,788.04,  77.57, 0],
    ['2026-03', 5695.71,890,     0,     4.02],
    ['2026-04', 6481.25,360,     43.43, 0.01],
    ['2026-05', 6875.2, 0,       0,     0.01],
    ['2026-06', 6522.29,0.92,    0,     4.96],
    ['2026-07', 7127.3, 420,     0,     0.71],
    ['2026-08', 7492.16,394,     404,   -2],
    ['2026-09', 8367.8, 325,     0,     4.43],
    ['2026-10', 8031.71,750,     0,     0.64],
    ['2026-11', 7903.62,440,     0,     -5.69]
  ];

  // Operaciones ejecutadas (formato: YYMMDD,Tipo,Ticker,Cantidad,Monto)
  // Tipos: B = Compra, S = Venta, X = Split
  const T_RAW = '250623,B,QQQ,.09505,50.15;250623,B,NDAQ,.23142,20.15;250623,B,SPY,.08421,50.15;250623,B,VOO,.0274,15.15;250624,S,NDAQ,.23142,19.88;250624,S,SPY,.08421,50.25;250625,B,QQQ,.01117,6.15;250625,B,SCHD,1.60262,42.9;250625,B,VT,.59739,75.55;250625,B,VOO,.17727,98.91;250718,S,SCHD,1.60262,43.05;250721,B,GOOGL,.23566,43.59;250722,B,GOOGL,.79765,151.17;250722,B,QQQ,.01591,9.14;250722,B,VT,.06389,8.49;250722,B,VOO,.03284,19.19;250903,B,QQQ,.01704,9.75;250903,B,NVDA,.11714,20.15;250903,B,VT,.11342,15.15;250923,B,QQQ,.1599,96.14;250923,B,NVDA,.38116,67.15;250923,B,VT,.70514,97.15;250923,B,VOO,.16318,100.15;250924,B,NVDA,.43905,79.15;251003,B,META,.06884,50.14;251007,B,META,.07135,50.4;251014,S,VT,1.47984,202.46;251015,B,VGT,.27224,202.45;251103,S,GOOGL,.5166,144.73;251103,S,VGT,.27224,216.82;251104,B,NFLX,.32139,361.61;251105,B,META,.2126,135;251110,B,QQQ,.18182,110.15;251110,B,VOO,.17817,109.15;251110,S,GOOGL,.51671,143.07;251114,B,META,.23342,143.77;251118,B,META,.66657,400.15;251118,B,QQQ,.65913,400.15;251118,X,NFLX,2.89251,0;251118,B,VOO,.8157,500.15;251204,B,NFLX,2.92261,300.01;251212,B,SPOT,.99717,600.15;260105,B,NFLX,1.08043,100.15;260105,B,TQQQ,9.6043,500.15;260108,B,SPOT,.34829,200.15;260112,S,TQQQ,9.6043,528.13;260115,B,TQQQ,10.0243,528.13;260116,S,TQQQ,10.0243,554.79;260130,B,TQQQ,9.34404,500.15;260203,B,GLD,.91455,400.15;260206,B,MSFT,.50005,200.15;260209,B,TQQQ,1.00623,50.15;260213,B,AMZN,.31746,64.15;260213,B,TQQQ,1.03299,50.55;260304,B,QQQ,.08347,49.7;260304,B,MSFT,.50632,200.15;260304,B,TQQQ,4.29507,200.15;260402,B,TQQQ,4.63338,200.15;260406,B,META,.3493,200.15;260410,S,AMZN,.31746,73.61;260414,S,NVDA,.93735,176.91;260414,S,TQQQ,17,846.02;260415,S,NFLX,5,527.62;260417,B,SPOT,.27917,150.15;260421,B,MSFT,.59792,250.15;260422,S,TQQQ,1.8,104.47;260424,B,MSFT,.60602,250.15;260429,B,SPOT,.3506,150.15;260501,B,META,.24847,150.15;260501,B,MSFT,.37395,150.15;260507,S,TQQQ,1.51171,105.1;260513,B,TQQQ,1.26294,93.15;260519,B,TQQQ,1.44912,107.15;260527,S,TQQQ,2.71206,219.91;260604,B,GLD,.27669,113.15;260608,B,TQQQ,4.57456,350.15;260608,B,TQQQ,5.64702,450.15;260616,S,TQQQ,10.22158,866.58;260623,B,GOOGL,.19564,68.74;260624,B,TQQQ,5.98838,450.15;260625,B,TQQQ,4.88179,350.15;260701,S,TQQQ,10.87017,867.2;260708,B,TQQQ,6.15782,450.15;260708,B,SMH,.1201,70.15;260709,B,TQQQ,4.98323,350.15;260710,S,TQQQ,11.14105,846.28;260714,B,TQQQ,7.51492,550.15;260717,B,GOOGL,.12795,46.15;260717,B,TQQQ,6.42144,450.15;260720,B,GOOGL,2.8937,1000.15;260724,B,MSFT,1.31282,500.15;260724,B,TQQQ,1.14265,75.22;260724,S,NFLX,2.21694,152.32;260724,S,SPOT,1.97523,922.89;260728,B,META,.83911,500.15;260731,S,MSFT,1.4,622.94;260804,B,TQQQ,.6431,42.15;260805,S,TQQQ,14.5,1080.14;260812,B,TQQQ,1.09923,80.15;260819,B,META,.72948,400.15;260821,B,TQQQ,5.66189,400.15;260825,B,SMH,.1587,87.14;260902,B,TQQQ,1.45734,100.15;260902,B,TQQQ,4.75162,325.15;260910,B,GOOGL,3.72872,1226.15;260910,S,META,1.9,1226;260922,S,TQQQ,14.19219,1084.6;261009,B,TQQQ,3.05362,250.15;261009,B,TQQQ,3.13174,250.15;261014,B,TQQQ,6.40223,500.15;261014,S,MSFT,.7,382.85;261015,B,TQQQ,6.17092,472.15;261016,S,META,.66,482.49;261016,S,MSFT,.6,320.62;261019,B,TQQQ,5.57431,400.15;261019,B,TQQQ,5.89468,400.15;261026,B,TQQQ,6.02087,400.15;261027,B,GOOGL,1.25403,400.15;261103,B,VGT,13.14457,1500.15;261106,B,SMH,.64653,300.15;261113,B,NVDA,.5178,85.15';

  // Dividendos cobrados (formato: YYMMDD,Ticker,Bruto,Retención). Neto = bruto − retención (ver HAPI_estados_de_cuenta.md §4)
  const DIV_RAW = '250630,SCHD,.42,.13;250702,VOO,.36,.11;250731,QQQ,.06,.02;250915,GOOGL,.22,.07;250923,VT,.37,.11;251001,VOO,.7,.21;251031,QQQ,.1,.03;251223,META,.66,.2;251224,VOO,2.47,.74;251226,NVDA,.01,0;251231,QQQ,.91,.27;260312,MSFT,.46,.14;260326,META,.66,.2;260327,QQQ,.9,.27;260331,TQQQ,1.12,.34;260331,VOO,2.61,.78;260401,NVDA,.01,0;260611,MSFT,2.35,.71;260625,META,.97,.29;260630,TQQQ,1.03,.31;260630,VOO,2.74,.82;260710,QQQ,1,.3;260910,MSFT,2.27,.68;260914,GOOGL,.71,.21;260928,META,.8,.24;260930,VOO,2.54,.76;261008,QQQ,.92,.28';

  // Series fijas del gráfico de dividendos (el color sigue a la acción, nunca al ranking); el resto va a "Otros"
  const DIV_KEYS = ['VOO', 'MSFT', 'META', 'QQQ', 'TQQQ'];

  // Margen (cuenta de margen desde 2026-07-02). Efectivo al cierre de jun 2026 (FDIC 200.08 + saldo 2.64), flujos fechados
  // (formato: YYMMDD,monto; + entra, − sale; incluye el interés bancario de 0.01) e intereses de margen ya cobrados [fecha, monto].
  const MARGIN = {
    startDate: '260701',
    startCash: 202.72,
    rate: 0.0825, // 8% hasta oct 2026; 8 1/4% en el cobro de nov 2026
    maxPct: 0.40, // límite recomendado: la deuda de margen no debe pasar del 40% del valor total de la cuenta
    flows: '260716,0.01;260731,420;260811,-404;260817,394;260901,325;261028,750;261120,440',
    charges: [['2026-08-15', 2.00], ['2026-11-15', 5.69]]
  };

  // Cierre mensual del S&P 500 (índice ^GSPC, solo precio, sin dividendos). Fuente: Yahoo Finance.
  // Incluye el mes anterior al primer estado (2025-05) para medir el rendimiento de jun 2025.
  const SPX = {
    '2025-05': 5911.69, '2025-06': 6204.95, '2025-07': 6339.39, '2025-08': 6460.26,
    '2025-09': 6688.46, '2025-10': 6840.20, '2025-11': 6849.09, '2025-12': 6845.50,
    '2026-01': 6939.03, '2026-02': 6878.88, '2026-03': 6528.52, '2026-04': 7209.01,
    '2026-05': 7580.06, '2026-06': 7499.36, '2026-07': 7489.72, '2026-08': 7686.14,
    '2026-09': 7651.54, '2026-10': 7580.07, '2026-11': 7344.73
  };

  // IPC de EE. UU. (CPI-U, CPIAUCSL, desestacionalizado). Fuente: FRED / BLS. Mide la pérdida de poder de compra del dólar.
  // 2025-10 no se publicó (cierre del gobierno de EE. UU.): media geométrica de sep y nov. Un mes sin dato usa el último publicado.
  const CPI = {
    '2025-05': 320.620, '2025-06': 321.435, '2025-07': 322.169, '2025-08': 323.291,
    '2025-09': 324.245, '2025-10': 324.654, '2025-11': 325.063, '2025-12': 326.031,
    '2026-01': 326.588, '2026-02': 327.460, '2026-03': 330.293, '2026-04': 332.407,
    '2026-05': 333.979, '2026-06': 332.568, '2026-07': 332.813, '2026-08': 334.131,
    '2026-09': 336.298, '2026-10': 337.476
  };
  const cpiMonths = Object.keys(CPI).sort();
  const cpiAt = m => {
    if (CPI[m]) return { v: CPI[m], m, est: false };
    const prev = cpiMonths.filter(k => k < m);
    const k = prev.length ? prev[prev.length - 1] : cpiMonths[0];
    return { v: CPI[k], m: k, est: true };
  };

  // Nombres completos de los activos
  const N = {
    GOOGL: 'Alphabet',
    META: 'Meta',
    QQQ: 'Invesco QQQ',
    MSFT: 'Microsoft',
    TQQQ: 'ProShares UltraPro QQQ',
    GLD: 'SPDR Gold',
    VOO: 'Vanguard S&P 500',
    SMH: 'VanEck Semiconductor',
    NFLX: 'Netflix',
    SPOT: 'Spotify',
    NVDA: 'Nvidia',
    AMZN: 'Amazon',
    VT: 'Vanguard Total World',
    VGT: 'Vanguard Info Tech',
    SCHD: 'Schwab Dividend',
    SPY: 'SPDR S&P 500',
    NDAQ: 'Nasdaq'
  };

  // Precios de mercado de activos en cartera al 30 de noviembre de 2026
  const PR = {
    GOOGL: 295.16,
    META: 633.47,
    QQQ: 658.15,
    MSFT: 487.2,
    NVDA: 152.55,
    TQQQ: 50.37,
    GLD: 332.15,
    VGT: 106.08,
    VOO: 672.84,
    SMH: 449.22
  };

  // Traspasos a Bakkt Crypto [fecha, monto_usd]
  const X = [
    ['2025-10-06', 60.6],
    ['2025-11-18', 20.2],
    ['2025-11-19', 104.35],
    ['2025-12-17', 202],
    ['2026-01-08', 162.58],
    ['2026-02-02', 54.67],
    ['2026-02-03', 22.9],
    ['2026-04-16', 43.43],
    ['2026-06-03', -0.92],
    ['2026-08-11', 404]
  ];

  // Portafolio crypto (Bakkt) según la foto "Share Lots" de la app de cálculo (ver HAPI_crypto.md).
  // summary = fila resumen de la foto.
  // lots = [fecha_lote, cantidad, costo_unitario, costo_total, valor_corte, ganancia_corte, ganancia_pct_corte, fecha_traspaso_bolsa]
  const CRYPTO = {
    asset: 'BTC-USD',
    cutDate: '2026-10-17',
    price: 81276.05,
    dayPct: -0.28,
    dayUsd: -2.97,
    summary: { qty: 0.013244, cost: 1006.74, mv: 1076.39, gain: 69.65, gainPct: 6.92 },
    lots: [
      ['2025-11-17', 0.000217, 91751.53, 19.91, 17.64, -2.27, -11.42, '2025-11-18'],
      ['2025-11-19', 0.00111, 91423.11, 101.48, 90.22, -11.26, -11.1, '2025-11-19'],
      ['2025-12-17', 0.002313, 86461.43, 201.16, 187.99, -13.16, -6.54, '2025-12-17'],
      ['2026-01-08', 0.001778, 90529.72, 162.57, 144.51, -18.06, -11.11, '2026-01-08'],
      ['2026-01-31', 0.000667, 81207.99, 54.71, 54.21, -0.49, -0.9, '2026-02-02'],
      ['2026-02-02', 0.000289, 78404.92, 23.89, 23.49, -0.4, -1.68, '2026-02-03'],
      ['2026-04-16', 0.000576, 74704.65, 43.0, 46.78, 3.78, 8.8, '2026-04-16'],
      ['2026-08-11', 0.006294, 63557.0, 400.03, 511.55, 111.52, 27.88, '2026-08-11']
    ]
  };

  // --- FORMATEADORES ---

  const MN = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  // 'YYYY-MM-DD' -> '11 ago 2026'
  const fd = d => {
    if (!d) return '';
    const [y, m, day] = d.split('-');
    return `${parseInt(day, 10)} ${MN[parseInt(m, 10) - 1]} ${y}`;
  };

  const lab = m => {
    if (!m) return '';
    const parts = m.split('-');
    const idx = parseInt(parts[1], 10) - 1;
    return `${MN[idx]} ${parts[0].slice(2)}`;
  };

  const f = n => {
    if (n == null || isNaN(n)) return '—';
    const sign = n < 0 ? '-' : '';
    return sign + '$' + Math.abs(n).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const sg = n => {
    if (n == null || isNaN(n)) return '—';
    return n < 0 ? f(n) : '+' + f(n);
  };

  const pc = n => {
    if (n == null || isNaN(n)) return '—';
    return (n >= 0 ? '+' : '') + n.toFixed(2) + '%';
  };

  const cls = n => {
    if (n == null || isNaN(n) || n === 0) return 'neutral';
    return n > 0 ? 'p' : 'n';
  };

  const dt = d => {
    if (!d || d.length < 6) return d;
    return `20${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4, 6)}`;
  };

  // --- MOTOR DE CÁLCULO DE BOLSA ---

  function computePortfolioData() {
    // 1. Parsear lista de operaciones
    const rawOps = T_RAW.split(';').map(s => {
      const [d, t, y, q, a] = s.split(',');
      return {
        d,
        m: '20' + d.slice(0, 2) + '-' + d.slice(2, 4),
        t,
        y,
        q: +q,
        a: +a,
        g: null
      };
    });

    // 2. Procesar posiciones y ganancias realizadas
    const pos = {};
    const mr = {}; // Ganancia realizada por mes

    rawOps.forEach(o => {
      const p = pos[o.y] || (pos[o.y] = { q: 0, c: 0, r: 0 });
      if (o.t === 'S') {
        const costBasisOfSold = p.q > 0 ? (p.c / p.q) * o.q : 0;
        o.g = o.a - costBasisOfSold;
        p.q -= o.q;
        p.c -= costBasisOfSold;
        p.r += o.g;
        mr[o.m] = (mr[o.m] || 0) + o.g;
      } else if (o.t === 'B') {
        p.q += o.q;
        p.c += o.a;
      } else if (o.t === 'X') {
        // Split: suma cantidad de acciones sin alterar costo base total
        p.q += o.q;
      }
    });

    // 3. Calcular rendimientos mensuales (R)
    let prevVal = 0;
    const R = D.map(([m, v, d, w, dv]) => {
      const rl = mr[m] || 0;
      const fl = d - w; // Flujo neto de efectivo
      const pl = v - prevVal - fl; // Ganancia/pérdida total del mes
      const r = {
        m,
        v,
        d,
        w,
        rl,
        dv,
        pl,
        ur: pl - rl - dv, // No realizada
        base: prevVal + fl / 2 // Capital promedio mensual
      };
      prevVal = v;
      return r;
    });

    // 4. Predefinir períodos
    const P = {
      '1M': R.slice(-1),
      '3M': R.slice(-3),
      '6M': R.slice(-6),
      'YTD': R.filter(r => r.m >= '2026-01'),
      '1A': R.slice(-12),
      '2025': R.filter(r => r.m < '2026-01'),
      '2026': R.filter(r => r.m >= '2026-01'),
      'ALL': R
    };

    // 5. Calcular posiciones actuales y efectivo FDIC
    const lastMonth = R[R.length - 1];
    const totalClosingVal = lastMonth ? lastMonth.v : 0;

    const positionsRows = Object.entries(pos).map(([y, p]) => {
      const hasShares = p.q > 1e-6;
      const q = hasShares ? p.q : 0;
      const price = PR[y] || 0;
      const v = q * price;
      const c = hasShares ? p.c : 0;
      return {
        y,
        name: N[y] || y,
        q,
        price,
        c,
        avgCost: q > 0 ? c / q : 0,
        v,
        portfolioPct: totalClosingVal > 0 && q > 0 ? (v / totalClosingVal) * 100 : 0,
        u: v - c,
        unrealizedPct: c > 0 ? ((v - c) / c) * 100 : 0,
        r: p.r
      };
    }).sort((a, b) => b.v - a.v || b.r - a.r);

    const investedTotal = positionsRows.reduce((t, r) => t + r.v, 0);
    const cashFdic = totalClosingVal - investedTotal; // negativo = deuda de margen
    const cashPct = totalClosingVal > 0 ? (cashFdic / totalClosingVal) * 100 : 0;

    return {
      D,
      T: rawOps,
      N,
      PR,
      X,
      R,
      P,
      pos,
      mr,
      positionsRows,
      cashFdic,
      cashPct,
      totalClosingVal
    };
  }

  // Calcula agregados para un subconjunto de meses S
  function getPeriodSummary(S) {
    if (!S || S.length === 0) {
      return {
        rl: 0,
        ur: 0,
        capitalGain: 0,
        dv: 0,
        total: 0,
        base: 1,
        deposited: 0,
        withdrawn: 0,
        closingValue: 0,
        firstMonth: '',
        lastMonth: '',
        monthsCount: 0
      };
    }

    const sum = fn => S.reduce((t, r) => t + fn(r), 0);
    const base = sum(r => r.base) / S.length || 1;
    const rl = sum(r => r.rl);
    const ur = sum(r => r.ur);
    const dv = sum(r => r.dv);
    const capitalGain = rl + ur;
    const total = capitalGain + dv;
    const lastRow = S[S.length - 1];

    return {
      rl,
      ur,
      capitalGain,
      dv,
      total,
      base,
      deposited: sum(r => r.d),
      withdrawn: sum(r => r.w),
      closingValue: lastRow.v,
      firstMonth: S[0].m,
      lastMonth: lastRow.m,
      monthsCount: S.length
    };
  }

  // --- COMPARACIÓN CONTRA EL S&P 500 ---
  // S = meses del periodo (filas de R). Portafolio: rendimiento ponderado en el tiempo (encadena pl/base de cada mes,
  // así los depósitos no inflan el %). S&P 500: variación del cierre mensual. "Mismo dinero en el S&P 500" simula
  // el valor al inicio del periodo y cada flujo neto (a mitad de mes, igual que Modified Dietz) invertidos en el índice.
  const prevMonth = m => {
    const [y, mo] = m.split('-').map(Number);
    return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, '0')}`;
  };

  // Certificado a tasa fija (por defecto 8% efectivo anual), capitalizado mes a mes
  const CERT_RATE = 0.08;

  // opts.inflation: descuenta el IPC de EE. UU. (rendimiento real). opts.taxRate (0–1): impuesto sobre la ganancia del
  // portafolio y del S&P 500, como si se vendiera en ese mes (solo si hay ganancia). opts.certTax (0–1): retención fija sobre
  // los intereses del certificado, descontada cada mes. Los montos en dólares ("Mismo dinero en...") quedan nominales.
  function computeBenchmark(S, certRate, opts = {}) {
    if (!S || !S.length) return null;
    const CERT_RATE_USED = Number.isFinite(certRate) ? certRate : CERT_RATE;
    const CERT_MONTHLY = Math.pow(1 + CERT_RATE_USED, 1 / 12) - 1;
    const taxRate = opts.taxRate > 0 ? opts.taxRate : 0;
    const certTax = opts.certTax > 0 ? opts.certTax : 0;
    const inflation = !!opts.inflation;
    const CERT_NET = CERT_MONTHLY * (1 - certTax);
    const cpi0 = cpiAt(prevMonth(S[0].m));
    let cpiEst = null;
    const afterTax = g => (g > 0 ? g * (1 - taxRate) : g);
    const real = (g, defl) => ((1 + g) / defl - 1) * 100;
    const startVal = S[0].v - S[0].pl - (S[0].d - S[0].w);
    let cp = 1;
    let cs = 1;
    let cc = 1;
    let ccn = 1;
    let sim = startVal;
    let simCert = startVal;
    const rows = [];
    for (const r of S) {
      const a = SPX[prevMonth(r.m)];
      const b = SPX[r.m];
      if (!(a > 0 && b > 0)) break; // sin cierre del índice para ese mes
      const pr = r.base > 0 ? r.pl / r.base : 0;
      const sr = b / a - 1;
      cp *= 1 + pr;
      cs *= 1 + sr;
      const fl = r.d - r.w;
      sim = sim * (1 + sr) + fl * Math.sqrt(1 + sr);
      cc *= 1 + CERT_MONTHLY;
      ccn *= 1 + CERT_NET;
      simCert = simCert * (1 + CERT_MONTHLY) + fl * Math.sqrt(1 + CERT_MONTHLY);
      const c = cpiAt(r.m);
      if (c.est && inflation && !cpiEst) cpiEst = { month: r.m, from: c.m };
      const defl = inflation ? c.v / cpi0.v : 1;
      rows.push({
        m: r.m, port: pr * 100, spx: sr * 100, cert: CERT_NET * 100, diff: (pr - sr) * 100,
        cumPort: real(afterTax(cp - 1), defl), cumSpx: real(afterTax(cs - 1), defl), cumCert: real(ccn - 1, defl),
        nomPort: (cp - 1) * 100, nomSpx: (cs - 1) * 100, nomCert: (cc - 1) * 100, infl: (c.v / cpi0.v - 1) * 100,
        v: r.v, sim, simCert, spxClose: b
      });
    }
    if (!rows.length) return null;
    const last = rows[rows.length - 1];
    // Rendimiento anual promedio (compuesto) según los meses del periodo
    const annualize = cum => (Math.pow(1 + cum / 100, 12 / rows.length) - 1) * 100;
    return {
      rows,
      annPort: annualize(last.cumPort),
      annSpx: annualize(last.cumSpx),
      annCert: annualize(last.cumCert),
      start: prevMonth(rows[0].m),
      startVal,
      cumPort: last.cumPort,
      cumSpx: last.cumSpx,
      cumCert: last.cumCert,
      certRate: +(CERT_RATE_USED * 100).toFixed(4),
      taxRate: taxRate * 100,
      certTax: certTax * 100,
      inflation,
      adjusted: inflation || taxRate > 0 || certTax > 0,
      cumInfl: last.infl,
      nomPort: last.nomPort,
      nomSpx: last.nomSpx,
      nomCert: last.nomCert,
      cpiEst,
      simCert: last.simCert,
      edgeCert: last.v - last.simCert,
      alpha: last.cumPort - last.cumSpx,
      actual: last.v,
      sim: last.sim,
      edge: last.v - last.sim,
      beat: rows.filter(r => r.diff > 0).length,
      spxStart: SPX[prevMonth(rows[0].m)],
      spxEnd: last.spxClose
    };
  }

  // --- MOTOR DEL DASHBOARD ANUAL ---

  const r2 = n => Math.round(n * 100) / 100;

  // Años con estados de cuenta
  function getYears(data) {
    return [...new Set(data.R.map(r => r.m.slice(0, 4)))];
  }

  // Margen: reconstruye el efectivo día a día (compras, ventas, dividendos, aportes, retiros, intereses) y mide cuánto de cada
  // compra se pagó con margen (aumento de la deuda). Ganancia con margen = ganancia de esas acciones (costo promedio):
  // realizada al vender y no realizada al corte. Es una estimación: se usa la fecha de operación y, el mismo día, entradas antes que compras.
  function computeMargin(data, year) {
    const dates = d => `20${d.slice(0, 2)}-${d.slice(2, 4)}-${d.slice(4, 6)}`;
    const prio = { in: 0, sell: 1, out: 2, buy: 3 };
    const ev = [];
    data.T.forEach((o, i) => {
      if (o.t === 'X') return;
      ev.push({ d: o.d, k: o.t === 'B' ? 'buy' : 'sell', o, i });
    });
    DIV_RAW.split(';').forEach(s => { const [d, , g, w] = s.split(','); ev.push({ d, k: 'in', a: r2(+g - +w) }); });
    MARGIN.flows.split(';').forEach(s => { const [d, a] = s.split(','); ev.push({ d, k: +a >= 0 ? 'in' : 'out', a: +a }); });
    MARGIN.charges.forEach(([d, a]) => ev.push({ d: d.replace(/-/g, '').slice(2), k: 'out', a: -a, charge: true }));
    ev.forEach((e, n) => { e.n = n; });
    ev.sort((a, b) => a.d.localeCompare(b.d) || prio[a.k] - prio[b.k] || a.n - b.n);

    const st = {}; // por ticker: acciones totales y acciones pagadas con margen
    let cash = MARGIN.startCash;
    const trades = [];
    const debtByDay = []; // [fecha, deuda al cierre del día]
    // Deuda viva por compra (para saber en qué acciones está el margen de hoy): cada compra con margen abre un tramo;
    // el dinero que entra paga primero los tramos más viejos, y una venta paga primero los tramos de su misma acción.
    const debtLots = [];
    const repay = (amount, y) => {
      let left = amount;
      const order = y ? debtLots.filter(l => l.y === y).concat(debtLots.filter(l => l.y !== y)) : debtLots.slice();
      order.forEach(l => { const p = Math.min(l.a, left); l.a -= p; left -= p; });
      for (let i = debtLots.length - 1; i >= 0; i--) if (debtLots[i].a < 1e-9) debtLots.splice(i, 1);
    };
    ev.forEach(e => {
      const isOp = e.o;
      const before = Math.max(0, -cash);
      if (isOp) {
        const o = e.o;
        const t = st[o.y] || (st[o.y] = { q: 0, mq: 0 });
        if (e.k === 'buy') {
          if (o.d >= MARGIN.startDate) cash -= o.a;
          const m = o.d >= MARGIN.startDate ? Math.min(o.a, Math.max(0, Math.max(0, -cash) - before)) : 0;
          if (m > 0.004) trades.push({ date: dt(o.d), m: o.m, y: o.y, name: N[o.y] || o.y, q: o.q, amount: o.a, margin: m });
          if (m > 0) debtLots.push({ y: o.y, a: m, d: o.d });
          t.q += o.q; t.mq += o.q * (m / o.a);
        } else {
          const frac = t.q > 0 ? t.mq / t.q : 0;
          if (o.d >= MARGIN.startDate) cash += o.a;
          o.mg = o.g * frac; // ganancia de la parte pagada con margen
          t.mq -= o.q * frac; t.q -= o.q;
          if (o.d >= MARGIN.startDate) repay(before - Math.max(0, -cash), o.y);
        }
      } else if (e.d >= MARGIN.startDate) {
        cash += e.a;
        const after = Math.max(0, -cash);
        if (after > before) debtLots.push({ y: null, a: after - before, d: e.d }); // retiro o cargo pagado con margen
        else if (after < before) repay(before - after);
      }
      if (e.d >= MARGIN.startDate) {
        const debt = Math.max(0, -cash);
        const last = debtByDay[debtByDay.length - 1];
        if (last && last[0] === e.d) last[1] = debt; else debtByDay.push([e.d, debt]);
      }
    });
    // Tramos con deuda: cada día cuenta hasta el siguiente movimiento (los intereses se calculan sobre el saldo al cierre de cada día)
    const endDate = (() => { const l = data.R[data.R.length - 1].m; return new Date(+l.slice(0, 4), +l.slice(5), 0); })();
    const toDate = d => new Date(+dates(d).slice(0, 4), +dates(d).slice(5, 7) - 1, +dates(d).slice(8, 10));
    const yr = String(year);
    let debtDays = 0, peak = 0, accrued = 0, accruedUncharged = 0;
    const lastCharge = MARGIN.charges.length ? new Date(MARGIN.charges[MARGIN.charges.length - 1][0] + 'T00:00:00') : null;
    debtByDay.forEach(([d, debt], i) => {
      const from = toDate(d);
      const to = i + 1 < debtByDay.length ? toDate(debtByDay[i + 1][0]) : new Date(endDate.getTime() + 86400000);
      const days = Math.round((to - from) / 86400000);
      if (debt > 0.004 && dates(d).startsWith(yr)) debtDays += days;
      if (dates(d).startsWith(yr)) peak = Math.max(peak, debt);
      const interest = (debt * MARGIN.rate / 360) * days;
      accrued += interest;
      // la parte posterior al último cobro todavía no aparece en un estado de cuenta
      if (!lastCharge || from > lastCharge) accruedUncharged += interest;
    });

    const months = data.R.filter(r => r.m.startsWith(yr)).map(r => {
      const sold = data.T.filter(o => o.t === 'S' && o.m === r.m && o.mg != null && o.d >= MARGIN.startDate);
      const gain = sold.reduce((t, o) => t + o.mg, 0);
      const interest = MARGIN.charges.filter(c => c[0].startsWith(r.m)).reduce((t, c) => t + c[1], 0);
      return { m: r.m, gain: r2(gain), interest: r2(interest), net: r2(gain - interest), sales: sold.filter(o => Math.abs(o.mg) > 0.004).map(o => ({ y: o.y, gain: o.mg })) };
    });
    const isLast = yr === data.R[data.R.length - 1].m.slice(0, 4);
    const unrealizedRows = isLast ? data.positionsRows.filter(r => r.q > 0 && st[r.y] && st[r.y].mq > 1e-6).map(r => {
      const frac = st[r.y].mq / st[r.y].q;
      return { y: r.y, name: r.name, q: st[r.y].mq, cost: r.c * frac, value: r.v * frac, gain: r.u * frac };
    }) : [];
    const realized = months.reduce((t, x) => t + x.gain, 0);
    const unrealized = unrealizedRows.reduce((t, x) => t + x.gain, 0);
    const interestPaid = months.reduce((t, x) => t + x.interest, 0);
    const buys = trades.filter(x => x.date.startsWith(yr));
    return {
      year: yr, used: buys.length > 0 || interestPaid > 0, months, trades: buys, unrealizedRows,
      realized, unrealized, gain: realized + unrealized, interestPaid,
      interestPending: isLast ? accruedUncharged : 0,
      net: realized + unrealized - interestPaid - (isLast ? accruedUncharged : 0),
      peakDebt: peak, debtDays, debtEnd: isLast ? Math.max(0, -(data.cashFdic)) : 0, isLast,
      marginBought: buys.reduce((t, x) => t + x.margin, 0), accruedAll: accrued,
      now: marginNow(data, debtLots)
    };
  }

  // Margen en uso al último cierre: deuda total, a qué acciones corresponde y qué parte de cada posición financia.
  // La deuda del estado de cuenta manda; los tramos reconstruidos solo la reparten (se escalan para sumar exacto).
  function marginNow(data, debtLots) {
    const debt = Math.max(0, -data.cashFdic);
    const securities = data.positionsRows.reduce((t, r) => t + (r.q > 0 ? r.v : 0), 0);
    const by = {};
    debtLots.forEach(l => { const k = l.y || 'OTROS'; by[k] = (by[k] || 0) + l.a; });
    const sum = Object.values(by).reduce((t, v) => t + v, 0);
    const scale = sum > 0 ? debt / sum : 0;
    const rows = Object.keys(by).map(k => {
      const pos = data.positionsRows.find(r => r.y === k && r.q > 0);
      const amount = by[k] * scale;
      const since = debtLots.filter(l => (l.y || 'OTROS') === k).map(l => l.d).sort()[0];
      return {
        y: k, name: k === 'OTROS' ? 'Retiros / cargos' : (N[k] || k), amount,
        value: pos ? pos.v : 0, posPct: pos && pos.v > 0 ? (amount / pos.v) * 100 : 0,
        share: debt > 0 ? (amount / debt) * 100 : 0, since: since ? dt(since) : null
      };
    }).filter(r => r.amount > 0.004).sort((a, b) => b.amount - a.amount);
    const byTicker = {};
    rows.forEach(r => { byTicker[r.y] = r.amount; });
    return {
      debt, securities, equity: securities + data.cashFdic, rows, byTicker,
      pct: securities > 0 ? (debt / securities) * 100 : 0, // parte de las acciones pagada con deuda
      leverage: securities + data.cashFdic > 0 ? securities / (securities + data.cashFdic) : 1,
      dailyInterest: debt * MARGIN.rate / 360, rate: MARGIN.rate,
      // Límite recomendado sobre el valor total de la cuenta (Total Equity Holdings, ya con la deuda restada)
      limitPct: MARGIN.maxPct * 100,
      accountPct: data.totalClosingVal > 0 ? (debt / data.totalClosingVal) * 100 : 0,
      limitAmount: data.totalClosingVal * MARGIN.maxPct,
      room: data.totalClosingVal * MARGIN.maxPct - debt
    };
  }

  // Estadísticas de un año: crecimiento, dividendos, ventas y depósitos por mes
  function computeYearDashboard(data, year) {
    const idx = data.R.findIndex(r => r.m.startsWith(year));
    const months = data.R.filter(r => r.m.startsWith(year));
    const startValue = idx > 0 ? data.R[idx - 1].v : 0;
    const endValue = months[months.length - 1].v;

    // Entradas desde Bakkt (X negativos) vienen dentro de "depósitos" en D: se separan de los aportes HAPI
    const inflow = {};
    X.filter(x => x[1] < 0).forEach(([d, a]) => {
      const m = d.slice(0, 7);
      inflow[m] = (inflow[m] || 0) - a;
    });

    // Dividendos
    const dividends = DIV_RAW.split(';').map(s => {
      const [d, y, g, w] = s.split(',');
      return { date: dt(d), m: dt(d).slice(0, 7), y, gross: +g, wh: +w, net: r2(+g - +w), key: DIV_KEYS.includes(y) ? y : 'Otros' };
    }).filter(x => x.date.startsWith(year));

    // Ventas con su ganancia realizada (costo promedio)
    const sales = data.T.filter(o => o.t === 'S' && o.m.startsWith(year)).map(o => {
      const cost = o.a - o.g;
      return { date: dt(o.d), m: o.m, y: o.y, name: N[o.y] || o.y, q: o.q, amount: o.a, cost, gain: o.g, pct: cost > 0 ? (o.g / cost) * 100 : 0 };
    });

    const byMonth = months.map(r => {
      const inf = inflow[r.m] || 0;
      const divs = dividends.filter(x => x.m === r.m);
      const divByKey = {};
      divs.forEach(x => { divByKey[x.key] = r2((divByKey[x.key] || 0) + x.net); });
      const ms = sales.filter(x => x.m === r.m);
      return {
        m: r.m,
        deposits: r2(r.d - inf),
        toCrypto: r2(inf - r.w),
        divNet: r2(divs.reduce((t, x) => t + x.net, 0)),
        divByKey,
        divs,
        sales: ms,
        realized: r.rl,
        realizedPct: r.base > 0 ? (r.rl / r.base) * 100 : 0,
        dv: r.dv,
        unrealized: r.ur,
        value: r.v
      };
    });

    const sum = fn => byMonth.reduce((t, r) => t + fn(r), 0);
    const deposits = sum(r => r.deposits);
    const toCrypto = sum(r => r.toCrypto);
    const realized = sum(r => r.realized);
    const dv = sum(r => r.dv);
    const unrealized = sum(r => r.unrealized);
    const divNet = dividends.reduce((t, x) => t + x.net, 0);
    const growth = endValue - startValue;
    const salesCost = sales.reduce((t, x) => t + x.cost, 0);
    const depMonths = byMonth.filter(r => r.deposits > 0);

    return {
      year,
      months: byMonth,
      firstMonth: months[0].m,
      lastMonth: months[months.length - 1].m,
      startValue,
      endValue,
      growth,
      growthPct: startValue > 0 ? (growth / startValue) * 100 : null,
      // Crecimiento = depósitos + traspasos a crypto + ventas + (dividendos, intereses y cargos) + no realizada
      parts: { deposits, toCrypto, realized, dv, divNet, charges: dv - divNet, unrealized },
      dividends: {
        rows: dividends,
        net: divNet,
        gross: dividends.reduce((t, x) => t + x.gross, 0),
        wh: dividends.reduce((t, x) => t + x.wh, 0),
        keys: DIV_KEYS.concat('Otros').filter(k => dividends.some(x => x.key === k)),
        best: byMonth.reduce((b, r) => (r.divNet > (b ? b.divNet : 0) ? r : b), null)
      },
      sales: {
        rows: sales,
        realized,
        count: sales.length,
        avgMonthly: realized / byMonth.length,
        avgMonthlyPct: byMonth.reduce((t, r) => t + r.realizedPct, 0) / byMonth.length,
        onCostPct: salesCost > 0 ? (realized / salesCost) * 100 : 0,
        avgMonthlyCost: salesCost / byMonth.length,
        winners: sales.filter(x => x.gain > 0).length
      },
      deposits: {
        total: deposits,
        avgMonthly: deposits / byMonth.length,
        monthsWith: depMonths.length,
        max: depMonths.reduce((b, r) => (!b || r.deposits > b.deposits ? r : b), null)
      }
    };
  }

  // --- MOTOR DE IMPUESTOS (estimación sobre ganancias realizadas) ---
  // opts = { rate (%), includeDiv (dividendos brutos en la base), credit (descontar la retención en origen) }
  function computeTaxes(year, opts) {
    const rate = opts.rate > 0 ? opts.rate : 0;
    const gains = year.sales.rows.filter(x => x.gain > 0).reduce((t, x) => t + x.gain, 0);
    const losses = year.sales.rows.filter(x => x.gain < 0).reduce((t, x) => t + x.gain, 0);
    const salesNet = gains + losses;
    const divGross = opts.includeDiv ? year.dividends.gross : 0;
    const base = salesNet + divGross;
    const taxable = Math.max(0, base);
    const grossTax = taxable * (rate / 100);
    const credit = opts.includeDiv && opts.credit ? Math.min(year.dividends.wh, grossTax) : 0;
    const months = year.months.map(r => {
      const div = opts.includeDiv ? r.divs.reduce((t, x) => t + x.gross, 0) : 0;
      return { m: r.m, sales: r.realized, div, base: r.realized + div, count: r.sales.length };
    });
    return {
      rate,
      gains,
      losses,
      salesNet,
      divGross,
      wh: year.dividends.wh,
      base,
      taxable,
      grossTax,
      credit,
      tax: Math.max(0, grossTax - credit),
      effectivePct: salesNet + year.dividends.gross > 0 ? (Math.max(0, grossTax - credit) / (salesNet + year.dividends.gross)) * 100 : 0,
      months
    };
  }

  // --- MOTOR DE CÁLCULO DE CRYPTO ---

  // Valora los lotes de la foto. Sin spot usa los valores del corte; con spot revalúa cantidad × precio.
  function computeCrypto(spotPrice) {
    const live = spotPrice != null && spotPrice > 0;
    const price = live ? spotPrice : CRYPTO.price;

    // En el corte se usan las cifras tal cual de la foto (evita diferencias de redondeo)
    const lots = CRYPTO.lots.map(([date, qty, unit, cost, mvCut, gainCut, pctCut, transferDate]) => {
      const mv = live ? qty * price : mvCut;
      const gain = live ? mv - cost : gainCut;
      // effUnit = costo ÷ cantidad (incluye comisiones; unit es el costo/acción que muestra la foto)
      return { date, qty, unit, effUnit: cost / qty, cost, mv, gain, gainPct: live ? (gain / cost) * 100 : pctCut, transferDate };
    });

    const S = CRYPTO.summary;
    const mv = live ? S.qty * price : S.mv;
    const gain = live ? mv - S.cost : S.gain;

    // Conciliación: traspasos de la bolsa (X) contra el costo del lote que financiaron
    const transfers = X.map(([date, amount]) => {
      const lot = lots.find(l => l.transferDate === date) || null;
      return { date, amount, lot, diff: lot ? amount - lot.cost : null };
    });
    const withdrawn = X.filter(x => x[1] > 0).reduce((t, x) => t + x[1], 0);
    const returned = -X.filter(x => x[1] < 0).reduce((t, x) => t + x[1], 0);
    const matched = transfers.filter(t => t.lot);

    return {
      live,
      price,
      cutDate: CRYPTO.cutDate,
      cutPrice: CRYPTO.price,
      dayPct: CRYPTO.dayPct,
      dayUsd: CRYPTO.dayUsd,
      qty: S.qty,
      cost: S.cost,
      mv,
      gain,
      gainPct: live ? (gain / S.cost) * 100 : S.gainPct,
      avgCost: S.cost / S.qty,
      lots,
      winners: lots.filter(l => l.gain > 0).length,
      best: lots.reduce((b, l) => (l.gainPct > b.gainPct ? l : b), lots[0]),
      transfers,
      withdrawn,
      returned,
      matchedWithdrawn: matched.reduce((t, x) => t + x.amount, 0),
      matchedCost: matched.reduce((t, x) => t + x.lot.cost, 0),
      unmatched: transfers.filter(t => !t.lot && t.amount > 0).reduce((t, x) => t + x.amount, 0)
    };
  }

  // --- CONSULTA DEL PRECIO BTC (APIS PÚBLICAS CON CORS, SIN PROXY) ---
  // Se prueban en orden; cada una con tiempo límite. Los proxies de Yahoo (allorigins, corsproxy.io) dejaron de funcionar en nov 2026.

  const BTC_SOURCES = [
    { name: 'Coinbase', url: 'https://api.coinbase.com/v2/prices/BTC-USD/spot', read: d => parseFloat(d.data.amount) },
    { name: 'Kraken', url: 'https://api.kraken.com/0/public/Ticker?pair=XBTUSD', read: d => parseFloat(Object.values(d.result)[0].c[0]) },
    { name: 'CoinGecko', url: 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd', read: d => d.bitcoin.usd }
  ];

  async function fetchBtcSpot() {
    let lastError = null;

    for (const source of BTC_SOURCES) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      try {
        const response = await fetch(source.url, { signal: ctrl.signal, cache: 'no-store' });
        if (!response.ok) throw new Error(`${source.name}: HTTP ${response.status}`);
        const spot = source.read(await response.json());
        if (!(spot > 0)) throw new Error(`${source.name}: respuesta sin precio`);
        const timestampStr = new Date().toLocaleString('es-ES', {
          dateStyle: 'medium',
          timeStyle: 'short'
        });

        return { spot, timestamp: timestampStr, provider: source.name };
      } catch (err) {
        lastError = err;
      } finally {
        clearTimeout(timer);
      }
    }

    throw lastError || new Error('No se pudo consultar el precio de BTC');
  }

  // --- PERSISTENCIA EN LOCALSTORAGE ---

  // Precio BTC elegido por el usuario (en vivo o manual). null = usar el precio del corte.
  function loadBtcStorage() {
    try {
      const parsed = JSON.parse(localStorage.getItem('btc') || 'null');
      if (parsed && parsed.s > 0) {
        return { spot: parsed.s, timestamp: parsed.t || '', source: parsed.src || 'live' };
      }
    } catch (e) {
      console.warn('Error leyendo localStorage btc:', e);
    }
    return { spot: null, timestamp: '', source: 'cut' };
  }

  function saveBtcStorage(state) {
    try {
      if (!state || !(state.spot > 0)) {
        localStorage.removeItem('btc');
        return;
      }
      localStorage.setItem('btc', JSON.stringify({ s: state.spot, t: state.timestamp || '', src: state.source }));
    } catch (e) {
      console.warn('Error guardando en localStorage btc:', e);
    }
  }

  return {
    D,
    T_RAW,
    N,
    PR,
    X,
    CRYPTO,
    lab,
    fd,
    f,
    sg,
    pc,
    cls,
    dt,
    computePortfolioData,
    getPeriodSummary,
    computeBenchmark,
    SPX,
    CPI,
    getYears,
    computeYearDashboard,
    computeMargin,
    computeTaxes,
    computeCrypto,
    fetchBtcSpot,
    loadBtcStorage,
    saveBtcStorage
  };
});
