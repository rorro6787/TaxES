export type RegionId =
  | 'andalucia'
  | 'aragon'
  | 'asturias'
  | 'baleares'
  | 'canarias'
  | 'cantabria'
  | 'castilla_la_mancha'
  | 'castilla_y_leon'
  | 'cataluna'
  | 'valencia'
  | 'extremadura'
  | 'galicia'
  | 'madrid'
  | 'murcia'
  | 'la_rioja'
  | 'ceuta'
  | 'melilla'
  | 'pais_vasco'
  | 'navarra';

export type FiscalRegime = 'comun' | 'ceuta_melilla' | 'foral_pv' | 'foral_navarra';

export type WorkerMode = 'cuenta_ajena' | 'funcionario';

export type CalculationDirection = 'bruto_a_neto' | 'neto_a_bruto';

export type ContractType = 'indefinido' | 'temporal';

export type PayFrequency = 12 | 14;

export type AgeBracket = 'under65' | '65to74' | '75plus';

export type DisabilityGrade = 'none' | '33to64' | '65plus_or_mobility';

export type FamilySituation =
  | 'soltero_sin_hijos'
  | 'monoparental'
  | 'casado_conyuge_sin_rentas'
  | 'casado_conyuge_con_rentas';

export type CivilServantSubgroup = 'A1' | 'A2' | 'B' | 'C1' | 'C2' | 'E';

export type CivilServantRegime =
  | 'rgss_muface'
  | 'rgss_general'
  | 'clases_pasivas_muface'
  | 'interino_vacante'
  | 'interino_temporal';

export type FlexCompensationMode = 'salary_sacrifice' | 'company_extra';

export type EmployerSectorId = 'oficinas' | 'comercio_hosteleria' | 'industria_logistica' | 'construccion_transporte';

export type ResidencyIslandZone =
  | 'ceuta_melilla'
  | 'canarias_capitalinas'
  | 'canarias_otras_islas'
  | 'baleares_mallorca'
  | 'baleares_otras_islas';

export interface TaxBracket {
  from: number;
  to: number | null;
  rate: number;
}

export interface RegionalMinimums {
  contribuyente: number;
  edad65: number;
  edad75: number;
  contribuyenteSi65?: number;
  descendientes: [number, number, number, number];
  descendienteMenor3: number;
  ascendiente65: number;
  ascendiente75: number;
  discapacidad33: number;
  discapacidad65: number;
  discapacidadAsistencia: number;
  soloDiscapacidadDescendientes?: boolean;
}

export interface RegionFiscalData {
  id: RegionId;
  name: string;
  shortName: string;
  regime: FiscalRegime;
  groupLabel: 'Régimen Común' | 'Ciudades Autónomas' | 'Régimen Foral';
  scale: TaxBracket[];
  minimosAutonomicos: RegionalMinimums | null;
  minCombinedRate: number;
  maxCombinedRate: number;
  legalSource: string;
  summary: string;
  highlights: string[];
  hasCeutaMelilla60?: boolean;
  hasLaPalmaOption?: boolean;
}

export interface CivilServantInput {
  subgroup: CivilServantSubgroup;
  trienios: number;
  nivelDestino: number;
  complementoEspecificoMensual: number;
  especificoEnPagaExtra: boolean;
  productividadMensual: number;
  autoIndemnizacionResidencia: boolean; // Calcula automáticamente tabla oficial 2027 en Ceuta/Melilla/Canarias/Baleares
  residencyIslandZone: 'capitalinas' | 'otras_islas'; // Canarias: GC/TF vs otras; Baleares: Mallorca vs Menorca/Ibiza/Formentera
  indemnizacionResidenciaMensual: number; // Override manual cuando autoIndemnizacionResidencia = false
  regime: CivilServantRegime;
  aplicarCoeficienteReductorIT: boolean;
}

