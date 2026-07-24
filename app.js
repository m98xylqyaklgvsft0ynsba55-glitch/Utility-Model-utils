const STORAGE_KEY = "utility-model-template-v2";
const MODEL_START_YEAR = 2023;
const ACTUAL_END_YEAR = 2025;
const YEARS = [2023, 2024, 2025, 2026, 2027, 2028];
const ACTUAL_YEARS = [2023, 2024, 2025];
const FORECAST_YEARS = [2026, 2027, 2028];
const DEBT_YEARS = [2025, 2026, 2027, 2028];
const DEBT_ANCHOR_YEAR = 2025;
const TAB_IDS = ["overview", "guidance", "notes", "entities", "debt", "sources"];
const UTILITY_IDS = ["ear", "ela", "ems", "eno", "etx", "seri"];
const CORE_OPCO_IDS = ["ear", "ela", "ems", "eno", "etx"];
const ALL_ENTITY_IDS = ["holdco", ...UTILITY_IDS];
const ENTITY_METRIC_YEARS = YEARS;
const AGENCY_BUCKET_IDS = ["consolidated", ...ALL_ENTITY_IDS];

function datedEntry(date, title = "", body = "") {
  return {
    id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date,
    title,
    body,
  };
}

function guidanceEntry(date, source = "", title = "", horizon = "", metric = "", low = "", high = "", unit = "", comment = "") {
  return {
    id: `guidance-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date,
    source,
    title,
    body: comment || [horizon, metric, low || high ? `${low}${high ? `-${high}` : ""}` : "", unit].filter(Boolean).join(" "),
  };
}

const HISTORY_FACTORS = {
  entity: {
    rateBase: { y2024: 0.9, y2023: 0.92 },
    allowedRoe: { y2024: 1, y2023: 1 },
    equityRatio: { y2024: 1, y2023: 1 },
    debtRecoveryCost: { y2024: 0.94, y2023: 0.94 },
    cashOpexMargin: { y2024: 1, y2023: 1 },
    depreciation: { y2024: 0.9689486609, y2023: 0.9162240344 },
    capex: { y2024: 0.6295885632, y2023: 0.9178050567 },
    otherRevenueAdders: { y2024: 0.9160361861, y2023: 1.0183928208 },
    otherIncome: { y2024: 0.8027601322, y2023: 0.5645576109 },
    taxRate: { y2024: 1, y2023: 1 },
    payoutRatio: { y2024: 1, y2023: 1 },
    parentSupport: { y2024: 0.35, y2023: 0 },
    startCash: { y2024: 0.4456922956, y2023: 0.1541788269 },
    otherCashAdjustment: { y2024: 1, y2023: 1 },
  },
  holdco: {
    startCash: { y2024: 0.4456922956, y2023: 0.1541788269 },
    corpOpex: { y2024: 0.95, y2023: 0.96 },
    otherCashFlow: { y2024: 1, y2023: 1 },
    taxRate: { y2024: 1, y2023: 1 },
    dividendPerShare: { y2024Value: 2.275, y2023Value: 2.161 },
    shares: { y2024Value: 431.6, y2023Value: 424.8 },
  },
};

const CONSOLIDATED_HISTORY = {
  2023: {
    revenue: 12147.412,
    utilityRevenue: 12022.944,
    ebitda: 4819.799,
    cfoProxy: 4294.328,
    capex: 4440.652,
    grossDebt: 26335,
    cash: 132.548,
    netIncome: 2356.536,
    ffoToAdjustedDebt: 0.145,
    adjustedParentDebtPct: 0.1976,
  },
  2024: {
    revenue: 11879.653,
    utilityRevenue: 11805.802,
    ebitda: 5031.357,
    cfoProxy: 4488.656,
    capex: 4838.339,
    grossDebt: 29034,
    cash: 859.703,
    netIncome: 1055.59,
    ffoToAdjustedDebt: 0.147,
    adjustedParentDebtPct: 0.1962,
  },
  2025: {
    revenue: 12946.686,
    utilityRevenue: 12887.921,
    ebitda: 5621.275,
    cfoProxy: 5078.363,
    capex: 7684.922,
    grossDebt: 31050,
    cash: 1928.916,
    netIncome: 1758.272,
    ffoToAdjustedDebt: 0.172,
    adjustedParentDebtPct: 0.17,
  },
};

const ENTITY_META = {
  holdco: {
    name: "ETR Holdco",
    short: "Holdco",
    kind: "holdco",
    note:
      "Parent layer. Receives opco distributions, funds common dividends, and can inject equity into utilities.",
  },
  ear: {
    name: "Entergy Arkansas",
    short: "E-AR",
    kind: "utility",
    note: "Starter 2026 regulatory view from Entergy's February 12, 2026 materials: 9.65% ROE and 38.0% equity ratio.",
  },
  ela: {
    name: "Entergy Louisiana",
    short: "E-LA",
    kind: "utility",
    note: "Starter 2026 regulatory view from Entergy's February 12, 2026 materials: 9.70% ROE and 50.91% equity ratio.",
  },
  ems: {
    name: "Entergy Mississippi",
    short: "E-MS",
    kind: "utility",
    note: "Starter 2026 regulatory view from Entergy's February 12, 2026 materials: 11.25% ROE and 49.83% equity ratio.",
  },
  eno: {
    name: "Entergy New Orleans",
    short: "E-NO",
    kind: "utility",
    note: "Starter 2026 regulatory view from Entergy's February 12, 2026 materials: 9.35% ROE and 55.0% equity ratio.",
  },
  etx: {
    name: "Entergy Texas",
    short: "E-TX",
    kind: "utility",
    note: "Starter 2026 regulatory view from Entergy's February 12, 2026 materials: 9.57% ROE and 51.2% equity ratio.",
  },
  seri: {
    name: "System Energy Resources",
    short: "SERI",
    kind: "utility",
    note:
      "Modeled as an additional utility affiliate because its debt and cash flows matter for consolidated credit work.",
  },
};

const MONEY_FIELDS = new Set([
  "rateBase",
  "beginningRateBase",
  "capexInRateBase",
  "regulatoryRateBaseAdds",
  "retirements",
  "rateBaseDeductions",
  "depreciation",
  "capex",
  "otherRevenueAdders",
  "otherIncome",
  "startCash",
  "parentSupport",
  "otherCashAdjustment",
  "cashPaydown",
  "nonHybridIssuance",
  "hybridIssuance",
  "commonEquityIssued",
  "corpOpex",
  "otherCashFlow",
  "shares",
  "leaseDebt",
  "pensionDebt",
  "otherDebt",
  "otherFfoAdj",
  "otherCfoAdj",
  "workingCapitalAdj",
  "interestReceived",
  "preferredDividends",
  "leaseExpense",
  "cashOffset",
]);

const PERCENT_FIELDS = new Set([
  "allowedRoe",
  "equityRatio",
  "debtRecoveryCost",
  "capexInRateBasePct",
  "nonHybridDebtRate",
  "hybridDebtRate",
  "hybridSpEquityCreditPct",
  "hybridMoodysEquityCreditPct",
  "hybridMgmtEquityCreditPct",
  "cashOpexMargin",
  "taxRate",
  "payoutRatio",
]);

const DERIVED_DEFAULTS_VERSION = 3;

const DEBT_TYPES = [
  { value: "senior", label: "Senior" },
  { value: "hybrid", label: "Hybrid" },
  { value: "mortgage", label: "Mortgage" },
  { value: "pollution", label: "Pollution Control" },
  { value: "credit", label: "Credit Facility" },
  { value: "obligation", label: "Obligation" },
  { value: "affiliate", label: "Affiliate" },
  { value: "securitization", label: "Securitization" },
  { value: "sale-leaseback", label: "Sale-Leaseback" },
  { value: "note", label: "Other Note" },
];

function agencyBucketSeed() {
  return {
    shared: {
      cashOffset: flatSeries(0),
      leaseDebt: flatSeries(0),
      pensionDebt: flatSeries(0),
      otherDebt: flatSeries(0),
    },
    sp: {
      aroDebt: flatSeries(0),
      otherDebtAdj: flatSeries(0),
      otherFfoAdj: flatSeries(0),
    },
    moodys: {
      finLeaseDebt: flatSeries(0),
      capIntDebt: flatSeries(0),
      otherDebtAdj: flatSeries(0),
      workingCapitalAdj: flatSeries(0),
      otherCfoAdj: flatSeries(0),
      interestAdj: flatSeries(0),
      preferredDividendsAdj: flatSeries(0),
      minorityDividendsAdj: flatSeries(0),
    },
  };
}

function createAgencyAdjustments() {
  return Object.fromEntries(AGENCY_BUCKET_IDS.map((id) => [id, agencyBucketSeed()]));
}

function valueSeries(values) {
  return Object.fromEntries(YEARS.map((year, index) => [year, values[index] ?? values[values.length - 1] ?? 0]));
}

function flatSeries(value) {
  return Object.fromEntries(YEARS.map((year) => [year, value]));
}

function subtractSeries(left, right) {
  return Object.fromEntries(YEARS.map((year) => [year, getSeriesValue(left, year) - getSeriesValue(right, year)]));
}

function sharedSeriesFromPair(left, right) {
  return Object.fromEntries(YEARS.map((year) => {
    const a = getSeriesValue(left, year);
    const b = getSeriesValue(right, year);
    if (!a) return [year, b];
    if (!b) return [year, a];
    if (Math.sign(a) !== Math.sign(b)) return [year, 0];
    return [year, Math.sign(a) * Math.min(Math.abs(a), Math.abs(b))];
  }));
}

function seededSeries(values, scope, field) {
  const rule = HISTORY_FACTORS[scope]?.[field] ?? { y2024: 1, y2023: 1 };
  const y2025 = values[0] ?? 0;
  const y2024 = rule.y2024Value ?? y2025 * rule.y2024;
  const y2023 = rule.y2023Value ?? y2024 * rule.y2023;
  const y2026 = values[1] ?? y2025;
  const y2027 = values[2] ?? y2026;
  const y2028 = values[3] ?? y2027;
  return {
    2023: y2023,
    2024: y2024,
    2025: y2025,
    2026: y2026,
    2027: y2027,
    2028: y2028,
  };
}

function utilitySeed(config) {
  const rateBase = seededSeries(config.rateBase, "entity", "rateBase");
  const capex = seededSeries(config.capex, "entity", "capex");
  const depreciation = seededSeries(config.depreciation, "entity", "depreciation");
  const capexInRateBasePct = valueSeries(config.capexInRateBasePct ?? [1, 1, 1, 1, 1, 1]);
  const retirements = valueSeries(config.retirements ?? [0, 0, 0, 0, 0, 0]);
  const beginningRateBase = {};
  const capexInRateBase = {};
  const regulatoryRateBaseAdds = {};
  const rateBaseDeductions = {};

  YEARS.forEach((year, index) => {
    if (index === 0) {
      const configuredBeginning = config.beginningRateBase?.[0];
      beginningRateBase[year] =
        configuredBeginning ??
        Math.max(
          getSeriesValue(rateBase, year) -
            getSeriesValue(capex, year) * getSeriesValue(capexInRateBasePct, year) +
            getSeriesValue(depreciation, year),
          0
        );
    } else {
      beginningRateBase[year] = getSeriesValue(rateBase, YEARS[index - 1]);
    }

    capexInRateBase[year] = getSeriesValue(capex, year) * getSeriesValue(capexInRateBasePct, year);

    const prePlugEnding =
      getSeriesValue(beginningRateBase, year) +
      getSeriesValue(capexInRateBase, year) -
      getSeriesValue(depreciation, year) -
      getSeriesValue(retirements, year);
    const delta = getSeriesValue(rateBase, year) - prePlugEnding;
    regulatoryRateBaseAdds[year] = Math.max(delta, 0);
    rateBaseDeductions[year] = Math.max(-delta, 0);
  });

  return {
    rateBase,
    beginningRateBase,
    capexInRateBasePct,
    capexInRateBase,
    regulatoryRateBaseAdds,
    retirements,
    rateBaseDeductions,
    allowedRoe: seededSeries(config.allowedRoe, "entity", "allowedRoe"),
    equityRatio: seededSeries(config.equityRatio, "entity", "equityRatio"),
    debtRecoveryCost: seededSeries(config.debtRecoveryCost, "entity", "debtRecoveryCost"),
    cashOpexMargin: seededSeries(config.cashOpexMargin, "entity", "cashOpexMargin"),
    depreciation,
    capex,
    otherRevenueAdders: seededSeries(config.otherRevenueAdders, "entity", "otherRevenueAdders"),
    otherIncome: seededSeries(config.otherIncome, "entity", "otherIncome"),
    taxRate: seededSeries(config.taxRate, "entity", "taxRate"),
    payoutRatio: seededSeries(config.payoutRatio, "entity", "payoutRatio"),
    parentSupport: seededSeries(config.parentSupport, "entity", "parentSupport"),
    startCash: seededSeries(config.startCash, "entity", "startCash"),
    otherCashAdjustment: seededSeries(config.otherCashAdjustment, "entity", "otherCashAdjustment"),
    cashPaydown: valueSeries(config.cashPaydown ?? [0, 0, 0, 0, 0, 0]),
    nonHybridIssuance: valueSeries(config.nonHybridIssuance ?? [0, 0, 0, 0, 0, 0]),
    hybridIssuance: valueSeries(config.hybridIssuance ?? [0, 0, 0, 0, 0, 0]),
    nonHybridDebtRate: valueSeries(config.nonHybridDebtRate ?? [0, 0, 0, 0, 0, 0]),
    hybridDebtRate: valueSeries(config.hybridDebtRate ?? [0, 0, 0, 0, 0, 0]),
    hybridSpEquityCreditPct: valueSeries(config.hybridSpEquityCreditPct ?? [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
    hybridMoodysEquityCreditPct: valueSeries(config.hybridMoodysEquityCreditPct ?? [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
    hybridMgmtEquityCreditPct: valueSeries(config.hybridMgmtEquityCreditPct ?? [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
  };
}

function holdcoSeed(config) {
  return {
    startCash: seededSeries(config.startCash, "holdco", "startCash"),
    corpOpex: seededSeries(config.corpOpex, "holdco", "corpOpex"),
    otherCashFlow: seededSeries(config.otherCashFlow, "holdco", "otherCashFlow"),
    taxRate: seededSeries(config.taxRate, "holdco", "taxRate"),
    dividendPerShare: seededSeries(config.dividendPerShare, "holdco", "dividendPerShare"),
    shares: seededSeries(config.shares, "holdco", "shares"),
    commonEquityIssued: seededSeries(config.commonEquityIssued ?? [0, 0, 0, 0, 0, 0], "holdco", "otherCashFlow"),
    cashPaydown: valueSeries(config.cashPaydown ?? [0, 0, 0, 0, 0, 0]),
    nonHybridIssuance: valueSeries(config.nonHybridIssuance ?? [0, 0, 0, 0, 0, 0]),
    hybridIssuance: valueSeries(config.hybridIssuance ?? [0, 0, 0, 0, 0, 0]),
    nonHybridDebtRate: valueSeries(config.nonHybridDebtRate ?? [0, 0, 0, 0, 0, 0]),
    hybridDebtRate: valueSeries(config.hybridDebtRate ?? [0, 0, 0, 0, 0, 0]),
    hybridSpEquityCreditPct: valueSeries(config.hybridSpEquityCreditPct ?? [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
    hybridMoodysEquityCreditPct: valueSeries(config.hybridMoodysEquityCreditPct ?? [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
    hybridMgmtEquityCreditPct: valueSeries(config.hybridMgmtEquityCreditPct ?? [0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
  };
}

function debtDefaultsForType(type) {
  const defaults = {
    spEquityCreditPct: 0,
    moodysEquityCreditPct: 0,
    fitchEquityCreditPct: 0,
    mgmtEquityCreditPct: 0,
    moodysExclude: false,
    mgmtExclude: false,
    spExclude: false,
    fitchExclude: false,
  };

  if (type === "hybrid") {
    defaults.spEquityCreditPct = 0.5;
    defaults.moodysEquityCreditPct = 0.5;
    defaults.fitchEquityCreditPct = 0.5;
    defaults.mgmtEquityCreditPct = 0.5;
  }

  if (type === "securitization") {
    defaults.moodysExclude = true;
    defaults.mgmtExclude = true;
  }

  return defaults;
}

function debtSeed(entity, label, type, coupon, principal, maturityYear, options = {}) {
  return {
    id: options.id ?? `${entity}-${slugify(label)}`,
    entity,
    label,
    type,
    coupon,
    principal,
    maturityYear,
    issueYear: options.issueYear ?? FORECAST_YEARS[0],
    existing: options.existing ?? true,
    anchorYear: options.anchorYear ?? DEBT_ANCHOR_YEAR,
    amortization: options.amortization ?? 0,
    ...debtDefaultsForType(type),
    ...options,
  };
}

function slugify(input) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

const DEFAULT_STATE = {
  ui: {
    tab: "overview",
    overviewTab: "snapshot",
    entityView: "consolidated",
    selectedEntity: "ear",
    debtFilter: "all",
    lastSavedAt: null,
    newDebt: {
      entity: "holdco",
      label: "Projected bullet debt",
      type: "senior",
      coupon: 0.055,
      principal: 250,
      issueYear: 2026,
      maturityYear: 2035,
    },
  },
  settings: {
    modelTitle: "Utility holdco / opco credit model template",
  },
  overview: {
    guidance: [
      guidanceEntry(
        "2026-02-12",
        "4Q25 earnings release",
        "2026 adjusted EPS guidance",
        "2026",
        "Adjusted EPS",
        "4.25",
        "4.45",
        "$/share",
        "Utilities often guide a dated next-year range first, then add longer-term capex, financing, or rate-base updates later."
      ),
    ],
    notes: [
      datedEntry("2026-04-06", "Analyst note", "Use this section for dated underwriting notes, follow-ups, or questions you want to preserve alongside the model."),
    ],
  },
  holdco: holdcoSeed({
    startCash: [250, 0, 0, 0, 0, 0],
    corpOpex: [95, 100, 103, 106, 109, 112],
    otherCashFlow: [0, 0, 0, 0, 0, 0],
    taxRate: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    dividendPerShare: [2.44, 2.56, 2.68, 2.81, 2.95, 3.10],
    shares: [440.2, 440.2, 440.2, 440.2, 440.2, 440.2],
  }),
  entities: {
    ear: utilitySeed({
      rateBase: [11360.7, 11400.0, 12080.0, 12805.0, 13573.0, 14388.0],
      allowedRoe: [0.0965, 0.0965, 0.0965, 0.0965, 0.0965, 0.0965],
      equityRatio: [0.38, 0.38, 0.38, 0.38, 0.38, 0.38],
      debtRecoveryCost: [0.0425, 0.044, 0.045, 0.046, 0.0465, 0.047],
      cashOpexMargin: [0.5839, 0.584, 0.585, 0.586, 0.587, 0.588],
      depreciation: [463.8, 486.0, 513.0, 542.0, 572.0, 604.0],
      capex: [1046.9, 1110.0, 1180.0, 1255.0, 1330.0, 1410.0],
      otherRevenueAdders: [-145.7, -130.0, -120.0, -110.0, -100.0, -90.0],
      otherIncome: [81.2, 55.0, 55.0, 55.0, 55.0, 55.0],
      taxRate: [0.198, 0.23, 0.23, 0.23, 0.23, 0.23],
      payoutRatio: [0.434, 0.45, 0.45, 0.45, 0.45, 0.45],
      parentSupport: [0, 0, 0, 0, 0, 0],
      startCash: [275.6, 0, 0, 0, 0, 0],
      otherCashAdjustment: [0, 0, 0, 0, 0, 0],
    }),
    ela: utilitySeed({
      rateBase: [16700.0, 17700.0, 18760.0, 19886.0, 21079.0, 22343.0],
      allowedRoe: [0.097, 0.097, 0.097, 0.097, 0.097, 0.097],
      equityRatio: [0.5091, 0.5091, 0.5091, 0.5091, 0.5091, 0.5091],
      debtRecoveryCost: [0.0451, 0.046, 0.047, 0.0475, 0.048, 0.0485],
      cashOpexMargin: [0.6214, 0.622, 0.622, 0.623, 0.623, 0.624],
      depreciation: [806.4, 860.0, 915.0, 972.0, 1032.0, 1095.0],
      capex: [3065.5, 3300.0, 3500.0, 3710.0, 3930.0, 4170.0],
      otherRevenueAdders: [-77.0, -70.0, -60.0, -50.0, -40.0, -30.0],
      otherIncome: [454.6, 375.0, 360.0, 345.0, 330.0, 315.0],
      taxRate: [0.176, 0.23, 0.23, 0.23, 0.23, 0.23],
      payoutRatio: [0.681, 0.68, 0.68, 0.68, 0.68, 0.68],
      parentSupport: [0, 0, 0, 0, 0, 0],
      startCash: [777.0, 0, 0, 0, 0, 0],
      otherCashAdjustment: [0, 0, 0, 0, 0, 0],
    }),
    ems: utilitySeed({
      rateBase: [4600.0, 4600.0, 4830.0, 5072.0, 5325.0, 5591.0],
      allowedRoe: [0.1125, 0.1125, 0.1125, 0.1125, 0.1125, 0.1125],
      equityRatio: [0.4983, 0.4983, 0.4983, 0.4983, 0.4983, 0.4983],
      debtRecoveryCost: [0.0478, 0.048, 0.0485, 0.049, 0.0495, 0.05],
      cashOpexMargin: [0.596, 0.596, 0.597, 0.597, 0.598, 0.598],
      depreciation: [273.3, 286.0, 300.0, 315.0, 331.0, 348.0],
      capex: [1457.8, 1510.0, 1585.0, 1665.0, 1748.0, 1835.0],
      otherRevenueAdders: [71.6, 72.0, 75.0, 78.0, 82.0, 85.0],
      otherIncome: [48.9, 38.0, 37.0, 36.0, 35.0, 35.0],
      taxRate: [0.205, 0.23, 0.23, 0.23, 0.23, 0.23],
      payoutRatio: [0.0, 0.05, 0.1, 0.15, 0.2, 0.25],
      parentSupport: [0, 20, 25, 25, 25, 20],
      startCash: [341.5, 0, 0, 0, 0, 0],
      otherCashAdjustment: [0, 0, 0, 0, 0, 0],
    }),
    eno: utilitySeed({
      rateBase: [1300.0, 1300.0, 1346.0, 1393.0, 1442.0, 1492.0],
      allowedRoe: [0.0935, 0.0935, 0.0935, 0.0935, 0.0935, 0.0935],
      equityRatio: [0.55, 0.55, 0.55, 0.55, 0.55, 0.55],
      debtRecoveryCost: [0.0705, 0.068, 0.067, 0.066, 0.065, 0.064],
      cashOpexMargin: [0.7493, 0.748, 0.747, 0.746, 0.745, 0.744],
      depreciation: [81.8, 84.0, 87.0, 90.0, 93.0, 96.0],
      capex: [176.1, 190.0, 200.0, 210.0, 221.0, 232.0],
      otherRevenueAdders: [-16.3, -15.0, -14.0, -13.0, -12.0, -11.0],
      otherIncome: [23.1, 18.0, 17.0, 16.0, 16.0, 15.0],
      taxRate: [0.153, 0.23, 0.23, 0.23, 0.23, 0.23],
      payoutRatio: [2.777, 0.75, 0.75, 0.75, 0.75, 0.75],
      parentSupport: [0, 0, 0, 0, 0, 0],
      startCash: [110.3, 0, 0, 0, 0, 0],
      otherCashAdjustment: [0, 0, 0, 0, 0, 0],
    }),
    etx: utilitySeed({
      rateBase: [5300.0, 5300.0, 5671.0, 6068.0, 6493.0, 6947.0],
      allowedRoe: [0.0957, 0.0957, 0.0957, 0.0957, 0.0957, 0.0957],
      equityRatio: [0.512, 0.512, 0.512, 0.512, 0.512, 0.512],
      debtRecoveryCost: [0.0344, 0.037, 0.039, 0.04, 0.041, 0.042],
      cashOpexMargin: [0.6313, 0.632, 0.633, 0.634, 0.635, 0.636],
      depreciation: [325.2, 340.0, 358.0, 377.0, 396.0, 416.0],
      capex: [1720.6, 1820.0, 1945.0, 2080.0, 2225.0, 2380.0],
      otherRevenueAdders: [33.0, 40.0, 46.0, 54.0, 62.0, 70.0],
      otherIncome: [22.2, 26.0, 28.0, 30.0, 32.0, 34.0],
      taxRate: [0.101, 0.23, 0.23, 0.23, 0.23, 0.23],
      payoutRatio: [0.0, 0.1, 0.15, 0.2, 0.25, 0.25],
      parentSupport: [225.0, 150.0, 100.0, 75.0, 50.0, 25.0],
      startCash: [275.1, 0, 0, 0, 0, 0],
      otherCashAdjustment: [0, 0, 0, 0, 0, 0],
    }),
    seri: utilitySeed({
      rateBase: [1790.0, 1790.0, 1844.0, 1899.0, 1956.0, 2015.0],
      allowedRoe: [0.0965, 0.0965, 0.0965, 0.0965, 0.0965, 0.0965],
      equityRatio: [0.508, 0.508, 0.508, 0.508, 0.508, 0.508],
      debtRecoveryCost: [0.0663, 0.0663, 0.066, 0.0655, 0.065, 0.0645],
      cashOpexMargin: [0.5939, 0.594, 0.594, 0.595, 0.595, 0.596],
      depreciation: [123.8, 126.0, 130.0, 134.0, 138.0, 142.0],
      capex: [138.8, 150.0, 155.0, 160.0, 165.0, 170.0],
      otherRevenueAdders: [-56.7, -55.0, -53.0, -51.0, -49.0, -47.0],
      otherIncome: [10.6, 8.0, 8.0, 8.0, 8.0, 8.0],
      taxRate: [0.269, 0.23, 0.23, 0.23, 0.23, 0.23],
      payoutRatio: [0.956, 0.5, 0.5, 0.5, 0.5, 0.5],
      parentSupport: [0, 0, 0, 0, 0, 0],
      startCash: [0.1, 0, 0, 0, 0, 0],
      otherCashAdjustment: [0, 0, 0, 0, 0, 0],
    }),
  },
  debtInstruments: [
    debtSeed("holdco", "Senior notes 2.95% due 2026", "senior", 0.0295, 750, 2026),
    debtSeed("holdco", "Senior notes 1.90% due 2028", "senior", 0.019, 650, 2028),
    debtSeed("holdco", "Senior notes 2.80% due 2030", "senior", 0.028, 600, 2030),
    debtSeed("holdco", "Senior notes 2.40% due 2031", "senior", 0.024, 650, 2031),
    debtSeed("holdco", "Senior notes 3.75% due 2050", "senior", 0.0375, 600, 2050),
    debtSeed("holdco", "Junior subordinated debentures 7.125% due 2054", "hybrid", 0.07125, 1200, 2054),
    debtSeed("holdco", "Junior subordinated debentures 6.10% due 2056", "hybrid", 0.061, 700, 2056),
    debtSeed("holdco", "Junior subordinated debentures 5.875% due 2056", "hybrid", 0.05875, 600, 2056),

    debtSeed("ear", "Mortgage bonds 3.70% due 2026", "mortgage", 0.037, 600, 2026),
    debtSeed("ear", "Mortgage bonds 4.95% due 2027", "mortgage", 0.0495, 250, 2027),
    debtSeed("ear", "Mortgage bonds 2.65% due 2030", "mortgage", 0.0265, 425, 2030),
    debtSeed("ear", "Mortgage bonds 2.90% due 2031", "mortgage", 0.029, 350, 2031),
    debtSeed("ear", "Mortgage bonds 2.35% due 2032", "mortgage", 0.0235, 300, 2032),
    debtSeed("ear", "Mortgage bonds 3.55% due 2036", "mortgage", 0.0355, 350, 2036),
    debtSeed("ear", "Mortgage bonds 3.75% due 2047", "mortgage", 0.0375, 500, 2047),
    debtSeed("ear", "Mortgage bonds 4.60% due 2048", "mortgage", 0.046, 350, 2048),
    debtSeed("ear", "Mortgage bonds 4.20% due 2049", "mortgage", 0.042, 500, 2049),
    debtSeed("ear", "Mortgage bonds 5.10% due 2052", "mortgage", 0.051, 325, 2052),
    debtSeed("ear", "Mortgage bonds 5.60% due 2054", "mortgage", 0.056, 350, 2054),
    debtSeed("ear", "VIE note 4.60% due 2036", "note", 0.046, 60.5, 2036),
    debtSeed("ear", "VIE credit facility 6.495% due 2030", "credit", 0.06495, 43.1, 2030),
    debtSeed("ear", "DOE obligation 8.40% due 2027", "obligation", 0.084, 20.0, 2027),

    debtSeed("ela", "Mortgage bonds 5.00% due 2026", "mortgage", 0.05, 100, 2026),
    debtSeed("ela", "Mortgage bonds 4.875% due 2027", "mortgage", 0.04875, 200, 2027),
    debtSeed("ela", "Mortgage bonds 4.95% due 2028", "mortgage", 0.0495, 375, 2028),
    debtSeed("ela", "Mortgage bonds 4.20% due 2033", "mortgage", 0.042, 150, 2033),
    debtSeed("ela", "Mortgage bonds 3.70% due 2026", "mortgage", 0.037, 500, 2026),
    debtSeed("ela", "Mortgage bonds 2.40% due 2028", "mortgage", 0.024, 300, 2028),
    debtSeed("ela", "Mortgage bonds 5.625% due 2036", "mortgage", 0.05625, 235, 2036),
    debtSeed("ela", "Mortgage bonds 3.55% due 2047", "mortgage", 0.0355, 600, 2047),
    debtSeed("ela", "Mortgage bonds 4.45% due 2048", "mortgage", 0.0445, 500, 2048),
    debtSeed("ela", "Mortgage bonds 4.95% due 2048", "mortgage", 0.0495, 125, 2048),
    debtSeed("ela", "Mortgage bonds 4.20% due 2049", "mortgage", 0.042, 600, 2049),
    debtSeed("ela", "Mortgage bonds 2.82% due 2050", "mortgage", 0.0282, 450, 2050),
    debtSeed("ela", "Mortgage bonds 1.82% due 2051", "mortgage", 0.0182, 450, 2051),
    debtSeed("ela", "Mortgage bonds 2.42% due 2052", "mortgage", 0.0242, 800, 2052),
    debtSeed("ela", "Mortgage bonds 5.70% due 2053", "mortgage", 0.057, 650, 2053),
    debtSeed("ela", "Mortgage bonds 6.00% due 2054", "mortgage", 0.06, 650, 2054),
    debtSeed("ela", "Mortgage bonds 5.90% due 2054", "mortgage", 0.059, 500, 2054),
    debtSeed("ela", "Pollution control obligations 4.20% due 2036", "pollution", 0.042, 84.6, 2036),
    debtSeed("ela", "Pollution control obligations 4.70% due 2043", "pollution", 0.047, 1.5, 2043),
    debtSeed("ela", "VIE note 5.877% due 2043", "note", 0.05877, 56.6, 2043),
    debtSeed("ela", "VIE note 5.08% due 2055", "note", 0.0508, 34.5, 2055),
    debtSeed("ela", "VIE credit facility 5.513% due 2027", "credit", 0.05513, 56.0, 2027),
    debtSeed("ela", "VIE credit facility 6.595% due 2030", "credit", 0.06595, 18.1, 2030),

    debtSeed("ems", "Mortgage bonds 4.90% due 2026", "mortgage", 0.049, 200, 2026),
    debtSeed("ems", "Mortgage bonds 4.35% due 2027", "mortgage", 0.0435, 50, 2027),
    debtSeed("ems", "Mortgage bonds 3.80% due 2028", "mortgage", 0.038, 400, 2028),
    debtSeed("ems", "Mortgage bonds 4.90% due 2028", "mortgage", 0.049, 250, 2028),
    debtSeed("ems", "Mortgage bonds 4.75% due 2032", "mortgage", 0.0475, 400, 2032),
    debtSeed("ems", "Mortgage bonds 3.55% due 2047", "mortgage", 0.0355, 450, 2047),
    debtSeed("ems", "Mortgage bonds 4.45% due 2048", "mortgage", 0.0445, 400, 2048),
    debtSeed("ems", "Mortgage bonds 4.15% due 2049", "mortgage", 0.0415, 500, 2049),
    debtSeed("ems", "Mortgage bonds 3.57% due 2050", "mortgage", 0.0357, 450, 2050),
    debtSeed("ems", "Mortgage bonds 2.70% due 2051", "mortgage", 0.027, 500, 2051),

    debtSeed("eno", "Mortgage bonds 5.55% due 2026", "mortgage", 0.0555, 60, 2026),
    debtSeed("eno", "Mortgage bonds 5.85% due 2027", "mortgage", 0.0585, 30, 2027),
    debtSeed("eno", "Mortgage bonds 2.80% due 2030", "mortgage", 0.028, 100, 2030),
    debtSeed("eno", "Mortgage bonds 2.95% due 2031", "mortgage", 0.0295, 50, 2031),
    debtSeed("eno", "Mortgage bonds 4.20% due 2033", "mortgage", 0.042, 90, 2033),
    debtSeed("eno", "Mortgage bonds 3.55% due 2047", "mortgage", 0.0355, 80, 2047),
    debtSeed("eno", "Mortgage bonds 4.45% due 2048", "mortgage", 0.0445, 75, 2048),
    debtSeed("eno", "Mortgage bonds 4.15% due 2049", "mortgage", 0.0415, 60, 2049),
    debtSeed("eno", "Mortgage bonds 5.40% due 2053", "mortgage", 0.054, 50, 2053),
    debtSeed("eno", "Mortgage bonds 5.90% due 2054", "mortgage", 0.059, 25, 2054),
    debtSeed("eno", "Affiliate payable 6.41% due 2026", "affiliate", 0.0641, 31.0, 2026),

    debtSeed("etx", "Mortgage bonds 4.95% due 2028", "mortgage", 0.0495, 125, 2028),
    debtSeed("etx", "Mortgage bonds 4.875% due 2028", "mortgage", 0.04875, 150, 2028),
    debtSeed("etx", "Mortgage bonds 4.12% due 2032", "mortgage", 0.0412, 375, 2032),
    debtSeed("etx", "Mortgage bonds 3.70% due 2026", "mortgage", 0.037, 350, 2026),
    debtSeed("etx", "Mortgage bonds 3.55% due 2047", "mortgage", 0.0355, 350, 2047),
    debtSeed("etx", "Mortgage bonds 4.45% due 2048", "mortgage", 0.0445, 350, 2048),
    debtSeed("etx", "Mortgage bonds 4.15% due 2049", "mortgage", 0.0415, 500, 2049),
    debtSeed("etx", "Mortgage bonds 3.50% due 2050", "mortgage", 0.035, 400, 2050),
    debtSeed("etx", "Mortgage bonds 2.10% due 2051", "mortgage", 0.021, 550, 2051),
    debtSeed("etx", "Mortgage bonds 2.85% due 2052", "mortgage", 0.0285, 700, 2052),
    debtSeed("etx", "Mortgage bonds 5.75% due 2054", "mortgage", 0.0575, 300, 2054),
    debtSeed("etx", "Transition bonds Series A 3.239% due 2033", "securitization", 0.03239, 113.3, 2033),
    debtSeed("etx", "Transition bonds Series B 4.503% due 2043", "securitization", 0.04503, 277.9, 2043),

    debtSeed("seri", "Mortgage bonds 7.006% due 2027", "mortgage", 0.07006, 41, 2027),
    debtSeed("seri", "Mortgage bonds 5.60% due 2035", "mortgage", 0.056, 250, 2035),
    debtSeed("seri", "Governmental obligations 0.79% due 2029", "pollution", 0.0079, 9.5, 2029),
    debtSeed("seri", "VIE note 4.618% due 2036", "note", 0.04618, 66.8, 2036),
    debtSeed("seri", "VIE credit facility 6.495% due 2030", "credit", 0.06495, 47.8, 2030),
    debtSeed("seri", "Sale-leaseback liability 9.774% due 2038", "sale-leaseback", 0.09774, 673.6, 2038),
  ],
  agencyAdjustments: createAgencyAdjustments(),
};

let state = loadState();
if (applyDerivedForecastDefaults(state)) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return normalizeState(structuredClone(DEFAULT_STATE));
    }
    const parsed = JSON.parse(raw);
    return normalizeState(mergeDeep(structuredClone(DEFAULT_STATE), parsed));
  } catch (error) {
    console.warn("Failed to load saved model state", error);
    return normalizeState(structuredClone(DEFAULT_STATE));
  }
}

function mergeDeep(target, source) {
  if (!source || typeof source !== "object") {
    return target;
  }

  Object.entries(source).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      target[key] = value;
      return;
    }

    if (value && typeof value === "object") {
      if (!target[key] || typeof target[key] !== "object") {
        target[key] = {};
      }
      mergeDeep(target[key], value);
      return;
    }

    target[key] = value;
  });

  return target;
}

function normalizeState(inputState) {
  const next = inputState;
  if (!TAB_IDS.includes(next.ui?.tab)) {
    next.ui.tab = "overview";
  }
  if (!["snapshot", "guidance", "notes"].includes(next.ui?.overviewTab)) {
    next.ui.overviewTab = "snapshot";
  }
  if (!next.settings || typeof next.settings !== "object") {
    next.settings = structuredClone(DEFAULT_STATE.settings);
  }
  if (!next.overview || typeof next.overview !== "object") {
    next.overview = structuredClone(DEFAULT_STATE.overview);
  }
  if (!next.settings.assumptionDefaultsVersion) {
    next.settings.assumptionDefaultsVersion = 0;
  }
  if (!next.holdco.commonEquityIssued) {
    next.holdco.commonEquityIssued = flatSeries(0);
  }
  normalizeFundingSeries(next.holdco);
  UTILITY_IDS.forEach((id) => {
    next.entities[id] = normalizeUtilityEntity(next.entities[id]);
  });
  next.overview.guidance = normalizeGuidanceEntries(next.overview.guidance);
  next.overview.notes = normalizeNoteEntries(next.overview.notes);
  next.agencyAdjustments = normalizeAgencyAdjustments(next.agencyAdjustments);
  return next;
}

function normalizeFundingSeries(bucket) {
  if (!bucket.cashPaydown) bucket.cashPaydown = flatSeries(0);
  if (!bucket.nonHybridIssuance) bucket.nonHybridIssuance = flatSeries(0);
  if (!bucket.hybridIssuance) bucket.hybridIssuance = flatSeries(0);
  if (!bucket.nonHybridDebtRate) bucket.nonHybridDebtRate = flatSeries(0);
  if (!bucket.hybridDebtRate) bucket.hybridDebtRate = flatSeries(0);
  if (!bucket.hybridSpEquityCreditPct) bucket.hybridSpEquityCreditPct = flatSeries(0.5);
  if (!bucket.hybridMoodysEquityCreditPct) bucket.hybridMoodysEquityCreditPct = flatSeries(0.5);
  if (!bucket.hybridMgmtEquityCreditPct) bucket.hybridMgmtEquityCreditPct = flatSeries(0.5);
}

function normalizeUtilityEntity(entity) {
  const next = entity;
  if (!next.capexInRateBasePct) {
    next.capexInRateBasePct = flatSeries(1);
  }
  if (!next.retirements) {
    next.retirements = flatSeries(0);
  }
  normalizeFundingSeries(next);

  const beginningRateBase = {};
  const capexInRateBase = {};
  const regulatoryRateBaseAdds = next.regulatoryRateBaseAdds ? { ...next.regulatoryRateBaseAdds } : {};
  const rateBaseDeductions = next.rateBaseDeductions ? { ...next.rateBaseDeductions } : {};

  YEARS.forEach((year, index) => {
    if (index === 0) {
      beginningRateBase[year] =
        getSeriesValue(next.beginningRateBase, year) ||
        Math.max(
          getSeriesValue(next.rateBase, year) -
            getSeriesValue(next.capex, year) * getSeriesValue(next.capexInRateBasePct, year) +
            getSeriesValue(next.depreciation, year),
          0
        );
    } else {
      beginningRateBase[year] = getSeriesValue(next.rateBase, YEARS[index - 1]);
    }

    capexInRateBase[year] = getSeriesValue(next.capex, year) * getSeriesValue(next.capexInRateBasePct, year);

    if (regulatoryRateBaseAdds[year] === undefined || rateBaseDeductions[year] === undefined) {
      const prePlugEnding =
        beginningRateBase[year] +
        capexInRateBase[year] -
        getSeriesValue(next.depreciation, year) -
        getSeriesValue(next.retirements, year);
      const delta = getSeriesValue(next.rateBase, year) - prePlugEnding;
      if (regulatoryRateBaseAdds[year] === undefined) regulatoryRateBaseAdds[year] = Math.max(delta, 0);
      if (rateBaseDeductions[year] === undefined) rateBaseDeductions[year] = Math.max(-delta, 0);
    }
  });

  next.beginningRateBase = beginningRateBase;
  next.capexInRateBase = capexInRateBase;
  next.regulatoryRateBaseAdds = regulatoryRateBaseAdds;
  next.rateBaseDeductions = rateBaseDeductions;
  return next;
}

function deriveInstrumentRate(data, entityId, year, { hybridOnly = false } = {}) {
  const items = data.debtInstruments.filter((item) => {
    if (item.entity !== entityId) return false;
    if (hybridOnly) return item.type === "hybrid";
    return item.type !== "hybrid";
  });
  const interest = items.reduce((sum, item) => sum + getDebtAverageBalance(item, year) * item.coupon, 0);
  const avgBalance = items.reduce((sum, item) => sum + getDebtAverageBalance(item, year), 0);
  if (avgBalance > 0) {
    return interest / avgBalance;
  }
  return 0;
}

function applyDerivedForecastDefaults(data) {
  let changed = false;
  const needsMigration = (data.settings.assumptionDefaultsVersion || 0) < DERIVED_DEFAULTS_VERSION;
  const applyBucketDefaults = (bucket, entityId, payoutField = null) => {
    const actualNonHybridRate =
      deriveInstrumentRate(data, entityId, ACTUAL_END_YEAR) ||
      getSeriesValue(bucket.debtRecoveryCost, ACTUAL_END_YEAR) ||
      0.055;
    const actualHybridRate =
      deriveInstrumentRate(data, entityId, ACTUAL_END_YEAR, { hybridOnly: true }) ||
      (actualNonHybridRate + 0.015);

    YEARS.forEach((year) => {
      if (!bucket.nonHybridDebtRate[year]) {
        bucket.nonHybridDebtRate[year] = year <= ACTUAL_END_YEAR ? actualNonHybridRate : actualNonHybridRate;
        changed = true;
      }
      if (!bucket.hybridDebtRate[year]) {
        bucket.hybridDebtRate[year] = year <= ACTUAL_END_YEAR ? actualHybridRate : actualHybridRate;
        changed = true;
      }
    });

    if (needsMigration) {
      FORECAST_YEARS.forEach((year) => {
        if (bucket.cashOpexMargin) bucket.cashOpexMargin[year] = getSeriesValue(bucket.cashOpexMargin, ACTUAL_END_YEAR);
        if (bucket.taxRate) bucket.taxRate[year] = getSeriesValue(bucket.taxRate, ACTUAL_END_YEAR);
        if (payoutField && bucket[payoutField]) bucket[payoutField][year] = getSeriesValue(bucket[payoutField], ACTUAL_END_YEAR);
        bucket.nonHybridDebtRate[year] = actualNonHybridRate;
        bucket.hybridDebtRate[year] = actualHybridRate;
        bucket.cashPaydown[year] = 0;
        bucket.nonHybridIssuance[year] = 0;
        bucket.hybridIssuance[year] = 0;
      });
      changed = true;
    }
  };

  applyBucketDefaults(data.holdco, "holdco");
  UTILITY_IDS.forEach((id) => applyBucketDefaults(data.entities[id], id, "payoutRatio"));

  if (needsMigration) {
    data.settings.assumptionDefaultsVersion = DERIVED_DEFAULTS_VERSION;
  }

  return changed;
}

function normalizeGuidanceEntries(items) {
  const rawItems = Array.isArray(items) ? items : structuredClone(DEFAULT_STATE.overview.guidance);
  return rawItems.map((item) => ({
    id: item.id ?? `guidance-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: item.date ?? "",
    source: item.source ?? "",
    title: item.title ?? "",
    body:
      item.body ??
      item.comment ??
      [item.horizon, item.metric, item.low || item.high ? `${item.low ?? ""}${item.high ? `-${item.high}` : ""}` : "", item.unit]
        .filter(Boolean)
        .join(" "),
  }));
}

