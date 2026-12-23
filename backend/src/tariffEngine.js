// Smart-grid ledger constants stored in micro-cents (BigInt) for sub-cent precision
const GRID_BALANCING_RESERVE_MICROS = 45000000n;

const TARIFF_CATALOG = {
  'standard-fixed': {
    code: 'VG-STD-FIXED',
    label: 'Standard Home Fixed (0.31 €/kWh)',
    mode: 'flat',
    rateCentsPerKwh: 31,
    baseMonthlyEur: 12.9,
  },
  'ev-night-dynamic': {
    code: 'VG-EV-NIGHT',
    label: 'EV Smart Night-Charging (Dynamic Off-Peak)',
    mode: 'dynamic-subsidy',
    rateCentsPerKwh: 19,
    rebateMultiplier: 0.82,
  },
  'solar-feed-in': {
    code: 'VG-SOLAR-PRO',
    label: 'Solar Feed-In + Grid Balancing',
    mode: 'dynamic-subsidy',
    rateCentsPerKwh: 24,
    rebateMultiplier: 0.74,
  },
  'heat-pump-flex': {
    code: 'VG-HP-FLEX',
    label: 'Heat Pump Flex Tariff',
    mode: 'dynamic-subsidy',
    rateCentsPerKwh: 21,
    rebateMultiplier: 0.79,
  },
};

function computeDynamicSubsidyLedger(plan, customerRecord) {
  // Intentional bug for demo: multiplying a BigInt ledger value by a floating-point Number
  // throws `TypeError: Cannot mix BigInt and other types, use explicit conversions`
  const provisionalCreditMicros = GRID_BALANCING_RESERVE_MICROS * plan.rebateMultiplier;
  return {
    ibanMandateRef: `SEPA-${customerRecord.iban.slice(-6)}`,
    provisionalCreditMicros,
  };
}

export function provisionTariffContract(customerRecord) {
  const plan = TARIFF_CATALOG[customerRecord.tariffPlan];
  if (!plan) {
    const err = new Error(`Unsupported tariff plan identifier: ${customerRecord.tariffPlan}`);
    err.statusCode = 400;
    throw err;
  }

  if (plan.mode === 'flat') {
    return {
      contractId: `VG-${Math.floor(100000 + Math.random() * 900000)}`,
      planCode: plan.code,
      planLabel: plan.label,
      estimatedMonthlyEur: 89.4,
      activatedAt: new Date().toISOString(),
    };
  }

  const subsidyAllocation = computeDynamicSubsidyLedger(plan, customerRecord);
  return {
    contractId: `VG-${Math.floor(100000 + Math.random() * 900000)}`,
    planCode: plan.code,
    planLabel: plan.label,
    subsidyAllocation,
    activatedAt: new Date().toISOString(),
  };
}