export interface BenefitsAndExtrasInput {
  flexMode: FlexCompensationMode;
  // Retribución flexible (art. 42 LIRPF) — importes anuales
  mealVoucherAnnual: number; // Ticket comida (exento hasta 11 €/día laborable)
  mealVoucherWorkDays: number; // Días laborables año (default 220 -> 2.420 €/año)
  transportCardAnnual: number; // Tarjeta transporte público (exento hasta 1.500 €/año)
  childcareVoucherAnnual: number; // Cheque guardería 0-3 años (100 % exento IRPF)
  healthInsuranceAnnual: number; // Seguro médico privado (500 €/persona, 1.500 € si discapacidad)
  healthInsuranceInsuredCount: number; // N.º asegurados (trabajador + cónyuge + hijos)
  healthInsuranceDisabledCount: number; // De ellos, con discapacidad
  trainingAnnual: number; // Formación vinculada al puesto (exenta IRPF y SS)
  companySharesAnnual: number; // Entrega acciones empresa (exento hasta 12.000 €/año)

  // Extras y variables (siempre adicionales al sueldo base)
  bonusAnnual: number; // Bonus / comisiones anuales
  bonusIsMultiYear: boolean; // Bonus plurianual > 2 años (reducción 30 % art. 18.2 LIRPF)
  teleworkAllowanceAnnual: number; // Plus teletrabajo (tributa y cotiza)
  giftsAnnual: number; // Regalos cumpleaños, cesta Navidad, cheques regalo (tributa y cotiza)
  giftsTaxPaidByCompany: boolean; // Si la empresa asume el ingreso a cuenta

  // Dietas y kilometraje (art. 9 RIRPF — exento IRPF y SS hasta tope legal)
  mileageKmAnnual: number; // Kilómetros anuales en vehículo propio
  mileageRatePerKm: number; // €/km pagado por empresa (exento hasta 0,26 €/km)
  perDiemDaysNoOvernight: number; // Días desplazamiento sin pernocta
  perDiemPaidNoOvernight: number; // €/día pagado (exento hasta 26,67 € España / 48,08 € ext.)
  perDiemDaysOvernight: number; // Días desplazamiento con pernocta
  perDiemPaidOvernight: number; // €/día pagado (exento hasta 53,34 € España / 91,35 € ext.)
  perDiemAbroad: boolean; // Viajes al extranjero
}

export interface PayrollInput {
  mode: WorkerMode;
  direction: CalculationDirection;
  grossAnnual: number;
  targetNet: number;
  targetNetPeriod: 'monthly' | 'annual';
  payFrequency: PayFrequency;
  contractType: ContractType;
  isPartTime: boolean;
  employerSector: EmployerSectorId;

  regionId: RegionId;
  applyCeutaMelilla60: boolean;
  applyCeutaMelillaPrivatePlus25: boolean; // Plus residencia +25 % sector privado Ceuta/Melilla (Orden 20/03/1975)
  applyCeutaMelillaEmployerBonus75: boolean; // Bonificación 75 % SS empresa Ceuta/Melilla (RDL 1/2023 mod. RDL 22/2026)
  applyLaPalma60: boolean;

  ageBracket: AgeBracket;
  familySituation: FamilySituation;
  tributacionConjunta: boolean;
  numChildren: number;
  childrenUnder3: number;
  childrenExclusive: boolean;
  childrenDisability33: number;
  childrenDisability65: number;
  ascendants65to74: number;
  ascendants75plus: number;
  taxpayerDisability: DisabilityGrade;
  geographicMobility: boolean;
  unionDuesAnnual: number;
  spousalAlimonyAnnual: number;
  childAlimonyAnnual: number;

  useAeatWithholdingForMonthly: boolean;

  civilServant: CivilServantInput;
  benefits: BenefitsAndExtrasInput;
}

export interface BenefitItemSummary {
  id: string;
  label: string;
  totalAnnual: number;
  exemptIrpf: number;
  taxableIrpf: number;
  exemptSS: boolean;
  legalLimitLabel: string;
  note: string;
}

export interface BenefitsBreakdown {
  hasAnyBenefitOrExtra: boolean;
  flexMode: FlexCompensationMode;
  totalFlexAnnual: number;
  flexExemptIrpfAnnual: number;
  flexTaxableIrpfAnnual: number;
  flexExceeds30PctOrSmiCap: boolean;
  maxAllowedSacrificeAnnual: number;
  flexIrpfSavingsAnnual: number;
  flexIrpfSavingsMonthly: number;

