// Comprehensive symptom library organized by body system

export const symptomCategories = [
    {
        id: 'general',
        name: 'General/Constitutional',
        symptoms: [
            'Poor feeding',
            'Lethargy',
            'Irritability',
            'Excessive crying',
            'Failure to thrive',
            'Weight loss/poor weight gain',
            'Fatigue',
            'Night sweats',
            'Pallor',
        ],
    },
    {
        id: 'respiratory',
        name: 'Respiratory',
        symptoms: [
            'Cough',
            'Noisy breathing',
            'Wheezing',
            'Shortness of breath',
            'Fast breathing (tachypnea)',
            'Chest retractions',
            'Apnea',
            'Cyanosis',
            'Nasal congestion',
            'Runny nose',
            'Stridor',
        ],
    },
    {
        id: 'cardiovascular',
        name: 'Cardiovascular',
        symptoms: [
            'Palpitations',
            'Cyanosis',
            'Exercise intolerance (poor feeding in infants)',
            'Syncope',
            'Edema',
            'Cold extremities',
            'Excessive sweating during feeding',
        ],
    },
    {
        id: 'gastrointestinal',
        name: 'Gastrointestinal',
        symptoms: [
            'Vomiting',
            'Regurgitation',
            'Diarrhea',
            'Constipation',
            'Abdominal pain',
            'Abdominal distension',
            'Blood in stool',
            'Mucus in stool',
            'Poor appetite',
            'Jaundice',
        ],
    },
    {
        id: 'genitourinary',
        name: 'Genitourinary',
        symptoms: [
            'Decreased urine output',
            'Increased frequency',
            'Dysuria',
            'Hematuria',
            'Foul-smelling urine',
            'Enuresis',
            'Polyuria',
            'Genital swelling',
        ],
    },
    {
        id: 'neurological',
        name: 'Neurological',
        symptoms: [
            'Seizures',
            'Developmental delay',
            'Regression of milestones',
            'Headache',
            'Altered level of consciousness',
            'Hypotonia',
            'Hypertonia',
            'Tremors',
            'Ataxia',
            'Weakness',
        ],
    },
    {
        id: 'behavioral',
        name: 'Behavioral/Psychiatric',
        symptoms: [
            'Hyperactivity',
            'Attention problems',
            'Sleep disturbance',
            'Anxiety',
            'Aggressive behavior',
            'Learning difficulties',
            'Speech delay',
            'Poor social interaction',
        ],
    },
    {
        id: 'ent',
        name: 'ENT/Ophthalmology',
        symptoms: [
            'Ear pain',
            'Ear discharge',
            'Hearing loss',
            'Sore throat',
            'Hoarseness',
            'Snoring',
            'Eye redness',
            'Eye discharge',
            'Squint',
            'Visual problems',
        ],
    },
    {
        id: 'musculoskeletal',
        name: 'Musculoskeletal',
        symptoms: [
            'Joint pain',
            'Joint swelling',
            'Limping',
            'Bone pain',
            'Muscle weakness',
            'Muscle pain',
            'Delayed walking',
            'Contractures',
        ],
    },
    {
        id: 'dermatological',
        name: 'Dermatological',
        symptoms: [
            'Rash',
            'Itching',
            'Dry skin',
            'Pallor',
            'Cyanosis',
            'Jaundice',
            'Bruising',
            'Petechiae',
            'Hair loss',
            'Birthmarks',
        ],
    },
    {
        id: 'endocrine',
        name: 'Endocrine',
        symptoms: [
            'Excessive thirst',
            'Excessive urination',
            'Heat intolerance',
            'Cold intolerance',
            'Poor growth',
            'Obesity',
            'Delayed puberty',
            'Precocious puberty',
        ],
    },
    {
        id: 'neonatal',
        name: 'Neonatal-Specific',
        symptoms: [
            'Poor suck',
            'Hypothermia',
            'Jitteriness',
            'Bulging fontanelle',
            'Sunken fontanelle',
            'Meconium delay',
            'Neonatal jaundice',
            'Apnea episodes',
        ],
    },
];

// Get all symptoms as flat array
export const getAllSymptoms = () => {
    return symptomCategories.flatMap(category =>
        category.symptoms.map(symptom => ({
            category: category.name,
            categoryId: category.id,
            name: symptom,
        }))
    );
};

// Search symptoms
export const searchSymptoms = (query) => {
    const allSymptoms = getAllSymptoms();
    const lowerQuery = query.toLowerCase();
    return allSymptoms.filter(symptom =>
        symptom.name.toLowerCase().includes(lowerQuery)
    );
};
