import type {
  CivilServantSubgroup,
  EmployerSectorId,
  RegionalMinimums,
  RegionFiscalData,
  RegionId,
  ResidencyIslandZone,
  TaxBracket,
} from './types';

/**
 * SECTORES AT/EP (Accidentes de Trabajo y Enfermedades Profesionales — Tarifa Primas CNAE-2025)
 * Cotización exclusiva a cargo de la empresa (tipos orientativos de referencia según actividad CNAE-2025).
 */
export const EMPLOYER_ATEP_SECTORS: Record<
  EmployerSectorId,
  { id: EmployerSectorId; label: string; rate: number; examples: string }
> = {
  oficinas: {
    id: 'oficinas',
    label: 'Oficinas, Tecnología y Consultoría',
    rate: 1.5,
    examples: 'Software, banca, despachos, administración (tarifa más común)',
  },
  comercio_hosteleria: {
    id: 'comercio_hosteleria',
    label: 'Comercio, Hostelería y Sanidad',
    rate: 2.0,
    examples: 'Tiendas, restaurantes, clínicas, hoteles',
  },
  industria_logistica: {
    id: 'industria_logistica',
    label: 'Industria, Fábricas y Logística',
    rate: 3.35,
    examples: 'Manufactura, almacenes, reparto, talleres',
  },
  construccion_transporte: {
    id: 'construccion_transporte',
    label: 'Construcción y Transporte Pesado',
    rate: 6.7,
    examples: 'Obra civil, edificación, transporte mercancías',
  },
};

/**
 * LÍMITES LEGALES RETRIBUCIÓN FLEXIBLE, DIETAS Y KILOMETRAJE 2027
 * Art. 42 LIRPF, Art. 9 y 45-46 bis RIRPF, Art. 147 LGSS, Art. 18.2 LIRPF, Art. 26.1 ET
 */
export const BENEFITS_LIMITS_2027 = {
  maxSacrificePctOfGross: 0.3, // Art. 26.1 ET: máximo 30 % del salario en especie
  minCashSalaryAfterSacrifice: 18004.0, // SMI 2027 mínimo en dinero
  mealVoucherMaxPerDay: 11.0, // Art. 45 RIRPF: 11 €/día laborable (exento IRPF, SÍ cotiza SS)
  transportCardMaxAnnual: 1500.0, // Art. 46 bis RIRPF: 1.500 €/año (exento IRPF, SÍ cotiza SS)
  healthInsuranceMaxPerPerson: 500.0, // Art. 42.3.c LIRPF: 500 €/persona/año (SÍ cotiza SS)
  healthInsuranceMaxDisabled: 1500.0, // 1.500 €/año si persona con discapacidad
  companySharesMaxAnnual: 12000.0, // Art. 42.3.f LIRPF: 12.000 €/año (mantenimiento 3 años)
  mileageExemptPerKm: 0.26, // Orden HFP/792/2023 · Art. 9 RIRPF: 0,26 €/km (exento IRPF y SS)
  perDiemSpainNoOvernight: 26.67, // Art. 9 RIRPF: 26,67 €/día (exento IRPF y SS)
  perDiemSpainOvernight: 53.34, // Art. 9 RIRPF: 53,34 €/día (exento IRPF y SS)
  perDiemAbroadNoOvernight: 48.08, // Art. 9 RIRPF: 48,08 €/día extranjero
  perDiemAbroadOvernight: 91.35, // Art. 9 RIRPF: 91,35 €/día extranjero
  multiYearBonusReductionRate: 0.3, // Art. 18.2 LIRPF: reducción 30 % en IRPF (> 2 años)
  multiYearBonusMaxBase: 300000.0, // Límite base de reducción art. 18.2
} as const;

/**
 * ESCALA ESTATAL GENERAL IRPF 2027 (Artículo 63.1.1.º Ley 35/2006 LIRPF)
 * Idéntica en todas las CCAA de régimen común y en Ceuta y Melilla.
 */
export const ESCALA_ESTATAL_2027: TaxBracket[] = [
  { from: 0, to: 12450, rate: 9.5 },
  { from: 12450, to: 20200, rate: 12.0 },
  { from: 20200, to: 35200, rate: 15.0 },
  { from: 35200, to: 60000, rate: 18.5 },
  { from: 60000, to: 300000, rate: 22.5 },
  { from: 300000, to: null, rate: 24.5 },
];

/**
 * ESCALA COMPLEMENTARIA CEUTA Y MELILLA 2027 (Disposición Adicional 32.ª y Art. 65 LIRPF)
 * Sustituye a la escala autonómica al carecer las Ciudades Autónomas de competencia normativa.
 * Nota clave: el tipo máximo de la escala complementaria se detiene en el 22,50 % desde 60.000 €.
 * Posteriormente, residentes con rentas obtenidas en Ceuta o Melilla aplican la deducción del 60 % (art. 68.4 LIRPF).
 */
export const ESCALA_COMPLEMENTARIA_CEUTA_MELILLA_2027: TaxBracket[] = [
  { from: 0, to: 12450, rate: 9.5 },
  { from: 12450, to: 20200, rate: 12.0 },
  { from: 20200, to: 35200, rate: 15.0 },
  { from: 35200, to: 60000, rate: 18.5 },
  { from: 60000, to: null, rate: 22.5 },
];

/**
 * ESCALA DE RETENCIONES AEAT 2027 (Artículo 101.1 LIRPF / Art. 85 RIRPF)
 * Aplicada por pagadores en territorio común durante el ejercicio antes de la regularización en la Renta.
 */
export const ESCALA_RETENCIONES_AEAT_2027: TaxBracket[] = [
  { from: 0, to: 12450, rate: 19.0 },
  { from: 12450, to: 20200, rate: 24.0 },
  { from: 20200, to: 35200, rate: 30.0 },
  { from: 35200, to: 60000, rate: 37.0 },
  { from: 60000, to: 300000, rate: 45.0 },
  { from: 300000, to: null, rate: 47.0 },
];

/**
 * MÍNIMOS PERSONALES Y FAMILIARES ESTATALES 2027 (Arts. 57 a 60 LIRPF)
 */
export const MINIMOS_ESTATALES_2027: RegionalMinimums = {
  contribuyente: 5550,
  edad65: 1150,
  edad75: 1400,
  descendientes: [2400, 2700, 4000, 4500],
  descendienteMenor3: 2800,
  ascendiente65: 1150,
  ascendiente75: 1400,
  discapacidad33: 3000,
  discapacidad65: 9000,
  discapacidadAsistencia: 3000,
};

/**
 * SEGURIDAD SOCIAL 2027 — Real Decreto-ley 46/2026 (BOE 16/12/2026) y RD 1013/2026 (BOE 19/11/2026, SMI 2027)
 * Nota base máxima: el art. 3 RDL 46/2026 aplica +4,7 % (3,5 % IPC + 1,2 % DT 38.ª LGSS) sobre 5.101,20 € -> 5.340,96 €/mes
 * (el Proyecto de Orden de Cotización 2027 recoge un redondeo técnico a 5.341,20 €/mes pendiente de publicación definitiva en BOE).
 */
