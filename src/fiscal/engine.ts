import {
  BENEFITS_LIMITS_2027,
  CEUTA_MELILLA_EMPRESA_BONIFICACION_2027,
  CEUTA_MELILLA_PLUS_RESIDENCIA_PRIVADO_RATE,
  COMPLEMENTO_DESTINO_2027,
  DEDUCCION_SMI_2027,
  EMPLOYER_ATEP_SECTORS,
  ESCALA_ESTATAL_2027,
  ESCALA_RETENCIONES_AEAT_2027,
  FUNCIONARIOS_CUOTAS,
  FUNCIONARIOS_SUBGRUPOS_2027,
  INDEMNIZACION_RESIDENCIA_2027,
  LIMITES_RETENCION_ART81,
  MINIMOS_ESTATALES_2027,
  NAVARRA_2027,
  PAIS_VASCO_2027,
  REGION_ORDER,
  REGIONS_2027,
  REDUCCION_TRABAJO_ART20,
  SEGURIDAD_SOCIAL_2027,
} from './data2027';
import type {
  BenefitItemSummary,
  BenefitsAndExtrasInput,
  BenefitsBreakdown,
  BracketBreakdownRow,
  CivilServantGrossBreakdown,
  CivilServantInput,
  CombinedBracketRow,
  IrpfBreakdown,
  PayrollInput,
  PayrollResult,
  RegionalMinimums,
  RegionComparisonItem,
  RegionFiscalData,
  RegionId,
  ResidencyIslandZone,
  SocialSecurityBreakdown,
  TaxBracket,
} from './types';

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function createDefaultBenefitsInput(): BenefitsAndExtrasInput {
  return {
    flexMode: 'salary_sacrifice',
    mealVoucherAnnual: 0,
    mealVoucherWorkDays: 220,
    transportCardAnnual: 0,
    childcareVoucherAnnual: 0,
    healthInsuranceAnnual: 0,
    healthInsuranceInsuredCount: 1,
    healthInsuranceDisabledCount: 0,
    trainingAnnual: 0,
    companySharesAnnual: 0,

    bonusAnnual: 0,
    bonusIsMultiYear: false,
    teleworkAllowanceAnnual: 0,
    giftsAnnual: 0,
    giftsTaxPaidByCompany: true,

    mileageKmAnnual: 0,
    mileageRatePerKm: 0.26,
    perDiemDaysNoOvernight: 0,
    perDiemPaidNoOvernight: 26.67,
    perDiemDaysOvernight: 0,
    perDiemPaidOvernight: 53.34,
    perDiemAbroad: false,
  };
}

export function createDefaultPayrollInput(): PayrollInput {
  return {
    mode: 'cuenta_ajena',
    direction: 'bruto_a_neto',
    grossAnnual: 35000,
    targetNet: 2200,
    targetNetPeriod: 'monthly',
    payFrequency: 12,
    contractType: 'indefinido',
    isPartTime: false,
    employerSector: 'oficinas',

    regionId: 'madrid',
    applyCeutaMelilla60: true,
    applyCeutaMelillaPrivatePlus25: false,
    applyCeutaMelillaEmployerBonus75: false,
    applyLaPalma60: false,

    ageBracket: 'under65',
    familySituation: 'soltero_sin_hijos',
    tributacionConjunta: false,
    numChildren: 0,
    childrenUnder3: 0,
    childrenExclusive: false,
    childrenDisability33: 0,
    childrenDisability65: 0,
    ascendants65to74: 0,
    ascendants75plus: 0,
    taxpayerDisability: 'none',
    geographicMobility: false,
    unionDuesAnnual: 0,
    spousalAlimonyAnnual: 0,
    childAlimonyAnnual: 0,

    useAeatWithholdingForMonthly: false,

    civilServant: {
      subgroup: 'A1',
      trienios: 2,
      nivelDestino: 26,
      complementoEspecificoMensual: 680,
      especificoEnPagaExtra: true,
      productividadMensual: 0,
      autoIndemnizacionResidencia: true,
      residencyIslandZone: 'capitalinas',
      indemnizacionResidenciaMensual: 0,
      regime: 'rgss_muface',
      aplicarCoeficienteReductorIT: false,
    },
    benefits: createDefaultBenefitsInput(),
  };
}

/**
 * Evalúa con exactitud legal (art. 42 LIRPF, art. 9 RIRPF, art. 147 LGSS, art. 18.2 LIRPF)
 * la retribución flexible, bonus, dietas, kilometraje, teletrabajo y regalos de empresa.
 */
