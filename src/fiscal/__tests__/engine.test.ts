import { describe, expect, it } from 'vitest';
import {
  applyProgressiveScale,
  calculateCivilServantGross,
  calculateDeduccionSmi2027,
  calculatePayroll,
  calculatePayrollFromGross,
  calculateReduccionArt20,
  compareAllRegions,
  createDefaultPayrollInput,
  solveGrossFromTargetNet,
} from '../engine';
import {
  ESCALA_ESTATAL_2027,
  NAVARRA_2027,
  PAIS_VASCO_2027,
  REGION_ORDER,
  REGIONS_2027,
  SEGURIDAD_SOCIAL_2027,
} from '../data2027';
import {
  AGE_GROUP_STATS_2027,
  calculateOecdConsumptionUnits,
  getKeyPercentiles,
  SPAIN_EQUIVALENT_NET_MEDIAN_2027,
  SPAIN_OFFICIAL_PERCENTILES_EAES_2024,
  SPAIN_SALARY_BENCHMARK_2027,
} from '../salaryStats2027';

describe('Verificación de integridad de tablas fiscales 2027 (las 19 regiones)', () => {
  it('incluye exactamente las 17 CCAA + Ceuta + Melilla (19 territorios)', () => {
    expect(REGION_ORDER).toHaveLength(19);
    expect(Object.keys(REGIONS_2027)).toHaveLength(19);
  });

  it('todas las escalas tienen tramos continuos, estrictamente crecientes y cerrados hasta infinito', () => {
    const checkScale = (name: string, brackets: typeof ESCALA_ESTATAL_2027) => {
      expect(brackets.length, name).toBeGreaterThanOrEqual(5);
      expect(brackets[0].from, name).toBe(0);
      for (let i = 0; i < brackets.length; i++) {
        const b = brackets[i];
        if (i < brackets.length - 1) {
          expect(b.to, `${name} tramo ${i}`).not.toBeNull();
          expect(b.to!, `${name} tramo ${i}`).toBeGreaterThan(b.from);
          expect(brackets[i + 1].from, `${name} continuidad ${i}`).toBe(b.to);
        } else {
          expect(b.to, `${name} último tramo`).toBeNull();
        }
        if (i > 0) {
          expect(b.rate, `${name} tasa progresiva ${i}`).toBeGreaterThan(brackets[i - 1].rate);
        }
      }
    };

    checkScale('Estatal', ESCALA_ESTATAL_2027);
    for (const id of REGION_ORDER) {
      checkScale(REGIONS_2027[id].name, REGIONS_2027[id].scale);
    }
  });
});

describe('Seguridad Social 2027 (RDL 46/2026: MEI 1,00 %, Base Máx 5.340,96 €, Solidaridad)', () => {
  it('calcula correctamente contingencias comunes (4,70%), desempleo indefinido (1,55%), FP (0,10%) y MEI (0,17%) = 6,52%', () => {
    const input = { ...createDefaultPayrollInput(), grossAnnual: 36000, contractType: 'indefinido' as const };
    const res = calculatePayrollFromGross(input);

    expect(res.socialSecurity.baseMensualAplicada).toBe(3000);
    expect(res.socialSecurity.contingenciasComunes).toBeCloseTo(36000 * 0.047, 2);
    expect(res.socialSecurity.desempleo).toBeCloseTo(36000 * 0.0155, 2);
    expect(res.socialSecurity.formacionProfesional).toBeCloseTo(36000 * 0.001, 2);
    expect(res.socialSecurity.meiTrabajador).toBeCloseTo(36000 * 0.0017, 2);
    expect(res.socialSecurity.solidaridadTotalTrabajador).toBe(0);
    expect(res.socialSecurity.totalTrabajadorAnual).toBeCloseTo(36000 * 0.0652, 2);
  });

  it('aplica desempleo temporal del 1,60 % (total 6,57 %)', () => {
    const input = { ...createDefaultPayrollInput(), grossAnnual: 30000, contractType: 'temporal' as const };
    const res = calculatePayrollFromGross(input);

    expect(res.socialSecurity.desempleoRate).toBe(1.6);
    expect(res.socialSecurity.totalTrabajadorAnual).toBeCloseTo(30000 * 0.0657, 2);
  });

  it('topa la base máxima a 5.340,96 €/mes y aplica los 3 tramos exactos de la cuota de solidaridad 2027', () => {
    // 120.000 €/año = 10.000 €/mes -> supera 5.340,96 € en 4.659,04 €/mes
    // Tramo 1 (+10 %): 534,096 €/mes * 12 * 0,23 % = 14,74 €
    // Tramo 2 (+10 % a +50 %): 2.136,384 €/mes * 12 * 0,25 % = 64,09 €
    // Tramo 3 (> +50 %): (4.659,04 - 2.670,48) = 1.988,56 €/mes * 12 * 0,29 % = 69,20 €
    const input = { ...createDefaultPayrollInput(), grossAnnual: 120000 };
    const res = calculatePayrollFromGross(input);

    expect(res.socialSecurity.cappedAtMax).toBe(true);
    expect(res.socialSecurity.baseMensualAplicada).toBe(SEGURIDAD_SOCIAL_2027.baseMaximaMensual);
    expect(res.socialSecurity.solidaridadTramo1Trabajador).toBeCloseTo(14.74, 2);
    expect(res.socialSecurity.solidaridadTramo2Trabajador).toBeCloseTo(64.09, 2);
    expect(res.socialSecurity.solidaridadTramo3Trabajador).toBeCloseTo(69.2, 2);
    expect(res.socialSecurity.solidaridadTotalTrabajador).toBeCloseTo(148.03, 2);
  });
});