function normalizeNoteEntries(items) {
  const rawItems = Array.isArray(items) ? items : structuredClone(DEFAULT_STATE.overview.notes);
  return rawItems.map((item) => ({
    id: item.id ?? `entry-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: item.date ?? "",
    title: item.title ?? "",
    body: item.body ?? item.comment ?? "",
  }));
}

function normalizeAgencyAdjustments(raw) {
  const normalized = createAgencyAdjustments();
  if (!raw || typeof raw !== "object") {
    return normalized;
  }

  const scopedRaw = AGENCY_BUCKET_IDS.some((id) => raw[id]) ? raw : { consolidated: raw };
  AGENCY_BUCKET_IDS.forEach((id) => {
    normalized[id] = normalizeAgencyBucket(scopedRaw[id]);
  });
  return normalized;
}

function normalizeAgencyBucket(rawBucket) {
  const normalized = agencyBucketSeed();
  if (!rawBucket || typeof rawBucket !== "object") {
    return normalized;
  }

  if (rawBucket.shared) {
    return mergeDeep(normalized, rawBucket);
  }

  const legacySpLease = rawBucket.sp?.leaseDebt ?? flatSeries(0);
  const legacyMoodysLease = rawBucket.moodys?.opLeaseDebt ?? rawBucket.moodys?.leaseDebt ?? flatSeries(0);
  const legacySpPension = rawBucket.sp?.pensionDebt ?? flatSeries(0);
  const legacyMoodysPension = rawBucket.moodys?.pensionDebt ?? flatSeries(0);
  const legacySpOtherDebt = rawBucket.sp?.otherDebt ?? flatSeries(0);
  const legacyMoodysOtherDebt = rawBucket.moodys?.otherDebt ?? flatSeries(0);

  const sharedLeaseDebt = sharedSeriesFromPair(legacySpLease, legacyMoodysLease);
  const sharedPensionDebt = sharedSeriesFromPair(legacySpPension, legacyMoodysPension);
  const sharedOtherDebt = sharedSeriesFromPair(legacySpOtherDebt, legacyMoodysOtherDebt);

  return mergeDeep(normalized, {
    shared: {
      cashOffset: rawBucket.cashOffset ?? flatSeries(0),
      leaseDebt: sharedLeaseDebt,
      pensionDebt: sharedPensionDebt,
      otherDebt: sharedOtherDebt,
    },
    sp: {
      aroDebt: rawBucket.sp?.aroDebt ?? flatSeries(0),
      otherDebtAdj: subtractSeries(legacySpOtherDebt, sharedOtherDebt),
      otherFfoAdj: rawBucket.sp?.otherFfoAdj ?? flatSeries(0),
    },
    moodys: {
      finLeaseDebt: rawBucket.moodys?.finLeaseDebt ?? flatSeries(0),
      capIntDebt: rawBucket.moodys?.capIntDebt ?? flatSeries(0),
      otherDebtAdj: subtractSeries(legacyMoodysOtherDebt, sharedOtherDebt),
      workingCapitalAdj: rawBucket.moodys?.workingCapitalAdj ?? flatSeries(0),
      otherCfoAdj: rawBucket.moodys?.otherCfoAdj ?? flatSeries(0),
      interestAdj: rawBucket.moodys?.interestAdj ?? flatSeries(0),
      preferredDividendsAdj: rawBucket.moodys?.preferredDividendsAdj ?? flatSeries(0),
      minorityDividendsAdj: rawBucket.moodys?.minorityDividendsAdj ?? flatSeries(0),
    },
  });
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  state.ui.lastSavedAt = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function getSeriesValue(series, year) {
  return Number(series?.[year] ?? 0);
}

function getDebtYearEndBalance(item, year) {
  if (item.existing) {
    if (year < item.anchorYear) {
      return item.yearBalances?.[year] ?? item.principal;
    }
    if (year >= item.maturityYear) {
      return 0;
    }
    return Math.max(item.principal - Math.max(0, year - item.anchorYear) * item.amortization, 0);
  }

  if (year < item.issueYear || year >= item.maturityYear) {
    return 0;
  }

  return Math.max(item.principal - Math.max(0, year - item.issueYear) * item.amortization, 0);
}

function getDebtBeginningBalance(item, year) {
  if (year === MODEL_START_YEAR) {
    return item.existing ? item.principal : 0;
  }
  return getDebtYearEndBalance(item, year - 1);
}

function getDebtIssuanceInYear(item, year) {
  return !item.existing && item.issueYear === year ? item.principal : 0;
}

function getDebtPrincipalPaid(item, year) {
  const begin = getDebtBeginningBalance(item, year);
  const issuance = getDebtIssuanceInYear(item, year);
  const end = getDebtYearEndBalance(item, year);
  return Math.max(begin + issuance - end, 0);
}

function getDebtAverageBalance(item, year) {
  const begin = getDebtBeginningBalance(item, year);
  const end = getDebtYearEndBalance(item, year);
  return (begin + end) / 2;
}

function aggregateEntityDebt(entityId, year) {
  const items = state.debtInstruments.filter((item) => item.entity === entityId);
  const beginning = items.reduce((sum, item) => sum + getDebtBeginningBalance(item, year), 0);
  const ending = items.reduce((sum, item) => sum + getDebtYearEndBalance(item, year), 0);
  return {
    beginning,
    ending,
    interest: items.reduce((sum, item) => sum + getDebtAverageBalance(item, year) * item.coupon, 0),
    issuance: items.reduce((sum, item) => sum + getDebtIssuanceInYear(item, year), 0),
    principalPaid: items.reduce((sum, item) => sum + getDebtPrincipalPaid(item, year), 0),
  };
}

function computeUtilityYear(entityId, year, cache = new Map()) {
  const key = `${entityId}-${year}`;
  if (cache.has(key)) {
    return cache.get(key);
  }

  const entity = state.entities[entityId];
  const debt = aggregateEntityDebt(entityId, year);
  const beginningRateBase =
    year === MODEL_START_YEAR
      ? getSeriesValue(entity.beginningRateBase, year)
      : computeUtilityYear(entityId, year - 1, cache).endingRateBase;
  const capexInRateBasePct = getSeriesValue(entity.capexInRateBasePct, year);
  const allowedRoe = getSeriesValue(entity.allowedRoe, year);
  const equityRatio = getSeriesValue(entity.equityRatio, year);
  const debtRecoveryCost = getSeriesValue(entity.debtRecoveryCost, year);
  const cashOpexMargin = getSeriesValue(entity.cashOpexMargin, year);
  const depreciation = getSeriesValue(entity.depreciation, year);
  const capex = getSeriesValue(entity.capex, year);
  const capexInRateBase = capex * capexInRateBasePct;
  const regulatoryRateBaseAdds = getSeriesValue(entity.regulatoryRateBaseAdds, year);
  const retirements = getSeriesValue(entity.retirements, year);
  const rateBaseDeductions = getSeriesValue(entity.rateBaseDeductions, year);
  const otherRevenueAdders = getSeriesValue(entity.otherRevenueAdders, year);
  const otherIncome = getSeriesValue(entity.otherIncome, year);
  const taxRate = getSeriesValue(entity.taxRate, year);
  const payoutRatio = getSeriesValue(entity.payoutRatio, year);
  const parentSupport = getSeriesValue(entity.parentSupport, year);
  const otherCashAdjustment = getSeriesValue(entity.otherCashAdjustment, year);
  const cashPaydownInput = getSeriesValue(entity.cashPaydown, year);
  const nonHybridDebtRate = getSeriesValue(entity.nonHybridDebtRate, year);
  const hybridDebtRate = getSeriesValue(entity.hybridDebtRate, year);
  const allocatedNonHybridIssuance = isActualYear(year) ? 0 : getSeriesValue(entity.nonHybridIssuance, year);
  const allocatedHybridIssuance = isActualYear(year) ? 0 : getSeriesValue(entity.hybridIssuance, year);
  const nonHybridDebtBeginning = year === MODEL_START_YEAR ? 0 : computeUtilityYear(entityId, year - 1, cache).nonHybridDebtEnding;
  const hybridDebtBeginning = year === MODEL_START_YEAR ? 0 : computeUtilityYear(entityId, year - 1, cache).hybridDebtEnding;
  const nonHybridDebtInterest = (nonHybridDebtBeginning + allocatedNonHybridIssuance * 0.5) * nonHybridDebtRate;
  const hybridDebtInterest = (hybridDebtBeginning + allocatedHybridIssuance * 0.5) * hybridDebtRate;
  const debtInterest = debt.interest + nonHybridDebtInterest + hybridDebtInterest;
  const endingRateBase = isActualYear(year)
    ? getSeriesValue(entity.rateBase, year)
    : beginningRateBase + capexInRateBase + regulatoryRateBaseAdds - depreciation - retirements - rateBaseDeductions;
  const rateBase = endingRateBase;
  const beginningDebt = debt.beginning + nonHybridDebtBeginning + hybridDebtBeginning;
  const maturitiesDue = debt.principalPaid;
  const cashPaydown = Math.min(Math.max(cashPaydownInput, 0), maturitiesDue);
  const refiIssuanceRequired = Math.max(maturitiesDue - cashPaydown, 0);

  const preTaxEquityReturn = rateBase * equityRatio * (taxRate < 1 ? allowedRoe / (1 - taxRate) : 0);
  const allowedDebtReturn = rateBase * (1 - equityRatio) * debtRecoveryCost;
  const allowedRevenue =
    cashOpexMargin >= 0.999
      ? 0
      : (depreciation + preTaxEquityReturn + allowedDebtReturn + otherRevenueAdders) / (1 - cashOpexMargin);
  const cashOpex = allowedRevenue * cashOpexMargin;
  const ebitda = allowedRevenue - cashOpex;
  const operatingIncome = ebitda - depreciation;
  const preTaxIncome = operatingIncome + otherIncome - debtInterest;
  const cashTaxes = Math.max(preTaxIncome, 0) * taxRate;
  const netIncome = preTaxIncome - cashTaxes;
  const dividendsToParent = Math.max(netIncome, 0) * payoutRatio;
  const beginningCash =
    year === MODEL_START_YEAR ? getSeriesValue(entity.startCash, year) : computeUtilityYear(entityId, year - 1, cache).endingCash;
  const cfoProxy = ebitda - debtInterest - cashTaxes + otherCashAdjustment;
  const preFundingCash =
    beginningCash + cfoProxy - capex - dividendsToParent + parentSupport + debt.issuance - cashPaydown;
  const growthIssuanceRequired = Math.max(-preFundingCash, 0);
  const totalIssuanceRequired = refiIssuanceRequired + growthIssuanceRequired;
  const totalAllocatedIssuance = allocatedNonHybridIssuance + allocatedHybridIssuance;
  const allocatedTowardGrowth = Math.max(totalAllocatedIssuance - refiIssuanceRequired, 0);
  const endingCash = preFundingCash + allocatedTowardGrowth;
  const unallocatedIssuanceGap = Math.max(totalIssuanceRequired - totalAllocatedIssuance, 0);
  const overfunding = Math.max(totalAllocatedIssuance - totalIssuanceRequired, 0);
  const nonHybridDebtEnding = nonHybridDebtBeginning + allocatedNonHybridIssuance;
  const hybridDebtEnding = hybridDebtBeginning + allocatedHybridIssuance;
  const debtEnd = debt.ending + nonHybridDebtEnding + hybridDebtEnding;

  const output = {
    beginningRateBase,
    rateBase,
    endingRateBase,
    capexInRateBasePct,
    capexInRateBase,
    regulatoryRateBaseAdds,
    retirements,
    rateBaseDeductions,
    allowedRoe,
    equityRatio,
    debtRecoveryCost,
    cashOpexMargin,
    depreciation,
    capex,
    otherRevenueAdders,
    otherIncome,
    taxRate,
    payoutRatio,
    parentSupport,
    otherCashAdjustment,
    beginningDebt,
    maturitiesDue,
    cashPaydown,
    refiIssuanceRequired,
    growthIssuanceRequired,
    totalIssuanceRequired,
    allocatedNonHybridIssuance,
    allocatedHybridIssuance,
    totalAllocatedIssuance,
    unallocatedIssuanceGap,
    overfunding,
    nonHybridDebtRate,
    hybridDebtRate,
    nonHybridDebtBeginning,
    hybridDebtBeginning,
    nonHybridDebtEnding,
    hybridDebtEnding,
    nonHybridDebtInterest,
    hybridDebtInterest,
    debtEnd,
    debtInterest,
    debtIssuance: debt.issuance + totalAllocatedIssuance,
    debtPrincipalPaid: debt.principalPaid,
    preTaxEquityReturn,
    allowedDebtReturn,
    revenue: allowedRevenue,
    cashOpex,
    ebitda,
    operatingIncome,
    preTaxIncome,
    cashTaxes,
    netIncome,
    dividendsToParent,
    beginningCash,
    cfoProxy,
    endingCash,
    financingGap: unallocatedIssuanceGap,
    hybridDebtSpCredit: hybridDebtEnding * getSeriesValue(entity.hybridSpEquityCreditPct, year),
    hybridDebtMoodysCredit: hybridDebtEnding * getSeriesValue(entity.hybridMoodysEquityCreditPct, year),
    hybridDebtMgmtCredit: hybridDebtEnding * getSeriesValue(entity.hybridMgmtEquityCreditPct, year),
  };

  cache.set(key, output);
  return output;
}

function computeHoldcoYear(year, cache = new Map()) {
  const key = `holdco-${year}`;
  if (cache.has(key)) {
    return cache.get(key);
  }

  const debt = aggregateEntityDebt("holdco", year);
  const opcoDividends = UTILITY_IDS.reduce((sum, id) => sum + computeUtilityYear(id, year).dividendsToParent, 0);
  const equitySupport = UTILITY_IDS.reduce((sum, id) => sum + getSeriesValue(state.entities[id].parentSupport, year), 0);
  const corpOpex = getSeriesValue(state.holdco.corpOpex, year);
  const otherCashFlow = getSeriesValue(state.holdco.otherCashFlow, year);
  const dividendPerShare = getSeriesValue(state.holdco.dividendPerShare, year);
  const shares = getSeriesValue(state.holdco.shares, year);
  const commonEquityIssued = getSeriesValue(state.holdco.commonEquityIssued, year);
  const cashPaydownInput = getSeriesValue(state.holdco.cashPaydown, year);
  const nonHybridDebtRate = getSeriesValue(state.holdco.nonHybridDebtRate, year);
  const hybridDebtRate = getSeriesValue(state.holdco.hybridDebtRate, year);
  const allocatedNonHybridIssuance = isActualYear(year) ? 0 : getSeriesValue(state.holdco.nonHybridIssuance, year);
  const allocatedHybridIssuance = isActualYear(year) ? 0 : getSeriesValue(state.holdco.hybridIssuance, year);
  const nonHybridDebtBeginning = year === MODEL_START_YEAR ? 0 : computeHoldcoYear(year - 1, cache).nonHybridDebtEnding;
  const hybridDebtBeginning = year === MODEL_START_YEAR ? 0 : computeHoldcoYear(year - 1, cache).hybridDebtEnding;
  const nonHybridDebtInterest = (nonHybridDebtBeginning + allocatedNonHybridIssuance * 0.5) * nonHybridDebtRate;
  const hybridDebtInterest = (hybridDebtBeginning + allocatedHybridIssuance * 0.5) * hybridDebtRate;
  const taxRate = getSeriesValue(state.holdco.taxRate, year);
  const beginningCash =
    year === MODEL_START_YEAR ? getSeriesValue(state.holdco.startCash, year) : computeHoldcoYear(year - 1, cache).endingCash;
  const commonDividends = dividendPerShare * shares;
  const beginningDebt = debt.beginning + nonHybridDebtBeginning + hybridDebtBeginning;
  const maturitiesDue = debt.principalPaid;
  const cashPaydown = Math.min(Math.max(cashPaydownInput, 0), maturitiesDue);
  const refiIssuanceRequired = Math.max(maturitiesDue - cashPaydown, 0);
  const debtInterest = debt.interest + nonHybridDebtInterest + hybridDebtInterest;
  const preTaxIncome = opcoDividends + otherCashFlow - corpOpex - debtInterest;
  const cashTaxes = Math.max(preTaxIncome, 0) * taxRate;
  const cfoProxy = opcoDividends + otherCashFlow - corpOpex - debtInterest - cashTaxes;
  const preFundingCash =
    beginningCash + cfoProxy - commonDividends - equitySupport + commonEquityIssued + debt.issuance - cashPaydown;
  const growthIssuanceRequired = Math.max(-preFundingCash, 0);
  const totalIssuanceRequired = refiIssuanceRequired + growthIssuanceRequired;
  const totalAllocatedIssuance = allocatedNonHybridIssuance + allocatedHybridIssuance;
  const allocatedTowardGrowth = Math.max(totalAllocatedIssuance - refiIssuanceRequired, 0);
  const endingCash = preFundingCash + allocatedTowardGrowth;
  const unallocatedIssuanceGap = Math.max(totalIssuanceRequired - totalAllocatedIssuance, 0);
  const overfunding = Math.max(totalAllocatedIssuance - totalIssuanceRequired, 0);
  const nonHybridDebtEnding = nonHybridDebtBeginning + allocatedNonHybridIssuance;
  const hybridDebtEnding = hybridDebtBeginning + allocatedHybridIssuance;
  const debtEnd = debt.ending + nonHybridDebtEnding + hybridDebtEnding;

  const output = {
    beginningCash,
    corpOpex,
    otherCashFlow,
    taxRate,
    dividendPerShare,
    shares,
    commonEquityIssued,
    opcoDividends,
    equitySupport,
    commonDividends,
    beginningDebt,
    maturitiesDue,
    cashPaydown,
    refiIssuanceRequired,
    growthIssuanceRequired,
    totalIssuanceRequired,
    allocatedNonHybridIssuance,
    allocatedHybridIssuance,
    totalAllocatedIssuance,
    unallocatedIssuanceGap,
    overfunding,
    nonHybridDebtRate,
    hybridDebtRate,
    nonHybridDebtBeginning,
    hybridDebtBeginning,
    nonHybridDebtEnding,
    hybridDebtEnding,
    nonHybridDebtInterest,
    hybridDebtInterest,
    debtEnd,
    debtInterest,
    debtIssuance: debt.issuance + totalAllocatedIssuance,
    debtPrincipalPaid: debt.principalPaid,
    preTaxIncome,
    cashTaxes,
    cfoProxy,
    endingCash,
    financingGap: unallocatedIssuanceGap,
    hybridDebtSpCredit: hybridDebtEnding * getSeriesValue(state.holdco.hybridSpEquityCreditPct, year),
    hybridDebtMoodysCredit: hybridDebtEnding * getSeriesValue(state.holdco.hybridMoodysEquityCreditPct, year),
    hybridDebtMgmtCredit: hybridDebtEnding * getSeriesValue(state.holdco.hybridMgmtEquityCreditPct, year),
  };

  cache.set(key, output);
  return output;
}

function computeConsolidatedYear(year) {
  const utility = UTILITY_IDS.map((id) => computeUtilityYear(id, year));
  const holdco = computeHoldcoYear(year);
  const adjustmentBucket = agencyBucket("consolidated");
  const grossDebt = holdco.debtEnd + utility.reduce((sum, item) => sum + item.debtEnd, 0);
  const cash = holdco.endingCash + utility.reduce((sum, item) => sum + item.endingCash, 0);
  const interest = holdco.debtInterest + utility.reduce((sum, item) => sum + item.debtInterest, 0);
  const ebitda = utility.reduce((sum, item) => sum + item.ebitda, 0);
  const cfoProxy = holdco.cfoProxy + utility.reduce((sum, item) => sum + item.cfoProxy, 0);
  const capex = utility.reduce((sum, item) => sum + item.capex, 0);
  const revenue = utility.reduce((sum, item) => sum + item.revenue, 0);
  const netIncome = holdco.preTaxIncome - holdco.cashTaxes + utility.reduce((sum, item) => sum + item.netIncome, 0);
  const financingGap = holdco.unallocatedIssuanceGap + utility.reduce((sum, item) => sum + item.unallocatedIssuanceGap, 0);
  const parentDebt = holdco.debtEnd;
  const maturitiesDue = holdco.maturitiesDue + utility.reduce((sum, item) => sum + item.maturitiesDue, 0);
  const cashPaydown = holdco.cashPaydown + utility.reduce((sum, item) => sum + item.cashPaydown, 0);
  const refiIssuanceRequired = holdco.refiIssuanceRequired + utility.reduce((sum, item) => sum + item.refiIssuanceRequired, 0);
  const growthIssuanceRequired = holdco.growthIssuanceRequired + utility.reduce((sum, item) => sum + item.growthIssuanceRequired, 0);
  const totalIssuanceRequired = holdco.totalIssuanceRequired + utility.reduce((sum, item) => sum + item.totalIssuanceRequired, 0);
  const allocatedNonHybridIssuance = holdco.allocatedNonHybridIssuance + utility.reduce((sum, item) => sum + item.allocatedNonHybridIssuance, 0);
  const allocatedHybridIssuance = holdco.allocatedHybridIssuance + utility.reduce((sum, item) => sum + item.allocatedHybridIssuance, 0);
  const totalAllocatedIssuance = holdco.totalAllocatedIssuance + utility.reduce((sum, item) => sum + item.totalAllocatedIssuance, 0);
  const unallocatedIssuanceGap = holdco.unallocatedIssuanceGap + utility.reduce((sum, item) => sum + item.unallocatedIssuanceGap, 0);
  const overfunding = holdco.overfunding + utility.reduce((sum, item) => sum + item.overfunding, 0);

  const debtByTreatment = state.debtInstruments.reduce(
    (acc, item) => {
      const balance = getDebtYearEndBalance(item, year);
      acc.hybridMgmtCredit += balance * (item.mgmtEquityCreditPct || 0);
      acc.hybridSpCredit += balance * (item.spEquityCreditPct || 0);
      acc.hybridMoodysCredit += balance * (item.moodysEquityCreditPct || 0);
      acc.hybridFitchCredit += balance * (item.fitchEquityCreditPct || 0);
      if (item.moodysExclude) acc.moodysExcluded += balance;
      if (item.mgmtExclude) acc.mgmtExcluded += balance;
      if (item.spExclude) acc.spExcluded += balance;
      if (item.fitchExclude) acc.fitchExcluded += balance;
      if (item.type === "securitization") acc.securitization += balance;
      return acc;
    },
    {
      hybridMgmtCredit: 0,
      hybridSpCredit: 0,
      hybridMoodysCredit: 0,
      hybridFitchCredit: 0,
      moodysExcluded: 0,
      mgmtExcluded: 0,
      spExcluded: 0,
      fitchExcluded: 0,
      securitization: 0,
    }
  );

  const spAdjustedDebt =
    grossDebt -
    debtByTreatment.hybridSpCredit -
    (holdco.hybridDebtSpCredit + utility.reduce((sum, item) => sum + item.hybridDebtSpCredit, 0)) -
    debtByTreatment.spExcluded -
    getSeriesValue(adjustmentBucket.shared.cashOffset, year) +
    getSeriesValue(adjustmentBucket.shared.leaseDebt, year) +
    getSeriesValue(adjustmentBucket.shared.pensionDebt, year) +
    getSeriesValue(adjustmentBucket.shared.otherDebt, year) +
    getSeriesValue(adjustmentBucket.sp.aroDebt, year) +
    getSeriesValue(adjustmentBucket.sp.otherDebtAdj, year);
  const spFfo = cfoProxy + getSeriesValue(adjustmentBucket.sp.otherFfoAdj, year);

  const moodysAdjustedDebt =
    grossDebt -
    debtByTreatment.hybridMoodysCredit -
    (holdco.hybridDebtMoodysCredit + utility.reduce((sum, item) => sum + item.hybridDebtMoodysCredit, 0)) -
    debtByTreatment.moodysExcluded -
    getSeriesValue(adjustmentBucket.shared.cashOffset, year) +
    getSeriesValue(adjustmentBucket.shared.leaseDebt, year) +
    getSeriesValue(adjustmentBucket.shared.pensionDebt, year) +
    getSeriesValue(adjustmentBucket.shared.otherDebt, year) +
    getSeriesValue(adjustmentBucket.moodys.finLeaseDebt, year) +
    getSeriesValue(adjustmentBucket.moodys.capIntDebt, year) +
    getSeriesValue(adjustmentBucket.moodys.otherDebtAdj, year);
  const moodysCfoPreWc =
    cfoProxy +
    getSeriesValue(adjustmentBucket.moodys.workingCapitalAdj, year) +
    getSeriesValue(adjustmentBucket.moodys.otherCfoAdj, year);

  const mgmtAdjustedDebt =
    grossDebt -
    debtByTreatment.hybridMgmtCredit -
    (holdco.hybridDebtMgmtCredit + utility.reduce((sum, item) => sum + item.hybridDebtMgmtCredit, 0)) -
    debtByTreatment.mgmtExcluded;
  const mgmtParentAdjustedDebt = parentDebt - state.debtInstruments
    .filter((item) => item.entity === "holdco")
    .reduce((sum, item) => sum + getDebtYearEndBalance(item, year) * (item.mgmtEquityCreditPct || 0), 0) -
    holdco.hybridDebtMgmtCredit;

  return {
    debtEnd: grossDebt,
    grossDebt,
    parentDebt,
    cash,
    revenue,
    ebitda,
    interest,
    cfoProxy,
    capex,
    netIncome,
    financingGap,
    maturitiesDue,
    cashPaydown,
    refiIssuanceRequired,
    growthIssuanceRequired,
    totalIssuanceRequired,
    allocatedNonHybridIssuance,
    allocatedHybridIssuance,
    totalAllocatedIssuance,
    unallocatedIssuanceGap,
    overfunding,
    securitization: debtByTreatment.securitization,
    spAdjustedDebt,
    spFfo,
    moodysAdjustedDebt,
    moodysCfoPreWc,
    mgmtAdjustedDebt,
    mgmtParentAdjustedDebt,
  };
}

function agencyScopeIdForView(view, entityId) {
  return view === "opcos" ? entityId : "consolidated";
}

function agencyBucket(scopeId) {
  return state.agencyAdjustments[scopeId] ?? DEFAULT_STATE.agencyAdjustments[scopeId] ?? agencyBucketSeed();
}

function agencyValue(scopeId, agency, field, year) {
  const bucket = agencyBucket(scopeId);
  if (agency === "shared") {
    return getSeriesValue(bucket.shared?.[field], year);
  }
  return getSeriesValue(bucket[agency]?.[field], year);
}

function scopedDebtItems(scopeId) {
  const entityIds = scopeId === "consolidated" ? ALL_ENTITY_IDS : [scopeId];
  return state.debtInstruments.filter((item) => entityIds.includes(item.entity));
}

function scopedDebtSummary(scopeId, year) {
  return scopedDebtItems(scopeId).reduce(
    (acc, item) => {
      const balance = getDebtYearEndBalance(item, year);
      acc.grossDebt += balance;
      acc.hybridMgmtCredit += balance * (item.mgmtEquityCreditPct || 0);
      acc.hybridSpCredit += balance * (item.spEquityCreditPct || 0);
      acc.hybridMoodysCredit += balance * (item.moodysEquityCreditPct || 0);
      if (item.moodysExclude) acc.moodysExcluded += balance;
      if (item.mgmtExclude) acc.mgmtExcluded += balance;
      if (item.spExclude) acc.spExcluded += balance;
      return acc;
    },
    {
      grossDebt: 0,
      hybridMgmtCredit: 0,
      hybridSpCredit: 0,
      hybridMoodysCredit: 0,
      moodysExcluded: 0,
      mgmtExcluded: 0,
      spExcluded: 0,
    }
  );
}

function scopeOperatingModel(scopeId, year) {
  if (scopeId === "consolidated") {
    return computeConsolidatedYear(year);
  }
  if (scopeId === "holdco") {
    return computeHoldcoYear(year);
  }
  return computeUtilityYear(scopeId, year);
}

function scopeDividendBase(scopeId, year) {
  if (scopeId === "consolidated") {
    return computeHoldcoYear(year).commonDividends;
  }
  if (scopeId === "holdco") {
    return computeHoldcoYear(year).commonDividends;
  }
  return computeUtilityYear(scopeId, year).dividendsToParent;
}

function computeAgencyMetrics(scopeId, year) {
  const model = scopeOperatingModel(scopeId, year);
  const debtSummary = scopedDebtSummary(scopeId, year);
  const grossDebt = model.debtEnd ?? debtSummary.grossDebt;
  const cashInterest = model.debtInterest ?? model.interest ?? 0;
  const ebitda = model.ebitda ?? 0;
  const cfoProxy = model.cfoProxy ?? 0;
  const dividends = scopeDividendBase(scopeId, year);
  const cashOffset = agencyValue(scopeId, "shared", "cashOffset", year);

  const spAdjustedDebt =
    grossDebt -
    debtSummary.hybridSpCredit -
    (model.hybridDebtSpCredit ?? 0) -
    debtSummary.spExcluded -
    cashOffset +
    agencyValue(scopeId, "shared", "leaseDebt", year) +
    agencyValue(scopeId, "shared", "pensionDebt", year) +
    agencyValue(scopeId, "shared", "otherDebt", year) +
    agencyValue(scopeId, "sp", "aroDebt", year) +
    agencyValue(scopeId, "sp", "otherDebtAdj", year);
  const spFfo = cfoProxy + agencyValue(scopeId, "sp", "otherFfoAdj", year);
  const spFfoToDebt = safeDivide(spFfo, spAdjustedDebt);
  const spDebtToEbitda = safeDivide(spAdjustedDebt, ebitda);
  const spFfoInterestCoverage = safeDivide(spFfo + cashInterest, cashInterest);

  const moodysAdjustedDebt =
    grossDebt -
    debtSummary.hybridMoodysCredit -
    (model.hybridDebtMoodysCredit ?? 0) -
    debtSummary.moodysExcluded -
    cashOffset +
    agencyValue(scopeId, "shared", "leaseDebt", year) +
    agencyValue(scopeId, "shared", "pensionDebt", year) +
    agencyValue(scopeId, "shared", "otherDebt", year) +
    agencyValue(scopeId, "moodys", "finLeaseDebt", year) +
    agencyValue(scopeId, "moodys", "capIntDebt", year) +
    agencyValue(scopeId, "moodys", "otherDebtAdj", year);
  const moodysCfoPreWc =
    cfoProxy +
    agencyValue(scopeId, "moodys", "workingCapitalAdj", year) +
    agencyValue(scopeId, "moodys", "otherCfoAdj", year);
  const moodysInterest = cashInterest + agencyValue(scopeId, "moodys", "interestAdj", year);
  const moodysDividends =
    dividends +
    agencyValue(scopeId, "moodys", "preferredDividendsAdj", year) +
    agencyValue(scopeId, "moodys", "minorityDividendsAdj", year);
  const moodysCfoToDebt = safeDivide(moodysCfoPreWc, moodysAdjustedDebt);
  const moodysCfoLessDivToDebt = safeDivide(moodysCfoPreWc - moodysDividends, moodysAdjustedDebt);
  const moodysInterestCoverage = safeDivide(moodysCfoPreWc + moodysInterest, moodysInterest);

  const mgmtAdjustedDebt = grossDebt - debtSummary.hybridMgmtCredit - (model.hybridDebtMgmtCredit ?? 0) - debtSummary.mgmtExcluded;
  const holdcoDebtSummary = scopedDebtSummary("holdco", year);
  const holdcoDebt = computeHoldcoYear(year).debtEnd;
  const mgmtParentAdjustedDebt =
    holdcoDebt -
    holdcoDebtSummary.hybridMgmtCredit -
    (computeHoldcoYear(year).hybridDebtMgmtCredit ?? 0) -
    holdcoDebtSummary.mgmtExcluded;

  return {
    grossDebt,
    cashOffset,
    cashInterest,
    dividends,
    spAdjustedDebt,
    spFfo,
    spFfoToDebt,
    spDebtToEbitda,
    spFfoInterestCoverage,
    moodysAdjustedDebt,
    moodysCfoPreWc,
    moodysCfoToDebt,
    moodysCfoLessDivToDebt,
    moodysInterestCoverage,
    mgmtAdjustedDebt,
    mgmtParentAdjustedDebt,
    adjustedParentDebtPct: safeDivide(mgmtParentAdjustedDebt, mgmtAdjustedDebt),
  };
}

function formatMoney(value) {
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString(undefined, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })}`;
}

function formatNumber(value, digits = 1) {
  return Number(value || 0).toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function formatPct(value) {
  return `${formatNumber((value || 0) * 100, 1)}%`;
}

function formatTurn(value) {
  return `${formatNumber(value, 2)}x`;
}

function percentInputValue(value) {
  return formatNumber((value || 0) * 100, 2);
}

function numericInputValue(value) {
  return Number(value || 0).toFixed(1);
}

function isActualYear(year) {
  return year <= ACTUAL_END_YEAR;
}

function render() {
  const app = document.querySelector("#app");

  app.innerHTML = `
    <div class="shell">
      <section class="hero">
        <div class="hero-inner">
          <div class="hero-top">
            <div>
              <div class="eyebrow">Utility Credit Template · Auto-Saved Browser Model</div>
              <input
                class="model-title-input"
                type="text"
                value="${escapeTooltip(state.settings.modelTitle)}"
                data-action="setting"
                data-field="modelTitle"
              />
            </div>
            <div class="hero-tools">
              <button class="ghost" data-action="download-json">Export JSON</button>
            </div>
          </div>
          <div class="tabs">
            ${TAB_IDS.map((tab) => `<button class="tab ${state.ui.tab === tab ? "active" : ""}" data-action="tab" data-tab="${tab}">${tabLabel(tab)}</button>`).join("")}
          </div>
        </div>
      </section>

      <section class="section ${state.ui.tab === "overview" ? "active" : ""}" id="section-overview">
        ${renderOverview()}
      </section>

      <section class="section ${state.ui.tab === "guidance" ? "active" : ""}" id="section-guidance">
        ${renderGuidancePage()}
      </section>

      <section class="section ${state.ui.tab === "notes" ? "active" : ""}" id="section-notes">
        ${renderNotesPage()}
      </section>

      <section class="section ${state.ui.tab === "entities" ? "active" : ""}" id="section-entities">
        ${renderEntities()}
      </section>

      <section class="section ${state.ui.tab === "debt" ? "active" : ""}" id="section-debt">
        ${renderDebt()}
      </section>

      <section class="section ${state.ui.tab === "sources" ? "active" : ""}" id="section-sources">
        ${renderSources()}
      </section>
    </div>
  `;
}

function renderStatCard(label, value, note) {
  return `
    <article class="stat-card">
      <div class="stat-label">${label}</div>
      <div class="stat-value">${value}</div>
      <div class="stat-note">${note}</div>
    </article>
  `;
}

function tabLabel(tab) {
  return {
    overview: "Overview",
    guidance: "Guidance",
    notes: "Notes",
    entities: "Entity Model",
    debt: "Debt Stack",
    sources: "Sources",
  }[tab];
}

function yearLabel(year) {
  return `${year}${year <= ACTUAL_END_YEAR ? "A" : "E"}`;
}

function escapeTooltip(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderRowHeader(label, tooltip) {
  if (!tooltip) {
    return `<div class="row-title">${label}</div>`;
  }

  return `
    <div class="row-head">
      <div class="row-title">${label}</div>
      <span class="hint-wrap">
        <button class="hint" type="button" aria-label="Show formula details">i</button>
        <span class="hint-tooltip" role="tooltip">${escapeTooltip(tooltip)}</span>
      </span>
    </div>
  `;
}

function renderOverview() {
  return `
    <article class="panel">
      <div class="table-wrap">
        <table class="overview-table">
          <thead>
            <tr>
              <th>Consolidated Snapshot</th>
              ${YEARS.map((year) => `<th>${yearLabel(year)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${renderOverviewSnapshotRows()}
          </tbody>
        </table>
      </div>
    </article>
  `;
}

function renderGuidancePage() {
  return `
    <article class="panel">
      ${renderGuidanceSection()}
    </article>
  `;
}

function renderNotesPage() {
  return `
    <article class="panel">
      ${renderNotesSection()}
    </article>
  `;
}

function sortEntriesByDate(items) {
  return [...items].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

function renderGuidanceSection() {
  const items = sortEntriesByDate(state.overview.guidance);
  return `
    <div class="panel-head">
      <div>
        <h2>Guidance</h2>
      </div>
      <button class="ghost compact-button" data-action="add-overview-entry" data-kind="guidance">Add Guidance</button>
    </div>
    <div class="entry-list">
      ${items.map((item) => renderGuidanceEntry(item)).join("")}
    </div>
  `;
}

function renderGuidanceEntry(item) {
  return `
    <article class="entry-card">
      <div class="entry-head">
        <div class="entry-grid">
          <label class="entry-field">
            <span class="panel-kicker">Date</span>
            <input
              class="tiny-input"
              type="date"
              value="${item.date ?? ""}"
              data-action="overview-entry"
              data-kind="guidance"
              data-id="${item.id}"
              data-field="date"
            />
          </label>
          <label class="entry-field">
            <span class="panel-kicker">Source</span>
            <input
              class="tiny-input"
              type="text"
              value="${escapeTooltip(item.source ?? "")}"
              data-action="overview-entry"
              data-kind="guidance"
              data-id="${item.id}"
              data-field="source"
            />
          </label>
        </div>
        <button class="ghost compact-button" data-action="remove-overview-entry" data-kind="guidance" data-id="${item.id}">Remove</button>
      </div>
      <label class="entry-field">
        <span class="panel-kicker">Title</span>
        <input
          class="tiny-input"
          type="text"
          value="${escapeTooltip(item.title ?? "")}"
          data-action="overview-entry"
          data-kind="guidance"
          data-id="${item.id}"
          data-field="title"
        />
      </label>
      <label class="entry-field">
        <span class="panel-kicker">Body</span>
        <textarea
          class="entry-textarea"
          data-action="overview-entry"
          data-kind="guidance"
          data-id="${item.id}"
          data-field="body"
        >${escapeTooltip(item.body ?? "")}</textarea>
      </label>
    </article>
  `;
}

function renderNotesSection() {
  const items = sortEntriesByDate(state.overview.notes);
  return `
    <div class="panel-head">
      <div>
        <h2>Notes</h2>
      </div>
      <button class="ghost compact-button" data-action="add-overview-entry" data-kind="notes">Add Note</button>
    </div>
    <div class="entry-list">
      ${items.map((item) => renderNoteEntry(item)).join("")}
    </div>
  `;
}

function renderNoteEntry(item) {
  return `
    <article class="entry-card">
      <div class="entry-head">
        <div class="entry-grid">
          <label class="entry-field">
            <span class="panel-kicker">Date</span>
            <input
              class="tiny-input"
              type="date"
              value="${item.date ?? ""}"
              data-action="overview-entry"
              data-kind="notes"
              data-id="${item.id}"
              data-field="date"
            />
          </label>
          <label class="entry-field">
            <span class="panel-kicker">Title</span>
            <input
              class="tiny-input"
              type="text"
              value="${escapeTooltip(item.title ?? "")}"
              data-action="overview-entry"
              data-kind="notes"
              data-id="${item.id}"
              data-field="title"
            />
          </label>
        </div>
        <button class="ghost compact-button" data-action="remove-overview-entry" data-kind="notes" data-id="${item.id}">Remove</button>
      </div>
      <label class="entry-field">
        <span class="panel-kicker">Body</span>
        <textarea
          class="entry-textarea"
          data-action="overview-entry"
          data-kind="notes"
          data-id="${item.id}"
          data-field="body"
        >${escapeTooltip(item.body ?? "")}</textarea>
      </label>
    </article>
  `;
}

function overviewYearValue(year) {
  if (year <= ACTUAL_END_YEAR) {
    return {
      ...CONSOLIDATED_HISTORY[year],
      maturitiesDue: 0,
      cashPaydown: 0,
      refiIssuanceRequired: 0,
      growthIssuanceRequired: 0,
      allocatedNonHybridIssuance: 0,
      allocatedHybridIssuance: 0,
      unallocatedIssuanceGap: 0,
      financingGap: 0,
      debtEnd: CONSOLIDATED_HISTORY[year].grossDebt,
    };
  }

  const model = computeConsolidatedYear(year);
  const agency = computeAgencyMetrics("consolidated", year);
  return {
    revenue: model.revenue,
    utilityRevenue: model.revenue,
    ebitda: model.ebitda,
    cfoProxy: model.cfoProxy,
    capex: model.capex,
    maturitiesDue: model.maturitiesDue,
    cashPaydown: model.cashPaydown,
    refiIssuanceRequired: model.refiIssuanceRequired,
    growthIssuanceRequired: model.growthIssuanceRequired,
    allocatedNonHybridIssuance: model.allocatedNonHybridIssuance,
    allocatedHybridIssuance: model.allocatedHybridIssuance,
    unallocatedIssuanceGap: model.unallocatedIssuanceGap,
    debtEnd: model.debtEnd,
    grossDebt: model.grossDebt,
    cash: model.cash,
    netIncome: model.netIncome,
    ffoToAdjustedDebt: agency.spFfoToDebt,
    adjustedParentDebtPct: agency.adjustedParentDebtPct,
  };
}

function renderOverviewSnapshotRows() {
  const rows = [
    { key: "revenue", label: "Revenue", formula: "Observed actuals for 2023A-2025A; model revenue proxy thereafter.", type: "money" },
    { key: "ebitda", label: "EBITDA", formula: "Observed EBITDA proxy in actual years; modeled utility EBITDA thereafter.", type: "money" },
    { key: "cfoProxy", label: "Operating cash flow / CFO proxy", formula: "Observed net cash from operations in actual years; model CFO proxy thereafter.", type: "money" },
    { key: "capex", label: "Capex", formula: "Observed actual capital spending in 2023A-2025A; modeled capex thereafter.", type: "money" },
    { key: "maturitiesDue", label: "Maturities due", formula: "Forecast only: scheduled principal due by year across all entities.", type: "money" },
    { key: "cashPaydown", label: "Cash paydown", formula: "Forecast only: analyst-directed cash repayment of maturing debt.", type: "money" },
    { key: "refiIssuanceRequired", label: "Refi issuance required", formula: "Forecast only: maturities due less cash paydown.", type: "money" },
    { key: "growthIssuanceRequired", label: "Growth issuance required", formula: "Forecast only: incremental funding needed after operating cash flow and capex.", type: "money" },
    { key: "allocatedNonHybridIssuance", label: "Allocated non-hybrid issuance", formula: "Forecast only: analyst-entered non-hybrid issuance by year.", type: "money" },
    { key: "allocatedHybridIssuance", label: "Allocated hybrid issuance", formula: "Forecast only: analyst-entered hybrid issuance by year.", type: "money" },
    { key: "unallocatedIssuanceGap", label: "Unallocated issuance gap", formula: "Forecast only: required issuance less allocated issuance.", type: "money" },
    { key: "debtEnd", label: "Ending debt", formula: "Observed total debt in actual years; ending debt schedule thereafter.", type: "money" },
    { key: "cash", label: "Cash", formula: "Observed actual cash and equivalents in 2023A-2025A; modeled cash thereafter.", type: "money" },
    { key: "netIncome", label: "Net income attributable to Entergy", formula: "Observed actual in 2023A-2025A; modeled proxy thereafter.", type: "money" },
    { key: "ffoToAdjustedDebt", label: "FFO / adjusted debt", formula: "Observed management ratio in 2023A-2025A; S&P-style proxy thereafter.", type: "pct" },
    { key: "adjustedParentDebtPct", label: "Adjusted parent debt / adjusted debt", formula: "Observed management ratio in 2023A-2025A; modeled thereafter.", type: "pct" },
  ];

  return rows.map((row) => `
    <tr>
      <td class="row-label">
        ${renderRowHeader(row.label, row.formula)}
      </td>
      ${YEARS.map((year) => `<td class="readonly">${formatMetricValue(overviewYearValue(year)[row.key], row.type)}</td>`).join("")}
    </tr>
  `).join("");
}

function utilityRows() {
  return [
    { key: "beginningRateBase", label: "Beginning rate base", formula: "Prior year's ending rate base. 2023A beginning is a seeded anchor.", type: "derived" },
    { key: "capex", label: "Capex", formula: "Analyst input by year.", type: "input" },
    { key: "capexInRateBasePct", label: "Capex into rate base %", formula: "Share of current-year capex placed in service and included in the rate base roll.", type: "input", format: "pct" },
    { key: "capexInRateBase", label: "Capex into rate base", formula: "Capex × capex into rate base %.", type: "derived" },
    { key: "regulatoryRateBaseAdds", label: "CWIP / regulatory adds", formula: "CWIP, regulatory assets, riders, or other additions that increase rate base outside direct capex placed in service.", type: "input" },
    { key: "depreciation", label: "Depreciation", formula: "Analyst input by year.", type: "input" },
    { key: "retirements", label: "Retirements", formula: "Plant retirements or asset removals that reduce rate base.", type: "input" },
    { key: "rateBaseDeductions", label: "ADIT / CIAC / other deductions", formula: "Customer advances, ADIT, and other deductions that reduce rate base.", type: "input" },
    { key: "endingRateBase", label: "Ending rate base", formula: "Beginning rate base + capex into rate base + CWIP / regulatory adds - depreciation - retirements - deductions.", type: "derived" },
    { key: "allowedRoe", label: "Allowed ROE", formula: "Analyst input.", type: "input", format: "pct" },
    { key: "equityRatio", label: "Equity ratio", formula: "Analyst input.", type: "input", format: "pct" },
    { key: "debtRecoveryCost", label: "Allowed debt cost", formula: "Analyst input for revenue recovery, not necessarily the same as actual debt coupon mix.", type: "input", format: "pct" },
    { key: "nonHybridDebtRate", label: "Non-hybrid debt rate", formula: "Forecast default is the 2025A effective non-hybrid debt cost for the entity. Used for derived new non-hybrid issuance interest.", type: "input", format: "pct" },
    { key: "hybridDebtRate", label: "Hybrid debt rate", formula: "Forecast default is the latest actual hybrid cost if available, otherwise non-hybrid debt rate plus a spread.", type: "input", format: "pct" },
    { key: "hybridSpEquityCreditPct", label: "Hybrid S&P equity credit", formula: "Bucket-level S&P equity credit used for derived hybrid issuance.", type: "input", format: "pct" },
    { key: "hybridMoodysEquityCreditPct", label: "Hybrid Moody's equity credit", formula: "Bucket-level Moody's equity credit used for derived hybrid issuance.", type: "input", format: "pct" },
    { key: "hybridMgmtEquityCreditPct", label: "Hybrid mgmt equity credit", formula: "Bucket-level management equity credit used for derived hybrid issuance.", type: "input", format: "pct" },
    { key: "cashOpexMargin", label: "Cash opex margin", formula: "Cash opex / revenue.", type: "input", format: "pct" },
    { key: "otherRevenueAdders", label: "Other revenue adders", formula: "Catch-all for riders, taxes other than income, fuel pass-through, or calibration items.", type: "input" },
    { key: "otherIncome", label: "Other income", formula: "AFUDC, carrying costs, equity income, and other non-operating items you want in pre-tax income.", type: "input" },
    { key: "taxRate", label: "Cash tax rate", formula: "Applied to positive pre-tax income only.", type: "input", format: "pct" },
    { key: "payoutRatio", label: "Dividend payout ratio", formula: "Applied only to positive net income.", type: "input", format: "pct" },
    { key: "parentSupport", label: "Parent support", formula: "Cash equity support from holdco into the opco.", type: "input" },
    { key: "otherCashAdjustment", label: "Other cash adjustments", formula: "For pension cash, storm deferrals, working capital normalization, or manual calibration.", type: "input" },
    { key: "preTaxEquityReturn", label: "Pre-tax equity return", formula: "Rate base × equity ratio × allowed ROE / (1 - tax rate).", type: "derived" },
    { key: "allowedDebtReturn", label: "Allowed debt return", formula: "Rate base × debt ratio × allowed debt cost.", type: "derived" },
    { key: "revenue", label: "Revenue proxy", formula: "(Depreciation + pre-tax equity return + allowed debt return + other revenue adders) / (1 - cash opex margin).", type: "derived" },
    { key: "cashOpex", label: "Cash opex", formula: "Revenue × cash opex margin.", type: "derived" },
    { key: "ebitda", label: "EBITDA proxy", formula: "Revenue - cash opex.", type: "derived" },
    { key: "beginningDebt", label: "Beginning debt", formula: "Scheduled debt plus prior-year derived non-hybrid and hybrid issuance outstanding.", type: "derived" },
    { key: "maturitiesDue", label: "Maturities due", formula: "Scheduled principal due in the year, including bullets and amortization.", type: "derived" },
    { key: "cashPaydown", label: "Cash paydown", formula: "Analyst cash repayment of debt maturities. Default is zero so maturities are refinanced.", type: "input" },
    { key: "refiIssuanceRequired", label: "Refi issuance required", formula: "Maturities due less cash paydown.", type: "derived" },
    { key: "growthIssuanceRequired", label: "Growth issuance required", formula: "Residual funding need after operations, capex, dividends, support, scheduled debt issuance, and cash paydown.", type: "derived" },
    { key: "totalIssuanceRequired", label: "Total issuance required", formula: "Refi issuance required plus growth issuance required.", type: "derived" },
    { key: "allocatedNonHybridIssuance", label: "Allocated non-hybrid issuance", formula: "Analyst-entered non-hybrid issuance bucket for the year.", type: "input" },
    { key: "allocatedHybridIssuance", label: "Allocated hybrid issuance", formula: "Analyst-entered hybrid issuance bucket for the year.", type: "input" },
    { key: "totalAllocatedIssuance", label: "Total allocated issuance", formula: "Allocated non-hybrid issuance plus allocated hybrid issuance.", type: "derived" },
    { key: "unallocatedIssuanceGap", label: "Unallocated issuance gap", formula: "Required issuance less allocated issuance. Positive means the debt bridge is underfunded.", type: "derived" },
    { key: "overfunding", label: "Overfunding / excess issuance", formula: "Allocated issuance above required issuance.", type: "derived" },
    { key: "debtIssuance", label: "Total debt issued", formula: "Scheduled manual debt issuance plus allocated non-hybrid and hybrid issuance.", type: "derived" },
    { key: "debtInterest", label: "Cash interest", formula: "Scheduled instrument interest plus half-year interest on current-year derived issuance buckets.", type: "derived" },
    { key: "preTaxIncome", label: "Pre-tax income", formula: "EBITDA - depreciation + other income - cash interest.", type: "derived" },
    { key: "cashTaxes", label: "Cash taxes", formula: "max(pre-tax income, 0) × tax rate.", type: "derived" },
    { key: "netIncome", label: "Net income", formula: "Pre-tax income - cash taxes.", type: "derived" },
    { key: "dividendsToParent", label: "Dividends to parent", formula: "max(net income, 0) × payout ratio.", type: "derived" },
    { key: "cfoProxy", label: "CFO proxy", formula: "EBITDA - cash interest - cash taxes + other cash adjustments.", type: "derived" },
    { key: "beginningCash", label: "Beginning cash", formula: "2023A seed, then prior year's ending cash.", type: "derived" },
    { key: "endingCash", label: "Ending cash", formula: "Cash after allocated growth issuance. Negative cash indicates an unallocated funding gap.", type: "derived" },
    { key: "debtEnd", label: "Ending debt", formula: "Scheduled debt plus allocated non-hybrid and hybrid issuance outstanding.", type: "derived" },
  ];
}

function holdcoRows() {
  return [
    { key: "corpOpex", label: "Corporate cash opex", formula: "Analyst input.", type: "input" },
    { key: "otherCashFlow", label: "Other holdco cash flow", formula: "Insurance, tax, asset sale, or other parent cash flow input.", type: "input" },
    { key: "taxRate", label: "Holdco cash tax rate", formula: "Applied to positive pre-tax income only.", type: "input", format: "pct" },
    { key: "dividendPerShare", label: "Common dividend / share", formula: "Analyst input in dollars per share.", type: "input" },
    { key: "shares", label: "Shares outstanding (mm)", formula: "Analyst input.", type: "input" },
    { key: "commonEquityIssued", label: "Common equity issued", formula: "Manual parent equity issuance assumption, useful when management has an announced equity plan.", type: "input" },
    { key: "nonHybridDebtRate", label: "Non-hybrid debt rate", formula: "Forecast default is the 2025A effective non-hybrid debt cost for holdco.", type: "input", format: "pct" },
    { key: "hybridDebtRate", label: "Hybrid debt rate", formula: "Forecast default is the latest actual hybrid cost if available, otherwise non-hybrid debt rate plus a spread.", type: "input", format: "pct" },
    { key: "hybridSpEquityCreditPct", label: "Hybrid S&P equity credit", formula: "Bucket-level S&P equity credit used for derived holdco hybrid issuance.", type: "input", format: "pct" },
    { key: "hybridMoodysEquityCreditPct", label: "Hybrid Moody's equity credit", formula: "Bucket-level Moody's equity credit used for derived holdco hybrid issuance.", type: "input", format: "pct" },
    { key: "hybridMgmtEquityCreditPct", label: "Hybrid mgmt equity credit", formula: "Bucket-level management equity credit used for derived holdco hybrid issuance.", type: "input", format: "pct" },
    { key: "opcoDividends", label: "Opco dividends received", formula: "Sum of utility dividends to parent.", type: "derived" },
    { key: "equitySupport", label: "Equity support to opcos", formula: "Sum of utility parent support inputs.", type: "derived" },
    { key: "commonDividends", label: "Common dividends paid", formula: "Dividend per share × shares.", type: "derived" },
    { key: "beginningDebt", label: "Beginning debt", formula: "Scheduled holdco debt plus prior-year derived issuance buckets outstanding.", type: "derived" },
    { key: "maturitiesDue", label: "Maturities due", formula: "Scheduled principal due in the year.", type: "derived" },
    { key: "cashPaydown", label: "Cash paydown", formula: "Analyst cash repayment of holdco debt maturities. Default is zero so maturities are refinanced.", type: "input" },
    { key: "refiIssuanceRequired", label: "Refi issuance required", formula: "Maturities due less cash paydown.", type: "derived" },
    { key: "growthIssuanceRequired", label: "Growth issuance required", formula: "Residual holdco funding need after operations, dividends, equity support, and cash paydown.", type: "derived" },
    { key: "totalIssuanceRequired", label: "Total issuance required", formula: "Refi issuance required plus growth issuance required.", type: "derived" },
    { key: "allocatedNonHybridIssuance", label: "Allocated non-hybrid issuance", formula: "Analyst-entered holdco non-hybrid issuance bucket.", type: "input" },
    { key: "allocatedHybridIssuance", label: "Allocated hybrid issuance", formula: "Analyst-entered holdco hybrid issuance bucket.", type: "input" },
    { key: "totalAllocatedIssuance", label: "Total allocated issuance", formula: "Allocated non-hybrid issuance plus allocated hybrid issuance.", type: "derived" },
    { key: "unallocatedIssuanceGap", label: "Unallocated issuance gap", formula: "Required issuance less allocated issuance. Positive means the holdco bridge is underfunded.", type: "derived" },
    { key: "overfunding", label: "Overfunding / excess issuance", formula: "Allocated issuance above required issuance.", type: "derived" },
    { key: "debtIssuance", label: "Total debt issued", formula: "Scheduled manual holdco debt issuance plus allocated non-hybrid and hybrid issuance.", type: "derived" },
    { key: "debtInterest", label: "Cash interest", formula: "Scheduled holdco instrument interest plus half-year interest on current-year derived issuance buckets.", type: "derived" },
    { key: "preTaxIncome", label: "Pre-tax income", formula: "Opco dividends + other cash flow - corp opex - cash interest.", type: "derived" },
    { key: "cashTaxes", label: "Cash taxes", formula: "max(pre-tax income, 0) × tax rate.", type: "derived" },
    { key: "cfoProxy", label: "CFO proxy", formula: "Opco dividends + other cash flow - corp opex - cash interest - cash taxes.", type: "derived" },
    { key: "beginningCash", label: "Beginning cash", formula: "2023A seed, then prior year's ending cash.", type: "derived" },
    { key: "endingCash", label: "Ending cash", formula: "Cash after allocated growth issuance. Negative cash indicates an unallocated funding gap.", type: "derived" },
    { key: "debtEnd", label: "Ending debt", formula: "Scheduled holdco debt plus allocated derived issuance.", type: "derived" },
  ];
}

function consolidatedRows() {
  return [
    { key: "revenue", label: "Revenue", formula: "Observed actuals for 2023A-2025A; modeled consolidated utility revenue thereafter.", type: "money" },
    { key: "ebitda", label: "EBITDA", formula: "Observed actuals for 2023A-2025A; sum of utility EBITDA proxy thereafter.", type: "money" },
    { key: "cfoProxy", label: "Operating cash flow / CFO proxy", formula: "Observed cash from operations in 2023A-2025A; holdco plus utility CFO proxy thereafter.", type: "money" },
    { key: "capex", label: "Capex", formula: "Observed actual capital spending in 2023A-2025A; sum of utility capex assumptions thereafter.", type: "money" },
    { key: "maturitiesDue", label: "Maturities due", formula: "Forecast only: scheduled principal due by year across holdco and utilities.", type: "money" },
    { key: "cashPaydown", label: "Cash paydown", formula: "Forecast only: analyst-directed consolidated cash repayment of maturing debt.", type: "money" },
    { key: "refiIssuanceRequired", label: "Refi issuance required", formula: "Forecast only: maturities due less cash paydown.", type: "money" },
    { key: "growthIssuanceRequired", label: "Growth issuance required", formula: "Forecast only: consolidated incremental funding need after operations and capex.", type: "money" },
    { key: "allocatedNonHybridIssuance", label: "Allocated non-hybrid issuance", formula: "Forecast only: consolidated sum of analyst-entered non-hybrid issuance.", type: "money" },
    { key: "allocatedHybridIssuance", label: "Allocated hybrid issuance", formula: "Forecast only: consolidated sum of analyst-entered hybrid issuance.", type: "money" },
    { key: "unallocatedIssuanceGap", label: "Unallocated issuance gap", formula: "Forecast only: consolidated required issuance less allocated issuance.", type: "money" },
    { key: "debtEnd", label: "Ending debt", formula: "Observed actual debt in 2023A-2025A; ending debt schedule output thereafter.", type: "money" },
    { key: "cash", label: "Cash", formula: "Observed actual cash in 2023A-2025A; modeled ending cash thereafter.", type: "money" },
    { key: "netIncome", label: "Net income", formula: "Observed actual in 2023A-2025A; model proxy thereafter.", type: "money" },
    { key: "financingGap", label: "Raw funding gap", formula: "Forecast only: unallocated debt funding gap after issuance allocation.", type: "money" },
  ];
}

function corporateThresholds() {
  return {
    adjustedParentDebtPct: {
      warning: 0.2,
      strong: 0.17,
      lowerBetter: true,
      label: "Management parent debt guide: high teens or lower is healthier.",
    },
    spFfoToDebt: {
      warning: 0.13,
      strong: 0.15,
      label: "Entergy management guardrail: S&P FFO / debt above 13%.",
    },
    moodysCfoToDebt: {
      warning: 0.14,
      strong: 0.17,
      label: "Moody's Entergy Corp: stable above 14%; positive above 17%.",
    },
  };
}

function utilityThresholds(entityId) {
  const base = {
    spFfoToDebt: {
      warning: 0.13,
      strong: 0.18,
      label: "S&P utility guide: below 13% is weak; 18%+ is strong.",
    },
    spDebtToEbitda: {
      warning: 5.5,
      strong: 4.5,
      lowerBetter: true,
      label: "S&P utility base case is usually around 4.5x to 5.5x.",
    },
    spFfoInterestCoverage: {
      warning: 5,
      strong: 6,
      label: "S&P cash interest coverage near 5x or better is healthier.",
    },
    moodysCfoToDebt: {
      warning: 0.16,
      strong: 0.18,
      label: "Default regulated utility Moody's range.",
    },
  };

  if (entityId === "ela") {
    base.moodysCfoToDebt = {
      warning: 0.18,
      strong: 0.21,
      label: "Moody's ELL: downgrade at or below 18%; positive at or above 21%.",
    };
  }

  if (entityId === "etx") {
    base.moodysCfoToDebt = {
      warning: 0.15,
      strong: 0.18,
      label: "Moody's ETI: downgrade below 15%; positive above 18%.",
    };
  }

  return base;
}

function thresholdClass(value, threshold) {
  if (!threshold) {
    return "";
  }

  if (threshold.lowerBetter) {
    if (value <= threshold.strong) return "positive";
    if (value > threshold.warning) return "negative";
    return "";
  }

  if (value >= threshold.strong) return "positive";
  if (value < threshold.warning) return "negative";
  return "";
}

function corporateAgencyRows(scopeId) {
  const thresholds = corporateThresholds();
  return [
    {
      label: "Management adjusted debt",
      formula: "Gross debt - management exclusions - management hybrid equity credit.",
      type: "money",
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(scopeId, year).mgmtAdjustedDebt),
    },
    {
      label: "Adjusted parent debt / adjusted debt",
      formula: "Parent adjusted debt / management adjusted debt.",
      type: "pct",
      threshold: thresholds.adjustedParentDebtPct,
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(scopeId, year).adjustedParentDebtPct),
    },
    {
      label: "S&P adjusted debt",
      formula: "Gross debt - hybrid equity credit - exclusions - accessible cash + lease + pension + ARO + other debt adjustments.",
      type: "money",
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(scopeId, year).spAdjustedDebt),
    },
    {
      label: "S&P FFO / debt",
      formula: "S&P FFO proxy / S&P adjusted debt. Use other FFO adjustments for taxes, cap-int, and non-operating items.",
      type: "pct",
      threshold: thresholds.spFfoToDebt,
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(scopeId, year).spFfoToDebt),
    },
    {
      label: "Moody's adjusted debt",
      formula: "Gross debt - Moody's exclusions - hybrid equity credit - accessible cash + pensions + leases + cap-int + other debt adjustments.",
      type: "money",
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(scopeId, year).moodysAdjustedDebt),
    },
    {
      label: "Moody's CFO pre-WC / debt",
      formula: "CFO proxy + working-capital add-back + other CFO adjustments, divided by Moody's adjusted debt.",
      type: "pct",
      threshold: thresholds.moodysCfoToDebt,
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(scopeId, year).moodysCfoToDebt),
    },
    {
      label: "Moody's CFO pre-WC - dividends / debt",
      formula: "Moody's CFO pre-WC less common, preferred, and minority dividends, divided by Moody's adjusted debt.",
      type: "pct",
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(scopeId, year).moodysCfoLessDivToDebt),
    },
    {
      label: "Moody's CFO pre-WC + interest / interest",
      formula: "Moody's CFO pre-WC plus interest expense, divided by interest expense.",
      type: "turn",
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(scopeId, year).moodysInterestCoverage),
    },
  ];
}

function utilityAgencyRows(entityId) {
  const thresholds = utilityThresholds(entityId);
  return [
    {
      label: "S&P adjusted debt",
      formula: "Gross debt - hybrid equity credit - exclusions - accessible cash + lease + pension + ARO + other debt adjustments.",
      type: "money",
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(entityId, year).spAdjustedDebt),
    },
    {
      label: "S&P FFO / debt",
      formula: "S&P FFO proxy / S&P adjusted debt.",
      type: "pct",
      threshold: thresholds.spFfoToDebt,
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(entityId, year).spFfoToDebt),
    },
    {
      label: "S&P debt / EBITDA",
      formula: "S&P adjusted debt / EBITDA proxy.",
      type: "turn",
      threshold: thresholds.spDebtToEbitda,
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(entityId, year).spDebtToEbitda),
    },
    {
      label: "S&P FFO cash interest coverage",
      formula: "(S&P FFO proxy + cash interest) / cash interest.",
      type: "turn",
      threshold: thresholds.spFfoInterestCoverage,
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(entityId, year).spFfoInterestCoverage),
    },
    {
      label: "Moody's adjusted debt",
      formula: "Gross debt - Moody's exclusions - hybrid equity credit - accessible cash + pensions + leases + cap-int + other debt adjustments.",
      type: "money",
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(entityId, year).moodysAdjustedDebt),
    },
    {
      label: "Moody's CFO pre-WC / debt",
      formula: "CFO proxy + working-capital add-back + other CFO adjustments, divided by Moody's adjusted debt.",
      type: "pct",
      threshold: thresholds.moodysCfoToDebt,
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(entityId, year).moodysCfoToDebt),
    },
    {
      label: "Moody's CFO pre-WC - dividends / debt",
      formula: "Moody's CFO pre-WC less opco dividends to parent and preferred / minority dividends, divided by Moody's adjusted debt.",
      type: "pct",
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(entityId, year).moodysCfoLessDivToDebt),
    },
    {
      label: "Moody's CFO pre-WC + interest / interest",
      formula: "Moody's CFO pre-WC plus interest expense, divided by interest expense.",
      type: "turn",
      values: ENTITY_METRIC_YEARS.map((year) => computeAgencyMetrics(entityId, year).moodysInterestCoverage),
    },
  ];
}

function renderAgencyMetricTable(rows) {
  return `
    <div class="table-wrap">
      <table class="credit-table">
        <thead>
          <tr>
            <th>Metric</th>
            ${ENTITY_METRIC_YEARS.map((year) => `<th>${yearLabel(year)}</th>`).join("")}
          </tr>
        </thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td class="row-label">
                ${renderRowHeader(row.label, row.formula)}
              </td>
              ${row.values.map((value) => `<td class="readonly ${thresholdClass(value, row.threshold)}">${formatMetricValue(value, row.type)}</td>`).join("")}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderAgencyAdjustmentGroup(scopeId, label, agency, fields) {
  return `
    <div class="stack">
      <span class="panel-kicker">${label}</span>
      <div class="table-wrap">
        <table class="adjustment-table">
          <thead>
            <tr>
              <th>Adjustment</th>
              ${ENTITY_METRIC_YEARS.map((year) => `<th>${yearLabel(year)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${fields.map(([field, fieldLabel, tooltip]) => `
              <tr>
                <td class="row-label">
                  ${renderRowHeader(fieldLabel, tooltip)}
                </td>
                ${ENTITY_METRIC_YEARS.map((year) => renderScopedAdjustmentInput(scopeId, agency, field, year)).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderScopedAdjustmentInput(scopeId, agency, field, year) {
  const value = agencyValue(scopeId, agency, field, year);
  return `
    <td>
      <input
        class="value-input"
        type="number"
        step="0.1"
        value="${numericInputValue(value)}"
        data-action="adjustment"
        data-scope="${scopeId}"
        data-agency="${agency}"
        data-field="${field}"
        data-year="${year}"
      />
    </td>
  `;
}

function renderAgencySection(view, entityId) {
  const scopeId = agencyScopeIdForView(view, entityId);
  const rows = view === "opcos" ? utilityAgencyRows(entityId) : corporateAgencyRows(scopeId);
  const adjustmentTitle = view === "opcos" ? `${ENTITY_META[entityId].short} adjustment lines` : "Corporate adjustment lines";
  const showAdjustments = view !== "consolidated";

  return `
    <article class="panel">
      <div class="panel-head">
        <div>
          <h3>Credit Metrics</h3>
        </div>
      </div>
      ${showAdjustments ? `
        <details class="inline-adjustments">
          <summary class="inline-adjustments-summary">
            <div>
              <div class="panel-kicker">Adjustment Lines</div>
              <div class="row-title">${adjustmentTitle}</div>
            </div>
            <span class="flag">All years editable</span>
          </summary>
          <div class="inline-adjustments-body">
            <div class="muted">Use the shared rows first when the same debt-style adjustment should feed both S&amp;P and Moody's. Then use the agency-specific rows only for methodology differences.</div>
            <div class="stack">
              ${renderAgencyAdjustmentGroup(scopeId, "Shared", "shared", [
                ["cashOffset", "Accessible cash offset", "Subtract accessible cash or liquid investments from adjusted debt when you do not want ending cash to flow straight through."],
                ["leaseDebt", "Lease debt", "Common lease-related debt adjustment used in both S&P and Moody's adjusted debt."],
                ["pensionDebt", "Pension / OPEB debt", "Common pension and postretirement debt adjustment used in both S&P and Moody's adjusted debt."],
                ["otherDebt", "Other shared debt adjustments", "Common debt-style add-backs used in both S&P and Moody's adjusted debt."],
              ])}
              ${renderAgencyAdjustmentGroup(scopeId, "S&P", "sp", [
                ["aroDebt", "ARO / other debt-like items", "Asset-retirement obligations or similar debt-like liabilities."],
                ["otherDebtAdj", "S&P-only debt adjustments", "Debt adjustments that should affect S&P only."],
                ["otherFfoAdj", "Other FFO adjustments", "Cash tax, cap-int, and non-operating FFO adjustments."],
              ])}
              ${renderAgencyAdjustmentGroup(scopeId, "Moody's", "moodys", [
                ["finLeaseDebt", "Finance lease debt", "Finance lease debt capitalization or reclassification."],
                ["capIntDebt", "Capitalized interest debt", "Debt-like treatment of capitalized interest or similar items."],
                ["otherDebtAdj", "Moody's-only debt adjustments", "Debt adjustments that should affect Moody's only."],
                ["workingCapitalAdj", "Working capital add-back", "Add back working-capital movements to move from CFO proxy toward CFO pre-WC."],
                ["otherCfoAdj", "Other CFO adjustments", "Other Moody's numerator adjustments."],
                ["interestAdj", "Interest adjustment", "Used in Moody's interest coverage when reported interest differs from model cash interest."],
                ["preferredDividendsAdj", "Preferred dividends", "Additional preferred dividends to subtract in Moody's dividend-adjusted leverage."],
                ["minorityDividendsAdj", "Minority dividends", "Minority distributions to subtract in Moody's dividend-adjusted leverage."],
              ])}
            </div>
          </div>
        </details>
      ` : ""}
      <div class="stack">
        ${renderAgencyMetricTable(rows)}
      </div>
    </article>
  `;
}

function renderEntities() {
  const view = state.ui.entityView;
  const entityId = UTILITY_IDS.includes(state.ui.selectedEntity) ? state.ui.selectedEntity : UTILITY_IDS[0];
  const isHoldco = view === "holdco";
  const isConsolidated = view === "consolidated";
  const meta = isConsolidated
    ? {
        name: "Consolidated",
        kind: "consolidated",
        note: "Read-only aggregate view across holdco and utilities.",
      }
    : isHoldco
      ? ENTITY_META.holdco
      : ENTITY_META[entityId];
  const rows = isConsolidated ? consolidatedRows() : isHoldco ? holdcoRows() : utilityRows();

  return `
    <article class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-kicker">Editable Model Grid</div>
          <h2>${meta.name}</h2>
        </div>
        <span class="flag">${isConsolidated ? "Read-only aggregate" : meta.kind === "holdco" ? "Parent cash bridge" : "Rate-base-driven utility proxy"}</span>
      </div>
      <div class="entity-pills">
        <button class="entity-pill ${view === "consolidated" ? "active" : ""}" data-action="entity-view" data-view="consolidated">Consolidated</button>
        <button class="entity-pill ${view === "holdco" ? "active" : ""}" data-action="entity-view" data-view="holdco">Holdco</button>
        ${UTILITY_IDS.map((id) => `<button class="entity-pill ${view === "opcos" && entityId === id ? "active" : ""}" data-action="entity-view" data-view="opcos" data-entity="${id}">${ENTITY_META[id].short}</button>`).join("")}
      </div>
      <div class="table-wrap">
        <table class="model-table">
          <thead>
            <tr>
              <th>Line Item</th>
              ${YEARS.map((year) => `<th>${yearLabel(year)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${rows.map((row) => renderEntityRow(view, entityId, row)).join("")}
          </tbody>
        </table>
      </div>
    </article>

    ${renderAgencySection(view, entityId)}
  `;
}

function renderEntityRow(view, entityId, row) {
  const isHoldco = view === "holdco";
  const isConsolidated = view === "consolidated";
  const values = YEARS.map((year) => {
    if (isConsolidated) {
      const model = year <= ACTUAL_END_YEAR ? overviewYearValue(year) : computeConsolidatedYear(year);
      const value = model[row.key] ?? 0;
      return `<td class="readonly ${derivedCellClass(row.key, value)}">${formatMetricValue(value, row.type)}</td>`;
    }

    const model = isHoldco ? computeHoldcoYear(year) : computeUtilityYear(entityId, year);
    const source = isHoldco ? state.holdco : state.entities[entityId];
    if (row.type === "input") {
      const series = source[row.key];
      if (isActualYear(year)) {
        return `<td class="readonly locked-cell">${formatInputValue(getSeriesValue(series, year), row.format)}</td>`;
      }
      return renderInputCell({
        value: getSeriesValue(series, year),
        entityId,
        year,
        field: row.key,
        bucket: isHoldco ? "holdco" : "entity",
        format: row.format,
      });
    }
    return `<td class="readonly ${derivedCellClass(row.key, model[row.key])}">${formatDerivedValue(model[row.key], row.key)}</td>`;
  }).join("");

  return `
    <tr>
      <td class="row-label">
        ${renderRowHeader(row.label, row.formula)}
      </td>
      ${values}
    </tr>
  `;
}

function derivedCellClass(key, value) {
  if (["financingGap", "unallocatedIssuanceGap"].includes(key) && value > 0) {
    return "negative";
  }
  if (key === "endingCash" && value < 0) {
    return "negative";
  }
  if (key === "overfunding" && value > 0) {
    return "positive";
  }
  return "";
}

function formatInputValue(value, format) {
  return format === "pct" ? formatPct(value) : formatMoney(value);
}

function renderInputCell({ value, entityId, year, field, bucket, format }) {
  const shownValue = format === "pct" ? percentInputValue(value) : numericInputValue(value);
  return `
    <td>
      <input
        class="value-input"
        type="number"
        step="${format === "pct" ? "0.01" : "0.1"}"
        value="${shownValue}"
        data-action="input"
        data-bucket="${bucket}"
        data-entity="${entityId}"
        data-field="${field}"
        data-year="${year}"
        data-format="${format ?? "money"}"
      />
    </td>
  `;
}

function formatDerivedValue(value, key) {
  if (key.toLowerCase().includes("ratio")) return formatPct(value);
  if (
    key === "allowedRoe" ||
    key === "equityRatio" ||
    key === "debtRecoveryCost" ||
    key === "cashOpexMargin" ||
    key === "taxRate" ||
    key === "nonHybridDebtRate" ||
    key === "hybridDebtRate" ||
    key === "hybridSpEquityCreditPct" ||
    key === "hybridMoodysEquityCreditPct" ||
    key === "hybridMgmtEquityCreditPct"
  ) {
    return formatPct(value);
  }
  return formatMoney(value);
}

function renderDebt() {
  const filter = state.ui.debtFilter;
  const maturitySummary = DEBT_YEARS.map((targetYear) => {
    const amount = state.debtInstruments.reduce((sum, item) => {
      if (item.maturityYear !== targetYear) return sum;
      return sum + getDebtBeginningBalance(item, targetYear);
    }, 0);
    return `<span class="maturity-chip">${targetYear}: ${formatMoney(amount)}</span>`;
  }).join("");

  const displayed = state.debtInstruments.filter((item) => filter === "all" || item.entity === filter);
  const totalDebt = computeConsolidatedYear(ACTUAL_END_YEAR).grossDebt;
  const holdcoDebt = aggregateEntityDebt("holdco", ACTUAL_END_YEAR).ending;
  const securitization = computeConsolidatedYear(ACTUAL_END_YEAR).securitization;

  return `
    <div class="card-grid">
      ${renderStatCard("2025A total debt", formatMoney(totalDebt), "All seeded instruments at 12/31/2025.")}
      ${renderStatCard("2025A holdco debt", formatMoney(holdcoDebt), "Parent-only instruments.")}
      ${renderStatCard("2025A securitization debt", formatMoney(securitization), "Excluded from management and Moody's adjusted debt by default.")}
      ${renderStatCard("2026 maturities", formatMoney(DEBT_YEARS.reduce((sum, targetYear) => targetYear === 2026 ? state.debtInstruments.reduce((acc, item) => acc + (item.maturityYear === targetYear ? getDebtBeginningBalance(item, targetYear) : 0), 0) : sum, 0)), "Year-one refi wall.")}
    </div>

    <article class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-kicker">Debt By Instrument</div>
          <h2>Stack and maturity runway</h2>
        </div>
        <div class="inline-actions">
          <select class="debt-select" data-action="debt-filter">
            <option value="all" ${filter === "all" ? "selected" : ""}>All entities</option>
            ${ALL_ENTITY_IDS.map((id) => `<option value="${id}" ${filter === id ? "selected" : ""}>${ENTITY_META[id].name}</option>`).join("")}
          </select>
        </div>
      </div>
      <div class="muted">Exact instrument seeding starts at 2025A. The operating pages hold the historical context, while the debt stack stays focused on the 2025 actual stack plus three forecast years.</div>
      <div class="muted">${maturitySummary}</div>
      <div class="table-wrap">
        <table class="debt-table">
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Entity</th>
              <th>Type</th>
              <th>Coupon</th>
              <th>S&P eq.</th>
              <th>Moody's eq.</th>
              <th>Mgmt eq.</th>
              <th>S&P excl.</th>
              <th>Moody's excl.</th>
              <th>Mgmt excl.</th>
              <th>Issue</th>
              <th>Maturity</th>
              ${DEBT_YEARS.map((rowYear) => `<th>${yearLabel(rowYear)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${displayed.map((item) => renderDebtRow(item)).join("")}
          </tbody>
        </table>
      </div>
    </article>

    <article class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-kicker">Issuance Summary</div>
          <h3>Required vs allocated issuance</h3>
        </div>
      </div>
      <div class="muted">This summary separates scheduled maturities from analyst-allocated non-hybrid and hybrid issuance. Positive gaps mean the funding plan is still underallocated.</div>
      <div class="table-wrap">
        <table class="credit-table">
          <thead>
            <tr>
              <th>Summary line</th>
              ${DEBT_YEARS.map((rowYear) => `<th>${yearLabel(rowYear)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${renderDebtSummaryRows(filter)}
          </tbody>
        </table>
      </div>
    </article>

    <article class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-kicker">Manual Future Issuance</div>
          <h3>Add a projected debt instrument</h3>
        </div>
      </div>
      <div class="mini-grid">
        ${renderDraftInput("entity", "Entity", "select")}
        ${renderDraftInput("type", "Type", "type-select")}
        ${renderDraftInput("label", "Label", "text")}
        ${renderDraftInput("coupon", "Coupon %", "pct")}
        ${renderDraftInput("principal", "Principal", "money")}
        ${renderDraftInput("issueYear", "Issue year", "year")}
        ${renderDraftInput("maturityYear", "Maturity year", "year")}
      </div>
      <div class="inline-actions">
        <button class="accent" data-action="add-debt">Add Instrument</button>
      </div>
      <div class="footer-note">
        New projected debt shows up immediately in the schedule, interest build, maturities, and agency-adjusted ratios.
      </div>
    </article>
  `;
}

function renderDebtSummaryRows(filter) {
  const scopeIds = filter === "all" ? ["consolidated", ...ALL_ENTITY_IDS] : [filter];
  return scopeIds.map((scopeId) => {
    const label = scopeId === "consolidated" ? "Consolidated" : ENTITY_META[scopeId].name;
    const modelForYear = (year) => {
      if (scopeId === "consolidated") return computeConsolidatedYear(year);
      if (scopeId === "holdco") return computeHoldcoYear(year);
      return computeUtilityYear(scopeId, year);
    };

    const lines = [
      ["Maturities due", "maturitiesDue"],
      ["Cash paydown", "cashPaydown"],
      ["Refi issuance required", "refiIssuanceRequired"],
      ["Growth issuance required", "growthIssuanceRequired"],
      ["Total issuance required", "totalIssuanceRequired"],
      ["Allocated non-hybrid issuance", "allocatedNonHybridIssuance"],
      ["Allocated hybrid issuance", "allocatedHybridIssuance"],
      ["Total allocated issuance", "totalAllocatedIssuance"],
      ["Unallocated issuance gap", "unallocatedIssuanceGap"],
      ["Overfunding / excess issuance", "overfunding"],
      ["Ending debt", "debtEnd"],
    ];

    return lines.map(([lineLabel, key]) => `
      <tr>
        <td class="row-label">${label} ${lineLabel}</td>
        ${DEBT_YEARS.map((year) => {
          const value = modelForYear(year)[key] ?? 0;
          return `<td class="readonly ${derivedCellClass(key, value)}">${formatMoney(value)}</td>`;
        }).join("")}
      </tr>
    `).join("");
  }).join("");
}

function renderDebtRow(item) {
  return `
    <tr>
      <td class="row-label">
        ${renderRowHeader(item.label, item.existing ? "Seeded from the 2025A debt note." : "Analyst-added projected debt instrument.")}
      </td>
      <td>${ENTITY_META[item.entity].short}</td>
      <td>${typeLabel(item.type)}</td>
      <td>${formatPct(item.coupon)}</td>
      <td>${renderDebtTreatmentInput(item, "spEquityCreditPct", "pct")}</td>
      <td>${renderDebtTreatmentInput(item, "moodysEquityCreditPct", "pct")}</td>
      <td>${renderDebtTreatmentInput(item, "mgmtEquityCreditPct", "pct")}</td>
      <td>${renderDebtTreatmentInput(item, "spExclude", "bool")}</td>
      <td>${renderDebtTreatmentInput(item, "moodysExclude", "bool")}</td>
      <td>${renderDebtTreatmentInput(item, "mgmtExclude", "bool")}</td>
      <td>${item.existing ? "Pre-2026" : item.issueYear}</td>
      <td>${item.maturityYear}</td>
      ${DEBT_YEARS.map((year) => `<td class="readonly">${formatMoney(getDebtYearEndBalance(item, year))}</td>`).join("")}
    </tr>
  `;
}

function renderDebtTreatmentInput(item, field, kind) {
  if (kind === "bool") {
    return `
      <label class="toggle-cell">
        <input
          type="checkbox"
          ${item[field] ? "checked" : ""}
          data-action="debt-attr"
          data-id="${item.id}"
          data-field="${field}"
          data-kind="bool"
        />
      </label>
    `;
  }

  return `
    <input
      class="debt-treatment-input"
      type="number"
      step="1"
      min="0"
      max="100"
      value="${formatNumber((item[field] || 0) * 100, 0)}"
      data-action="debt-attr"
      data-id="${item.id}"
      data-field="${field}"
      data-kind="pct"
    />
  `;
}

function renderDraftInput(field, label, kind) {
  const draft = state.ui.newDebt;
  if (kind === "select") {
    return `
      <label class="stack">
        <span class="panel-kicker">${label}</span>
        <select class="debt-select" data-action="draft" data-field="${field}">
          ${ALL_ENTITY_IDS.map((id) => `<option value="${id}" ${draft[field] === id ? "selected" : ""}>${ENTITY_META[id].name}</option>`).join("")}
        </select>
      </label>
    `;
  }

  if (kind === "type-select") {
    return `
      <label class="stack">
        <span class="panel-kicker">${label}</span>
        <select class="debt-select" data-action="draft" data-field="${field}">
          ${DEBT_TYPES.map((item) => `<option value="${item.value}" ${draft[field] === item.value ? "selected" : ""}>${item.label}</option>`).join("")}
        </select>
      </label>
    `;
  }

  const displayValue =
    kind === "pct"
      ? percentInputValue(draft[field])
      : kind === "year"
        ? String(draft[field] ?? "")
        : String(draft[field] ?? "");

  return `
    <label class="stack">
      <span class="panel-kicker">${label}</span>
      <input
        class="tiny-input"
        type="${kind === "text" ? "text" : "number"}"
        step="${kind === "pct" ? "0.01" : "0.1"}"
        value="${displayValue}"
        data-action="draft"
        data-field="${field}"
        data-format="${kind}"
      />
    </label>
  `;
}

function renderSources() {
  return `
    <article class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-kicker">Primary Sources</div>
          <h2>Links used to seed the model</h2>
        </div>
      </div>
      <div class="stack">
        ${renderSourceCard(
          "Entergy 2025 Form 10-K",
          "Filed February 19, 2026",
          "Used for year-end 2025 debt instruments and 2025 entity financial seeds.",
          "https://d18rn0p25nwr6d.cloudfront.net/CIK-0000065984/ef18fbac-b98e-4f6d-849e-cb66d96792fb.pdf"
        )}
        ${renderSourceCard(
          "Entergy fourth-quarter 2024 earnings release with financials",
          "Dated February 13, 2025",
          "Used for 2023A and 2024A consolidated actuals, debt, cash, capex, and management credit ratios.",
          "https://s201.q4cdn.com/714390239/files/doc_financials/2024/q4/4Q24-Earnings-Release.pdf"
        )}
        ${renderSourceCard(
          "Entergy fourth-quarter 2025 earnings release with financials",
          "Dated February 12, 2026",
          "Used for 2025A consolidated actuals and management credit ratios.",
          "https://s201.q4cdn.com/714390239/files/doc_financials/2025/q4/4Q25-Earnings-Release-w-financials.pdf"
        )}
        ${renderSourceCard(
          "Entergy fourth-quarter 2025 presentation",
          "Dated February 12, 2026",
          "Used for current-in-rates rate base, ROE, equity ratio, and management credit guardrails.",
          "https://s201.q4cdn.com/714390239/files/doc_financials/2025/q4/updated/4Q25-Presentation.pdf"
        )}
        ${renderSourceCard(
          "Exelon public utility credit metric definitions",
          "Filed May 1, 2025",
          "Used as a public company reference for S&P and Moody's utility credit ratio framing.",
          "https://www.sec.gov/Archives/edgar/data/1109357/000110935725000110/exc-20250501ex992.htm"
        )}
        ${renderSourceCard(
          "Fitch corporate rating criteria",
          "Published December 6, 2024",
          "Used for the public FFO adjusted leverage framework.",
          "https://assets.fitchratings.com/downloadFile?reportType=report&sfReport=false&slug=corporate-finance%2Fcorporate-rating-criteria-06-12-2024"
        )}
        ${renderSourceCard(
          "Public Moody's methodology copy",
          "Illinois Commerce Commission docket copy",
          "Used for CFO pre-WC / debt ratio framing and utility thresholds.",
          "https://icc.illinois.gov/docket/P2011-0282/documents/165516/files/292059.pdf"
        )}
        ${renderSourceCard(
          "Local S&P and Moody's Entergy reports",
          "Provided in the workspace",
          "Used to reframe the model around stand-alone utility S&P metrics and Moody's key-indicator workbook treatment for Entergy Corp, Entergy Louisiana, and Entergy Texas."
        )}
        ${renderSourceCard(
          "Local Moody's key indicator workbooks",
          "Provided in the workspace",
          "Used to mirror the workbook-style numerator and denominator build: working-capital add-backs, dividends, interest coverage, pensions, leases, cap-int, hybrids, and securitization."
        )}
      </div>
    </article>
  `;
}

function renderSourceCard(title, date, body, href) {
  return `
    <article class="source-card">
      <div class="row-title">${href ? `<a href="${href}" target="_blank" rel="noreferrer">${title}</a>` : title}</div>
      <div class="source-date">${date}</div>
      <div class="muted">${body}</div>
    </article>
  `;
}

function typeLabel(type) {
  return DEBT_TYPES.find((item) => item.value === type)?.label ?? type;
}

function formatMetricValue(value, type) {
  if (type === "pct") return formatPct(value);
  if (type === "turn") return formatTurn(value);
  return formatMoney(value);
}

function safeDivide(a, b) {
  if (!b) return 0;
  return a / b;
}

function handleInputChange(event) {
  const target = event.target;
  const action = target.dataset.action;

  if (action === "debt-filter") {
    state.ui.debtFilter = target.value;
    render();
    return;
  }

  if (action === "input") {
    const bucket = target.dataset.bucket;
    const entityId = target.dataset.entity;
    const field = target.dataset.field;
    const year = Number(target.dataset.year);
    const format = target.dataset.format;
    const raw = Number(target.value || 0);
    const value = format === "pct" ? raw / 100 : raw;
    const parent = bucket === "holdco" ? state.holdco : state.entities[entityId];
    parent[field][year] = value;
    saveState();
    render();
    return;
  }

  if (action === "adjustment") {
    const scopeId = target.dataset.scope || "consolidated";
    const agency = target.dataset.agency;
    const field = target.dataset.field;
    const year = Number(target.dataset.year);
    const raw = Number(target.value || 0);
    const bucket = state.agencyAdjustments[scopeId];
    if (agency === "shared") {
      bucket.shared[field][year] = raw;
    } else {
      bucket[agency][field][year] = raw;
    }
    saveState();
    render();
    return;
  }

  if (action === "setting") {
    const field = target.dataset.field;
    state.settings[field] = target.value;
    saveState();
    return;
  }

  if (action === "overview-entry") {
    const kind = target.dataset.kind;
    const id = target.dataset.id;
    const field = target.dataset.field;
    const items = state.overview[kind];
    const entry = items.find((item) => item.id === id);
    if (!entry) return;
    entry[field] = target.value;
    saveState();
    return;
  }

  if (action === "draft") {
    const field = target.dataset.field;
    const format = target.dataset.format;
    if (format === "pct") {
      state.ui.newDebt[field] = Number(target.value || 0) / 100;
    } else if (format === "money" || format === "year") {
      state.ui.newDebt[field] = Number(target.value || 0);
    } else {
      state.ui.newDebt[field] = target.value;
    }
    saveState();
    return;
  }

  if (action === "debt-attr") {
    const item = state.debtInstruments.find((entry) => entry.id === target.dataset.id);
    if (!item) return;
    const field = target.dataset.field;
    if (target.dataset.kind === "bool") {
      item[field] = Boolean(target.checked);
    } else {
      item[field] = Number(target.value || 0) / 100;
    }
    saveState();
    render();
    return;
  }
}

function handleClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;

  const action = target.dataset.action;

  if (action === "tab") {
    state.ui.tab = target.dataset.tab;
    render();
    return;
  }

  if (action === "overview-tab") {
    state.ui.overviewTab = target.dataset.view;
    render();
    return;
  }

  if (action === "entity") {
    state.ui.selectedEntity = target.dataset.entity;
    state.ui.entityView = "opcos";
    render();
    return;
  }

  if (action === "entity-view") {
    state.ui.entityView = target.dataset.view;
    if (target.dataset.entity && UTILITY_IDS.includes(target.dataset.entity)) {
      state.ui.selectedEntity = target.dataset.entity;
    }
    if (state.ui.entityView === "opcos" && !UTILITY_IDS.includes(state.ui.selectedEntity)) {
      state.ui.selectedEntity = UTILITY_IDS[0];
    }
    render();
    return;
  }

  if (action === "download-json") {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "utility-credit-template.json";
    link.click();
    URL.revokeObjectURL(url);
    return;
  }

  if (action === "reset-model") {
    const confirmed = window.confirm("Reset the model to the seeded default assumptions?");
    if (!confirmed) return;
    state = normalizeState(structuredClone(DEFAULT_STATE));
    saveState();
    render();
    return;
  }

  if (action === "add-debt") {
    const draft = state.ui.newDebt;
    if (!draft.label || !draft.entity || !draft.type || !draft.issueYear || !draft.maturityYear || !draft.principal) {
      window.alert("Complete the projected debt fields before adding the instrument.");
      return;
    }

    state.debtInstruments.push(
      debtSeed(draft.entity, draft.label, draft.type, draft.coupon, draft.principal, draft.maturityYear, {
        issueYear: draft.issueYear,
        existing: false,
        id: `${draft.entity}-${slugify(draft.label)}-${Date.now()}`,
      })
    );
    saveState();
    render();
    return;
  }

  if (action === "add-overview-entry") {
    const kind = target.dataset.kind;
    const today = new Date().toISOString().slice(0, 10);
    state.overview[kind].unshift(kind === "guidance" ? guidanceEntry(today) : datedEntry(today));
    saveState();
    render();
    return;
  }

  if (action === "remove-overview-entry") {
    const kind = target.dataset.kind;
    const id = target.dataset.id;
    state.overview[kind] = state.overview[kind].filter((item) => item.id !== id);
    saveState();
    render();
  }
}

document.addEventListener("change", handleInputChange);
document.addEventListener("click", handleClick);
render();
