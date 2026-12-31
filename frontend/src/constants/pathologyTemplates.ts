export interface ReportParameterRow {
  name: string;
  value: string;
  unit: string;
  referenceRange: string;
  normalMin?: number;
  normalMax?: number;
  isCalculated?: boolean;
  formulaHint?: string;
  isAbnormal: boolean;
}

export interface DiseaseReportTemplate {
  id: string;
  diseaseLabel: string;
  testName: string;
  categoryName: string;
  defaultRemarks: string;
  parameters: ReportParameterRow[];
}

export const DISEASE_REPORT_TEMPLATES: DiseaseReportTemplate[] = [
  {
    id: 'CBC',
    diseaseLabel: 'CBC / Anemia & Infection Panel',
    testName: 'Complete Blood Count (CBC)',
    categoryName: 'Hematology',
    defaultRemarks: 'Red cell indices (MCV, MCH, MCHC) and NLR auto-calculated from measured counts.',
    parameters: [
      { name: 'Hemoglobin', value: '14.2', unit: 'g/dL', referenceRange: '13.0 - 17.0', normalMin: 13.0, normalMax: 17.0, isAbnormal: false },
      { name: 'Total RBC Count', value: '4.8', unit: 'million/cumm', referenceRange: '4.5 - 5.5', normalMin: 4.5, normalMax: 5.5, isAbnormal: false },
      { name: 'Hematocrit (PCV)', value: '42.0', unit: '%', referenceRange: '40.0 - 50.0', normalMin: 40.0, normalMax: 50.0, isAbnormal: false },
      { name: 'MCV (Mean Corpuscular Volume)', value: '87.5', unit: 'fL', referenceRange: '83.0 - 101.0', normalMin: 83.0, normalMax: 101.0, isCalculated: true, formulaHint: '(PCV × 10) / RBC', isAbnormal: false },
      { name: 'MCH (Mean Corpuscular Hb)', value: '29.6', unit: 'pg', referenceRange: '27.0 - 32.0', normalMin: 27.0, normalMax: 32.0, isCalculated: true, formulaHint: '(Hb × 10) / RBC', isAbnormal: false },
      { name: 'MCHC', value: '33.8', unit: 'g/dL', referenceRange: '31.5 - 34.5', normalMin: 31.5, normalMax: 34.5, isCalculated: true, formulaHint: '(Hb × 100) / PCV', isAbnormal: false },
      { name: 'Total Leucocyte Count (TLC)', value: '7500', unit: '/cumm', referenceRange: '4000 - 11000', normalMin: 4000, normalMax: 11000, isAbnormal: false },
      { name: 'Neutrophils', value: '60', unit: '%', referenceRange: '40 - 75', normalMin: 40, normalMax: 75, isAbnormal: false },
      { name: 'Lymphocytes', value: '32', unit: '%', referenceRange: '20 - 45', normalMin: 20, normalMax: 45, isAbnormal: false },
      { name: 'Neutrophil-Lymphocyte Ratio (NLR)', value: '1.88', unit: 'Ratio', referenceRange: '1.0 - 3.0', normalMin: 1.0, normalMax: 3.0, isCalculated: true, formulaHint: 'Neutrophils / Lymphocytes', isAbnormal: false },
      { name: 'Eosinophils', value: '3', unit: '%', referenceRange: '1 - 6', normalMin: 1, normalMax: 6, isAbnormal: false },
      { name: 'Monocytes', value: '5', unit: '%', referenceRange: '2 - 10', normalMin: 2, normalMax: 10, isAbnormal: false },
      { name: 'Platelet Count', value: '250000', unit: '/cumm', referenceRange: '150000 - 450000', normalMin: 150000, normalMax: 450000, isAbnormal: false }
    ]
  },
  {
    id: 'LFT',
    diseaseLabel: 'LFT / Jaundice & Hepatitis Panel',
    testName: 'Liver Function Test (LFT)',
    categoryName: 'Biochemistry',
    defaultRemarks: 'Indirect Bilirubin, AST/ALT ratio, Globulin, and A/G ratio auto-calculated.',
    parameters: [
      { name: 'Total Bilirubin', value: '0.8', unit: 'mg/dL', referenceRange: '0.2 - 1.2', normalMin: 0.2, normalMax: 1.2, isAbnormal: false },
      { name: 'Direct (Conjugated) Bilirubin', value: '0.2', unit: 'mg/dL', referenceRange: '0.0 - 0.3', normalMin: 0, normalMax: 0.3, isAbnormal: false },
      { name: 'Indirect Bilirubin', value: '0.6', unit: 'mg/dL', referenceRange: '0.1 - 0.9', normalMin: 0.1, normalMax: 0.9, isCalculated: true, formulaHint: 'Total - Direct Bilirubin', isAbnormal: false },
      { name: 'SGOT (AST)', value: '28', unit: 'U/L', referenceRange: '5 - 40', normalMin: 5, normalMax: 40, isAbnormal: false },
      { name: 'SGPT (ALT)', value: '30', unit: 'U/L', referenceRange: '5 - 45', normalMin: 5, normalMax: 45, isAbnormal: false },
      { name: 'AST / ALT (De Ritis) Ratio', value: '0.93', unit: 'Ratio', referenceRange: '0.8 - 1.5', normalMin: 0.8, normalMax: 1.5, isCalculated: true, formulaHint: 'SGOT / SGPT', isAbnormal: false },
      { name: 'Alkaline Phosphatase (ALP)', value: '88', unit: 'U/L', referenceRange: '44 - 147', normalMin: 44, normalMax: 147, isAbnormal: false },
      { name: 'Total Serum Protein', value: '7.2', unit: 'g/dL', referenceRange: '6.4 - 8.3', normalMin: 6.4, normalMax: 8.3, isAbnormal: false },
      { name: 'Serum Albumin', value: '4.4', unit: 'g/dL', referenceRange: '3.5 - 5.2', normalMin: 3.5, normalMax: 5.2, isAbnormal: false },
      { name: 'Serum Globulin', value: '2.8', unit: 'g/dL', referenceRange: '2.0 - 3.5', normalMin: 2.0, normalMax: 3.5, isCalculated: true, formulaHint: 'Total Protein - Albumin', isAbnormal: false },
      { name: 'Albumin / Globulin (A/G) Ratio', value: '1.57', unit: 'Ratio', referenceRange: '1.1 - 2.2', normalMin: 1.1, normalMax: 2.2, isCalculated: true, formulaHint: 'Albumin / Globulin', isAbnormal: false }
    ]
  },
  {
    id: 'LIPID',
    diseaseLabel: 'Lipid Profile / Cardiac Risk',
    testName: 'Lipid Profile Complete',
    categoryName: 'Biochemistry',
    defaultRemarks: 'VLDL, LDL (Friedewald formula), Non-HDL, and TC/HDL ratio auto-calculated.',
    parameters: [
      { name: 'Total Cholesterol', value: '175', unit: 'mg/dL', referenceRange: '< 200', normalMin: 0, normalMax: 200, isAbnormal: false },
      { name: 'Triglycerides', value: '125', unit: 'mg/dL', referenceRange: '< 150', normalMin: 0, normalMax: 150, isAbnormal: false },
      { name: 'HDL Cholesterol', value: '48', unit: 'mg/dL', referenceRange: '40 - 60', normalMin: 40, normalMax: 150, isAbnormal: false },
      { name: 'VLDL Cholesterol', value: '25.0', unit: 'mg/dL', referenceRange: '5 - 30', normalMin: 5, normalMax: 30, isCalculated: true, formulaHint: 'Triglycerides / 5', isAbnormal: false },
      { name: 'LDL Cholesterol', value: '102.0', unit: 'mg/dL', referenceRange: '< 100', normalMin: 0, normalMax: 100, isCalculated: true, formulaHint: 'Total Chol - HDL - VLDL', isAbnormal: true },
      { name: 'Non-HDL Cholesterol', value: '127.0', unit: 'mg/dL', referenceRange: '< 130', normalMin: 0, normalMax: 130, isCalculated: true, formulaHint: 'Total Chol - HDL', isAbnormal: false },
      { name: 'Total Cholesterol / HDL Ratio', value: '3.65', unit: 'Ratio', referenceRange: '3.0 - 5.0', normalMin: 0, normalMax: 5.0, isCalculated: true, formulaHint: 'Total Chol / HDL', isAbnormal: false }
    ]
  },
  {
    id: 'KFT',
    diseaseLabel: 'KFT / Kidney & Renal Panel',
    testName: 'Kidney Function Test (KFT)',
    categoryName: 'Biochemistry',
    defaultRemarks: 'Blood Urea Nitrogen (BUN) and BUN/Creatinine ratio auto-calculated.',
    parameters: [
      { name: 'Blood Urea', value: '28', unit: 'mg/dL', referenceRange: '15 - 45', normalMin: 15, normalMax: 45, isAbnormal: false },
      { name: 'Blood Urea Nitrogen (BUN)', value: '13.1', unit: 'mg/dL', referenceRange: '7.0 - 20.0', normalMin: 7, normalMax: 20, isCalculated: true, formulaHint: 'Blood Urea / 2.14', isAbnormal: false },
      { name: 'Serum Creatinine', value: '0.9', unit: 'mg/dL', referenceRange: '0.7 - 1.3', normalMin: 0.7, normalMax: 1.3, isAbnormal: false },
      { name: 'BUN / Creatinine Ratio', value: '14.6', unit: 'Ratio', referenceRange: '10.0 - 20.0', normalMin: 10, normalMax: 20, isCalculated: true, formulaHint: 'BUN / Creatinine', isAbnormal: false },
      { name: 'Serum Uric Acid', value: '5.4', unit: 'mg/dL', referenceRange: '3.5 - 7.2', normalMin: 3.5, normalMax: 7.2, isAbnormal: false },
      { name: 'Serum Sodium (Na+)', value: '140', unit: 'mEq/L', referenceRange: '135 - 145', normalMin: 135, normalMax: 145, isAbnormal: false },
      { name: 'Serum Potassium (K+)', value: '4.2', unit: 'mEq/L', referenceRange: '3.5 - 5.1', normalMin: 3.5, normalMax: 5.1, isAbnormal: false },
      { name: 'Serum Chloride (Cl-)', value: '102', unit: 'mEq/L', referenceRange: '98 - 107', normalMin: 98, normalMax: 107, isAbnormal: false }
    ]
  },
  {
    id: 'DIABETES',
    diseaseLabel: 'Diabetes / Sugar & HbA1c Panel',
    testName: 'Diabetes & Glycemic Control Profile',
    categoryName: 'Diabetes Care',
    defaultRemarks: 'Estimated Average Glucose (eAG) auto-calculated using ADA formula (28.7 × HbA1c - 46.7).',
    parameters: [
      { name: 'Fasting Blood Glucose (FBS)', value: '92', unit: 'mg/dL', referenceRange: '70 - 100', normalMin: 70, normalMax: 100, isAbnormal: false },
      { name: 'Post-Prandial Blood Glucose (PPBS)', value: '124', unit: 'mg/dL', referenceRange: '70 - 140', normalMin: 70, normalMax: 140, isAbnormal: false },
      { name: 'HbA1c (Glycated Hemoglobin)', value: '5.4', unit: '%', referenceRange: '4.0 - 5.6', normalMin: 4.0, normalMax: 5.6, isAbnormal: false },
      { name: 'Estimated Average Glucose (eAG)', value: '108.3', unit: 'mg/dL', referenceRange: '68 - 114', normalMin: 68, normalMax: 114, isCalculated: true, formulaHint: '(28.7 × HbA1c) - 46.7', isAbnormal: false }
    ]
  },
  {
    id: 'THYROID',
    diseaseLabel: 'Thyroid Profile (T3, T4, TSH)',
    testName: 'Thyroid Function Profile',
    categoryName: 'Thyroid & Hormones',
    defaultRemarks: 'Thyroid hormone levels correlated with clinical status.',
    parameters: [
      { name: 'Total T3 (Triiodothyronine)', value: '1.25', unit: 'ng/mL', referenceRange: '0.80 - 2.00', normalMin: 0.8, normalMax: 2.0, isAbnormal: false },
      { name: 'Total T4 (Thyroxine)', value: '8.4', unit: 'µg/dL', referenceRange: '5.10 - 14.10', normalMin: 5.1, normalMax: 14.1, isAbnormal: false },
      { name: 'TSH (Thyroid Stimulating Hormone)', value: '2.35', unit: 'µIU/mL', referenceRange: '0.27 - 4.20', normalMin: 0.27, normalMax: 4.2, isAbnormal: false }
    ]
  },
  {
    id: 'FEVER',
    diseaseLabel: 'Fever / Typhoid, Dengue & Malaria',
    testName: 'Comprehensive Fever Panel (Widal, Dengue, Malaria, CRP)',
    categoryName: 'Pathology & Serology',
    defaultRemarks: 'Correlate serology findings with CBC platelet count and clinical fever history.',
    parameters: [
      { name: "Widal Test (S. Typhi 'O')", value: 'Negative (< 1:40)', unit: 'Titre', referenceRange: '< 1:80 (Negative)', isAbnormal: false },
      { name: "Widal Test (S. Typhi 'H')", value: 'Negative (< 1:40)', unit: 'Titre', referenceRange: '< 1:80 (Negative)', isAbnormal: false },
      { name: 'Dengue NS1 Antigen', value: 'Non-Reactive', unit: 'Qualitative', referenceRange: 'Non-Reactive', isAbnormal: false },
      { name: 'Dengue IgM / IgG Antibody', value: 'Negative', unit: 'Qualitative', referenceRange: 'Negative', isAbnormal: false },
      { name: 'Malaria Parasite (MP) Antigen', value: 'Negative', unit: 'Qualitative', referenceRange: 'Negative', isAbnormal: false },
      { name: 'C-Reactive Protein (CRP)', value: '3.2', unit: 'mg/L', referenceRange: '< 6.0', normalMin: 0, normalMax: 6.0, isAbnormal: false }
    ]
  },
  {
    id: 'URINE',
    diseaseLabel: 'Urine Routine & Microscopy (UTI)',
    testName: 'Urine Routine & Microscopic Examination',
    categoryName: 'Clinical Pathology',
    defaultRemarks: 'Routine physical, chemical, and microscopic urine analysis.',
    parameters: [
      { name: 'Colour & Appearance', value: 'Pale Yellow / Clear', unit: 'Visual', referenceRange: 'Pale Yellow / Clear', isAbnormal: false },
      { name: 'Specific Gravity', value: '1.015', unit: 'Ratio', referenceRange: '1.005 - 1.030', normalMin: 1.005, normalMax: 1.03, isAbnormal: false },
      { name: 'Urinary pH', value: '6.0', unit: 'pH', referenceRange: '5.0 - 8.0', normalMin: 5.0, normalMax: 8.0, isAbnormal: false },
      { name: 'Urine Sugar / Glucose', value: 'Nil', unit: 'Qualitative', referenceRange: 'Nil', isAbnormal: false },
      { name: 'Urine Protein / Albumin', value: 'Nil', unit: 'Qualitative', referenceRange: 'Nil', isAbnormal: false },
      { name: 'Pus Cells (WBC)', value: '2', unit: '/HPF', referenceRange: '0 - 5', normalMin: 0, normalMax: 5, isAbnormal: false },
      { name: 'Red Blood Cells (RBC)', value: '0', unit: '/HPF', referenceRange: '0 - 2', normalMin: 0, normalMax: 2, isAbnormal: false }
    ]
  }
];