export function evaluateBenefitsAndExtras(
  baseGrossAnnual: number,
  b: BenefitsAndExtrasInput
): Omit<BenefitsBreakdown, 'flexIrpfSavingsAnnual' | 'flexIrpfSavingsMonthly' | 'bonusNetEstimated' | 'giftsIngresoACuentaEmpresa'> {
  const lim = BENEFITS_LIMITS_2027;
  const items: BenefitItemSummary[] = [];

  // 1. Retribución flexible (art. 42 LIRPF)
  const meal = Math.max(0, b.mealVoucherAnnual);
  const mealDays = Math.max(0, Math.min(260, Math.round(b.mealVoucherWorkDays || 220)));
  const mealMaxExempt = round2(mealDays * lim.mealVoucherMaxPerDay);
  const mealExempt = Math.min(meal, mealMaxExempt);

  if (meal > 0) {
    items.push({
      id: 'meal',
      label: 'Tarjeta / Ticket Comida',
      totalAnnual: round2(meal),
      exemptIrpf: round2(mealExempt),
      taxableIrpf: round2(meal - mealExempt),
      exemptSS: false,
      legalLimitLabel: `Hasta 11 €/día (${mealDays} días = ${mealMaxExempt.toLocaleString('es-ES')} €/año)`,
      note: 'Exento de IRPF hasta 11 €/día laborable, pero sí cotiza a la Seguridad Social.',
    });
  }

  const transport = Math.max(0, b.transportCardAnnual);
  const transportExempt = Math.min(transport, lim.transportCardMaxAnnual);
  if (transport > 0) {
    items.push({
      id: 'transport',
      label: 'Tarjeta Transporte Público',
      totalAnnual: round2(transport),
      exemptIrpf: round2(transportExempt),
      taxableIrpf: round2(transport - transportExempt),
      exemptSS: false,
      legalLimitLabel: 'Hasta 1.500 €/año (125 €/mes)',
      note: 'Exento de IRPF hasta 1.500 €/año para transporte colectivo. Sí cotiza en Seguridad Social.',
    });
  }

  const childcare = Math.max(0, b.childcareVoucherAnnual);
  if (childcare > 0) {
    items.push({
      id: 'childcare',
      label: 'Cheque Guardería (0–3 años)',
      totalAnnual: round2(childcare),
      exemptIrpf: round2(childcare),
      taxableIrpf: 0,
      exemptSS: false,
      legalLimitLabel: '100 % exento sin límite anual',
      note: 'Totalmente exento de IRPF para hijos de 0 a 3 años. Sí cotiza a la Seguridad Social.',
    });
  }

  const health = Math.max(0, b.healthInsuranceAnnual);
  const totalInsured = Math.max(1, Math.floor(b.healthInsuranceInsuredCount || 1));
  const disabledInsured = Math.min(totalInsured, Math.max(0, Math.floor(b.healthInsuranceDisabledCount || 0)));
  const normalInsured = totalInsured - disabledInsured;
  const healthLimit =
    normalInsured * lim.healthInsuranceMaxPerPerson +
    disabledInsured * lim.healthInsuranceMaxDisabled;
  const healthExempt = Math.min(health, healthLimit);
  if (health > 0) {
    items.push({
      id: 'health',
      label: `Seguro Médico Privado (${totalInsured} pers.)`,
      totalAnnual: round2(health),
      exemptIrpf: round2(healthExempt),
      taxableIrpf: round2(health - healthExempt),
      exemptSS: false,
      legalLimitLabel: `500 €/pers. (1.500 € si discap.) → límite ${healthLimit.toLocaleString('es-ES')} €`,
      note: 'Exento de IRPF para trabajador, cónyuge e hijos hasta el tope. Sí cotiza en Seguridad Social.',
    });
  }

  const training = Math.max(0, b.trainingAnnual);
  if (training > 0) {
    items.push({
      id: 'training',
      label: 'Formación vinculada al puesto',
      totalAnnual: round2(training),
      exemptIrpf: round2(training),
      taxableIrpf: 0,
      exemptSS: true,
      legalLimitLabel: '100 % exento de IRPF y de Seg. Social',
      note: 'La formación exigida para el puesto está exenta tanto de IRPF como de cotización a la Seguridad Social.',
    });
  }

  const shares = Math.max(0, b.companySharesAnnual);
  const sharesExempt = Math.min(shares, lim.companySharesMaxAnnual);
  if (shares > 0) {
    items.push({
      id: 'shares',
      label: 'Acciones de la empresa',
      totalAnnual: round2(shares),
      exemptIrpf: round2(sharesExempt),
      taxableIrpf: round2(shares - sharesExempt),
      exemptSS: false,
      legalLimitLabel: 'Hasta 12.000 €/año (mantener 3 años)',
      note: 'Exento de IRPF hasta 12.000 €/año si se ofrece a toda la plantilla y se mantiene 3 años.',
    });
  }

  // Totales de retribución flexible
  const totalFlexAnnual = round2(meal + transport + childcare + health + training + shares);
  const flexArt423Total = round2(meal + transport + childcare + health + shares);
  const flexArt423ExemptRaw = round2(mealExempt + transportExempt + childcare + healthExempt + sharesExempt);

  // Tope legal art. 26.1 ET en sustitución salarial: máx. 30 % del bruto y dejando >= SMI (18.004 €) en dinero
  const maxAllowedSacrificeAnnual = round2(
    Math.max(
      0,
      Math.min(
        baseGrossAnnual * lim.maxSacrificePctOfGross,
        Math.max(0, baseGrossAnnual - lim.minCashSalaryAfterSacrifice)
      )
    )
  );

  const flexExceeds30PctOrSmiCap =
    b.flexMode === 'salary_sacrifice' && flexArt423Total > maxAllowedSacrificeAnnual + 0.01;

  // En sustitución salarial, la exención efectiva en especie (art. 42.3) no puede superar el tope del 30 % / SMI
  const effectiveArt423Exempt =
    b.flexMode === 'salary_sacrifice'
      ? Math.min(flexArt423ExemptRaw, maxAllowedSacrificeAnnual)
      : flexArt423ExemptRaw;

  const flexExemptIrpfAnnual = round2(effectiveArt423Exempt + training);
  const flexTaxableIrpfAnnual = round2(Math.max(0, totalFlexAnnual - flexExemptIrpfAnnual));

  // 2. Extras adicionales (Bonus, Teletrabajo, Regalos)
  const bonusAnnual = round2(Math.max(0, b.bonusAnnual));
  const bonusReduction30Art18 =
    b.bonusIsMultiYear && bonusAnnual > 0
      ? round2(Math.min(bonusAnnual, lim.multiYearBonusMaxBase) * lim.multiYearBonusReductionRate)
      : 0;
  const bonusTaxableForIrpf = round2(bonusAnnual - bonusReduction30Art18);
  if (bonusAnnual > 0) {
    items.push({
      id: 'bonus',
      label: b.bonusIsMultiYear ? 'Bonus plurianual (> 2 años)' : 'Bonus / Variable anual',
      totalAnnual: bonusAnnual,
      exemptIrpf: bonusReduction30Art18,
      taxableIrpf: bonusTaxableForIrpf,
      exemptSS: false,
      legalLimitLabel: b.bonusIsMultiYear
        ? 'Reducción 30 % en IRPF (art. 18.2 LIRPF)'
        : 'Tributa 100 % al tipo marginal y cotiza SS',
      note: b.bonusIsMultiYear
        ? 'Al generarse en más de 2 años y cobrarse de una vez, el 30 % queda libre de IRPF (límite 300.000 €).'
        : 'Suma directamente sobre tu base: tributa en tu tramo más alto de IRPF y cotiza SS hasta el tope máximo.',
    });
  }

  const teleworkAnnual = round2(Math.max(0, b.teleworkAllowanceAnnual));
  if (teleworkAnnual > 0) {
    items.push({
      id: 'telework',
      label: 'Plus de Teletrabajo',
      totalAnnual: teleworkAnnual,
      exemptIrpf: 0,
      taxableIrpf: teleworkAnnual,
      exemptSS: false,
      legalLimitLabel: 'Sin exención general (salvo gasto justificado con factura)',
      note: 'Las cantidades fijas mensuales por teletrabajo tributan en IRPF y cotizan a la Seguridad Social.',
    });
  }

  const giftsAnnual = round2(Math.max(0, b.giftsAnnual));
  if (giftsAnnual > 0) {
    items.push({
      id: 'gifts',
      label: 'Regalos cumpleaños / Cesta Navidad / Cheques regalo',
      totalAnnual: giftsAnnual,
      exemptIrpf: 0,
      taxableIrpf: giftsAnnual,
      exemptSS: false,
      legalLimitLabel: 'Sin mínimo exento en España (art. 42 LIRPF)',
      note: b.giftsTaxPaidByCompany
        ? 'NO están exentos: son retribución en especie. Tributan en IRPF y cotizan SS (la empresa asume el ingreso a cuenta).'
        : 'NO están exentos: tributan en IRPF y cotizan SS (el impuesto se descuenta de tu nómina).',
    });
  }

  // 3. Kilometraje y Dietas (Art. 9 RIRPF — Exentos de IRPF y de Seguridad Social hasta tope legal)
  const km = Math.max(0, b.mileageKmAnnual);
  const kmRate = Math.max(0, b.mileageRatePerKm);
  const mileageTotalAnnual = round2(km * kmRate);
  const mileageExemptAnnual = round2(km * Math.min(kmRate, lim.mileageExemptPerKm));
  const mileageTaxableAnnual = round2(Math.max(0, mileageTotalAnnual - mileageExemptAnnual));
  if (mileageTotalAnnual > 0) {
    items.push({
      id: 'mileage',
      label: `Kilometraje (${km.toLocaleString('es-ES')} km a ${kmRate.toFixed(2)} €/km)`,
      totalAnnual: mileageTotalAnnual,
      exemptIrpf: mileageExemptAnnual,
      taxableIrpf: mileageTaxableAnnual,
      exemptSS: mileageTaxableAnnual === 0,
      legalLimitLabel: 'Exento de IRPF y SS hasta 0,26 €/km',
      note:
        mileageTaxableAnnual > 0
          ? `Exento hasta 0,26 €/km; el exceso (${mileageTaxableAnnual.toFixed(2)} €) tributa y cotiza.`
          : '100 % libre de IRPF y de Seguridad Social (entra íntegro en tu cuenta).',
    });
  }

  const daysNoOver = Math.max(0, Math.floor(b.perDiemDaysNoOvernight));
  const daysOver = Math.max(0, Math.floor(b.perDiemDaysOvernight));
  const maxNoOver = b.perDiemAbroad ? lim.perDiemAbroadNoOvernight : lim.perDiemSpainNoOvernight;
  const maxOver = b.perDiemAbroad ? lim.perDiemAbroadOvernight : lim.perDiemSpainOvernight;
  const paidNoOver = Math.max(0, b.perDiemPaidNoOvernight);
  const paidOver = Math.max(0, b.perDiemPaidOvernight);

  const perDiemTotalAnnual = round2(daysNoOver * paidNoOver + daysOver * paidOver);
  const perDiemExemptAnnual = round2(
    daysNoOver * Math.min(paidNoOver, maxNoOver) + daysOver * Math.min(paidOver, maxOver)
  );
  const perDiemTaxableAnnual = round2(Math.max(0, perDiemTotalAnnual - perDiemExemptAnnual));

  if (perDiemTotalAnnual > 0) {
    items.push({
      id: 'per_diem',
      label: `Dietas de viaje (${daysNoOver + daysOver} días · ${b.perDiemAbroad ? 'Extranjero' : 'España'})`,
      totalAnnual: perDiemTotalAnnual,
      exemptIrpf: perDiemExemptAnnual,
      taxableIrpf: perDiemTaxableAnnual,
      exemptSS: perDiemTaxableAnnual === 0,
      legalLimitLabel: `Exento IRPF y SS: ${maxNoOver.toFixed(2)} € sin / ${maxOver.toFixed(2)} € con pernocta`,
      note:
        perDiemTaxableAnnual > 0
          ? `La parte dentro del tope entra libre de impuestos; el exceso (${perDiemTaxableAnnual.toFixed(2)} €) tributa y cotiza.`
          : '100 % exento de IRPF y de Seguridad Social.',
    });
  }

  // Cálculo de bases combinadas para SS y para IRPF
  // - Formación NO cotiza SS.
  // - Ticket comida, transporte, guardería, seguro médico y acciones SÍ cotizan SS.
  // - Kilometraje y dietas exentos NO cotizan SS ni tributan IRPF.
  const flexSubjectToSS = flexArt423Total;

  let ssComputableGrossAnnual: number;
  let irpfTaxableGrossAnnual: number;
  let totalCompanyExtraCostBeforeSS: number;

  if (b.flexMode === 'salary_sacrifice') {
    // La retribución flexible sale del bruto base (salvo formación que reduce base SS)
    ssComputableGrossAnnual = round2(
      Math.max(0, baseGrossAnnual - training) +
        bonusAnnual +
        teleworkAnnual +
        giftsAnnual +
        mileageTaxableAnnual +
        perDiemTaxableAnnual
    );
    irpfTaxableGrossAnnual = round2(
      Math.max(0, baseGrossAnnual - flexExemptIrpfAnnual) +
        bonusTaxableForIrpf +
        teleworkAnnual +
        giftsAnnual +
        mileageTaxableAnnual +
        perDiemTaxableAnnual
    );
    totalCompanyExtraCostBeforeSS = round2(
      bonusAnnual + teleworkAnnual + giftsAnnual + mileageTotalAnnual + perDiemTotalAnnual
    );
  } else {
    // Beneficio extra pagado por la empresa POR ENCIMA del bruto base
    ssComputableGrossAnnual = round2(
      baseGrossAnnual +
        flexSubjectToSS +
        bonusAnnual +
        teleworkAnnual +
        giftsAnnual +
        mileageTaxableAnnual +
        perDiemTaxableAnnual
    );
    irpfTaxableGrossAnnual = round2(
      baseGrossAnnual +
        flexTaxableIrpfAnnual +
        bonusTaxableForIrpf +
        teleworkAnnual +
        giftsAnnual +
        mileageTaxableAnnual +
        perDiemTaxableAnnual
    );
    totalCompanyExtraCostBeforeSS = round2(
      totalFlexAnnual +
        bonusAnnual +
        teleworkAnnual +
        giftsAnnual +
        mileageTotalAnnual +
        perDiemTotalAnnual
    );
  }

  const totalExemptExpensesCashAnnual = round2(mileageExemptAnnual + perDiemExemptAnnual);
  const totalInKindValueAnnual = round2(totalFlexAnnual + giftsAnnual);
  const hasAnyBenefitOrExtra = items.length > 0;

  return {
    hasAnyBenefitOrExtra,
    flexMode: b.flexMode,
    totalFlexAnnual,
    flexExemptIrpfAnnual,
    flexTaxableIrpfAnnual,
    flexExceeds30PctOrSmiCap,
    maxAllowedSacrificeAnnual,

    bonusAnnual,
    bonusReduction30Art18,
    teleworkAnnual,
    giftsAnnual,
    mileageTotalAnnual,
    mileageExemptAnnual,
    mileageTaxableAnnual,
    perDiemTotalAnnual,
    perDiemExemptAnnual,
    perDiemTaxableAnnual,

    totalExemptExpensesCashAnnual,
    totalInKindValueAnnual,
    totalCompanyExtraCostBeforeSS,
    ssComputableGrossAnnual,
    irpfTaxableGrossAnnual,
    items,
  };
}

export function getResidencyZoneForRegion(
  regionId: RegionId,
  islandZone: 'capitalinas' | 'otras_islas'
): ResidencyIslandZone | null {
  if (regionId === 'ceuta' || regionId === 'melilla') return 'ceuta_melilla';
  if (regionId === 'canarias') {
    return islandZone === 'otras_islas' ? 'canarias_otras_islas' : 'canarias_capitalinas';
  }
  if (regionId === 'baleares') {
    return islandZone === 'otras_islas' ? 'baleares_otras_islas' : 'baleares_mallorca';
  }
  return null;
}

/**
 * Calcula las retribuciones brutas exactas de un funcionario público en 2027 (RDL 37/2026),
 * incluyendo la indemnización por residencia oficial en Ceuta, Melilla, Canarias y Baleares (12 pagas).
 */