describe('SMI 2027 (18.004 €) y Deducción DA 61.ª LIRPF (RDL 38/2026)', () => {
  it('deja exactamente 0,00 € de IRPF para un trabajador soltero sin hijos cobrando el SMI 2027 (18.004 €)', () => {
    const input = {
      ...createDefaultPayrollInput(),
      grossAnnual: 18004,
      regionId: 'castilla_la_mancha' as const, // 9,5 % estatal + 9,5 % autonómico
    };
    const res = calculatePayrollFromGross(input);

    expect(calculateDeduccionSmi2027(18004)).toBe(1033.58);
    // Verificación exacta: cuota íntegra antes de deducción SMI = 1.033,58 €
    expect(res.irpf.cuotaIntegraEstatal + res.irpf.cuotaIntegraAutonomica).toBeCloseTo(1033.58, 1);
    expect(res.irpf.cuotaLiquidaTotal).toBe(0);
    expect(res.irpf.retencionAeatAnualEstimada).toBe(0);
  });

  it('reduce progresivamente la deducción SMI entre 18.004 € y 23.171,89 € y llega a 0 € a partir de 23.171,89 €', () => {
    expect(calculateDeduccionSmi2027(20004)).toBeCloseTo(1033.58 - 0.2 * 2000, 2);
    expect(calculateDeduccionSmi2027(23171.89)).toBe(0);
    expect(calculateDeduccionSmi2027(25000)).toBe(0);
  });

  it('calcula correctamente los 3 tramos del artículo 20 LIRPF', () => {
    expect(calculateReduccionArt20(14000)).toBe(7302);
    expect(calculateReduccionArt20(16000)).toBeCloseTo(7302 - 1.75 * (16000 - 14852), 2);
    expect(calculateReduccionArt20(18500)).toBeCloseTo(2364.34 - 1.14 * (18500 - 17673.52), 2);
    expect(calculateReduccionArt20(19747.5)).toBe(0);
  });
});