const num = (rows: ReportParameterRow[], nameFragment: string): number | null => {
  const row = rows.find((r) => r.name.toLowerCase().includes(nameFragment.toLowerCase()));
  if (!row) return null;
  const parsed = parseFloat(row.value);
  return Number.isFinite(parsed) ? parsed : null;
};

const setRowValue = (rows: ReportParameterRow[], nameFragment: string, computed: number, decimals = 2) => {
  const row = rows.find((r) => r.name.toLowerCase().includes(nameFragment.toLowerCase()));
  if (row && Number.isFinite(computed)) {
    row.value = computed.toFixed(decimals);
  }
};

export const evaluateAbnormalFlags = (rows: ReportParameterRow[]): ReportParameterRow[] =>
  rows.map((row) => {
    const val = parseFloat(row.value);
    if (Number.isFinite(val) && (row.normalMin !== undefined || row.normalMax !== undefined)) {
      const low = row.normalMin !== undefined && val < row.normalMin;
      const high = row.normalMax !== undefined && val > row.normalMax;
      return { ...row, isAbnormal: low || high };
    }
    return row;
  });

export const recalculateDiseaseParameters = (
  templateId: string,
  currentRows: ReportParameterRow[]
): ReportParameterRow[] => {
  const rows = currentRows.map((r) => ({ ...r }));

  if (templateId === 'CBC') {
    const hb = num(rows, 'hemoglobin');
    const rbc = num(rows, 'total rbc');
    const pcv = num(rows, 'hematocrit');
    const neut = num(rows, 'neutrophils');
    const lymph = num(rows, 'lymphocytes');

    if (pcv !== null && rbc && rbc > 0) setRowValue(rows, 'mcv', (pcv * 10) / rbc, 1);
    if (hb !== null && rbc && rbc > 0) setRowValue(rows, 'mch (mean', (hb * 10) / rbc, 1);
    if (hb !== null && pcv && pcv > 0) setRowValue(rows, 'mchc', (hb * 100) / pcv, 1);
    if (neut !== null && lymph && lymph > 0) setRowValue(rows, 'nlr', neut / lymph, 2);
  } else if (templateId === 'LFT') {
    const totalBil = num(rows, 'total bilirubin');
    const directBil = num(rows, 'direct');
    const sgot = num(rows, 'sgot');
    const sgpt = num(rows, 'sgpt');
    const totalProt = num(rows, 'total serum protein');
    const albumin = num(rows, 'serum albumin');

    if (totalBil !== null && directBil !== null) {
      setRowValue(rows, 'indirect bilirubin', Math.max(0, totalBil - directBil), 2);
    }
    if (sgot !== null && sgpt && sgpt > 0) {
      setRowValue(rows, 'ast / alt', sgot / sgpt, 2);
    }
    if (totalProt !== null && albumin !== null) {
      const globulin = Math.max(0.1, totalProt - albumin);
      setRowValue(rows, 'serum globulin', globulin, 2);
      setRowValue(rows, 'albumin / globulin', albumin / globulin, 2);
    }
  } else if (templateId === 'LIPID') {
    const tc = num(rows, 'total cholesterol');
    const tg = num(rows, 'triglycerides');
    const hdl = num(rows, 'hdl cholesterol');

    if (tg !== null) {
      const vldl = tg / 5;
      setRowValue(rows, 'vldl', vldl, 1);
      if (tc !== null && hdl !== null) {
        setRowValue(rows, 'ldl cholesterol', Math.max(0, tc - hdl - vldl), 1);
      }
    }
    if (tc !== null && hdl && hdl > 0) {
      setRowValue(rows, 'non-hdl', Math.max(0, tc - hdl), 1);
      setRowValue(rows, 'total cholesterol / hdl', tc / hdl, 2);
    }
  } else if (templateId === 'KFT') {
    const urea = num(rows, 'blood urea');
    const creat = num(rows, 'serum creatinine');
    if (urea !== null) {
      const bun = urea / 2.14;
      setRowValue(rows, 'blood urea nitrogen', bun, 1);
      if (creat && creat > 0) {
        setRowValue(rows, 'bun / creatinine', bun / creat, 1);
      }
    }
  } else if (templateId === 'DIABETES') {
    const hba1c = num(rows, 'hba1c');
    if (hba1c !== null) {
      setRowValue(rows, 'estimated average glucose', 28.7 * hba1c - 46.7, 1);
    }
  }

  return evaluateAbnormalFlags(rows);
};