export function calculateCivilServantGross(
  cs: CivilServantInput,
  regionId?: RegionId
): CivilServantGrossBreakdown {
  const sub = FUNCIONARIOS_SUBGRUPOS_2027[cs.subgroup];
  const trieniosCount = Math.max(0, Math.floor(cs.trienios));
  const nivel = Math.min(30, Math.max(1, Math.round(cs.nivelDestino)));

  const sueldoBaseOrd = sub.sueldoBaseMensual;
  const trieniosOrd = round2(sub.trienioMensual * trieniosCount);
  const complementoDestino = COMPLEMENTO_DESTINO_2027[nivel] ?? 0;
  const complementoEspecifico = Math.max(0, cs.complementoEspecificoMensual);
  const productividad = Math.max(0, cs.productividadMensual);

  let indemnizacionResidenciaBase = 0;
  let indemnizacionResidenciaTrienios = 0;
  let indemnizacionResidencia = 0;
  let indemnizacionResidenciaLabel: string | null = null;

  const zone = regionId ? getResidencyZoneForRegion(regionId, cs.residencyIslandZone) : null;
  if (cs.autoIndemnizacionResidencia && zone) {
    const table = INDEMNIZACION_RESIDENCIA_2027[zone];
    const entry = table.bySubgroup[cs.subgroup];
    indemnizacionResidenciaBase = entry.baseMensual;
    indemnizacionResidenciaTrienios = round2(entry.trienioMensual * trieniosCount);
    indemnizacionResidencia = round2(
      indemnizacionResidenciaBase + indemnizacionResidenciaTrienios
    );
    indemnizacionResidenciaLabel = table.label;
  } else {
    indemnizacionResidenciaBase = Math.max(0, cs.indemnizacionResidenciaMensual);
    indemnizacionResidencia = indemnizacionResidenciaBase;
    indemnizacionResidenciaLabel = indemnizacionResidencia > 0 ? 'Cuantía manual' : null;
  }

  const brutoMesOrdinario = round2(
    sueldoBaseOrd +
      trieniosOrd +
      complementoDestino +
      complementoEspecifico +
      productividad +
      indemnizacionResidencia
  );

  const sueldoBaseExtra = sub.sueldoBaseExtra;
  const trieniosExtra = round2(sub.trienioExtra * trieniosCount);
  const destinoExtra = complementoDestino;
  const especificoExtra = cs.especificoEnPagaExtra ? complementoEspecifico : 0;

  const brutoPagaExtra = round2(
    sueldoBaseExtra + trieniosExtra + destinoExtra + especificoExtra
  );

  const recorteExtraSueldoBasePorPaga = round2(sueldoBaseOrd - sueldoBaseExtra);
  const recorteExtraTrieniosPorPaga = round2(trieniosOrd - trieniosExtra);
  const recorteExtraTotalAnual = round2(
    (recorteExtraSueldoBasePorPaga + recorteExtraTrieniosPorPaga) * 2
  );

  const brutoAnualTotal = round2(brutoMesOrdinario * 12 + brutoPagaExtra * 2);

  return {
    subgroup: cs.subgroup,
    sueldoBaseOrd,
    trieniosOrd,
    complementoDestino,
    complementoEspecifico,
    productividad,
    indemnizacionResidenciaBase,
    indemnizacionResidenciaTrienios,
    indemnizacionResidencia,
    indemnizacionResidenciaLabel,
    brutoMesOrdinario,

    sueldoBaseExtra,
    trieniosExtra,
    destinoExtra,
    especificoExtra,
    brutoPagaExtra,

    recorteExtraSueldoBasePorPaga,
    recorteExtraTrieniosPorPaga,
    recorteExtraTotalAnual,

    brutoAnualTotal,
    haberReguladorAnual: sub.haberReguladorAnual,
  };
}

/**
 * Calcula las cotizaciones a Seguridad Social 2027 (RDL 46/2026), MUFACE y Clases Pasivas,
 * tanto del trabajador como del lado de la empresa.
 */
export function calculateSocialSecurity(
  input: PayrollInput,
  ssComputableGrossAnnual: number,
  totalCompanyCashAndKindBeforeSS: number,
  csBreakdown: CivilServantGrossBreakdown | null
): SocialSecurityBreakdown {
  const ss = SEGURIDAD_SOCIAL_2027;
  const sectorAtepRate =
    EMPLOYER_ATEP_SECTORS[input.employerSector]?.rate ?? ss.empresaATEPReferencia;

  if (ssComputableGrossAnnual <= 0 && totalCompanyCashAndKindBeforeSS <= 0) {
    return {
      baseMensualAplicada: 0,
      baseAnualAplicada: 0,
      cappedAtMax: false,
      flooredAtMin: false,
      excessMonthlyOverMax: 0,
      contingenciasComunes: 0,
      contingenciasComunesRate: 0,
      desempleo: 0,
      desempleoRate: 0,
      formacionProfesional: 0,
      formacionProfesionalRate: 0,
      meiTrabajador: 0,
      meiTrabajadorRate: 0,
      solidaridadTramo1Trabajador: 0,
      solidaridadTramo2Trabajador: 0,
      solidaridadTramo3Trabajador: 0,
      solidaridadTotalTrabajador: 0,
      mufaceAnual: 0,
      mufaceMensual14: 0,
      derechosPasivosAnual: 0,
      derechosPasivosMensual14: 0,
      totalTrabajadorAnual: 0,
      totalTrabajadorMesOrdinario: 0,
      totalTrabajadorPagaExtra: 0,
      effectiveWorkerRate: 0,
      empresaCC: 0,
      empresaCCRate: 0,
      empresaDesempleo: 0,
      empresaDesempleoRate: 0,
      empresaFogasa: 0,
      empresaFogasaRate: 0,
      empresaFP: 0,
      empresaFPRate: 0,
      empresaMEI: 0,
      empresaMEIRate: 0,
      empresaATEP: 0,
      empresaATEPRate: 0,
      empresaSolidaridad: 0,
      empresaMuface: 0,
      empresaBonificacionCeutaMelilla: 0,
      totalEmpresaAnual: 0,
      totalEmpresaMensual: 0,
      costeTotalEmpresaAnual: 0,
      costeTotalEmpresaMensual: 0,
    };
  }

  // Funcionario < 2011 Clases Pasivas + MUFACE
  if (
    input.mode === 'funcionario' &&
    input.civilServant.regime === 'clases_pasivas_muface' &&
    csBreakdown
  ) {
    const haber = csBreakdown.haberReguladorAnual;
    const mufaceAnual = round2(haber * FUNCIONARIOS_CUOTAS.mufaceTrabajadorRate);
    const mufaceMensual14 = round2(mufaceAnual / 14);
    const derechosPasivosAnual = round2(haber * FUNCIONARIOS_CUOTAS.derechosPasivosRate);
    const derechosPasivosMensual14 = round2(derechosPasivosAnual / 14);

    const totalTrabajadorAnual = round2(mufaceAnual + derechosPasivosAnual);
    const totalPorPaga14 = round2(mufaceMensual14 + derechosPasivosMensual14);
    const empresaMuface = round2(haber * FUNCIONARIOS_CUOTAS.mufaceEstadoRate);
    const costeTotalEmpresaAnual = round2(totalCompanyCashAndKindBeforeSS + empresaMuface);

    return {
      baseMensualAplicada: round2(haber / 14),
      baseAnualAplicada: haber,
      cappedAtMax: false,
      flooredAtMin: false,
      excessMonthlyOverMax: 0,
      contingenciasComunes: 0,
      contingenciasComunesRate: 0,
      desempleo: 0,
      desempleoRate: 0,
      formacionProfesional: 0,
      formacionProfesionalRate: 0,
      meiTrabajador: 0,
      meiTrabajadorRate: 0,
      solidaridadTramo1Trabajador: 0,
      solidaridadTramo2Trabajador: 0,
      solidaridadTramo3Trabajador: 0,
      solidaridadTotalTrabajador: 0,
      mufaceAnual,
      mufaceMensual14,
      derechosPasivosAnual,
      derechosPasivosMensual14,
      totalTrabajadorAnual,
      totalTrabajadorMesOrdinario: totalPorPaga14,
      totalTrabajadorPagaExtra: totalPorPaga14,
      effectiveWorkerRate:
        totalCompanyCashAndKindBeforeSS > 0
          ? round2((totalTrabajadorAnual / totalCompanyCashAndKindBeforeSS) * 100)
          : 0,
      empresaCC: 0,
      empresaCCRate: 0,
      empresaDesempleo: 0,
      empresaDesempleoRate: 0,
      empresaFogasa: 0,
      empresaFogasaRate: 0,
      empresaFP: 0,
      empresaFPRate: 0,
      empresaMEI: 0,
      empresaMEIRate: 0,
      empresaATEP: 0,
      empresaATEPRate: 0,
      empresaSolidaridad: 0,
      empresaMuface,
      empresaBonificacionCeutaMelilla: 0,
      totalEmpresaAnual: empresaMuface,
      totalEmpresaMensual: round2(empresaMuface / 12),
      costeTotalEmpresaAnual,
      costeTotalEmpresaMensual: round2(costeTotalEmpresaAnual / 12),
    };
  }

  // Régimen General
  const monthlyGrossProrated = ssComputableGrossAnnual / 12;
  const applyFloor = input.mode === 'cuenta_ajena' && !input.isPartTime;

  const flooredAtMin = applyFloor && monthlyGrossProrated < ss.baseMinimaMensual;
  const cappedAtMax = monthlyGrossProrated > ss.baseMaximaMensual;

  const baseMensualAplicada = round2(
    Math.min(
      ss.baseMaximaMensual,
      flooredAtMin ? ss.baseMinimaMensual : monthlyGrossProrated
    )
  );
  const baseAnualAplicada = round2(baseMensualAplicada * 12);
  const excessMonthlyOverMax = Math.max(0, monthlyGrossProrated - ss.baseMaximaMensual);

  let ccRateWorker: number = ss.trabajadorCC;
  let ccRateEmployer: number = ss.empresaCC;
  let desempleoRateWorker: number =
    input.contractType === 'indefinido'
      ? ss.trabajadorDesempleoIndefinido
      : ss.trabajadorDesempleoTemporal;
  let desempleoRateEmployer: number =
    input.contractType === 'indefinido'
      ? ss.empresaDesempleoIndefinido
      : ss.empresaDesempleoTemporal;
  let fpRateWorker: number = ss.trabajadorFP;
  let fpRateEmployer: number = ss.empresaFP;
  let fogasaRateEmployer: number = ss.empresaFogasa;
  let atepRateEmployer: number = sectorAtepRate;
  let mufaceAnual = 0;
  let mufaceMensual14 = 0;
  let empresaMuface = 0;

  if (input.mode === 'funcionario' && csBreakdown) {
    const reg = input.civilServant.regime;
    fogasaRateEmployer = 0;
    atepRateEmployer = ss.empresaATEPReferencia;

    if (reg === 'rgss_muface' || reg === 'rgss_general') {
      desempleoRateWorker = 0;
      desempleoRateEmployer = 0;
      fpRateWorker = 0;
      fpRateEmployer = 0;

      if (reg === 'rgss_muface') {
        mufaceAnual = round2(
          csBreakdown.haberReguladorAnual * FUNCIONARIOS_CUOTAS.mufaceTrabajadorRate
        );
        mufaceMensual14 = round2(mufaceAnual / 14);
        empresaMuface = round2(
          csBreakdown.haberReguladorAnual * FUNCIONARIOS_CUOTAS.mufaceEstadoRate
        );
        if (input.civilServant.aplicarCoeficienteReductorIT) {
          ccRateWorker = round2(ss.trabajadorCC * (1 - ss.coeficienteReductorIT));
          ccRateEmployer = round2(ss.empresaCC * (1 - ss.coeficienteReductorIT));
        }
      }
    } else if (reg === 'interino_vacante') {
      desempleoRateWorker = ss.trabajadorDesempleoIndefinido;
      desempleoRateEmployer = ss.empresaDesempleoIndefinido;
    } else if (reg === 'interino_temporal') {
      desempleoRateWorker = ss.trabajadorDesempleoTemporal;
      desempleoRateEmployer = ss.empresaDesempleoTemporal;
    }
  }

  const contingenciasComunes = round2(baseAnualAplicada * (ccRateWorker / 100));
  const desempleo = round2(baseAnualAplicada * (desempleoRateWorker / 100));
  const formacionProfesional = round2(baseAnualAplicada * (fpRateWorker / 100));
  const meiTrabajador = round2(baseAnualAplicada * (ss.trabajadorMEI / 100));

  // Cuota adicional de solidaridad 2027 (sobre exceso mensual por encima de 5.340,96 €)
  const cap10 = ss.baseMaximaMensual * ss.solidaridad.tramo1LimitePct;
  const cap50 = ss.baseMaximaMensual * ss.solidaridad.tramo2LimitePct;

  const slice1Monthly = Math.min(excessMonthlyOverMax, cap10);
  const slice2Monthly = Math.min(Math.max(0, excessMonthlyOverMax - cap10), cap50 - cap10);
  const slice3Monthly = Math.max(0, excessMonthlyOverMax - cap50);

  const solidaridadTramo1Trabajador = round2(
    slice1Monthly * 12 * (ss.solidaridad.tramo1Trabajador / 100)
  );
  const solidaridadTramo2Trabajador = round2(
    slice2Monthly * 12 * (ss.solidaridad.tramo2Trabajador / 100)
  );
  const solidaridadTramo3Trabajador = round2(
    slice3Monthly * 12 * (ss.solidaridad.tramo3Trabajador / 100)
  );
  const solidaridadTotalTrabajador = round2(
    solidaridadTramo1Trabajador + solidaridadTramo2Trabajador + solidaridadTramo3Trabajador
  );

  const totalRgssTrabajadorAnual = round2(
    contingenciasComunes +
      desempleo +
      formacionProfesional +
      meiTrabajador +
      solidaridadTotalTrabajador
  );

  const totalTrabajadorAnual = round2(totalRgssTrabajadorAnual + mufaceAnual);
  const totalTrabajadorMesOrdinario = round2(totalRgssTrabajadorAnual / 12 + mufaceMensual14);
  const totalTrabajadorPagaExtra = mufaceMensual14;

  // Cotizaciones a cargo de la empresa (patronales)
  const empresaCC = round2(baseAnualAplicada * (ccRateEmployer / 100));
  const empresaDesempleo = round2(baseAnualAplicada * (desempleoRateEmployer / 100));
  const empresaFogasa = round2(baseAnualAplicada * (fogasaRateEmployer / 100));
  const empresaFP = round2(baseAnualAplicada * (fpRateEmployer / 100));
  const empresaMEI = round2(baseAnualAplicada * (ss.empresaMEI / 100));
  const empresaATEP = round2(baseAnualAplicada * (atepRateEmployer / 100));
  const empresaSolidaridad = round2(
    slice1Monthly * 12 * (ss.solidaridad.tramo1Empresa / 100) +
      slice2Monthly * 12 * (ss.solidaridad.tramo2Empresa / 100) +
      slice3Monthly * 12 * (ss.solidaridad.tramo3Empresa / 100)
  );

  // Bonificación empresarial 75 % en Ceuta y Melilla (art. 31 RDL 1/2023 mod. RDL 22/2026)
  // Aplica a CC, Desempleo, FOGASA y FP en contratos indefinidos (sectores cualificados); excluye MEI y AT/EP
  const applyEmployerBonusCM =
    input.mode === 'cuenta_ajena' &&
    input.contractType === 'indefinido' &&
    (input.regionId === 'ceuta' || input.regionId === 'melilla') &&
    input.applyCeutaMelillaEmployerBonus75;

  const empresaBonificacionCeutaMelilla = applyEmployerBonusCM
    ? round2(
        (empresaCC + empresaDesempleo + empresaFogasa + empresaFP) *
          CEUTA_MELILLA_EMPRESA_BONIFICACION_2027
      )
    : 0;

  const totalEmpresaAnual = round2(
    Math.max(
      0,
      empresaCC +
        empresaDesempleo +
        empresaFogasa +
        empresaFP +
        empresaMEI +
        empresaATEP +
        empresaSolidaridad +
        empresaMuface -
        empresaBonificacionCeutaMelilla
    )
  );
  const costeTotalEmpresaAnual = round2(totalCompanyCashAndKindBeforeSS + totalEmpresaAnual);

  return {
    baseMensualAplicada,
    baseAnualAplicada,
    cappedAtMax,
    flooredAtMin,
    excessMonthlyOverMax: round2(excessMonthlyOverMax),
    contingenciasComunes,
    contingenciasComunesRate: ccRateWorker,
    desempleo,
    desempleoRate: desempleoRateWorker,
    formacionProfesional,
    formacionProfesionalRate: fpRateWorker,
    meiTrabajador,
    meiTrabajadorRate: ss.trabajadorMEI,
    solidaridadTramo1Trabajador,
    solidaridadTramo2Trabajador,
    solidaridadTramo3Trabajador,
    solidaridadTotalTrabajador,
    mufaceAnual,
    mufaceMensual14,
    derechosPasivosAnual: 0,
    derechosPasivosMensual14: 0,
    totalTrabajadorAnual,
    totalTrabajadorMesOrdinario,
    totalTrabajadorPagaExtra,
    effectiveWorkerRate:
      totalCompanyCashAndKindBeforeSS > 0
        ? round2((totalTrabajadorAnual / totalCompanyCashAndKindBeforeSS) * 100)
        : 0,
    empresaCC,
    empresaCCRate: ccRateEmployer,
    empresaDesempleo,
    empresaDesempleoRate: desempleoRateEmployer,
    empresaFogasa,
    empresaFogasaRate: fogasaRateEmployer,
    empresaFP,
    empresaFPRate: fpRateEmployer,
    empresaMEI,
    empresaMEIRate: ss.empresaMEI,
    empresaATEP,
    empresaATEPRate: atepRateEmployer,
    empresaSolidaridad,
    empresaMuface,
    empresaBonificacionCeutaMelilla,
    totalEmpresaAnual,
    totalEmpresaMensual: round2(totalEmpresaAnual / 12),
    costeTotalEmpresaAnual,
    costeTotalEmpresaMensual: round2(costeTotalEmpresaAnual / 12),
  };
}