export const SEGURIDAD_SOCIAL_2027 = {
  smiMensual14: 1286.0,
  smiAnual: 18004.0,
  baseMinimaMensual: 1500.33, // SMI + 1/6 (1.286 * 7 / 6)
  baseMaximaMensual: 5340.96, // +4,7 % (3,5 % IPC + 1,2 % DT 38.ª LGSS) sobre 5.101,20 €
  baseMaximaAnual: 64091.52,

  // Tipos trabajador (Régimen General)
  trabajadorCC: 4.7,
  trabajadorDesempleoIndefinido: 1.55,
  trabajadorDesempleoTemporal: 1.6,
  trabajadorFP: 0.1,
  trabajadorMEI: 0.17, // MEI 2027 total = 1,00 % (0,83 % empresa / 0,17 % trabajador)

  // Coeficiente reductor IT (funcionarios post-2011 en RGSS con MUFACE si aplica exclusión IT)
  coeficienteReductorIT: 0.055,

  // Tipos empresa (Régimen General)
  empresaCC: 23.6,
  empresaDesempleoIndefinido: 5.5,
  empresaDesempleoTemporal: 6.7,
  empresaFogasa: 0.2,
  empresaFP: 0.6,
  empresaMEI: 0.83,
  empresaATEPReferencia: 1.5, // Tipo medio servicios / oficinas (CNAE orientativo)

  // Cuota adicional de solidaridad 2027 (DT 42.ª LGSS / RDL 46/2026)
  // Proporción idéntica a CC: 83,39 % empresa / 16,61 % trabajador
  solidaridad: {
    tramo1LimitePct: 0.1, // Hasta +10 % sobre base máxima (5.340,96 € -> 5.875,06 €)
    tramo1Total: 1.38,
    tramo1Trabajador: 0.23,
    tramo1Empresa: 1.15,

    tramo2LimitePct: 0.5, // De +10 % a +50 % sobre base máxima (5.875,06 € -> 8.011,44 €)
    tramo2Total: 1.5,
    tramo2Trabajador: 0.25,
    tramo2Empresa: 1.25,

    tramo3Total: 1.75, // Exceso superior al +50 % (> 8.011,44 €/mes)
    tramo3Trabajador: 0.29,
    tramo3Empresa: 1.46,
  },
} as const;

/**
 * DEDUCCIÓN SMI 2027 — Disposición Adicional 61.ª LIRPF modificada por RDL 38/2026
 * Neutraliza íntegramente la cuota del IRPF para perceptores del SMI 2027 (18.004 €).
 */
export const DEDUCCION_SMI_2027 = {
  umbralPleno: 18004.0,
  umbralLimite: 23171.89,
  importeMaximo: 1033.58,
  pendiente: 0.2,
} as const;

/**
 * ARTÍCULO 20 LIRPF — Reducción por obtención de rendimientos del trabajo
 */
export const REDUCCION_TRABAJO_ART20 = {
  tramo1Limite: 14852.0,
  tramo1Importe: 7302.0,
  tramo2Limite: 17673.52,
  tramo2Pendiente: 1.75,
  tramo3Base: 2364.34,
  tramo3Limite: 19747.5,
  tramo3Pendiente: 1.14,
} as const;

/**
 * LÍMITES EXCLUYENTES DE OBLIGACIÓN DE RETENER — Artículo 81.1 RIRPF
 */
export const LIMITES_RETENCION_ART81 = {
  situacion1: { 0: 15876, 1: 17644, 2: 18694 },
  situacion2: { 0: 17197, 1: 18130, 2: 19262 },
  situacion3: { 0: 15876, 1: 16342, 2: 16867 },
} as const;

/**
 * PAÍS VASCO 2027 (Referencia Bizkaia, Gipuzkoa y Álava) — Régimen Foral (deflactación +3 % aprobada dic. 2026)
 * Nota: Los 3 Territorios Históricos comparten la tarifa deflactada +3 % y la minoración de cuota de 1.664 €;
 * las deducciones familiares y la reducción conjunta (unificada en Bizkaia en 5.043 €) toman Bizkaia 2027 como referencia.
 */
export const PAIS_VASCO_2027 = {
  bonificacionTrabajo: {
    limite1: 14800,
    importe1: 8000,
    limite2: 23000,
    importe2: 3000,
    // Coeficiente legal exacto art. 23 NF 13/2013 Bizkaia (8.000 - 0,6098 * (RNT - 14.800), mín. 3.000 €)
    pendiente: 0.6098,
  },
  minoracionCuotaGeneral: 1664,
  reduccionConjuntaMatrimonio: 5043,
  reduccionConjuntaMonoparental: 5043,
  deduccionDescendientes: [703, 870, 1464, 1731, 2261] as const,
  deduccionMenor6: 406,
  deduccionAscendiente: 341,
  deduccionEdad65: 405,
  deduccionEdad75: 736,
  deduccionDiscapacidad33: 939,
  deduccionDiscapacidad65: 1343,
  deduccionDiscapacidadAsistencia: 1671,
} as const;

/**
 * NAVARRA 2027 — Texto Refundido Ley Foral IRPF (DFL 4/2008, arts. 62.5 y 62.9)
 * Actualizado por Ley Foral de modificación de diversos impuestos para 2027 (mínimos personales y familiares +5 %).
 */
export const NAVARRA_2027 = {
  deduccionTrabajo: {
    t1Limite: 12500,
    t1Importe: 1400,
    t2Limite: 17500,
    t2Pendiente: 0.14,
    t3Limite: 35000,
    t3Importe: 700,
    t4Limite: 50000,
    t4Pendiente: 0.02,
    t5Importe: 400,
    discapacidad33Mult: 1.5, // +50 % trabajador activo con discapacidad 33-64 % (art. 62.5)
    discapacidad65Mult: 2.0, // +100 % trabajador activo con discapacidad >= 65 % (art. 62.5)
  },
  minimoPersonalBase: 1138,
  edad65: 277,
  edad75: 614, // Sustituye a edad65 (no se suma, art. 62.9.a)
  discapacidad33: 804,
  discapacidad65: 2895,
  complementoRentasBajas: {
    limite1: 17500,
    importe1: 1344,
    limite2: 30000,
    pendiente1: 0.09488, // (1.344 - 158) / 12.500 = 0,09488 exacto
    limite3: 32000,
    importe2: 158,
    pendiente2: 0.079, // 158 / 2.000 = 0,079 exacto
  },
  descendientes: [507, 538, 769, 1030, 1167, 1350] as const,
  descendienteMenor3: 676,
  descendienteDiscapacidad33: 708,
  descendienteDiscapacidad65: 2478,
  ascendiente65: 277,
  ascendiente75: 614, // Sustituye a ascendiente65 (no se suma, art. 62.9)
} as const;