describe('Exactitud por Comunidad Autónoma, Ceuta, Melilla, Canarias y Regímenes Forales 2027', () => {
  it('Madrid 2027 aplica la rebaja -0,50 % (8 %–20 %), tramos deflactados y mínimo autonómico 5.956,65 €', () => {
    const input = { ...createDefaultPayrollInput(), grossAnnual: 50000, regionId: 'madrid' as const };
    const res = calculatePayrollFromGross(input);

    // SS = 50.000 * 6,52 % = 3.260 €; RNT previo = 46.740 €; gastos 2.000 € -> BLG = 44.740 €
    expect(res.irpf.baseLiquidableGeneral).toBe(44740);
    expect(res.irpf.minimoPersonalFamiliarEstatal).toBe(5550);
    expect(res.irpf.minimoPersonalFamiliarAutonomico).toBe(5956.65);

    // Cuota estatal manual sobre 44.740 €:
    // 12450*9.5% + 7750*12% + 15000*15% + 9540*18.5% = 1182.75 + 930 + 2250 + 1764.90 = 6127.65
    // Menos mínimo estatal: 5550*9.5% = 527.25 -> Cuota estatal = 5600.40
    expect(res.irpf.cuotaLiquidaEstatal).toBeCloseTo(5600.4, 2);

    // Cuota autonómica Madrid 2027 manual sobre 44.740 €:
    // 13362.22*8% + (19004.63-13362.22)*10.2% + (35425.68-19004.63)*12.3% + (44740-35425.68)*16.9%
    const expectedAutBruta =
      13362.22 * 0.08 +
      (19004.63 - 13362.22) * 0.102 +
      (35425.68 - 19004.63) * 0.123 +
      (44740 - 35425.68) * 0.169;
    const expectedAutMin = 5956.65 * 0.08;
    expect(res.irpf.cuotaLiquidaAutonomica).toBeCloseTo(expectedAutBruta - expectedAutMin, 2);
    expect(res.irpf.tipoMarginalEstatal).toBe(18.5);
    expect(res.irpf.tipoMarginalAutonomico).toBe(16.9);
    expect(res.irpf.tipoMarginalTotalEfectivo).toBe(35.4);
  });

  it('Comunitat Valenciana 2027 aplica los 11 tramos de la Ley 5/2026 DT 3.ª (8,70 % – 29,25 %) y mínimo 6.105 €', () => {
    const input = { ...createDefaultPayrollInput(), grossAnnual: 50000, regionId: 'valencia' as const };
    const res = calculatePayrollFromGross(input);

    expect(res.irpf.minimoPersonalFamiliarAutonomico).toBe(6105);
    expect(res.irpf.tipoMarginalAutonomico).toBe(19.3); // BLG = 44.740 está en 42.000–52.000
    expect(res.irpf.tipoMarginalEstatal).toBe(18.5);
    expect(res.irpf.tipoMarginalTotalEfectivo).toBe(37.8);
  });

  it('Andalucía y Cataluña reflejan exactamente sus diferencias reales en tramo autonómico y mínimos', () => {
    const base = { ...createDefaultPayrollInput(), grossAnnual: 45000 };
    const andalucia = calculatePayrollFromGross({ ...base, regionId: 'andalucia' });
    const cataluna = calculatePayrollFromGross({ ...base, regionId: 'cataluna' });

    expect(andalucia.irpf.minimoPersonalFamiliarAutonomico).toBe(5790);
    expect(cataluna.irpf.minimoPersonalFamiliarAutonomico).toBe(5550);
    expect(andalucia.irpf.cuotaLiquidaEstatal).toBe(cataluna.irpf.cuotaLiquidaEstatal);
    expect(cataluna.irpf.cuotaLiquidaAutonomica).toBeGreaterThan(
      andalucia.irpf.cuotaLiquidaAutonomica
    );
  });

  it('Ceuta y Melilla aplican escala estatal + complementaria (tope 22,5 %) y deducción EXACTA del 60 % (art. 68.4)', () => {
    const inputCeuta = {
      ...createDefaultPayrollInput(),
      grossAnnual: 50000,
      regionId: 'ceuta' as const,
      applyCeutaMelilla60: true,
    };
    const inputCLM = {
      ...createDefaultPayrollInput(),
      grossAnnual: 50000,
      regionId: 'castilla_la_mancha' as const,
    };

    const ceuta = calculatePayrollFromGross(inputCeuta);
    const clm = calculatePayrollFromGross(inputCLM);

    // Cuota íntegra idéntica antes de deducción del 60 %, y cuota líquida exactamente el 40 %
    expect(ceuta.irpf.cuotaIntegraEstatal).toBe(clm.irpf.cuotaIntegraEstatal);
    expect(ceuta.irpf.cuotaIntegraAutonomica).toBe(clm.irpf.cuotaIntegraAutonomica);
    expect(ceuta.irpf.deduccionCeutaMelillaLaPalma).toBeCloseTo(
      (ceuta.irpf.cuotaIntegraEstatal + ceuta.irpf.cuotaIntegraAutonomica) * 0.6,
      2
    );
    expect(ceuta.irpf.cuotaLiquidaTotal).toBeCloseTo(clm.irpf.cuotaLiquidaTotal * 0.4, 2);
    expect(ceuta.irpf.tipoMarginalTotalNominal).toBe(37.0);
    expect(ceuta.irpf.tipoMarginalTotalEfectivo).toBe(14.8);

    // Verificar > 300.000 €: estatal 24,5 % + complementaria 22,5 % = 47 % nominal -> 18,8 % efectivo
    const highCeuta = calculatePayrollFromGross({ ...inputCeuta, grossAnnual: 400000 });
    expect(highCeuta.irpf.tipoMarginalEstatal).toBe(24.5);
    expect(highCeuta.irpf.tipoMarginalAutonomico).toBe(22.5);
    expect(highCeuta.irpf.tipoMarginalTotalNominal).toBe(47.0);
    expect(highCeuta.irpf.tipoMarginalTotalEfectivo).toBe(18.8);
  });

  it('Canarias aplica su escala propia de 7 tramos + mínimo 5.606 € SIN 60 % por defecto, y SÍ aplica 60 % si La Palma está activa', () => {
    const canariasStd = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 50000,
      regionId: 'canarias',
      applyLaPalma60: false,
    });
    const canariasLaPalma = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 50000,
      regionId: 'canarias',
      applyLaPalma60: true,
    });

    expect(canariasStd.irpf.minimoPersonalFamiliarAutonomico).toBe(5606);
    expect(canariasStd.irpf.deduccionCeutaMelillaLaPalma).toBe(0);
    expect(canariasStd.irpf.tramosAutonomicos).toHaveLength(7);

    expect(canariasLaPalma.irpf.deduccionCeutaMelillaLaPalma).toBeCloseTo(
      (canariasStd.irpf.cuotaIntegraEstatal + canariasStd.irpf.cuotaIntegraAutonomica) * 0.6,
      2
    );
    expect(canariasLaPalma.irpf.cuotaLiquidaEstatal).toBeCloseTo(
      canariasStd.irpf.cuotaIntegraEstatal * 0.4,
      2
    );
    expect(
      Math.abs(
        canariasLaPalma.irpf.cuotaLiquidaAutonomica -
          canariasStd.irpf.cuotaIntegraAutonomica * 0.4
      )
    ).toBeLessThanOrEqual(0.01);
    expect(
      Math.abs(
        canariasLaPalma.irpf.cuotaLiquidaTotal - canariasStd.irpf.cuotaLiquidaTotal * 0.4
      )
    ).toBeLessThanOrEqual(0.01);
  });

  it('País Vasco y Navarra operan en Régimen Foral (0 € cuota estatal, 100 % Hacienda Foral)', () => {
    const pv = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 40000,
      regionId: 'pais_vasco',
    });
    const nv = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 40000,
      regionId: 'navarra',
    });

    expect(pv.irpf.cuotaLiquidaEstatal).toBe(0);
    expect(pv.irpf.tipoEfectivoEstatal).toBe(0);
    expect(pv.irpf.cuotaLiquidaAutonomica).toBe(pv.irpf.cuotaLiquidaTotal);
    expect(pv.irpf.cuotaLiquidaTotal).toBeGreaterThan(0);

    expect(nv.irpf.cuotaLiquidaEstatal).toBe(0);
    expect(nv.irpf.tipoEfectivoEstatal).toBe(0);
    expect(nv.irpf.cuotaLiquidaAutonomica).toBe(nv.irpf.cuotaLiquidaTotal);
    expect(nv.irpf.cuotaLiquidaTotal).toBeGreaterThan(0);
  });
});