export function applyProgressiveScale(
  base: number,
  brackets: TaxBracket[]
): { total: number; marginalRate: number; rows: BracketBreakdownRow[] } {
  const safeBase = Math.max(0, base);
  let total = 0;
  let marginalRate = brackets[0]?.rate ?? 0;

  let marginalIdx = 0;
  if (safeBase > 0) {
    for (let i = 0; i < brackets.length; i++) {
      const b = brackets[i];
      if (safeBase > b.from && (b.to === null || safeBase <= b.to)) {
        marginalIdx = i;
        marginalRate = b.rate;
        break;
      }
      if (b.to === null) {
        marginalIdx = i;
        marginalRate = b.rate;
      }
    }
  } else {
    marginalIdx = -1;
    marginalRate = brackets[0]?.rate ?? 0;
  }

  const rows: BracketBreakdownRow[] = brackets.map((b, idx) => {
    let taxableInBracket = 0;
    if (safeBase > b.from) {
      const upper = b.to === null ? safeBase : Math.min(safeBase, b.to);
      taxableInBracket = Math.max(0, upper - b.from);
    }
    const quota = taxableInBracket * (b.rate / 100);
    total += quota;

    return {
      index: idx + 1,
      from: b.from,
      to: b.to,
      rate: b.rate,
      taxableBaseInBracket: round2(taxableInBracket),
      quotaInBracket: round2(quota),
      isActive: taxableInBracket > 0,
      isMarginal: idx === marginalIdx,
    };
  });

  return {
    total,
    marginalRate,
    rows,
  };
}

export function buildCombinedBracketsView(
  baseLiquidable: number,
  stateScale: TaxBracket[],
  regionalScale: TaxBracket[],
  isForal: boolean,
  has60Discount: boolean
): CombinedBracketRow[] {
  const safeBase = Math.max(0, baseLiquidable);

  if (isForal) {
    const res = applyProgressiveScale(safeBase, regionalScale);
    return res.rows.map((r) => ({
      from: r.from,
      to: r.to,
      stateRate: 0,
      regionalRate: r.rate,
      nominalCombinedRate: r.rate,
      effectiveCombinedRate: r.rate,
      taxableInSlice: r.taxableBaseInBracket,
      stateTaxInSlice: 0,
      regionalTaxInSlice: r.quotaInBracket,
      totalTaxInSlice: r.quotaInBracket,
      isActive: r.isActive,
      isMarginal: r.isMarginal,
    }));
  }

  const cutpointsSet = new Set<number>([0]);
  for (const b of stateScale) {
    cutpointsSet.add(b.from);
    if (b.to !== null) cutpointsSet.add(b.to);
  }
  for (const b of regionalScale) {
    cutpointsSet.add(b.from);
    if (b.to !== null) cutpointsSet.add(b.to);
  }

  const cutpoints = Array.from(cutpointsSet).sort((a, b) => a - b);

  const findRate = (scale: TaxBracket[], midpoint: number): number => {
    for (const b of scale) {
      if (midpoint >= b.from && (b.to === null || midpoint < b.to)) {
        return b.rate;
      }
    }
    return scale[scale.length - 1]?.rate ?? 0;
  };

  const rows: CombinedBracketRow[] = [];
  const factor = has60Discount ? 0.4 : 1;

  for (let i = 0; i < cutpoints.length; i++) {
    const from = cutpoints[i];
    const to = i < cutpoints.length - 1 ? cutpoints[i + 1] : null;
    const probe = to === null ? from + 1 : (from + to) / 2;

    const stateRate = findRate(stateScale, probe);
    const regionalRate = findRate(regionalScale, probe);
    const nominalCombinedRate = round2(stateRate + regionalRate);
    const effectiveCombinedRate = round2(nominalCombinedRate * factor);

    let taxable = 0;
    if (safeBase > from) {
      const upper = to === null ? safeBase : Math.min(safeBase, to);
      taxable = Math.max(0, upper - from);
    }

    const stateTax = taxable * (stateRate / 100);
    const regionalTax = taxable * (regionalRate / 100);
    const totalTax = (stateTax + regionalTax) * factor;

    const isMarginal =
      safeBase > 0 && safeBase > from && (to === null || safeBase <= to);

    rows.push({
      from,
      to,
      stateRate,
      regionalRate,
      nominalCombinedRate,
      effectiveCombinedRate,
      taxableInSlice: round2(taxable),
      stateTaxInSlice: round2(stateTax * factor),
      regionalTaxInSlice: round2(regionalTax * factor),
      totalTaxInSlice: round2(totalTax),
      isActive: taxable > 0,
      isMarginal,
    });
  }

  return rows;
}

