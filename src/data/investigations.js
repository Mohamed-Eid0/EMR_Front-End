// Investigation categories with field definitions for data entry forms

export const investigationCategories = [
    {
        id: 'hematology',
        name: 'Hematology',
        investigations: [
            {
                id: 'cbc',
                name: 'Complete Blood Count (CBC)',
                fields: [
                    { name: 'wbc', label: 'WBC', unit: '×10⁹/L', type: 'number' },
                    { name: 'rbc', label: 'RBC', unit: '×10¹²/L', type: 'number' },
                    { name: 'hemoglobin', label: 'Hemoglobin', unit: 'g/dL', type: 'number' },
                    { name: 'hematocrit', label: 'Hematocrit', unit: '%', type: 'number' },
                    { name: 'platelets', label: 'Platelets', unit: '×10⁹/L', type: 'number' },
                    { name: 'mcv', label: 'MCV', unit: 'fL', type: 'number' },
                    { name: 'mch', label: 'MCH', unit: 'pg', type: 'number' },
                    { name: 'mchc', label: 'MCHC', unit: 'g/dL', type: 'number' },
                ],
            },
            {
                id: 'esr_crp',
                name: 'ESR, CRP',
                fields: [
                    { name: 'esr', label: 'ESR', unit: 'mm/hr', type: 'number' },
                    { name: 'crp', label: 'CRP', unit: 'mg/L', type: 'number' },
                ],
            },
            {
                id: 'coagulation',
                name: 'Coagulation Profile',
                fields: [
                    { name: 'pt', label: 'PT', unit: 'seconds', type: 'number' },
                    { name: 'inr', label: 'INR', unit: '', type: 'number' },
                    { name: 'aptt', label: 'aPTT', unit: 'seconds', type: 'number' },
                ],
            },
        ],
    },
    {
        id: 'biochemistry',
        name: 'Biochemistry',
        investigations: [
            {
                id: 'renal',
                name: 'Renal Function Tests',
                fields: [
                    { name: 'urea', label: 'Urea', unit: 'mmol/L', type: 'number' },
                    { name: 'creatinine', label: 'Creatinine', unit: 'μmol/L', type: 'number' },
                    { name: 'egfr', label: 'eGFR', unit: 'mL/min/1.73m²', type: 'number' },
                    { name: 'sodium', label: 'Sodium', unit: 'mmol/L', type: 'number' },
                    { name: 'potassium', label: 'Potassium', unit: 'mmol/L', type: 'number' },
                    { name: 'chloride', label: 'Chloride', unit: 'mmol/L', type: 'number' },
                    { name: 'bicarbonate', label: 'Bicarbonate', unit: 'mmol/L', type: 'number' },
                ],
            },
            {
                id: 'liver',
                name: 'Liver Function Tests',
                fields: [
                    { name: 'alt', label: 'ALT', unit: 'U/L', type: 'number' },
                    { name: 'ast', label: 'AST', unit: 'U/L', type: 'number' },
                    { name: 'alp', label: 'ALP', unit: 'U/L', type: 'number' },
                    { name: 'ggt', label: 'GGT', unit: 'U/L', type: 'number' },
                    { name: 'totalBilirubin', label: 'Total Bilirubin', unit: 'μmol/L', type: 'number' },
                    { name: 'directBilirubin', label: 'Direct Bilirubin', unit: 'μmol/L', type: 'number' },
                    { name: 'albumin', label: 'Albumin', unit: 'g/L', type: 'number' },
                    { name: 'totalProtein', label: 'Total Protein', unit: 'g/L', type: 'number' },
                ],
            },
            {
                id: 'glucose',
                name: 'Glucose & Metabolism',
                fields: [
                    { name: 'randomGlucose', label: 'Random Glucose', unit: 'mmol/L', type: 'number' },
                    { name: 'fastingGlucose', label: 'Fasting Glucose', unit: 'mmol/L', type: 'number' },
                    { name: 'hba1c', label: 'HbA1c', unit: '%', type: 'number' },
                ],
            },
        ],
    },
    {
        id: 'metabolic',
        name: 'Metabolic/Genetic Screening',
        investigations: [
            {
                id: 'tandem_ms',
                name: 'Tandem Mass Spectrometry (MS/MS)',
                fields: [
                    { name: 'result', label: 'Result', type: 'textarea' },
                    { name: 'interpretation', label: 'Interpretation', type: 'textarea' },
                ],
            },
            {
                id: 'amino_acids',
                name: 'Amino Acids Profile',
                fields: [
                    { name: 'result', label: 'Result', type: 'textarea' },
                    { name: 'abnormalFindings', label: 'Abnormal Findings', type: 'textarea' },
                ],
            },
            {
                id: 'organic_acids',
                name: 'Urinary Organic Acids (GC/MS)',
                fields: [
                    { name: 'result', label: 'Result', type: 'textarea' },
                    { name: 'abnormalFindings', label: 'Abnormal Findings', type: 'textarea' },
                ],
            },
        ],
    },
    {
        id: 'genetics',
        name: 'Genetics & Molecular',
        investigations: [
            {
                id: 'karyotype',
                name: 'Karyotyping',
                fields: [
                    { name: 'result', label: 'Karyotype Result', type: 'text' },
                    { name: 'interpretation', label: 'Interpretation', type: 'textarea' },
                ],
            },
            {
                id: 'wes',
                name: 'Whole Exome Sequencing (WES)',
                fields: [
                    { name: 'geneVariant', label: 'Gene Variant', type: 'text' },
                    { name: 'classification', label: 'Classification', type: 'text' },
                    { name: 'interpretation', label: 'Interpretation', type: 'textarea' },
                ],
            },
            {
                id: 'gene_panel',
                name: 'Targeted Gene Panel',
                fields: [
                    { name: 'panelName', label: 'Panel Name', type: 'text' },
                    { name: 'result', label: 'Result', type: 'textarea' },
                ],
            },
        ],
    },
    {
        id: 'imaging',
        name: 'Neuroimaging',
        investigations: [
            {
                id: 'brain_mri',
                name: 'Brain MRI',
                fields: [
                    { name: 'date', label: 'Date Performed', type: 'date' },
                    { name: 'findings', label: 'Findings', type: 'textarea' },
                    { name: 'impression', label: 'Impression', type: 'textarea' },
                ],
            },
            {
                id: 'ct_brain',
                name: 'CT Brain',
                fields: [
                    { name: 'date', label: 'Date Performed', type: 'date' },
                    { name: 'findings', label: 'Findings', type: 'textarea' },
                    { name: 'impression', label: 'Impression', type: 'textarea' },
                ],
            },
        ],
    },
    {
        id: 'other',
        name: 'Other Investigations',
        investigations: [
            {
                id: 'general',
                name: 'General Investigation',
                fields: [
                    { name: 'name', label: 'Investigation Name', type: 'text' },
                    { name: 'date', label: 'Date Performed', type: 'date' },
                    { name: 'result', label: 'Result', type: 'textarea' },
                ],
            },
        ],
    },
];

// Get all investigations as flat array
export const getAllInvestigations = () => {
    return investigationCategories.flatMap(category =>
        category.investigations.map(investigation => ({
            ...investigation,
            category: category.name,
            categoryId: category.id,
        }))
    );
};

// Search investigations
export const searchInvestigations = (query) => {
    const allInvestigations = getAllInvestigations();
    const lowerQuery = query.toLowerCase();
    return allInvestigations.filter(investigation =>
        investigation.name.toLowerCase().includes(lowerQuery)
    );
};

// Get investigation by ID
export const getInvestigationById = (id) => {
    return getAllInvestigations().find(inv => inv.id === id);
};