describe('12 pagas vs 14 pagas y Modo Funcionario Público 2027', () => {
  it('en 14 pagas el neto anual coincide con 12 pagas y la paga extra es MAYOR que la ordinaria al no descontar SS', () => {
    const res12 = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 42000,
      payFrequency: 12,
    });
    const res14 = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 42000,
      payFrequency: 14,
    });

    expect(res14.netAnnual).toBe(res12.netAnnual);
    expect(res14.ssPagaExtra).toBe(0);
    expect(res14.netoPagaExtra).toBeGreaterThan(res14.netoMesOrdinario);
    expect(12 * res14.netoMesOrdinario + 2 * res14.netoPagaExtra).toBeCloseTo(res14.netAnnual, 1);
  });

  it('Funcionario A1 refleja exactamente el recorte legal del sueldo base y trienios en las 2 pagas extra', () => {
    const cs = calculateCivilServantGross({
      subgroup: 'A1',
      trienios: 3,
      nivelDestino: 26,
      complementoEspecificoMensual: 700,
      especificoEnPagaExtra: true,
      productividadMensual: 150,
      autoIndemnizacionResidencia: false,
      residencyIslandZone: 'capitalinas',
      indemnizacionResidenciaMensual: 0,
      regime: 'rgss_muface',
      aplicarCoeficienteReductorIT: false,
    });

    // Ordinaria: 1449.67 + 3*55.79 (167.37) + 912.68 + 700 + 150 = 3379.72
    expect(cs.brutoMesOrdinario).toBeCloseTo(3379.72, 2);
    // Extra: 894.57 + 3*34.44 (103.32) + 912.68 + 700 = 2610.57 (sin productividad y con básica recortada)
    expect(cs.brutoPagaExtra).toBeCloseTo(2610.57, 2);
    expect(cs.recorteExtraSueldoBasePorPaga).toBeCloseTo(1449.67 - 894.57, 2);
    expect(cs.brutoAnualTotal).toBeCloseTo(3379.72 * 12 + 2610.57 * 2, 2);
  });

  it('Funcionario en Clases Pasivas (< 2011) cotiza 3,86 % DP + 1,69 % MUFACE sobre haber regulador en 14 pagas y 0 € RGSS/MEI', () => {
    const input = createDefaultPayrollInput();
    input.mode = 'funcionario';
    input.civilServant.subgroup = 'A1';
    input.civilServant.regime = 'clases_pasivas_muface';

    const res = calculatePayroll(input);

    expect(res.socialSecurity.contingenciasComunes).toBe(0);
    expect(res.socialSecurity.meiTrabajador).toBe(0);
    expect(res.socialSecurity.solidaridadTotalTrabajador).toBe(0);
    expect(res.socialSecurity.derechosPasivosAnual).toBeCloseTo(54541.46 * 0.0386, 2);
    expect(res.socialSecurity.mufaceAnual).toBeCloseTo(54541.46 * 0.0169, 2);
    expect(res.ssPagaExtra).toBeGreaterThan(0);
    expect(res.ssPagaExtra).toBeCloseTo(res.ssMesOrdinario, 2);
  });

  it('Funcionario RGSS + MUFACE (≥ 2011) no cotiza desempleo ni FP, sí MEI 0,17 % y cuota MUFACE en 14 pagas', () => {
    const input = createDefaultPayrollInput();
    input.mode = 'funcionario';
    input.civilServant.subgroup = 'C1';
    input.civilServant.regime = 'rgss_muface';

    const res = calculatePayroll(input);

    expect(res.socialSecurity.desempleo).toBe(0);
    expect(res.socialSecurity.formacionProfesional).toBe(0);
    expect(res.socialSecurity.meiTrabajador).toBeGreaterThan(0);
    expect(res.socialSecurity.mufaceAnual).toBeCloseTo(32967.51 * 0.0169, 2);
    expect(res.ssPagaExtra).toBeCloseTo(res.socialSecurity.mufaceMensual14, 2);
  });
});