export function calculatePersonalFamilyMinimum(
  input: PayrollInput,
  m: RegionalMinimums
): number {
  let total = 0;

  if (input.ageBracket === 'under65') {
    total += m.contribuyente;
  } else if (input.ageBracket === '65to74') {
    total += (m.contribuyenteSi65 ?? m.contribuyente) + m.edad65;
  } else {
    total += (m.contribuyenteSi65 ?? m.contribuyente) + m.edad65 + m.edad75;
  }

  const numChildren = Math.max(0, Math.floor(input.numChildren));
  const under3 = Math.min(numChildren, Math.max(0, Math.floor(input.childrenUnder3)));
  const childMultiplier =
    input.familySituation === 'monoparental' ||
    input.tributacionConjunta ||
    input.childrenExclusive
      ? 1.0
      : 0.5;

  let childrenBase = 0;
  for (let i = 0; i < numChildren; i++) {
    const orderIdx = Math.min(i, 3);
    childrenBase += m.descendientes[orderIdx];
  }
  childrenBase += under3 * m.descendienteMenor3;
  total += childrenBase * childMultiplier;

  const asc65 = Math.max(0, Math.floor(input.ascendants65to74));
  const asc75 = Math.max(0, Math.floor(input.ascendants75plus));
  total += asc65 * m.ascendiente65;
  total += asc75 * (m.ascendiente65 + m.ascendiente75);

  const disc33Contrib = m.soloDiscapacidadDescendientes
    ? MINIMOS_ESTATALES_2027.discapacidad33
    : m.discapacidad33;
  const disc65Contrib = m.soloDiscapacidadDescendientes
    ? MINIMOS_ESTATALES_2027.discapacidad65
    : m.discapacidad65;
  const discAsistContrib = m.soloDiscapacidadDescendientes
    ? MINIMOS_ESTATALES_2027.discapacidadAsistencia
    : m.discapacidadAsistencia;

  if (input.taxpayerDisability === '33to64') {
    total += disc33Contrib;
  } else if (input.taxpayerDisability === '65plus_or_mobility') {
    total += disc65Contrib + discAsistContrib;
  }

  const cDisc33 = Math.min(numChildren, Math.max(0, Math.floor(input.childrenDisability33)));
  const cDisc65 = Math.min(
    Math.max(0, numChildren - cDisc33),
    Math.max(0, Math.floor(input.childrenDisability65))
  );
  total +=
    (cDisc33 * m.discapacidad33 + cDisc65 * (m.discapacidad65 + m.discapacidadAsistencia)) *
    childMultiplier;

  return round2(total);
}

export function calculateReduccionArt20(rntPrevio: number): number {
  const r = REDUCCION_TRABAJO_ART20;
  if (rntPrevio <= 0) return 0;
  if (rntPrevio <= r.tramo1Limite) {
    return r.tramo1Importe;
  }
  if (rntPrevio <= r.tramo2Limite) {
    return Math.max(0, r.tramo1Importe - r.tramo2Pendiente * (rntPrevio - r.tramo1Limite));
  }
  if (rntPrevio < r.tramo3Limite) {
    return Math.max(0, r.tramo3Base - r.tramo3Pendiente * (rntPrevio - r.tramo2Limite));
  }
  return 0;
}

export function calculateDeduccionSmi2027(grossAnnual: number): number {
  if (grossAnnual <= 0) return 0;
  const d = DEDUCCION_SMI_2027;
  if (grossAnnual <= d.umbralPleno) {
    return d.importeMaximo;
  }
  if (grossAnnual < d.umbralLimite) {
    return Math.max(0, round2(d.importeMaximo - d.pendiente * (grossAnnual - d.umbralPleno)));
  }
  return 0;
}

function getUmbralArt81(input: PayrollInput): number {
  const childBucket: 0 | 1 | 2 =
    input.numChildren >= 2 ? 2 : input.numChildren === 1 ? 1 : 0;

  if (input.familySituation === 'monoparental' && input.numChildren >= 1) {
    return LIMITES_RETENCION_ART81.situacion1[childBucket];
  }
  if (input.familySituation === 'casado_conyuge_sin_rentas') {
    return LIMITES_RETENCION_ART81.situacion2[childBucket];
  }
  return LIMITES_RETENCION_ART81.situacion3[childBucket];
}

function calculateIrpfByRegime(
  input: PayrollInput,
  irpfTaxableGross: number,
  ssDeductible: number,
  region: RegionFiscalData
): IrpfBreakdown {
  if (region.regime === 'foral_pv') {
    return calculateIrpfPaisVasco(input, irpfTaxableGross, ssDeductible, region);
  }
  if (region.regime === 'foral_navarra') {
    return calculateIrpfNavarra(input, irpfTaxableGross, ssDeductible, region);
  }
  return calculateIrpfCommon(input, irpfTaxableGross, ssDeductible, region);
}

function calculateIrpfCommon(
  input: PayrollInput,
  grossAnnual: number,
  ssDeductible: number,
  region: RegionFiscalData
): IrpfBreakdown {
  const otrosGastosArt19ae = Math.max(0, input.unionDuesAnnual);
  const rendimientoNetoPrevio = Math.max(0, grossAnnual - ssDeductible - otrosGastosArt19ae);

  let gastosArt19fRaw = 2000;
  if (input.geographicMobility) gastosArt19fRaw += 2000;
  if (input.taxpayerDisability === '33to64') gastosArt19fRaw += 3500;
  if (input.taxpayerDisability === '65plus_or_mobility') gastosArt19fRaw += 7750;
  const gastosArt19f = Math.min(rendimientoNetoPrevio, gastosArt19fRaw);

  const reduccionArt20Raw = calculateReduccionArt20(rendimientoNetoPrevio);
  const rendimientoNetoReducido = Math.max(
    0,
    rendimientoNetoPrevio - gastosArt19f - reduccionArt20Raw
  );
  const reduccionArt20Efectiva = Math.min(
    reduccionArt20Raw,
    Math.max(0, rendimientoNetoPrevio - gastosArt19f)
  );

  let reduccionTributacionConjunta = 0;
  if (input.tributacionConjunta) {
    if (input.familySituation === 'casado_conyuge_sin_rentas') {
      reduccionTributacionConjunta = 3400;
    } else if (input.familySituation === 'monoparental' && input.numChildren >= 1) {
      reduccionTributacionConjunta = 2150;
    }
  }
  const reduccionPensionCompensatoria = Math.max(0, input.spousalAlimonyAnnual);

  const baseLiquidableGeneral = Math.max(
    0,
    rendimientoNetoReducido - reduccionTributacionConjunta - reduccionPensionCompensatoria
  );

  const minEstatalBase = calculatePersonalFamilyMinimum(input, MINIMOS_ESTATALES_2027);
  const minAutonomicoBase = region.minimosAutonomicos
    ? calculatePersonalFamilyMinimum(input, region.minimosAutonomicos)
    : minEstatalBase;

  const hasChildAlimony = input.childAlimonyAnnual > 0 && baseLiquidableGeneral > 0;
  const alimonyBonus = hasChildAlimony ? 1980 : 0;

  const minimoPersonalFamiliarEstatal = minEstatalBase + alimonyBonus;
  const minimoPersonalFamiliarAutonomico = minAutonomicoBase + alimonyBonus;

  const estatalFull = applyProgressiveScale(baseLiquidableGeneral, ESCALA_ESTATAL_2027);
  const autonomicaFull = applyProgressiveScale(baseLiquidableGeneral, region.scale);

  let cuotaBrutaEstatal = estatalFull.total;
  let cuotaBrutaAutonomica = autonomicaFull.total;

  if (hasChildAlimony) {
    const alimonyPart = Math.min(input.childAlimonyAnnual, baseLiquidableGeneral);
    const restPart = baseLiquidableGeneral - alimonyPart;
    cuotaBrutaEstatal =
      applyProgressiveScale(alimonyPart, ESCALA_ESTATAL_2027).total +
      applyProgressiveScale(restPart, ESCALA_ESTATAL_2027).total;
    cuotaBrutaAutonomica =
      applyProgressiveScale(alimonyPart, region.scale).total +
      applyProgressiveScale(restPart, region.scale).total;
  }

  const cuotaMinimoEstatal = applyProgressiveScale(
    Math.min(baseLiquidableGeneral, minimoPersonalFamiliarEstatal),
    ESCALA_ESTATAL_2027
  ).total;
  const cuotaMinimoAutonomica = applyProgressiveScale(
    Math.min(baseLiquidableGeneral, minimoPersonalFamiliarAutonomico),
    region.scale
  ).total;

  const cuotaIntegraEstatal = Math.max(0, cuotaBrutaEstatal - cuotaMinimoEstatal);
  const cuotaIntegraAutonomica = Math.max(0, cuotaBrutaAutonomica - cuotaMinimoAutonomica);

  const apply60Discount =
    (region.hasCeutaMelilla60 && input.applyCeutaMelilla60) ||
    (region.hasLaPalmaOption && input.applyLaPalma60);

  const deduccionCeutaMelillaEstatal = apply60Discount ? cuotaIntegraEstatal * 0.6 : 0;
  const deduccionCeutaMelillaAutonomica = apply60Discount ? cuotaIntegraAutonomica * 0.6 : 0;
  const deduccionCeutaMelillaLaPalma =
    deduccionCeutaMelillaEstatal + deduccionCeutaMelillaAutonomica;

  const estatalTras60 = Math.max(0, cuotaIntegraEstatal - deduccionCeutaMelillaEstatal);
  const autonomicaTras60 = Math.max(0, cuotaIntegraAutonomica - deduccionCeutaMelillaAutonomica);
  const totalTras60 = estatalTras60 + autonomicaTras60;

  const deduccionSmiRaw = calculateDeduccionSmi2027(grossAnnual);
  const deduccionSmiAplicada = Math.min(totalTras60, deduccionSmiRaw);

  let dedSmiEst = Math.min(estatalTras60, deduccionSmiAplicada / 2);
  let dedSmiAut = Math.min(autonomicaTras60, deduccionSmiAplicada - dedSmiEst);
  const remSmi = deduccionSmiAplicada - dedSmiEst - dedSmiAut;
  if (remSmi > 0) {
    const extraEst = Math.min(estatalTras60 - dedSmiEst, remSmi);
    dedSmiEst += extraEst;
    dedSmiAut += Math.min(autonomicaTras60 - dedSmiAut, remSmi - extraEst);
  }

  const cuotaLiquidaEstatal = round2(Math.max(0, estatalTras60 - dedSmiEst));
  const cuotaLiquidaAutonomica = round2(Math.max(0, autonomicaTras60 - dedSmiAut));
  const cuotaLiquidaTotal = round2(cuotaLiquidaEstatal + cuotaLiquidaAutonomica);

  const tramosCombinados = buildCombinedBracketsView(
    baseLiquidableGeneral,
    ESCALA_ESTATAL_2027,
    region.scale,
    false,
    Boolean(apply60Discount)
  );

  const umbralArt81 = getUmbralArt81(input);
  const exentoRetencionArt81 = grossAnnual <= umbralArt81;
  let retencionAeatAnualEstimada = 0;
  let tipoRetencionAeat = 0;

  if (!exentoRetencionArt81 && grossAnnual > 0) {
    const baseRet = Math.max(0, rendimientoNetoReducido - reduccionPensionCompensatoria);
    let cuotaRet = 0;

    if (hasChildAlimony) {
      const alimonyPart = Math.min(input.childAlimonyAnnual, baseRet);
      const restPart = baseRet - alimonyPart;
      const brutaRet =
        applyProgressiveScale(alimonyPart, ESCALA_RETENCIONES_AEAT_2027).total +
        applyProgressiveScale(restPart, ESCALA_RETENCIONES_AEAT_2027).total;
      const minRet = applyProgressiveScale(
        Math.min(baseRet, minEstatalBase + 1980),
        ESCALA_RETENCIONES_AEAT_2027
      ).total;
      cuotaRet = Math.max(0, brutaRet - minRet);
    } else {
      const brutaRet = applyProgressiveScale(baseRet, ESCALA_RETENCIONES_AEAT_2027).total;
      const minRet = applyProgressiveScale(
        Math.min(baseRet, minEstatalBase),
        ESCALA_RETENCIONES_AEAT_2027
      ).total;
      cuotaRet = Math.max(0, brutaRet - minRet);
    }

    if (grossAnnual <= 22000) {
      cuotaRet = Math.min(cuotaRet, 0.43 * (grossAnnual - umbralArt81));
    }

    if (apply60Discount) {
      cuotaRet = cuotaRet * 0.4;
    }

    cuotaRet = Math.max(0, cuotaRet - deduccionSmiRaw);

    tipoRetencionAeat = Math.floor((cuotaRet / grossAnnual) * 10000) / 100;
    retencionAeatAnualEstimada = round2(grossAnnual * (tipoRetencionAeat / 100));
  }

  const tipoMarginalEstatal = estatalFull.marginalRate;
  const tipoMarginalAutonomico = autonomicaFull.marginalRate;
  const tipoMarginalTotalNominal = round2(tipoMarginalEstatal + tipoMarginalAutonomico);
  const tipoMarginalTotalEfectivo = apply60Discount
    ? round2(tipoMarginalTotalNominal * 0.4)
    : tipoMarginalTotalNominal;

  return {
    regime: region.regime,
    rendimientoIntegro: round2(grossAnnual),
    cotizacionesDeducibles: round2(ssDeductible),
    otrosGastosArt19ae: round2(otrosGastosArt19ae),
    rendimientoNetoPrevio: round2(rendimientoNetoPrevio),
    gastosArt19f: round2(gastosArt19f),
    reduccionArt20: round2(reduccionArt20Efectiva),
    rendimientoNetoReducido: round2(rendimientoNetoReducido),
    reduccionTributacionConjunta: round2(reduccionTributacionConjunta),
    reduccionPensionCompensatoria: round2(reduccionPensionCompensatoria),
    baseLiquidableGeneral: round2(baseLiquidableGeneral),

    minimoPersonalFamiliarEstatal: round2(minimoPersonalFamiliarEstatal),
    minimoPersonalFamiliarAutonomico: round2(minimoPersonalFamiliarAutonomico),

    tramosEstatales: estatalFull.rows,
    tramosAutonomicos: autonomicaFull.rows,
    tramosCombinados,

    cuotaBrutaEstatal: round2(cuotaBrutaEstatal),
    cuotaMinimoEstatal: round2(cuotaMinimoEstatal),
    cuotaIntegraEstatal: round2(cuotaIntegraEstatal),

    cuotaBrutaAutonomica: round2(cuotaBrutaAutonomica),
    cuotaMinimoAutonomica: round2(cuotaMinimoAutonomica),
    cuotaIntegraAutonomica: round2(cuotaIntegraAutonomica),

    deduccionCeutaMelillaLaPalma: round2(deduccionCeutaMelillaLaPalma),
    deduccionCeutaMelillaEstatal: round2(deduccionCeutaMelillaEstatal),
    deduccionCeutaMelillaAutonomica: round2(deduccionCeutaMelillaAutonomica),
    deduccionSmi2027: round2(deduccionSmiAplicada),
    deduccionesForalesCuota: 0,

    cuotaLiquidaEstatal,
    cuotaLiquidaAutonomica,
    cuotaLiquidaTotal,

    tipoEfectivoEstatal: grossAnnual > 0 ? round2((cuotaLiquidaEstatal / grossAnnual) * 100) : 0,
    tipoEfectivoAutonomico:
      grossAnnual > 0 ? round2((cuotaLiquidaAutonomica / grossAnnual) * 100) : 0,
    tipoEfectivoTotal: grossAnnual > 0 ? round2((cuotaLiquidaTotal / grossAnnual) * 100) : 0,

    tipoMarginalEstatal,
    tipoMarginalAutonomico,
    tipoMarginalTotalNominal,
    tipoMarginalTotalEfectivo,

    retencionAeatAnualEstimada,
    tipoRetencionAeat,
    diferenciaDeclaracionRenta: round2(cuotaLiquidaTotal - retencionAeatAnualEstimada),
    exentoRetencionArt81,
  };
}