/**
 * FUNCIONARIOS PÚBLICOS 2027 — RDL 37/2026 (+4,5 % sobre 2026) y Haberes Reguladores 2027 (RDL 46/2026)
 */
export interface SubgroupData2027 {
  id: CivilServantSubgroup;
  label: string;
  description: string;
  sueldoBaseMensual: number;
  trienioMensual: number;
  sueldoBaseExtra: number;
  trienioExtra: number;
  haberReguladorAnual: number;
  nivelMin: number;
  nivelMax: number;
  nivelPorDefecto: number;
  especificoTipicoMensual: number;
}

export const FUNCIONARIOS_SUBGRUPOS_2027: Record<CivilServantSubgroup, SubgroupData2027> = {
  A1: {
    id: 'A1',
    label: 'Subgrupo A1',
    description: 'Grado universitario / Técnico superior / Cuerpo Superior',
    sueldoBaseMensual: 1449.67,
    trienioMensual: 55.79,
    sueldoBaseExtra: 894.57, // Reducción legal RDL 8/2010 (-38,29 %)
    trienioExtra: 34.44,
    haberReguladorAnual: 54541.46,
    nivelMin: 20,
    nivelMax: 30,
    nivelPorDefecto: 26,
    especificoTipicoMensual: 680,
  },
  A2: {
    id: 'A2',
    label: 'Subgrupo A2',
    description: 'Grado / Diplomatura / Gestión de la Administración',
    sueldoBaseMensual: 1253.5,
    trienioMensual: 45.5,
    sueldoBaseExtra: 914.2, // Reducción legal (-27,07 %)
    trienioExtra: 33.17,
    haberReguladorAnual: 42925.5,
    nivelMin: 16,
    nivelMax: 26,
    nivelPorDefecto: 22,
    especificoTipicoMensual: 480,
  },
  B: {
    id: 'B',
    label: 'Grupo B',
    description: 'Técnico Superior de Formación Profesional',
    sueldoBaseMensual: 1095.73,
    trienioMensual: 39.92,
    sueldoBaseExtra: 947.04, // Reducción legal (-13,57 %)
    trienioExtra: 34.52,
    haberReguladorAnual: 37588.23,
    nivelMin: 14,
    nivelMax: 24,
    nivelPorDefecto: 18,
    especificoTipicoMensual: 410,
  },
  C1: {
    id: 'C1',
    label: 'Subgrupo C1',
    description: 'Bachiller o Técnico / Administrativo',
    sueldoBaseMensual: 941.16,
    trienioMensual: 34.44,
    sueldoBaseExtra: 813.45, // Reducción legal (-13,57 %)
    trienioExtra: 29.73,
    haberReguladorAnual: 32967.51,
    nivelMin: 11,
    nivelMax: 22,
    nivelPorDefecto: 16,
    especificoTipicoMensual: 360,
  },
  C2: {
    id: 'C2',
    label: 'Subgrupo C2',
    description: 'ESO / Auxiliar Administrativo',
    sueldoBaseMensual: 783.31,
    trienioMensual: 23.45,
    sueldoBaseExtra: 776.17, // Ligera reducción (-0,91 %)
    trienioExtra: 23.2,
    haberReguladorAnual: 26082.77,
    nivelMin: 9,
    nivelMax: 18,
    nivelPorDefecto: 14,
    especificoTipicoMensual: 320,
  },
  E: {
    id: 'E',
    label: 'Agrup. Prof. (E)',
    description: 'Agrupaciones Profesionales / Personal Subalterno',
    sueldoBaseMensual: 716.94,
    trienioMensual: 17.66,
    sueldoBaseExtra: 716.94, // 100 % íntegro en paga extra
    trienioExtra: 17.66,
    haberReguladorAnual: 22237.65,
    nivelMin: 7,
    nivelMax: 14,
    nivelPorDefecto: 12,
    especificoTipicoMensual: 280,
  },
};

export const FUNCIONARIOS_CUOTAS = {
  mufaceTrabajadorRate: 0.0169, // 1,69 % sobre haber regulador anual (14 pagas, doble en jun y dic)
  mufaceEstadoRate: 0.041, // 4,10 % aportación estatal
  derechosPasivosRate: 0.0386, // 3,86 % sobre haber regulador anual (14 pagas, doble en jun y dic)
} as const;

/**
 * INDEMNIZACIÓN POR RESIDENCIA FUNCIONARIOS 2027 (12 mensualidades ordinarias · NO en pagas extra)
 * Actualización +4,5 % sobre cuantías 2026 (RDL 37/2026) + Equiparación Baleares (RDL 19/2026 / Orden PJC/683/2026)
 */
export interface ResidencyAllowanceEntry {
  baseMensual: number;
  trienioMensual: number;
}

export const INDEMNIZACION_RESIDENCIA_2027: Record<
  ResidencyIslandZone,
  {
    label: string;
    legalNote: string;
    bySubgroup: Record<CivilServantSubgroup, ResidencyAllowanceEntry>;
  }
> = {
  ceuta_melilla: {
    label: 'Ceuta y Melilla',
    legalNote: '12 pagas ordinarias · Tabla AGE/Hacienda 2027 (+4,5 % RDL 37/2026) con complemento por trienio',
    bySubgroup: {
      A1: { baseMensual: 1152.18, trienioMensual: 69.73 },
      A2: { baseMensual: 857.7, trienioMensual: 53.23 },
      B: { baseMensual: 857.7, trienioMensual: 53.23 },
      C1: { baseMensual: 699.36, trienioMensual: 42.7 },
      C2: { baseMensual: 461.34, trienioMensual: 28.76 },
      E: { baseMensual: 408.95, trienioMensual: 17.25 },
    },
  },
  canarias_capitalinas: {
    label: 'Canarias (Gran Canaria y Tenerife)',
    legalNote: '12 pagas ordinarias · Tabla AGE 2027 (+4,5 % RDL 37/2026)',
    bySubgroup: {
      A1: { baseMensual: 203.59, trienioMensual: 0 },
      A2: { baseMensual: 146.66, trienioMensual: 0 },
      B: { baseMensual: 146.66, trienioMensual: 0 },
      C1: { baseMensual: 118.19, trienioMensual: 0 },
      C2: { baseMensual: 77.46, trienioMensual: 0 },
      E: { baseMensual: 61.2, trienioMensual: 0 },
    },
  },
  canarias_otras_islas: {
    label: 'Canarias (La Palma, Lanzarote, Fuerteventura, La Gomera y El Hierro)',
    legalNote: '12 pagas ordinarias · Islas no capitalinas 2027 (+4,5 % RDL 37/2026) con complemento por trienio',
    bySubgroup: {
      A1: { baseMensual: 678.33, trienioMensual: 47.03 },
      A2: { baseMensual: 488.42, trienioMensual: 34.33 },
      B: { baseMensual: 488.42, trienioMensual: 34.33 },
      C1: { baseMensual: 393.47, trienioMensual: 27.73 },
      C2: { baseMensual: 257.85, trienioMensual: 18.21 },
      E: { baseMensual: 203.61, trienioMensual: 14.43 },
    },
  },
  baleares_mallorca: {
    label: 'Illes Balears (Mallorca)',
    legalNote: '12 pagas ordinarias · Equiparación RDL 19/2026 + 4,5 % RDL 37/2026',
    bySubgroup: {
      A1: { baseMensual: 224.27, trienioMensual: 0 },
      A2: { baseMensual: 183.3, trienioMensual: 0 },
      B: { baseMensual: 183.3, trienioMensual: 0 },
      C1: { baseMensual: 151.12, trienioMensual: 0 },
      C2: { baseMensual: 124.58, trienioMensual: 0 },
      E: { baseMensual: 110.05, trienioMensual: 0 },
    },
  },
  baleares_otras_islas: {
    label: 'Illes Balears (Menorca, Ibiza y Formentera)',
    legalNote: '12 pagas ordinarias · Equiparación RDL 19/2026 + 4,5 % RDL 37/2026',
    bySubgroup: {
      A1: { baseMensual: 729.07, trienioMensual: 0 },
      A2: { baseMensual: 524.96, trienioMensual: 0 },
      B: { baseMensual: 524.96, trienioMensual: 0 },
      C1: { baseMensual: 423.33, trienioMensual: 0 },
      C2: { baseMensual: 311.32, trienioMensual: 0 },
      E: { baseMensual: 274.96, trienioMensual: 0 },
    },
  },
};