describe('Situaciones familiares, cálculo inverso Neto → Bruto y comparador 19 CCAA', () => {
  it('hijos, discapacidad y tributación conjunta reducen el IRPF correctamente', () => {
    const base = createDefaultPayrollInput();
    base.grossAnnual = 40000;
    base.regionId = 'andalucia';

    const single = calculatePayrollFromGross(base);
    const family = calculatePayrollFromGross({
      ...base,
      familySituation: 'casado_conyuge_sin_rentas',
      tributacionConjunta: true,
      numChildren: 2,
      childrenUnder3: 1,
    });

    expect(family.irpf.reduccionTributacionConjunta).toBe(3400);
    expect(family.irpf.minimoPersonalFamiliarEstatal).toBe(5550 + 2400 + 2700 + 2800);
    expect(family.irpf.minimoPersonalFamiliarAutonomico).toBe(5790 + 2510 + 2820 + 2920);
    expect(family.irpf.cuotaLiquidaTotal).toBeLessThan(single.irpf.cuotaLiquidaTotal);
  });

  it('el cálculo inverso Neto → Bruto converge al céntimo en 12 y 14 pagas', () => {
    const input12 = {
      ...createDefaultPayrollInput(),
      regionId: 'cataluna' as const,
      payFrequency: 12 as const,
    };
    const solved12 = solveGrossFromTargetNet(input12, 2500, 'monthly');
    expect(solved12.netoMesOrdinario).toBeCloseTo(2500, 1);

    const input14 = {
      ...createDefaultPayrollInput(),
      regionId: 'canarias' as const,
      payFrequency: 14 as const,
    };
    const solved14 = solveGrossFromTargetNet(input14, 30000, 'annual');
    expect(solved14.netAnnual).toBeCloseTo(30000, 1);
  });

  it('el comparador devuelve las 19 regiones ordenadas por salario neto descendente con Ceuta/Melilla líderes', () => {
    const input = { ...createDefaultPayrollInput(), grossAnnual: 45000 };
    const comparison = compareAllRegions(input, 45000);

    expect(comparison).toHaveLength(19);
    for (let i = 1; i < comparison.length; i++) {
      expect(comparison[i - 1].netAnnual).toBeGreaterThanOrEqual(comparison[i].netAnnual);
    }
    const top2 = comparison.slice(0, 2).map((c) => c.regionId).sort();
    expect(top2).toEqual(['ceuta', 'melilla']);
  });

  it('applyProgressiveScale es exacto en los límites de tramo', () => {
    const atFirstCut = applyProgressiveScale(12450, ESCALA_ESTATAL_2027);
    expect(atFirstCut.total).toBeCloseTo(12450 * 0.095, 2);
    expect(atFirstCut.marginalRate).toBe(9.5);
  });

  it('verifica mínimos autonómicos especiales (Asturias, Baleares ≥65, Galicia, La Rioja descendiente discap.) y alimentos art. 64/75', () => {
    const asturias = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 40000,
      regionId: 'asturias',
    });
    expect(asturias.irpf.minimoPersonalFamiliarEstatal).toBe(5550);
    expect(asturias.irpf.minimoPersonalFamiliarAutonomico).toBe(6105);

    const baleares65 = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 40000,
      regionId: 'baleares',
      ageBracket: '65to74',
    });
    expect(baleares65.irpf.minimoPersonalFamiliarEstatal).toBe(6700); // 5550 + 1150
    expect(baleares65.irpf.minimoPersonalFamiliarAutonomico).toBe(7370); // 6105 + 1265

    const galicia = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 40000,
      regionId: 'galicia',
    });
    expect(galicia.irpf.minimoPersonalFamiliarAutonomico).toBe(5789);

    const riojaDisc = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 40000,
      regionId: 'la_rioja',
      taxpayerDisability: '33to64',
      numChildren: 1,
      childrenExclusive: true,
      childrenDisability33: 1,
    });
    // Contribuyente usa estatal (3.000), descendiente usa La Rioja autonómico (3.300)
    expect(riojaDisc.irpf.minimoPersonalFamiliarEstatal).toBe(5550 + 2400 + 3000 + 3000);
    expect(riojaDisc.irpf.minimoPersonalFamiliarAutonomico).toBe(5550 + 2400 + 3000 + 3300);

    // Anualidades por alimentos a hijos (arts. 64 & 75) reducen la cuota al aplicar escala separada + 1.980 € mínimo
    const sinAlimentos = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 50000,
      regionId: 'andalucia',
    });
    const conAlimentos = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 50000,
      regionId: 'andalucia',
      childAlimonyAnnual: 6000,
    });
    expect(conAlimentos.irpf.minimoPersonalFamiliarEstatal).toBe(5550 + 1980);
    expect(conAlimentos.irpf.cuotaLiquidaTotal).toBeLessThan(sinAlimentos.irpf.cuotaLiquidaTotal);
  });

  it('calcula correctamente las 19 regiones sin NaN y con identidad exacta Bruto = Neto + SS + IRPF', () => {
    for (const regionId of REGION_ORDER) {
      const res = calculatePayrollFromGross({
        ...createDefaultPayrollInput(),
        grossAnnual: 65000,
        regionId,
        applyCeutaMelilla60: regionId === 'ceuta' || regionId === 'melilla',
      });
      expect(res.netAnnual, regionId).toBeGreaterThan(0);
      expect(res.netAnnual + res.socialSecurity.totalTrabajadorAnual + res.irpf.cuotaLiquidaTotal, regionId)
        .toBeCloseTo(65000, 1);
      expect(res.irpf.cuotaLiquidaEstatal + res.irpf.cuotaLiquidaAutonomica, regionId)
        .toBeCloseTo(res.irpf.cuotaLiquidaTotal, 2);
    }
  });
});