function calculateIrpfPaisVasco(
  input: PayrollInput,
  grossAnnual: number,
  ssDeductible: number,
  region: RegionFiscalData
): IrpfBreakdown {
  const pv = PAIS_VASCO_2027;
  const otrosGastosArt19ae = Math.max(0, input.unionDuesAnnual);
  const rendimientoNetoPrevio = Math.max(0, grossAnnual - ssDeductible - otrosGastosArt19ae);

  let bonif = 0;
  if (rendimientoNetoPrevio > 0) {
    if (rendimientoNetoPrevio <= pv.bonificacionTrabajo.limite1) {
      bonif = pv.bonificacionTrabajo.importe1;
    } else if (rendimientoNetoPrevio < pv.bonificacionTrabajo.limite2) {
      bonif = Math.max(
        pv.bonificacionTrabajo.importe2,
        pv.bonificacionTrabajo.importe1 -
          pv.bonificacionTrabajo.pendiente *
            (rendimientoNetoPrevio - pv.bonificacionTrabajo.limite1)
      );
    } else {
      bonif = pv.bonificacionTrabajo.importe2;
    }
    if (input.taxpayerDisability === '33to64') bonif *= 2.0;
    if (input.taxpayerDisability === '65plus_or_mobility') bonif *= 3.5;
  }

  const bonifEfectiva = Math.min(rendimientoNetoPrevio, bonif);
  const rendimientoNetoReducido = Math.max(0, rendimientoNetoPrevio - bonifEfectiva);

  let reduccionTributacionConjunta = 0;
  if (input.tributacionConjunta) {
    if (input.familySituation === 'casado_conyuge_sin_rentas') {
      reduccionTributacionConjunta = pv.reduccionConjuntaMatrimonio;
    } else if (input.familySituation === 'monoparental' && input.numChildren >= 1) {
      reduccionTributacionConjunta = pv.reduccionConjuntaMonoparental;
    }
  }
  const reduccionPensionCompensatoria = Math.max(0, input.spousalAlimonyAnnual);
  const baseLiquidableGeneral = Math.max(
    0,
    rendimientoNetoReducido - reduccionTributacionConjunta - reduccionPensionCompensatoria
  );

  const scaleRes = applyProgressiveScale(baseLiquidableGeneral, region.scale);
  const cuotaBrutaForal = scaleRes.total;

  let deduccionesCuota = pv.minoracionCuotaGeneral;

  const numChildren = Math.max(0, Math.floor(input.numChildren));
  const under3 = Math.min(numChildren, Math.max(0, Math.floor(input.childrenUnder3)));
  const childMult =
    input.familySituation === 'monoparental' ||
    input.tributacionConjunta ||
    input.childrenExclusive
      ? 1.0
      : 0.5;

  let dedHijos = 0;
  for (let i = 0; i < numChildren; i++) {
    dedHijos += pv.deduccionDescendientes[Math.min(i, 4)];
  }
  dedHijos += under3 * pv.deduccionMenor6;
  deduccionesCuota += dedHijos * childMult;

  const totalAsc =
    Math.max(0, Math.floor(input.ascendants65to74)) +
    Math.max(0, Math.floor(input.ascendants75plus));
  deduccionesCuota += totalAsc * pv.deduccionAscendiente;

  if (input.ageBracket === '65to74') deduccionesCuota += pv.deduccionEdad65;
  if (input.ageBracket === '75plus') deduccionesCuota += pv.deduccionEdad75;

  if (input.taxpayerDisability === '33to64') deduccionesCuota += pv.deduccionDiscapacidad33;
  if (input.taxpayerDisability === '65plus_or_mobility') {
    deduccionesCuota += pv.deduccionDiscapacidadAsistencia;
  }

  const cDisc33 = Math.min(numChildren, Math.max(0, Math.floor(input.childrenDisability33)));
  const cDisc65 = Math.min(
    Math.max(0, numChildren - cDisc33),
    Math.max(0, Math.floor(input.childrenDisability65))
  );
  deduccionesCuota +=
    (cDisc33 * pv.deduccionDiscapacidad33 + cDisc65 * pv.deduccionDiscapacidad65) * childMult;

  const cuotaLiquidaForal = round2(Math.max(0, cuotaBrutaForal - deduccionesCuota));
  const deduccionesAplicadas = round2(Math.min(cuotaBrutaForal, deduccionesCuota));

  const tramosCombinados = buildCombinedBracketsView(
    baseLiquidableGeneral,
    [],
    region.scale,
    true,
    false
  );

  const tipoEfectivo = grossAnnual > 0 ? round2((cuotaLiquidaForal / grossAnnual) * 100) : 0;

  return {
    regime: 'foral_pv',
    rendimientoIntegro: round2(grossAnnual),
    cotizacionesDeducibles: round2(ssDeductible),
    otrosGastosArt19ae: round2(otrosGastosArt19ae),
    rendimientoNetoPrevio: round2(rendimientoNetoPrevio),
    gastosArt19f: 0,
    reduccionArt20: round2(bonifEfectiva),
    rendimientoNetoReducido: round2(rendimientoNetoReducido),
    reduccionTributacionConjunta: round2(reduccionTributacionConjunta),
    reduccionPensionCompensatoria: round2(reduccionPensionCompensatoria),
    baseLiquidableGeneral: round2(baseLiquidableGeneral),

    minimoPersonalFamiliarEstatal: 0,
    minimoPersonalFamiliarAutonomico: 0,

    tramosEstatales: [],
    tramosAutonomicos: scaleRes.rows,
    tramosCombinados,

    cuotaBrutaEstatal: 0,
    cuotaMinimoEstatal: 0,
    cuotaIntegraEstatal: 0,

    cuotaBrutaAutonomica: round2(cuotaBrutaForal),
    cuotaMinimoAutonomica: 0,
    cuotaIntegraAutonomica: round2(cuotaBrutaForal),

    deduccionCeutaMelillaLaPalma: 0,
    deduccionCeutaMelillaEstatal: 0,
    deduccionCeutaMelillaAutonomica: 0,
    deduccionSmi2027: 0,
    deduccionesForalesCuota: deduccionesAplicadas,

    cuotaLiquidaEstatal: 0,
    cuotaLiquidaAutonomica: cuotaLiquidaForal,
    cuotaLiquidaTotal: cuotaLiquidaForal,

    tipoEfectivoEstatal: 0,
    tipoEfectivoAutonomico: tipoEfectivo,
    tipoEfectivoTotal: tipoEfectivo,

    tipoMarginalEstatal: 0,
    tipoMarginalAutonomico: scaleRes.marginalRate,
    tipoMarginalTotalNominal: scaleRes.marginalRate,
    tipoMarginalTotalEfectivo: scaleRes.marginalRate,

    retencionAeatAnualEstimada: cuotaLiquidaForal,
    tipoRetencionAeat: tipoEfectivo,
    diferenciaDeclaracionRenta: 0,
    exentoRetencionArt81: grossAnnual <= 20000 && cuotaLiquidaForal === 0,
  };
}