  // Extras
  bonusAnnual: number;
  bonusReduction30Art18: number;
  bonusNetEstimated: number;
  teleworkAnnual: number;
  giftsAnnual: number;
  giftsIngresoACuentaEmpresa: number;
  mileageTotalAnnual: number;
  mileageExemptAnnual: number;
  mileageTaxableAnnual: number;
  perDiemTotalAnnual: number;
  perDiemExemptAnnual: number;
  perDiemTaxableAnnual: number;

  // Totals feeding engine
  totalExemptExpensesCashAnnual: number; // Km + dietas exentos (entran limpios al banco)
  totalInKindValueAnnual: number; // Tarjetas/vales + regalos recibidos en especie
  totalCompanyExtraCostBeforeSS: number; // Extras + beneficios adicionales que paga la empresa sobre el bruto base
  ssComputableGrossAnnual: number; // Base salarial real que cotiza a SS
  irpfTaxableGrossAnnual: number; // Rendimiento íntegro sujeto a IRPF (tras exenciones art. 42, art. 9 y art. 18.2)
  items: BenefitItemSummary[];
}

export interface BracketBreakdownRow {
  index: number;
  from: number;
  to: number | null;
  rate: number;
  taxableBaseInBracket: number;
  quotaInBracket: number;
  isActive: boolean;
  isMarginal: boolean;
}

export interface CombinedBracketRow {
  from: number;
  to: number | null;
  stateRate: number;
  regionalRate: number;
  nominalCombinedRate: number;
  effectiveCombinedRate: number;
  taxableInSlice: number;
  stateTaxInSlice: number;
  regionalTaxInSlice: number;
  totalTaxInSlice: number;
  isActive: boolean;
  isMarginal: boolean;
}

export interface SocialSecurityBreakdown {
  baseMensualAplicada: number;
  baseAnualAplicada: number;
  cappedAtMax: boolean;
  flooredAtMin: boolean;
  excessMonthlyOverMax: number;

  contingenciasComunes: number;
  contingenciasComunesRate: number;
  desempleo: number;
  desempleoRate: number;
  formacionProfesional: number;
  formacionProfesionalRate: number;
  meiTrabajador: number;
  meiTrabajadorRate: number;
  solidaridadTramo1Trabajador: number;
  solidaridadTramo2Trabajador: number;
  solidaridadTramo3Trabajador: number;
  solidaridadTotalTrabajador: number;
  mufaceAnual: number;
  mufaceMensual14: number;
  derechosPasivosAnual: number;
  derechosPasivosMensual14: number;

  totalTrabajadorAnual: number;
  totalTrabajadorMesOrdinario: number;
  totalTrabajadorPagaExtra: number;
  effectiveWorkerRate: number;

  empresaCC: number;
  empresaCCRate: number;
  empresaDesempleo: number;
  empresaDesempleoRate: number;
  empresaFogasa: number;
  empresaFogasaRate: number;
  empresaFP: number;
  empresaFPRate: number;
  empresaMEI: number;
  empresaMEIRate: number;
  empresaATEP: number;
  empresaATEPRate: number;
  empresaSolidaridad: number;
  empresaMuface: number;
  empresaBonificacionCeutaMelilla: number; // Ahorro 75 % en CC, Desempleo, FOGASA y FP para empresas en Ceuta/Melilla
  totalEmpresaAnual: number;
  totalEmpresaMensual: number;
  costeTotalEmpresaAnual: number;
  costeTotalEmpresaMensual: number;
}

export interface CivilServantGrossBreakdown {
  subgroup: CivilServantSubgroup;
  sueldoBaseOrd: number;
  trieniosOrd: number;
  complementoDestino: number;
  complementoEspecifico: number;
  productividad: number;
  indemnizacionResidenciaBase: number;
  indemnizacionResidenciaTrienios: number;
  indemnizacionResidencia: number;
  indemnizacionResidenciaLabel: string | null;
  brutoMesOrdinario: number;

  sueldoBaseExtra: number;
  trieniosExtra: number;
  destinoExtra: number;
  especificoExtra: number;
  brutoPagaExtra: number;