describe('Retribución Flexible, Dietas, Kilometraje, Bonus, Regalos y Coste Empresa 2027', () => {
  it('Tarjeta comida + Transporte + Guardería + Seguro médico en retribución flexible ahorran IRPF pero SÍ cotizan a Seguridad Social', () => {
    const sinFlex = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 45000,
      regionId: 'madrid',
    });

    const conFlexInput = createDefaultPayrollInput();
    conFlexInput.grossAnnual = 45000;
    conFlexInput.regionId = 'madrid';
    conFlexInput.benefits.flexMode = 'salary_sacrifice';
    conFlexInput.benefits.mealVoucherAnnual = 2200; // <= 2.420 € (220 * 11 €) -> 100 % exento IRPF
    conFlexInput.benefits.transportCardAnnual = 1200; // <= 1.500 € -> 100 % exento IRPF
    conFlexInput.benefits.childcareVoucherAnnual = 2400; // 100 % exento IRPF sin límite
    conFlexInput.benefits.healthInsuranceAnnual = 600; // 1 persona -> exento 500 €, tributa 100 €

    const conFlex = calculatePayrollFromGross(conFlexInput);

    // La Seguridad Social NO baja (estos conceptos SÍ cotizan SS)
    expect(conFlex.socialSecurity.totalTrabajadorAnual).toBe(sinFlex.socialSecurity.totalTrabajadorAnual);
    // Exención IRPF = 2.200 + 1.200 + 2.400 + 500 = 6.300 €
    expect(conFlex.benefits.flexExemptIrpfAnnual).toBe(6300);
    expect(conFlex.benefits.flexTaxableIrpfAnnual).toBe(100);
    // Ahorro fiscal real exacto en IRPF y aumento exacto de poder adquisitivo neto total
    expect(conFlex.benefits.flexIrpfSavingsAnnual).toBeCloseTo(
      sinFlex.irpf.cuotaLiquidaTotal - conFlex.irpf.cuotaLiquidaTotal,
      2
    );
    expect(conFlex.netAnnual).toBeCloseTo(sinFlex.netAnnual + conFlex.benefits.flexIrpfSavingsAnnual, 2);
    expect(conFlex.inKindAnnual).toBe(6400);
  });

  it('Formación vinculada al puesto está exenta de IRPF Y de Seguridad Social', () => {
    const base = calculatePayrollFromGross({
      ...createDefaultPayrollInput(),
      grossAnnual: 40000,
    });
    const withTraining = createDefaultPayrollInput();
    withTraining.grossAnnual = 40000;
    withTraining.benefits.flexMode = 'company_extra';
    withTraining.benefits.trainingAnnual = 2000;

    const res = calculatePayrollFromGross(withTraining);
    expect(res.socialSecurity.totalTrabajadorAnual).toBe(base.socialSecurity.totalTrabajadorAnual);
    expect(res.irpf.cuotaLiquidaTotal).toBe(base.irpf.cuotaLiquidaTotal);
    expect(res.netAnnual).toBeCloseTo(base.netAnnual + 2000, 2);
  });

  it('Kilometraje (0,26 €/km) y Dietas (26,67 € / 53,34 €) entran 100 % libres de IRPF y SS, y el exceso tributa y cotiza', () => {
    const input = createDefaultPayrollInput();
    input.grossAnnual = 35000;
    input.benefits.mileageKmAnnual = 2000;
    input.benefits.mileageRatePerKm = 0.30; // 0,26 exento (520 €) + 0,04 exceso (80 €)
    input.benefits.perDiemDaysNoOvernight = 10;
    input.benefits.perDiemPaidNoOvernight = 26.67; // 266,70 € exento

    const res = calculatePayrollFromGross(input);
    expect(res.benefits.mileageExemptAnnual).toBe(520);
    expect(res.benefits.mileageTaxableAnnual).toBe(80);
    expect(res.benefits.perDiemExemptAnnual).toBe(266.7);
    expect(res.benefits.perDiemTaxableAnnual).toBe(0);
    // Solo el exceso (80 €) entra en base de SS y base IRPF
    expect(res.benefits.ssComputableGrossAnnual).toBe(35080);
    expect(res.benefits.irpfTaxableGrossAnnual).toBe(35080);
  });

  it('Bonus plurianual (> 2 años) aplica la reducción del 30 % en IRPF (art. 18.2 LIRPF) pero cotiza SS íntegro', () => {
    const inputNormal = createDefaultPayrollInput();
    inputNormal.grossAnnual = 40000;
    inputNormal.benefits.bonusAnnual = 10000;
    inputNormal.benefits.bonusIsMultiYear = false;

    const inputMulti = createDefaultPayrollInput();
    inputMulti.grossAnnual = 40000;
    inputMulti.benefits.bonusAnnual = 10000;
    inputMulti.benefits.bonusIsMultiYear = true;

    const resNormal = calculatePayrollFromGross(inputNormal);
    const resMulti = calculatePayrollFromGross(inputMulti);

    expect(resMulti.benefits.bonusReduction30Art18).toBe(3000);
    expect(resMulti.socialSecurity.totalTrabajadorAnual).toBe(resNormal.socialSecurity.totalTrabajadorAnual);
    expect(resMulti.irpf.cuotaLiquidaTotal).toBeLessThan(resNormal.irpf.cuotaLiquidaTotal);
    expect(resMulti.benefits.bonusNetEstimated).toBeGreaterThan(resNormal.benefits.bonusNetEstimated);
  });

  it('Regalos de cumpleaños / cesta Navidad NO están exentos y el Coste Empresa incluye todas las cuotas patronales 2027', () => {
    const input = createDefaultPayrollInput();
    input.grossAnnual = 36000;
    input.contractType = 'indefinido';
    input.employerSector = 'oficinas'; // AT/EP 1,50 %
    input.benefits.giftsAnnual = 300;
    input.benefits.giftsTaxPaidByCompany = false;

    const res = calculatePayrollFromGross(input);

    // 36.000 + 300 = 36.300 € cotizan SS (empresa + trabajador) y tributan IRPF
    expect(res.benefits.ssComputableGrossAnnual).toBe(36300);
    expect(res.socialSecurity.empresaCC).toBeCloseTo(36300 * 0.236, 2);
    expect(res.socialSecurity.empresaDesempleo).toBeCloseTo(36300 * 0.055, 2);
    expect(res.socialSecurity.empresaMEI).toBeCloseTo(36300 * 0.0083, 2);
    expect(res.socialSecurity.empresaFogasa).toBeCloseTo(36300 * 0.002, 2);
    expect(res.socialSecurity.empresaFP).toBeCloseTo(36300 * 0.006, 2);
    expect(res.socialSecurity.empresaATEP).toBeCloseTo(36300 * 0.015, 2);
    // Total cotización patronal = 23,60 + 5,50 + 0,83 + 0,20 + 0,60 + 1,50 = 32,23 %
    expect(res.socialSecurity.totalEmpresaAnual).toBeCloseTo(36300 * 0.3223, 1);
    expect(res.socialSecurity.costeTotalEmpresaAnual).toBeCloseTo(
      36300 + res.socialSecurity.totalEmpresaAnual,
      2
    );
  });
});