function calculateIrpfNavarra(
  input: PayrollInput,
  grossAnnual: number,
  ssDeductible: number,
  region: RegionFiscalData
): IrpfBreakdown {
  const nv = NAVARRA_2027;
  const otrosGastosArt19ae = Math.max(0, input.unionDuesAnnual);
  const rendimientoNetoPrevio = Math.max(0, grossAnnual - ssDeductible - otrosGastosArt19ae);
  const reduccionPensionCompensatoria = Math.max(0, input.spousalAlimonyAnnual);
  const baseLiquidableGeneral = Math.max(0, rendimientoNetoPrevio - reduccionPensionCompensatoria);

  const scaleRes = applyProgressiveScale(baseLiquidableGeneral, region.scale);
  const cuotaBrutaForal = scaleRes.total;

  let dedTrabajo = 0;
  if (rendimientoNetoPrevio > 0) {
    const dt = nv.deduccionTrabajo;
    if (rendimientoNetoPrevio <= dt.t1Limite) {
      dedTrabajo = dt.t1Importe;
    } else if (rendimientoNetoPrevio <= dt.t2Limite) {
      dedTrabajo = dt.t1Importe - dt.t2Pendiente * (rendimientoNetoPrevio - dt.t1Limite);
    } else if (rendimientoNetoPrevio <= dt.t3Limite) {
      dedTrabajo = dt.t3Importe;
    } else if (rendimientoNetoPrevio <= dt.t4Limite) {
      dedTrabajo = dt.t3Importe - dt.t4Pendiente * (rendimientoNetoPrevio - dt.t3Limite);
    } else {
      dedTrabajo = dt.t5Importe;
    }
    // Art. 62.5 TRLFIRPF Navarra: incremento +50 % (33-64 %) o +100 % (>= 65 %) para trabajadores activos con discapacidad
    if (input.taxpayerDisability === '33to64') dedTrabajo *= dt.discapacidad33Mult;
    if (input.taxpayerDisability === '65plus_or_mobility') dedTrabajo *= dt.discapacidad65Mult;
  }

  let dedMinPersonal = nv.minimoPersonalBase;
  // Art. 75 TRLFIRPF Navarra: en tributación conjunta con cónyuge sin rentas, el cónyuge aplica su mínimo personal general
  if (input.tributacionConjunta && input.familySituation === 'casado_conyuge_sin_rentas') {
    dedMinPersonal += nv.minimoPersonalBase;
  }
  // Art. 62.9.a TRLFIRPF Navarra: el incremento de >=75 años sustituye al de >=65 años (no se acumulan)
  if (input.ageBracket === '65to74') dedMinPersonal += nv.edad65;
  if (input.ageBracket === '75plus') dedMinPersonal += nv.edad75;
  if (input.taxpayerDisability === '33to64') dedMinPersonal += nv.discapacidad33;
  if (input.taxpayerDisability === '65plus_or_mobility') dedMinPersonal += nv.discapacidad65;

  const crb = nv.complementoRentasBajas;
  if (rendimientoNetoPrevio > 0 && rendimientoNetoPrevio <= crb.limite1) {
    dedMinPersonal += crb.importe1;
  } else if (rendimientoNetoPrevio > crb.limite1 && rendimientoNetoPrevio <= crb.limite2) {
    dedMinPersonal += crb.importe1 - crb.pendiente1 * (rendimientoNetoPrevio - crb.limite1);
  } else if (rendimientoNetoPrevio > crb.limite2 && rendimientoNetoPrevio <= crb.limite3) {
    dedMinPersonal += crb.importe2 - crb.pendiente2 * (rendimientoNetoPrevio - crb.limite2);
  }

  const numChildren = Math.max(0, Math.floor(input.numChildren));
  const under3 = Math.min(numChildren, Math.max(0, Math.floor(input.childrenUnder3)));
  const childMult =
    input.familySituation === 'monoparental' ||
    input.tributacionConjunta ||
    input.childrenExclusive
      ? 1.0
      : 0.5;

  let dedHijos = 0;
  for (let i = 0; i < numChildren; i++) {
    dedHijos += nv.descendientes[Math.min(i, 5)];
  }
  dedHijos += under3 * nv.descendienteMenor3;

  const cDisc33 = Math.min(numChildren, Math.max(0, Math.floor(input.childrenDisability33)));
  const cDisc65 = Math.min(
    Math.max(0, numChildren - cDisc33),
    Math.max(0, Math.floor(input.childrenDisability65))
  );
  dedHijos +=
    cDisc33 * nv.descendienteDiscapacidad33 + cDisc65 * nv.descendienteDiscapacidad65;

  // Art. 62.9 TRLFIRPF Navarra: ascendiente >=75 años aplica 614 € en lugar de 277 € (no se acumulan)
  const dedAsc =
    Math.max(0, Math.floor(input.ascendants65to74)) * nv.ascendiente65 +
    Math.max(0, Math.floor(input.ascendants75plus)) * nv.ascendiente75;

  const totalDeduccionesCuota = dedTrabajo + dedMinPersonal + dedHijos * childMult + dedAsc;
  const cuotaLiquidaForal = round2(Math.max(0, cuotaBrutaForal - totalDeduccionesCuota));
  const deduccionesAplicadas = round2(Math.min(cuotaBrutaForal, totalDeduccionesCuota));

  const tramosCombinados = buildCombinedBracketsView(
    baseLiquidableGeneral,
    [],
    region.scale,
    true,
    false
  );

  const tipoEfectivo = grossAnnual > 0 ? round2((cuotaLiquidaForal / grossAnnual) * 100) : 0;

  return {
    regime: 'foral_navarra',
    rendimientoIntegro: round2(grossAnnual),
    cotizacionesDeducibles: round2(ssDeductible),
    otrosGastosArt19ae: round2(otrosGastosArt19ae),
    rendimientoNetoPrevio: round2(rendimientoNetoPrevio),
    gastosArt19f: 0,
    reduccionArt20: 0,
    rendimientoNetoReducido: round2(rendimientoNetoPrevio),
    reduccionTributacionConjunta: 0,
    reduccionPensionCompensatoria: round2(reduccionPensionCompensatoria),
    baseLiquidableGeneral: round2(baseLiquidableGeneral),

    minimoPersonalFamiliarEstatal: 0,
    minimoPersonalFamiliarAutonomico: 0,

    tramosEstatales: [],
    tramosAutonomicos: scaleRes.rows,
    tramosCombinados,

    cuotaBrutaEstatal: 0,
    cuotaMinimoEstatal: 0,
    cuotaIntegraEstatal: 0,

    cuotaBrutaAutonomica: round2(cuotaBrutaForal),
    cuotaMinimoAutonomica: 0,
    cuotaIntegraAutonomica: round2(cuotaBrutaForal),

    deduccionCeutaMelillaLaPalma: 0,
    deduccionCeutaMelillaEstatal: 0,
    deduccionCeutaMelillaAutonomica: 0,
    deduccionSmi2027: 0,
    deduccionesForalesCuota: deduccionesAplicadas,

    cuotaLiquidaEstatal: 0,
    cuotaLiquidaAutonomica: cuotaLiquidaForal,
    cuotaLiquidaTotal: cuotaLiquidaForal,

    tipoEfectivoEstatal: 0,
    tipoEfectivoAutonomico: tipoEfectivo,
    tipoEfectivoTotal: tipoEfectivo,

    tipoMarginalEstatal: 0,
    tipoMarginalAutonomico: scaleRes.marginalRate,
    tipoMarginalTotalNominal: scaleRes.marginalRate,
    tipoMarginalTotalEfectivo: scaleRes.marginalRate,

    retencionAeatAnualEstimada: cuotaLiquidaForal,
    tipoRetencionAeat: tipoEfectivo,
    diferenciaDeclaracionRenta: 0,
    exentoRetencionArt81: grossAnnual <= 17000 && cuotaLiquidaForal === 0,
  };
}

/**
 * Función principal: calcula la nómina completa 2027 incluyendo Retribución Flexible,
 * Bonus, Dietas, Kilometraje, Regalos de empresa y Coste Total Empresa.
 */