/**
 * BONIFICACIÓN EMPRESARIAL SS EN CEUTA Y MELILLA 2027 (Art. 31 RDL 1/2023 modificado por RDL 22/2026, BOE 02/09/2026)
 * 75 % de bonificación en las cuotas empresariales de CC, Desempleo, FOGASA y FP en contratos indefinidos
 * (y sustitución por IT/nacimiento) en sectores cualificados (no aplica a MEI ni AT/EP).
 */
export const CEUTA_MELILLA_EMPRESA_BONIFICACION_2027 = 0.75;
export const CEUTA_MELILLA_PLUS_RESIDENCIA_PRIVADO_RATE = 0.25;

/**
 * COMPLEMENTO DE DESTINO 2027 (Niveles 1 al 30, cuantía mensual en 14 pagas)
 * Actualización +4,5 % (RDL 37/2026)
 */
export const COMPLEMENTO_DESTINO_2027: Record<number, number> = {
  1: 119.98,
  2: 133.59,
  3: 147.23,
  4: 160.83,
  5: 174.47,
  6: 188.08,
  7: 201.72,
  8: 215.35,
  9: 266.65,
  10: 293.76,
  11: 320.93,
  12: 348.04,
  13: 375.2,
  14: 398.74,
  15: 428.02,
  16: 457.43,
  17: 486.71,
  18: 516.08,
  19: 565.39,
  20: 574.76,
  21: 622.46,
  22: 666.43,
  23: 714.12,
  24: 761.85,
  25: 809.53,
  26: 912.68,
  27: 1040.27,
  28: 1088.07,
  29: 1135.8,
  30: 1266.3,
};

/**
 * TODAS LAS 19 COMUNIDADES Y CIUDADES AUTÓNOMAS DE ESPAÑA — IRPF 2027
 * Escalas autonómicas exactas + Mínimos personales y familiares autonómicos propios.
 */