describe('Indemnización por Residencia 2027 (Ceuta, Melilla, Canarias, Baleares) y Bonificación 75 %', () => {
  it('Funcionario A1 con 3 trienios en Ceuta recibe automáticamente 1.152,18 € + 3×69,73 € = 1.361,37 €/mes en 12 pagas (NO en extras)', () => {
    const input = createDefaultPayrollInput();
    input.mode = 'funcionario';
    input.regionId = 'ceuta';
    input.applyCeutaMelilla60 = true;
    input.civilServant.subgroup = 'A1';
    input.civilServant.trienios = 3;
    input.civilServant.autoIndemnizacionResidencia = true;

    const res = calculatePayroll(input);
    expect(res.civilServantBreakdown).not.toBeNull();
    const cs = res.civilServantBreakdown!;

    expect(cs.indemnizacionResidenciaBase).toBe(1152.18);
    expect(cs.indemnizacionResidenciaTrienios).toBeCloseTo(3 * 69.73, 2);
    expect(cs.indemnizacionResidencia).toBeCloseTo(1361.37, 2);

    // Verificar que entra en las 12 nóminas ordinarias pero NO en las 2 pagas extra
    const sinRes = calculateCivilServantGross(
      { ...input.civilServant, autoIndemnizacionResidencia: false },
      'ceuta'
    );
    expect(cs.brutoMesOrdinario - sinRes.brutoMesOrdinario).toBeCloseTo(1361.37, 2);
    expect(cs.brutoPagaExtra).toBe(sinRes.brutoPagaExtra);
    expect(cs.brutoAnualTotal - sinRes.brutoAnualTotal).toBeCloseTo(1361.37 * 12, 2);
  });

  it('Funcionario en Canarias (otras islas) y Baleares (Menorca/Ibiza) aplica la tabla oficial 2027', () => {
    const inputCan = createDefaultPayrollInput();
    inputCan.mode = 'funcionario';
    inputCan.regionId = 'canarias';
    inputCan.civilServant.subgroup = 'C1';
    inputCan.civilServant.trienios = 2;
    inputCan.civilServant.residencyIslandZone = 'otras_islas';
    const resCan = calculatePayroll(inputCan);
    expect(resCan.civilServantBreakdown!.indemnizacionResidencia).toBeCloseTo(393.47 + 2 * 27.73, 2);

    const inputBal = createDefaultPayrollInput();
    inputBal.mode = 'funcionario';
    inputBal.regionId = 'baleares';
    inputBal.civilServant.subgroup = 'A2';
    inputBal.civilServant.residencyIslandZone = 'otras_islas';
    const resBal = calculatePayroll(inputBal);
    expect(resBal.civilServantBreakdown!.indemnizacionResidencia).toBe(524.96);
  });

  it('Sector privado en Ceuta/Melilla: Plus de Residencia (+25 %) y Bonificación empresarial 75 % (RDL 22/2026)', () => {
    const input = createDefaultPayrollInput();
    input.mode = 'cuenta_ajena';
    input.regionId = 'ceuta';
    input.grossAnnual = 30000;
    input.applyCeutaMelilla60 = true;
    input.applyCeutaMelillaPrivatePlus25 = true;
    input.applyCeutaMelillaEmployerBonus75 = true;

    const res = calculatePayroll(input);

    // Plus 25 % sobre 30.000 € = 7.500 € -> bruto total 37.500 €
    expect(res.privatePlusResidenciaAnnual).toBe(7500);
    expect(res.grossAnnual).toBe(37500);

    // Bonificación 75 % sobre CC (23,6%) + Desempleo (5,5%) + FOGASA (0,2%) + FP (0,6%) = 29,9 %
    // NO bonifica MEI (0,83 %) ni AT/EP (1,50 %); exige contrato indefinido (art. 31 RDL 1/2023 mod. RDL 22/2026)
    const bonifiable =
      res.socialSecurity.empresaCC +
      res.socialSecurity.empresaDesempleo +
      res.socialSecurity.empresaFogasa +
      res.socialSecurity.empresaFP;
    expect(res.socialSecurity.empresaBonificacionCeutaMelilla).toBeCloseTo(bonifiable * 0.75, 2);
    expect(res.socialSecurity.totalEmpresaAnual).toBeCloseTo(
      bonifiable -
        res.socialSecurity.empresaBonificacionCeutaMelilla +
        res.socialSecurity.empresaMEI +
        res.socialSecurity.empresaATEP,
      2
    );

    // Con contrato temporal NO aplica la bonificación del 75 %
    const resTemp = calculatePayroll({ ...input, contractType: 'temporal' });
    expect(resTemp.socialSecurity.empresaBonificacionCeutaMelilla).toBe(0);
  });
});