export function calculatePayrollFromGross(
  input: PayrollInput,
  grossAnnualOverride?: number
): PayrollResult {
  const region = REGIONS_2027[input.regionId];
  const civilServantBreakdown =
    input.mode === 'funcionario'
      ? calculateCivilServantGross(input.civilServant, input.regionId)
      : null;

  const rawBaseGross = round2(
    grossAnnualOverride !== undefined
      ? Math.max(0, grossAnnualOverride)
      : civilServantBreakdown
        ? civilServantBreakdown.brutoAnualTotal
        : Math.max(0, input.grossAnnual)
  );

  // Plus de residencia +25 % en sector privado para Ceuta y Melilla (si el usuario lo activa aparte del salario base)
  const privatePlusResidenciaAnnual =
    input.mode === 'cuenta_ajena' &&
    (input.regionId === 'ceuta' || input.regionId === 'melilla') &&
    input.applyCeutaMelillaPrivatePlus25
      ? round2(rawBaseGross * CEUTA_MELILLA_PLUS_RESIDENCIA_PRIVADO_RATE)
      : 0;

  const baseGrossAnnual = round2(rawBaseGross + privatePlusResidenciaAnnual);

  const benRaw = evaluateBenefitsAndExtras(baseGrossAnnual, input.benefits);
  const totalCompensationPackageAnnual = round2(
    baseGrossAnnual + benRaw.totalCompanyExtraCostBeforeSS
  );

  // 1. Seguridad Social (calculada sobre ssComputableGrossAnnual)
  const socialSecurityBase = calculateSocialSecurity(
    input,
    benRaw.ssComputableGrossAnnual,
    totalCompensationPackageAnnual,
    civilServantBreakdown
  );

  // 2. Ingreso a cuenta sobre regalos de empresa si lo asume la empresa (art. 43.2 LIRPF)
  let irpf = calculateIrpfByRegime(
    input,
    benRaw.irpfTaxableGrossAnnual,
    socialSecurityBase.totalTrabajadorAnual,
    region
  );

  let giftsIngresoACuentaEmpresa = 0;
  if (benRaw.giftsAnnual > 0 && input.benefits.giftsTaxPaidByCompany) {
    const retRate = irpf.tipoEfectivoTotal / 100;
    giftsIngresoACuentaEmpresa = round2(benRaw.giftsAnnual * retRate);
    // Art. 43.2 LIRPF: el ingreso a cuenta no repercutido se suma al valor de la retribución en especie
    irpf = calculateIrpfByRegime(
      input,
      round2(benRaw.irpfTaxableGrossAnnual + giftsIngresoACuentaEmpresa),
      socialSecurityBase.totalTrabajadorAnual,
      region
    );
  }

  // Actualizar coste empresa con el ingreso a cuenta de regalos si lo asume la empresa
  const socialSecurity: SocialSecurityBreakdown =
    giftsIngresoACuentaEmpresa > 0
      ? {
          ...socialSecurityBase,
          costeTotalEmpresaAnual: round2(
            socialSecurityBase.costeTotalEmpresaAnual + giftsIngresoACuentaEmpresa
          ),
          costeTotalEmpresaMensual: round2(
            (socialSecurityBase.costeTotalEmpresaAnual + giftsIngresoACuentaEmpresa) / 12
          ),
        }
      : socialSecurityBase;

  // 3. Calcular ahorro EXACTO en IRPF por retribución flexible (comparando sin vs con exención)
  let flexIrpfSavingsAnnual = 0;
  if (benRaw.flexExemptIrpfAnnual > 0) {
    const irpfWithoutFlex = calculateIrpfByRegime(
      input,
      round2(
        benRaw.irpfTaxableGrossAnnual +
          benRaw.flexExemptIrpfAnnual +
          giftsIngresoACuentaEmpresa
      ),
      socialSecurity.totalTrabajadorAnual,
      region
    );
    flexIrpfSavingsAnnual = round2(Math.max(0, irpfWithoutFlex.cuotaLiquidaTotal - irpf.cuotaLiquidaTotal));
  }

  // 4. Calcular neto real estimado del bonus (diferencia de neto con vs sin bonus)
  let bonusNetEstimated = 0;
  if (benRaw.bonusAnnual > 0) {
    const noBonusInput: PayrollInput = {
      ...input,
      benefits: { ...input.benefits, bonusAnnual: 0 },
    };
    const benNoBonus = evaluateBenefitsAndExtras(baseGrossAnnual, noBonusInput.benefits);
    const ssNoBonus = calculateSocialSecurity(
      noBonusInput,
      benNoBonus.ssComputableGrossAnnual,
      round2(baseGrossAnnual + benNoBonus.totalCompanyExtraCostBeforeSS),
      civilServantBreakdown
    );
    const irpfNoBonus = calculateIrpfByRegime(
      noBonusInput,
      benNoBonus.irpfTaxableGrossAnnual,
      ssNoBonus.totalTrabajadorAnual,
      region
    );
    const extraSSFromBonus = Math.max(0, socialSecurity.totalTrabajadorAnual - ssNoBonus.totalTrabajadorAnual);
    const extraIrpfFromBonus = Math.max(0, irpf.cuotaLiquidaTotal - irpfNoBonus.cuotaLiquidaTotal);
    bonusNetEstimated = round2(Math.max(0, benRaw.bonusAnnual - extraSSFromBonus - extraIrpfFromBonus));
  }

  const benefits: BenefitsBreakdown = {
    ...benRaw,
    flexIrpfSavingsAnnual,
    flexIrpfSavingsMonthly: round2(flexIrpfSavingsAnnual / 12),
    bonusNetEstimated,
    giftsIngresoACuentaEmpresa,
  };

  // 5. IRPF efectivo usado para el neto del trabajador
  // (si la empresa pagó el ingreso a cuenta de regalos, esa parte ya la ingresó la empresa a Hacienda)
  const rawEffectiveIrpf =
    input.useAeatWithholdingForMonthly &&
    (region.regime === 'comun' || region.regime === 'ceuta_melilla')
      ? irpf.retencionAeatAnualEstimada
      : irpf.cuotaLiquidaTotal;

  const workerIrpfOutOfPocket = round2(Math.max(0, rawEffectiveIrpf - giftsIngresoACuentaEmpresa));

  // Dinero líquido que entra en cuenta bancaria vs valor total neto (cuenta + tarjetas/vales/regalos)
  const cashGrossForWorker = round2(
    totalCompensationPackageAnnual - benefits.totalInKindValueAnnual
  );
  const netCashBankAnnual = round2(
    Math.max(0, cashGrossForWorker - socialSecurity.totalTrabajadorAnual - workerIrpfOutOfPocket)
  );
  const netAnnual = round2(netCashBankAnnual + benefits.totalInKindValueAnnual);

  const payFrequency = input.mode === 'funcionario' ? 14 : input.payFrequency;

  // Desglose mensual ordinario y paga extra
  // Nota: el bonus puntual se excluye de la nómina mensual fija para no inflar artificialmente el mes normal
  const annualCashForRegularPaychecks = Math.max(0, netCashBankAnnual - bonusNetEstimated);
  const annualIrpfRegular =
    benefits.bonusAnnual > 0
      ? Math.max(0, workerIrpfOutOfPocket - Math.max(0, benefits.bonusAnnual - bonusNetEstimated))
      : workerIrpfOutOfPocket;

  let brutoMesOrdinario = 0;
  let brutoPagaExtra = 0;
  let irpfMesOrdinario = 0;
  let irpfPagaExtra = 0;
  let ssMesOrdinario = socialSecurity.totalTrabajadorMesOrdinario;
  let ssPagaExtra = 0;
  let netoMesOrdinario = 0;
  let netoPagaExtra = 0;

  if (input.mode === 'funcionario' && civilServantBreakdown) {
    brutoMesOrdinario = civilServantBreakdown.brutoMesOrdinario;
    brutoPagaExtra = civilServantBreakdown.brutoPagaExtra;
    const irpfRatio = baseGrossAnnual > 0 ? rawEffectiveIrpf / baseGrossAnnual : 0;
    irpfMesOrdinario = round2(brutoMesOrdinario * irpfRatio);
    irpfPagaExtra = round2(brutoPagaExtra * irpfRatio);
    ssMesOrdinario = socialSecurity.totalTrabajadorMesOrdinario;
    ssPagaExtra = socialSecurity.totalTrabajadorPagaExtra;
    netoMesOrdinario = round2(
      Math.max(
        0,
        brutoMesOrdinario -
          ssMesOrdinario -
          irpfMesOrdinario +
          (benefits.totalExemptExpensesCashAnnual + benefits.teleworkAnnual) / 12 -
          (benefits.flexMode === 'salary_sacrifice' ? benefits.totalFlexAnnual / 12 : 0)
      )
    );
    netoPagaExtra = round2(Math.max(0, brutoPagaExtra - ssPagaExtra - irpfPagaExtra));
  } else if (payFrequency === 12) {
    brutoMesOrdinario = round2(baseGrossAnnual / 12);
    irpfMesOrdinario = round2(annualIrpfRegular / 12);
    ssMesOrdinario = round2(socialSecurity.totalTrabajadorAnual / 12);
    netoMesOrdinario = round2(annualCashForRegularPaychecks / 12);
    brutoPagaExtra = 0;
    irpfPagaExtra = 0;
    ssPagaExtra = 0;
    netoPagaExtra = 0;
  } else {
    brutoMesOrdinario = round2(baseGrossAnnual / 14);
    brutoPagaExtra = round2(baseGrossAnnual / 14);
    ssMesOrdinario = round2(socialSecurity.totalTrabajadorAnual / 12);
    ssPagaExtra = 0;
    irpfMesOrdinario = round2(annualIrpfRegular / 14);
    irpfPagaExtra = round2(annualIrpfRegular / 14);
    netoPagaExtra = round2(Math.max(0, brutoPagaExtra - irpfPagaExtra));
    netoMesOrdinario = round2(
      Math.max(0, (annualCashForRegularPaychecks - netoPagaExtra * 2) / 12)
    );
  }

  return {
    grossAnnual: baseGrossAnnual,
    privatePlusResidenciaAnnual,
    totalCompensationPackageAnnual,
    netAnnual,
    netCashBankAnnual,
    inKindAnnual: benefits.totalInKindValueAnnual,
    effectiveIrpfAnnualUsedForNet: rawEffectiveIrpf,
    payFrequency,
    brutoMesOrdinario,
    netoMesOrdinario,
    irpfMesOrdinario,
    ssMesOrdinario,
    brutoPagaExtra,
    netoPagaExtra,
    irpfPagaExtra,
    ssPagaExtra,
    netoMesConExtra: round2(netoMesOrdinario + netoPagaExtra),
    netoMensualProrrateado12: round2(netAnnual / 12),
    netoBancoMensualProrrateado12: round2(netCashBankAnnual / 12),
    socialSecurity,
    irpf,
    benefits,
    civilServantBreakdown,
    region,
  };
}

export function solveGrossFromTargetNet(
  input: PayrollInput,
  targetNet: number,
  period: 'monthly' | 'annual'
): PayrollResult {
  const safeTarget = Math.max(0, targetNet);
  const evalInput: PayrollInput = { ...input, mode: 'cuenta_ajena', direction: 'bruto_a_neto' };

  if (safeTarget === 0) {
    return calculatePayrollFromGross(evalInput, 0);
  }

  const getMetric = (res: PayrollResult): number =>
    period === 'annual' ? res.netAnnual : res.netoMesOrdinario;

  let low = 0;
  let high = period === 'annual' ? Math.max(safeTarget * 3, 100000) : Math.max(safeTarget * 40, 100000);

  while (getMetric(calculatePayrollFromGross(evalInput, high)) < safeTarget && high < 10_000_000) {
    high *= 2;
  }

  for (let i = 0; i < 65; i++) {
    const mid = (low + high) / 2;
    const res = calculatePayrollFromGross(evalInput, mid);
    if (getMetric(res) < safeTarget) {
      low = mid;
    } else {
      high = mid;
    }
  }

  const solvedGross = round2((low + high) / 2);
  return calculatePayrollFromGross(evalInput, solvedGross);
}

export function calculatePayroll(input: PayrollInput): PayrollResult {
  if (input.mode === 'cuenta_ajena' && input.direction === 'neto_a_bruto') {
    return solveGrossFromTargetNet(input, input.targetNet, input.targetNetPeriod);
  }
  return calculatePayrollFromGross(input);
}

export function compareAllRegions(
  input: PayrollInput,
  grossAnnual: number
): RegionComparisonItem[] {
  const baseResult = calculatePayrollFromGross(
    { ...input, useAeatWithholdingForMonthly: false },
    grossAnnual
  );

  const items: RegionComparisonItem[] = REGION_ORDER.map((regionId) => {
    const simInput: PayrollInput = {
      ...input,
      regionId,
      useAeatWithholdingForMonthly: false,
      applyCeutaMelilla60: regionId === 'ceuta' || regionId === 'melilla' ? true : input.applyCeutaMelilla60,
      applyLaPalma60: regionId === 'canarias' ? input.applyLaPalma60 : false,
    };

    const res = calculatePayrollFromGross(simInput, grossAnnual);

    return {
      regionId,
      regionName: res.region.name,
      shortName: res.region.shortName,
      regime: res.region.regime,
      irpfTotal: res.irpf.cuotaLiquidaTotal,
      irpfEstatal: res.irpf.cuotaLiquidaEstatal,
      irpfAutonomico: res.irpf.cuotaLiquidaAutonomica,
      tipoEfectivoTotal: res.irpf.tipoEfectivoTotal,
      tipoEfectivoEstatal: res.irpf.tipoEfectivoEstatal,
      tipoEfectivoAutonomico: res.irpf.tipoEfectivoAutonomico,
      tipoMarginalEfectivo: res.irpf.tipoMarginalTotalEfectivo,
      netAnnual: res.netAnnual,
      netMonthly12: res.netoMensualProrrateado12,
      differenceVsSelected: round2(res.netAnnual - baseResult.netAnnual),
    };
  });

  return items.sort((a, b) => b.netAnnual - a.netAnnual);
}