export const REGIONS_2027: Record<RegionId, RegionFiscalData> = {
  andalucia: {
    id: 'andalucia',
    name: 'Andalucía',
    shortName: 'Andalucía',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 13000, rate: 9.25 },
      { from: 13000, to: 21100, rate: 11.75 },
      { from: 21100, to: 35200, rate: 14.75 },
      { from: 35200, to: 60000, rate: 18.25 },
      { from: 60000, to: null, rate: 22.5 },
    ],
    minimosAutonomicos: {
      contribuyente: 5790,
      edad65: 1200,
      edad75: 1460,
      descendientes: [2510, 2820, 4170, 4700],
      descendienteMenor3: 2920,
      ascendiente65: 1200,
      ascendiente75: 1460,
      discapacidad33: 3130,
      discapacidad65: 9390,
      discapacidadAsistencia: 3130,
    },
    minCombinedRate: 18.75,
    maxCombinedRate: 47.0,
    legalSource: 'Presupuestos Andalucía 2027 (aprobados 22/12/2026 · BOJA) y Ley 5/2021 de Tributos Cedidos',
    summary: '5 tramos autonómicos rebajados −0,25 puntos hasta 60.000 € (9,25 % – 22,50 %) y mínimo propio de 5.790 €.',
    highlights: [
      'Rebaja aprobada para 2027 de −0,25 puntos en los 4 primeros tramos (9,25 % / 11,75 % / 14,75 % / 18,25 %).',
      'Mínimo personal y familiar autonómico incrementado un +4,3 % (5.790 € contribuyente, 2.510 € primer hijo).',
      'Tipo marginal máximo combinado del 47,00 % (24,50 % estatal + 22,50 % autonómico desde 300.000 €).',
    ],
  },

  aragon: {
    id: 'aragon',
    name: 'Aragón',
    shortName: 'Aragón',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 13072.5, rate: 9.25 },
      { from: 13072.5, to: 21210, rate: 11.75 },
      { from: 21210, to: 36960, rate: 14.75 },
      { from: 36960, to: 52500, rate: 18.25 },
      { from: 52500, to: 60000, rate: 20.5 },
      { from: 60000, to: 80000, rate: 23.0 },
      { from: 80000, to: 90000, rate: 24.0 },
      { from: 90000, to: 130000, rate: 25.0 },
      { from: 130000, to: null, rate: 25.5 },
    ],
    minimosAutonomicos: null,
    minCombinedRate: 18.75,
    maxCombinedRate: 50.0,
    legalSource: 'Presupuestos Aragón 2027 (aprobados 22/12/2026 · BOA) y DL 1/2005 de Aragón',
    summary: '9 tramos autonómicos rebajados −0,25 puntos hasta 52.500 € (9,25 % – 25,50 %) con tramos deflactados +5 %.',
    highlights: [
      'Rebaja aprobada para 2027 de −0,25 puntos en los 4 primeros tramos (< 52.500 €: 9,25 % / 11,75 % / 14,75 % / 18,25 %).',
      'Aplica los mínimos personales y familiares estatales (5.550 € contribuyente).',
      'Tipo marginal máximo combinado del 50,00 % (24,50 % estatal + 25,50 % autonómico).',
    ],
  },

  asturias: {
    id: 'asturias',
    name: 'Principado de Asturias',
    shortName: 'Asturias',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 12450, rate: 9.0 },
      { from: 12450, to: 17707.2, rate: 12.0 },
      { from: 17707.2, to: 33007.2, rate: 14.0 },
      { from: 33007.2, to: 53407.2, rate: 19.2 },
      { from: 53407.2, to: 70000, rate: 21.5 },
      { from: 70000, to: 90000, rate: 22.5 },
      { from: 90000, to: 175000, rate: 25.0 },
      { from: 175000, to: null, rate: 26.0 },
    ],
    minimosAutonomicos: {
      contribuyente: 6105,
      edad65: 1265,
      edad75: 1540,
      descendientes: [2640, 2970, 4400, 4950],
      descendienteMenor3: 3080,
      ascendiente65: 1265,
      ascendiente75: 1540,
      discapacidad33: 3300,
      discapacidad65: 9900,
      discapacidadAsistencia: 3300,
    },
    minCombinedRate: 18.5,
    maxCombinedRate: 50.5,
    legalSource: 'Decreto Legislativo 2/2014 del Principado de Asturias (BOPA) · Mínimos autonómicos +10 %',
    summary: '8 tramos autonómicos (9,00 % – 26,00 %) con mínimo personal y familiar autonómico elevado un +10 % (6.105 €).',
    highlights: [
      'Primer tramo reducido al 9,00 % y mínimos personales/familiares autonómicos +10 % (6.105 €).',
      'Progresividad acentuada a partir de 33.007,20 € (19,20 %) hasta el 26,00 % desde 175.000 €.',
      'Tipo marginal máximo combinado del 50,50 %.',
    ],
  },

  baleares: {
    id: 'baleares',
    name: 'Illes Balears',
    shortName: 'Baleares',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 10000, rate: 9.0 },
      { from: 10000, to: 18000, rate: 11.25 },
      { from: 18000, to: 30000, rate: 14.25 },
      { from: 30000, to: 48000, rate: 17.5 },
      { from: 48000, to: 70000, rate: 19.0 },
      { from: 70000, to: 90000, rate: 21.75 },
      { from: 90000, to: 120000, rate: 22.75 },
      { from: 120000, to: 175000, rate: 23.75 },
      { from: 175000, to: null, rate: 24.75 },
    ],
    minimosAutonomicos: {
      contribuyente: 5550,
      contribuyenteSi65: 6105,
      edad65: 1265,
      edad75: 1540,
      descendientes: [2400, 2970, 4400, 4950],
      descendienteMenor3: 2800,
      ascendiente65: 1265,
      ascendiente75: 1540,
      discapacidad33: 3300,
      discapacidad65: 9900,
      discapacidadAsistencia: 3300,
    },
    minCombinedRate: 18.5,
    maxCombinedRate: 49.25,
    legalSource: 'Decreto Legislativo 1/2014 de Illes Balears (BOIB)',
    summary: '9 tramos autonómicos (9,00 % – 24,75 %) y mínimos autonómicos mejorados a partir del 2.º hijo, mayores de 65 y discapacidad.',
    highlights: [
      'Primer tramo del 9,00 % hasta 10.000 € y 11,25 % de 10.000 € a 18.000 €.',
      'Mínimo autonómico incrementado un +10 % para 2.º hijo y sucesivos (2.970 / 4.400 / 4.950 €), mayores de 65 y discapacidad.',
      'Tipo marginal máximo combinado del 49,25 %.',
    ],
  },

  canarias: {
    id: 'canarias',
    name: 'Canarias',
    shortName: 'Canarias',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 14064, rate: 9.0 },
      { from: 14064, to: 19869, rate: 11.5 },
      { from: 19869, to: 36750, rate: 14.0 },
      { from: 36750, to: 58890, rate: 18.5 },
      { from: 58890, to: 95413, rate: 23.5 },
      { from: 95413, to: 126591, rate: 25.0 },
      { from: 126591, to: null, rate: 26.0 },
    ],
    minimosAutonomicos: {
      contribuyente: 5606,
      edad65: 1162,
      edad75: 1414,
      descendientes: [2424, 2727, 4040, 4545],
      descendienteMenor3: 2828,
      ascendiente65: 1162,
      ascendiente75: 1414,
      discapacidad33: 3030,
      discapacidad65: 9090,
      discapacidadAsistencia: 3030,
    },
    minCombinedRate: 18.5,
    maxCombinedRate: 50.5,
    hasLaPalmaOption: true,
    legalSource: 'Presupuestos Canarias 2027 (aprobados 21/12/2026 · BOC) y DL 1/2009 Canarias · Escala deflactada +2,3 %',
    summary: 'Escala autonómica propia de 7 tramos deflactados para 2027 (9,00 % – 26,00 %; 1.º tramo hasta 14.064 €) y mínimo propio (5.606 €). SIN bonificación general del 60 %.',
    highlights: [
      'Aclaración crucial: Canarias tributa por IRPF completo (estatal + escala autonómica canaria de 7 tramos). NO tiene la deducción general del 60 % de Ceuta y Melilla (su REF afecta al IGIC, no al IRPF salarial general).',
      'Escala autonómica deflactada (~+2,3 %, Presupuestos 2027 aprobados el 21/12/2026): 9,00 % hasta 14.064 €, 11,50 % hasta 19.869 €, 14,00 % hasta 36.750 €, hasta 26,00 % (>126.591 €).',
      'Mínimo personal y familiar autonómico propio (5.606 € contribuyente, 2.424 € primer hijo).',
      'La Palma (−60 %): el RDL 23/2026 la prorrogó para el ejercicio 2026; a cierre de 2026 su prórroga estatal para 2027 está pendiente de aprobación (casilla disponible como simulación).',
    ],
  },

  cantabria: {
    id: 'cantabria',
    name: 'Cantabria',
    shortName: 'Cantabria',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 13000, rate: 8.5 },
      { from: 13000, to: 21000, rate: 11.0 },
      { from: 21000, to: 35200, rate: 14.5 },
      { from: 35200, to: 60000, rate: 18.0 },
      { from: 60000, to: 90000, rate: 22.5 },
      { from: 90000, to: null, rate: 24.5 },
    ],
    minimosAutonomicos: null,
    minCombinedRate: 18.0,
    maxCombinedRate: 49.0,
    legalSource: 'Decreto Legislativo 62/2008 de Cantabria (BOC) · Vigente 2027 (proyecto de deflactación rechazado)',
    summary: '6 tramos autonómicos con tipos iniciales reducidos (8,50 % hasta 13.000 € y 11,00 % hasta 21.000 €).',
    highlights: [
      'Tramos bajos y medios muy competitivos (8,50 % / 11,00 % / 14,50 % / 18,00 %), mantenidos para 2027 al rechazarse el proyecto de presupuestos 2027.',
      'Aplica los mínimos personales y familiares estatales (5.550 €).',
      'Tipo marginal máximo combinado del 49,00 %.',
    ],
  },

  castilla_la_mancha: {
    id: 'castilla_la_mancha',
    name: 'Castilla-La Mancha',
    shortName: 'C.-La Mancha',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 12450, rate: 9.5 },
      { from: 12450, to: 20200, rate: 12.0 },
      { from: 20200, to: 35200, rate: 15.0 },
      { from: 35200, to: 60000, rate: 18.5 },
      { from: 60000, to: null, rate: 22.5 },
    ],
    minimosAutonomicos: null,
    minCombinedRate: 19.0,
    maxCombinedRate: 47.0,
    legalSource: 'Ley 8/2013 de Medidas Tributarias de Castilla-La Mancha (DOCM)',
    summary: '5 tramos autonómicos idénticos a la tarifa estatal de referencia (9,50 % – 22,50 %).',
    highlights: [
      'Escala autonómica coincidente con los 5 tramos estatales de referencia.',
      'Por ello, las retenciones mensuales AEAT coinciden prácticamente al céntimo con la Declaración de la Renta.',
      'Tipo marginal máximo combinado del 47,00 %.',
    ],
  },

  castilla_y_leon: {
    id: 'castilla_y_leon',
    name: 'Castilla y León',
    shortName: 'Castilla y León',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 12450, rate: 8.75 },
      { from: 12450, to: 20200, rate: 12.0 },
      { from: 20200, to: 35200, rate: 14.0 },
      { from: 35200, to: 53407.2, rate: 18.5 },
      { from: 53407.2, to: null, rate: 21.5 },
    ],
    minimosAutonomicos: null,
    minCombinedRate: 18.25,
    maxCombinedRate: 46.0,
    legalSource: 'Presupuestos y Ley de Medidas Tributarias Castilla y León 2027 (aprobados dic. 2026 · BOCyL) y DL 1/2013',
    summary: '5 tramos autonómicos con primer tramo rebajado al 8,75 % en 2027 (8,75 % – 21,50 %), segundo marginal máximo más bajo del régimen común.',
    highlights: [
      'Rebaja 2027 del tipo mínimo autonómico del 9,00 % al 8,75 % (combinado inicial 18,25 %) y tercer tramo al 14,00 %.',
      'Tipo máximo autonómico del 21,50 % (combinado máximo 46,00 %).',
      'Aplica los mínimos personales y familiares estatales (5.550 €).',
    ],
  },

  cataluna: {
    id: 'cataluna',
    name: 'Cataluña',
    shortName: 'Cataluña',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 12500, rate: 9.5 },
      { from: 12500, to: 22000, rate: 12.5 },
      { from: 22000, to: 33000, rate: 16.0 },
      { from: 33000, to: 53000, rate: 19.0 },
      { from: 53000, to: 90000, rate: 21.5 },
      { from: 90000, to: 120000, rate: 23.5 },
      { from: 120000, to: 175000, rate: 24.5 },
      { from: 175000, to: null, rate: 25.5 },
    ],
    minimosAutonomicos: null,
    minCombinedRate: 19.0,
    maxCombinedRate: 50.0,
    legalSource: 'Código Tributario de Cataluña · Decret-llei 5/2025 (DOGC)',
    summary: '8 tramos autonómicos reformados (9,50 % hasta 12.500 €; 12,50 % hasta 22.000 €; hasta 25,50 % desde 175.000 €).',
    highlights: [
      'Primer tramo reducido al 9,50 % hasta 12.500 € tras la reforma catalana.',
      'Tramos intermedios superiores al promedio estatal (16,00 % desde 22.000 € y 19,00 % desde 33.000 €).',
      'Tipo marginal máximo combinado del 50,00 % (24,50 % estatal + 25,50 % autonómico).',
    ],
  },

  valencia: {
    id: 'valencia',
    name: 'Comunitat Valenciana',
    shortName: 'C. Valenciana',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 12000, rate: 8.7 },
      { from: 12000, to: 22000, rate: 11.6 },
      { from: 22000, to: 32000, rate: 14.5 },
      { from: 32000, to: 42000, rate: 16.9 },
      { from: 42000, to: 52000, rate: 19.3 },
      { from: 52000, to: 62000, rate: 21.8 },
      { from: 62000, to: 72000, rate: 24.3 },
      { from: 72000, to: 100000, rate: 26.0 },
      { from: 100000, to: 150000, rate: 27.25 },
      { from: 150000, to: 200000, rate: 28.25 },
      { from: 200000, to: null, rate: 29.25 },
    ],
    minimosAutonomicos: {
      contribuyente: 6105,
      edad65: 1265,
      edad75: 1540,
      descendientes: [2640, 2970, 4400, 4950],
      descendienteMenor3: 3080,
      ascendiente65: 1265,
      ascendiente75: 1540,
      discapacidad33: 3300,
      discapacidad65: 9900,
      discapacidadAsistencia: 3300,
    },
    minCombinedRate: 18.2,
    maxCombinedRate: 53.75,
    legalSource: 'Ley 5/2026 de la Generalitat Valenciana (DOGV 10/08/2026), Disposición Transitoria 3.ª (tarifa 2027)',
    summary: '11 tramos autonómicos específicos 2027 (8,70 % – 29,25 %) y mínimos autonómicos +10 % (6.105 €).',
    highlights: [
      'Aplica la rebaja escalonada de la DT 3.ª de la Ley 5/2026 para 2027 (-0,10 puntos adicionales en los 11 tramos respecto a 2026).',
      'Mínimo personal y familiar autonómico incrementado un +10 % (6.105 € contribuyente; 2.640 € primer hijo).',
      'Rentas bajas y medias muy favorecidas (8,70 % / 11,60 % / 14,50 %), mientras el marginal máximo alcanza el 53,75 %.',
    ],
  },

  extremadura: {
    id: 'extremadura',
    name: 'Extremadura',
    shortName: 'Extremadura',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 12450, rate: 7.5 },
      { from: 12450, to: 20200, rate: 9.5 },
      { from: 20200, to: 24200, rate: 16.0 },
      { from: 24200, to: 35200, rate: 17.5 },
      { from: 35200, to: 60000, rate: 21.0 },
      { from: 60000, to: 80200, rate: 23.5 },
      { from: 80200, to: 99200, rate: 24.0 },
      { from: 99200, to: 120200, rate: 24.5 },
      { from: 120200, to: null, rate: 25.0 },
    ],
    minimosAutonomicos: null,
    minCombinedRate: 17.0,
    maxCombinedRate: 49.5,
    legalSource: 'Presupuestos Extremadura 2027 (aprobados 23/12/2026 · DOE) y DL 1/2018 de Extremadura',
    summary: '9 tramos autonómicos con el tipo inicial más bajo de la España peninsular (7,50 % hasta 12.450 € y 9,50 % hasta 20.200 €).',
    highlights: [
      'Rebaja aprobada para 2027 de −0,25 puntos en los dos primeros tramos: 7,50 % (combinado 17,00 %) y 9,50 % (combinado 21,50 %).',
      'Fuerte salto progresivo a partir de 20.200 € (16,00 % / 17,50 % / 21,00 %) hasta el 25,00 %.',
      'Tipo marginal máximo combinado del 49,50 %.',
    ],
  },

  galicia: {
    id: 'galicia',
    name: 'Galicia',
    shortName: 'Galicia',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 12985.35, rate: 8.75 },
      { from: 12985.35, to: 21068.6, rate: 11.4 },
      { from: 21068.6, to: 35200, rate: 14.65 },
      { from: 35200, to: 60000, rate: 18.15 },
      { from: 60000, to: null, rate: 22.5 },
    ],
    minimosAutonomicos: {
      contribuyente: 5789,
      edad65: 1199,
      edad75: 1460,
      descendientes: [2503, 2816, 4172, 4694],
      descendienteMenor3: 2920,
      ascendiente65: 1199,
      ascendiente75: 1460,
      discapacidad33: 3129,
      discapacidad65: 9387,
      discapacidadAsistencia: 3129,
    },
    minCombinedRate: 18.25,
    maxCombinedRate: 47.0,
    legalSource: 'Presupuestos y Ley de Medidas Fiscales Galicia 2027 (aprobados dic. 2026 · DOG) y DL 1/2011',
    summary: '5 tramos autonómicos rebajados −0,25 puntos hasta 60.000 € (8,75 % – 22,50 %) y mínimo propio de 5.789 €.',
    highlights: [
      'Rebaja aprobada para 2027 de −0,25 puntos en los 4 primeros tramos (8,75 % / 11,40 % / 14,65 % / 18,15 %) sobre umbrales deflactados.',
      'Mínimo personal y familiar autonómico propio (+4,3 %: 5.789 € contribuyente; 2.503 € primer hijo).',
      'Tipo marginal máximo combinado del 47,00 %.',
    ],
  },

  madrid: {
    id: 'madrid',
    name: 'Comunidad de Madrid',
    shortName: 'Madrid',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 13362.22, rate: 8.0 },
      { from: 13362.22, to: 19004.63, rate: 10.2 },
      { from: 19004.63, to: 35425.68, rate: 12.3 },
      { from: 35425.68, to: 57320.4, rate: 16.9 },
      { from: 57320.4, to: null, rate: 20.0 },
    ],
    minimosAutonomicos: {
      contribuyente: 5956.65,
      edad65: 1234.26,
      edad75: 1502.58,
      descendientes: [2575.85, 2897.83, 4400, 4950],
      descendienteMenor3: 3005.16,
      ascendiente65: 1234.26,
      ascendiente75: 1502.58,
      discapacidad33: 3219.81,
      discapacidad65: 9659.43,
      discapacidadAsistencia: 3219.81,
    },
    minCombinedRate: 17.5,
    maxCombinedRate: 44.5,
    legalSource: 'Presupuestos Comunidad de Madrid 2027 (aprobados 18/12/2026 · BOCM) · Rebaja −0,50 puntos sobre escala deflactada y mínimos propios',
    summary: '5 tramos autonómicos 2027 rebajados −0,50 puntos (8,00 % – 20,00 %) con tramos y mínimos deflactados (5.956,65 €).',
    highlights: [
      'Rebaja fiscal 2027 de 0,50 puntos en todos los tramos autonómicos (del 8,5 %–20,5 % al 8,0 %–20,0 %).',
      'Umbrales y mínimos personales/familiares deflactados (5.956,65 € contribuyente; 13.362,22 € primer tramo).',
      'Tipo marginal máximo combinado del 44,50 %, el más bajo del territorio común peninsular.',
    ],
  },

  murcia: {
    id: 'murcia',
    name: 'Región de Murcia',
    shortName: 'Murcia',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 12450, rate: 9.5 },
      { from: 12450, to: 20200, rate: 11.2 },
      { from: 20200, to: 34000, rate: 13.3 },
      { from: 34000, to: 60000, rate: 17.9 },
      { from: 60000, to: null, rate: 22.5 },
    ],
    minimosAutonomicos: null,
    minCombinedRate: 19.0,
    maxCombinedRate: 47.0,
    legalSource: 'Decreto Legislativo 1/2010 de la Región de Murcia (BORM)',
    summary: '5 tramos autonómicos con tipos intermedios reducidos (11,20 % / 13,30 % / 17,90 %).',
    highlights: [
      'Ahorro concentrado en rentas medias: 11,20 % (12.450–20.200 €), 13,30 % (20.200–34.000 €) y 17,90 % (34.000–60.000 €).',
      'Aplica los mínimos personales y familiares estatales (5.550 €).',
      'Tipo marginal máximo combinado del 47,00 %.',
    ],
  },

  la_rioja: {
    id: 'la_rioja',
    name: 'La Rioja',
    shortName: 'La Rioja',
    regime: 'comun',
    groupLabel: 'Régimen Común',
    scale: [
      { from: 0, to: 12450, rate: 8.0 },
      { from: 12450, to: 20200, rate: 10.6 },
      { from: 20200, to: 35200, rate: 13.6 },
      { from: 35200, to: 40000, rate: 17.8 },
      { from: 40000, to: 50000, rate: 18.3 },
      { from: 50000, to: 60000, rate: 19.0 },
      { from: 60000, to: 120000, rate: 24.5 },
      { from: 120000, to: null, rate: 27.0 },
    ],
    minimosAutonomicos: {
      ...MINIMOS_ESTATALES_2027,
      discapacidad33: 3300,
      discapacidad65: 9900,
      soloDiscapacidadDescendientes: true,
    },
    minCombinedRate: 17.5,
    maxCombinedRate: 51.5,
    legalSource: 'Ley 10/2017 de Tributos Cedidos y Ley de Medidas Fiscales 2027 de La Rioja (BOR · cláusula de deflactación automática si IPC > 3 %)',
    summary: '8 tramos autonómicos muy competitivos hasta 50.000 € (desde 8,00 %) y hasta 27,00 % (> 120.000 €), con cláusula de deflactación automática 2027.',
    highlights: [
      'Tipos bajos en rentas iniciales y medias: 8,00 % / 10,60 % / 13,60 % (cláusula de deflactación automática si el IPC anual supera el 3 %, pendiente de concreción tras cierre del IPC de diciembre).',
      'Mínimo autonómico incrementado para descendientes con discapacidad (3.300 € / 9.900 €).',
      'Tipo marginal máximo combinado del 51,50 % desde 300.000 €.',
    ],
  },

  ceuta: {
    id: 'ceuta',
    name: 'Ceuta',
    shortName: 'Ceuta',
    regime: 'ceuta_melilla',
    groupLabel: 'Ciudades Autónomas',
    scale: ESCALA_COMPLEMENTARIA_CEUTA_MELILLA_2027,
    minimosAutonomicos: null,
    minCombinedRate: 7.6, // 19 % * 0,40 tras deducción 60 %
    maxCombinedRate: 18.8, // 47 % * 0,40 tras deducción 60 %
    hasCeutaMelilla60: true,
    legalSource: 'LIRPF Art. 63 (Estatal) + Art. 65 / DA 32.ª (Escala Complementaria) + Art. 68.4 (Deducción 60 %)',
    summary: 'Escala estatal + complementaria estatal (máx. 22,50 % desde 60.000 €) con DEDUCCIÓN DEL 60 % en cuota y en retenciones mensuales.',
    highlights: [
      'Al no tener Parlamento autonómico con IRPF propio, aplica la escala estatal (art. 63) + la escala complementaria (art. 65 / DA 32.ª, tope 22,50 % desde 60.000 €).',
      'Sobre el 100 % de la cuota íntegra (estatal + complementaria) por rentas obtenidas en Ceuta se deduce el 60 % (art. 68.4 LIRPF): solo pagas el 40 %.',
      'Tipos marginales reales tras la deducción del 60 %: 7,60 % · 9,60 % · 12,00 % · 14,80 % · 18,00 % · 18,80 %.',
      'La minoración del 60 % también se aplica directamente mes a mes en las retenciones de nómina (art. 80.2 y 101.1 LIRPF).',
    ],
  },

  melilla: {
    id: 'melilla',
    name: 'Melilla',
    shortName: 'Melilla',
    regime: 'ceuta_melilla',
    groupLabel: 'Ciudades Autónomas',
    scale: ESCALA_COMPLEMENTARIA_CEUTA_MELILLA_2027,
    minimosAutonomicos: null,
    minCombinedRate: 7.6,
    maxCombinedRate: 18.8,
    hasCeutaMelilla60: true,
    legalSource: 'LIRPF Art. 63 (Estatal) + Art. 65 / DA 32.ª (Escala Complementaria) + Art. 68.4 (Deducción 60 %)',
    summary: 'Escala estatal + complementaria estatal (máx. 22,50 % desde 60.000 €) con DEDUCCIÓN DEL 60 % en cuota y en retenciones mensuales.',
    highlights: [
      'Aplica exactamente el mismo régimen fiscal especial que Ceuta: escala estatal (art. 63) + escala complementaria (art. 65 / DA 32.ª).',
      'Deducción del 60 % de la cuota íntegra estatal y complementaria (art. 68.4 LIRPF) por rentas obtenidas en Melilla.',
      'Tipos marginales reales tras la deducción del 60 %: 7,60 % · 9,60 % · 12,00 % · 14,80 % · 18,00 % · 18,80 %.',
      'Las retenciones mensuales de nómina ya incorporan la rebaja del 60 %.',
    ],
  },

  pais_vasco: {
    id: 'pais_vasco',
    name: 'País Vasco (Álava, Bizkaia, Gipuzkoa)',
    shortName: 'País Vasco',
    regime: 'foral_pv',
    groupLabel: 'Régimen Foral',
    scale: [
      { from: 0, to: 18630, rate: 23.0 },
      { from: 18630, to: 37260, rate: 28.0 },
      { from: 37260, to: 55890, rate: 35.0 },
      { from: 55890, to: 79800, rate: 40.0 },
      { from: 79800, to: 110510, rate: 45.0 },
      { from: 110510, to: 147290, rate: 46.0 },
      { from: 147290, to: 214690, rate: 47.0 },
      { from: 214690, to: null, rate: 49.0 },
    ],
    minimosAutonomicos: null,
    minCombinedRate: 23.0,
    maxCombinedRate: 49.0,
    legalSource: 'Normas Forales IRPF 2027 (Bizkaia, Gipuzkoa y Álava · Deflactación +3 % aprobada dic. 2026)',
    summary: 'Régimen Foral propio (0 % escala estatal): tarifa única de 8 tramos deflactada +3 % (23 % – 49 %), bonificación trabajo hasta 8.000 € y minoración de cuota (1.664 €).',
    highlights: [
      'No existe tramo estatal: el 100 % del impuesto se liquida ante la Hacienda Foral (Bizkaia, Gipuzkoa o Álava).',
      'Tarifa 2027 deflactada un +3 % (1.º tramo hasta 18.630 € al 23 %) y bonificación del trabajo de 8.000 € (≤ 14.800 €) a 3.000 € (> 23.000 €).',
      'Minoración general de cuota actualizada a 1.664 € y deducciones familiares en cuota (ref. Bizkaia 2027: 703 € / 870 € / 1.464 €...; conjunta 5.043 €).',
    ],
  },

  navarra: {
    id: 'navarra',
    name: 'Comunidad Foral de Navarra',
    shortName: 'Navarra',
    regime: 'foral_navarra',
    groupLabel: 'Régimen Foral',
    scale: [
      { from: 0, to: 4681, rate: 13.0 },
      { from: 4681, to: 10532, rate: 22.0 },
      { from: 10532, to: 22234, rate: 25.0 },
      { from: 22234, to: 37446, rate: 28.0 },
      { from: 37446, to: 53829, rate: 36.5 },
      { from: 53829, to: 70056, rate: 41.5 },
      { from: 70056, to: 93238, rate: 44.0 },
      { from: 93238, to: 145395, rate: 47.0 },
      { from: 145395, to: 203348, rate: 49.0 },
      { from: 203348, to: 348230, rate: 50.5 },
      { from: 348230, to: null, rate: 52.0 },
    ],
    minimosAutonomicos: null,
    minCombinedRate: 13.0,
    maxCombinedRate: 52.0,
    legalSource: 'Ley Foral de medidas tributarias 2027 (BON) y DFL 4/2008 (TRLFIRPF Navarra · Deflactación 5 % / 4 % y mínimos +5 %)',
    summary: 'Régimen Foral propio (0 % escala estatal): 11 tramos deflactados (13 % – 52 %) con mínimos +5 % en cuota (1.138 € + complemento hasta 1.344 €) y deducción por trabajo (art. 62.5).',
    highlights: [
      'No existe tramo estatal: el 100 % se liquida ante la Hacienda Foral de Navarra.',
      'Mínimo personal y familiar actualizado un +5 % para 2027 (1.138 € + complemento rentas bajas hasta 1.344 €; descendientes 507 € / 538 € / 769 €...).',
      'Deducción específica por rendimientos del trabajo de 1.400 € (≤ 12.500 €) a 400 € (> 50.000 €), incrementada por discapacidad (+50 % / +100 %).',
    ],
  },
};

export const REGION_ORDER: RegionId[] = [
  'andalucia',
  'aragon',
  'asturias',
  'baleares',
  'canarias',
  'cantabria',
  'castilla_la_mancha',
  'castilla_y_leon',
  'cataluna',
  'valencia',
  'extremadura',
  'galicia',
  'madrid',
  'murcia',
  'la_rioja',
  'ceuta',
  'melilla',
  'pais_vasco',
  'navarra',
];