describe('Auditoría 2027: Presupuestos autonómicos/forales dic. 2026 y estadísticas oficiales INE', () => {
  it('aplica las rebajas 2027 aprobadas en dic. 2026 en Andalucía, Aragón, Galicia, Extremadura, CyL y deflactación Canarias', () => {
    expect(REGIONS_2027.andalucia.scale.map((b) => b.rate)).toEqual([9.25, 11.75, 14.75, 18.25, 22.5]);
    expect(REGIONS_2027.aragon.scale.slice(0, 4).map((b) => b.rate)).toEqual([9.25, 11.75, 14.75, 18.25]);
    expect(REGIONS_2027.galicia.scale.map((b) => b.rate)).toEqual([8.75, 11.4, 14.65, 18.15, 22.5]);
    expect(REGIONS_2027.extremadura.scale.slice(0, 2).map((b) => b.rate)).toEqual([7.5, 9.5]);
    expect(REGIONS_2027.castilla_y_leon.scale[0].rate).toBe(8.75);
    expect(REGIONS_2027.canarias.scale.map((b) => b.to)).toEqual([
      14064, 19869, 36750, 58890, 95413, 126591, null,
    ]);
  });

  it('País Vasco 2027 aplica deflactación +3 % (18.630 €, minoración 1.664 €, conjunta 5.043 €)', () => {
    expect(REGIONS_2027.pais_vasco.scale[0].to).toBe(18630);
    expect(REGIONS_2027.pais_vasco.scale[1].to).toBe(37260);
    expect(PAIS_VASCO_2027.minoracionCuotaGeneral).toBe(1664);
    expect(PAIS_VASCO_2027.reduccionConjuntaMatrimonio).toBe(5043);
    expect(PAIS_VASCO_2027.deduccionDescendientes[0]).toBe(703);
  });

  it('Navarra 2027 aplica mínimos +5 % (1.138 € / 1.344 €), edad >=75 sustituye a >=65 y +50/+100 % discapacidad art. 62.5', () => {
    expect(NAVARRA_2027.minimoPersonalBase).toBe(1138);
    expect(NAVARRA_2027.complementoRentasBajas.importe1).toBe(1344);

    const base = { ...createDefaultPayrollInput(), grossAnnual: 45000, regionId: 'navarra' as const };
    const under65 = calculatePayrollFromGross({ ...base, ageBracket: 'under65' });
    const age65 = calculatePayrollFromGross({ ...base, ageBracket: '65to74' });
    const age75 = calculatePayrollFromGross({ ...base, ageBracket: '75plus' });

    // art. 62.9.a: 65-74 añade 277 €, >=75 añade 614 € en lugar de 277 € (diferencia neta = 614 - 277 = 337 €)
    expect(under65.irpf.cuotaLiquidaTotal - age65.irpf.cuotaLiquidaTotal).toBeCloseTo(277, 2);
    expect(under65.irpf.cuotaLiquidaTotal - age75.irpf.cuotaLiquidaTotal).toBeCloseTo(614, 2);

    // art. 62.5: trabajador activo con discapacidad >=65 % duplica deducción de trabajo (+400 € o +700 €)
    const disc65 = calculatePayrollFromGross({ ...base, taxpayerDisability: '65plus_or_mobility' });
    expect(disc65.irpf.cuotaLiquidaTotal).toBeLessThan(under65.irpf.cuotaLiquidaTotal - 2895);

    // art. 75: tributación conjunta cónyuge sin rentas añade mínimo personal del cónyuge (1.138 €)
    const conjunta = calculatePayrollFromGross({
      ...base,
      familySituation: 'casado_conyuge_sin_rentas',
      tributacionConjunta: true,
    });
    expect(under65.irpf.cuotaLiquidaTotal - conjunta.irpf.cuotaLiquidaTotal).toBeCloseTo(1138, 2);
  });

  it('verifica estadísticas salariales oficiales INE EAES 2024 y mediana ECV', () => {
    expect(SPAIN_SALARY_BENCHMARK_2027.mean).toBe(29540.26);
    expect(SPAIN_SALARY_BENCHMARK_2027.median).toBe(24497.17);
    expect(SPAIN_EQUIVALENT_NET_MEDIAN_2027).toBe(20367);
    expect(AGE_GROUP_STATS_2027.find((a) => a.id === '18_24')?.mean).toBe(15135.59);
    expect(AGE_GROUP_STATS_2027.find((a) => a.id === '45_54')?.mean).toBeGreaterThan(
      AGE_GROUP_STATS_2027.find((a) => a.id === '55_plus')!.mean
    );

    const spainPct = getKeyPercentiles(SPAIN_SALARY_BENCHMARK_2027, true);
    expect(spainPct.find((p) => p.pct === 10)?.value).toBe(Math.round(SPAIN_OFFICIAL_PERCENTILES_EAES_2024.p10));
    expect(spainPct.find((p) => p.pct === 25)?.value).toBe(Math.round(SPAIN_OFFICIAL_PERCENTILES_EAES_2024.p25));
    expect(spainPct.find((p) => p.pct === 75)?.value).toBe(Math.round(SPAIN_OFFICIAL_PERCENTILES_EAES_2024.p75));
    expect(spainPct.find((p) => p.pct === 90)?.value).toBe(Math.round(SPAIN_OFFICIAL_PERCENTILES_EAES_2024.p90));

    expect(calculateOecdConsumptionUnits('casado_conyuge_sin_rentas', 2, 1)).toBeCloseTo(2.6, 5);
  });
});