  recorteExtraSueldoBasePorPaga: number;
  recorteExtraTrieniosPorPaga: number;
  recorteExtraTotalAnual: number;

  brutoAnualTotal: number;
  haberReguladorAnual: number;
}

export interface IrpfBreakdown {
  regime: FiscalRegime;
  rendimientoIntegro: number;
  cotizacionesDeducibles: number;
  otrosGastosArt19ae: number;
  rendimientoNetoPrevio: number;
  gastosArt19f: number;
  reduccionArt20: number;
  rendimientoNetoReducido: number;
  reduccionTributacionConjunta: number;
  reduccionPensionCompensatoria: number;
  baseLiquidableGeneral: number;

  minimoPersonalFamiliarEstatal: number;
  minimoPersonalFamiliarAutonomico: number;

  tramosEstatales: BracketBreakdownRow[];
  tramosAutonomicos: BracketBreakdownRow[];
  tramosCombinados: CombinedBracketRow[];

  cuotaBrutaEstatal: number;
  cuotaMinimoEstatal: number;
  cuotaIntegraEstatal: number;

  cuotaBrutaAutonomica: number;
  cuotaMinimoAutonomica: number;
  cuotaIntegraAutonomica: number;

  deduccionCeutaMelillaLaPalma: number;
  deduccionCeutaMelillaEstatal: number;
  deduccionCeutaMelillaAutonomica: number;
  deduccionSmi2027: number;
  deduccionesForalesCuota: number;

  cuotaLiquidaEstatal: number;
  cuotaLiquidaAutonomica: number;
  cuotaLiquidaTotal: number;

  tipoEfectivoEstatal: number;
  tipoEfectivoAutonomico: number;
  tipoEfectivoTotal: number;

  tipoMarginalEstatal: number;
  tipoMarginalAutonomico: number;
  tipoMarginalTotalNominal: number;
  tipoMarginalTotalEfectivo: number;

  retencionAeatAnualEstimada: number;
  tipoRetencionAeat: number;
  diferenciaDeclaracionRenta: number;
  exentoRetencionArt81: boolean;
}

export interface PayrollResult {
  grossAnnual: number; // Salario bruto base (o funcionario)
  privatePlusResidenciaAnnual: number; // Plus residencia 25 % en Ceuta/Melilla (sector privado) si activado
  totalCompensationPackageAnnual: number; // Bruto base + plus residencia + bonus + dietas + regalos + beneficios extra empresa
  netAnnual: number; // Total valor neto disfrutado (dinero en banco + tarjetas/especie)
  netCashBankAnnual: number; // Dinero líquido ingresado en cuenta bancaria
  inKindAnnual: number; // Valor en tarjetas/servicios/regalos recibidos
  effectiveIrpfAnnualUsedForNet: number;

  payFrequency: PayFrequency;
  brutoMesOrdinario: number;
  netoMesOrdinario: number; // Dinero en cuenta en mes ordinario (excluyendo bonus puntual)
  irpfMesOrdinario: number;
  ssMesOrdinario: number;

  brutoPagaExtra: number;
  netoPagaExtra: number;
  irpfPagaExtra: number;
  ssPagaExtra: number;

  netoMesConExtra: number;
  netoMensualProrrateado12: number; // Valor neto total / 12
  netoBancoMensualProrrateado12: number; // Dinero banco / 12

  socialSecurity: SocialSecurityBreakdown;
  irpf: IrpfBreakdown;
  benefits: BenefitsBreakdown;
  civilServantBreakdown: CivilServantGrossBreakdown | null;
  region: RegionFiscalData;
}

export interface RegionComparisonItem {
  regionId: RegionId;
  regionName: string;
  shortName: string;
  regime: FiscalRegime;
  irpfTotal: number;
  irpfEstatal: number;
  irpfAutonomico: number;
  tipoEfectivoTotal: number;
  tipoEfectivoEstatal: number;
  tipoEfectivoAutonomico: number;
  tipoMarginalEfectivo: number;
  netAnnual: number;
  netMonthly12: number;
  differenceVsSelected: number;
}
