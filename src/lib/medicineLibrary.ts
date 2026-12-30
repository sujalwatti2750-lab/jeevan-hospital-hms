export interface Medicine {
  name: string
  category: string
  defaultDosage: string
  defaultFrequency: string
  defaultDuration: string
  pricePerUnit: number
}

export const MEDICINE_LIBRARY: Medicine[] = [
  // Antihypertensives
  { name: 'Tab. Amlodipine 5mg', category: 'Cardiovascular', defaultDosage: '5mg', defaultFrequency: 'OD (Morning)', defaultDuration: '30 days', pricePerUnit: 4 },
  { name: 'Tab. Telmisartan 40mg', category: 'Cardiovascular', defaultDosage: '40mg', defaultFrequency: 'OD (Morning)', defaultDuration: '30 days', pricePerUnit: 12 },
  { name: 'Tab. Metoprolol 25mg', category: 'Cardiovascular', defaultDosage: '25mg', defaultFrequency: 'BID', defaultDuration: '30 days', pricePerUnit: 6 },
  { name: 'Tab. Losartan 50mg', category: 'Cardiovascular', defaultDosage: '50mg', defaultFrequency: 'BID', defaultDuration: '30 days', pricePerUnit: 9 },
  { name: 'Tab. Candesartan 8mg', category: 'Cardiovascular', defaultDosage: '8mg', defaultFrequency: 'OD', defaultDuration: '30 days', pricePerUnit: 14 },
  // Antidiabetics
  { name: 'Tab. Metformin 500mg', category: 'Diabetes', defaultDosage: '500mg', defaultFrequency: 'BID (Before meals)', defaultDuration: '30 days', pricePerUnit: 3 },
  { name: 'Tab. Glimepiride 2mg', category: 'Diabetes', defaultDosage: '2mg', defaultFrequency: 'OD (Breakfast)', defaultDuration: '30 days', pricePerUnit: 4 },
  { name: 'Tab. Gliclazide MR 60mg', category: 'Diabetes', defaultDosage: '60mg', defaultFrequency: 'OD', defaultDuration: '30 days', pricePerUnit: 18 },
  { name: 'Insulin Glargine 100u/ml', category: 'Diabetes', defaultDosage: '10u SC', defaultFrequency: 'Once daily (Before bed)', defaultDuration: '30 days', pricePerUnit: 450 },
  { name: 'Insulin Aspart (NovoRapid)', category: 'Diabetes', defaultDosage: '8u SC', defaultFrequency: 'BID (Before meals)', defaultDuration: '30 days', pricePerUnit: 920 },
  // Lipid / Cholesterol
  { name: 'Tab. Atorvastatin 10mg', category: 'Cardiovascular', defaultDosage: '10mg', defaultFrequency: 'HS (Night)', defaultDuration: '30 days', pricePerUnit: 28 },
  { name: 'Tab. Rosuvastatin 10mg', category: 'Cardiovascular', defaultDosage: '10mg', defaultFrequency: 'HS (Night)', defaultDuration: '30 days', pricePerUnit: 22 },
  { name: 'Tab. Ezetimibe 10mg', category: 'Cardiovascular', defaultDosage: '10mg', defaultFrequency: 'OD', defaultDuration: '30 days', pricePerUnit: 30 },
  // Antiplatelet / Anticoagulant
  { name: 'Tab. Aspirin 75mg', category: 'Cardiovascular', defaultDosage: '75mg', defaultFrequency: 'OD (Afternoon)', defaultDuration: '30 days', pricePerUnit: 2 },
  { name: 'Tab. Clopidogrel 75mg', category: 'Cardiovascular', defaultDosage: '75mg', defaultFrequency: 'OD', defaultDuration: '30 days', pricePerUnit: 16 },
  { name: 'Cap. Enoxaparin 40mg (Injection)', category: 'Anticoagulant', defaultDosage: '40mg SC', defaultFrequency: 'OD', defaultDuration: '7 days', pricePerUnit: 180 },
  // Respiratory
  { name: 'Salbutamol Inhaler 200mcg', category: 'Respiratory', defaultDosage: '200mcg', defaultFrequency: 'BDS (As needed)', defaultDuration: '30 days', pricePerUnit: 280 },
  { name: 'Tab. Prednisolone 10mg', category: 'Respiratory', defaultDosage: '10mg', defaultFrequency: 'Tapering dose over 7 days', defaultDuration: '7 days', pricePerUnit: 2 },
  { name: 'Chest Inhaler (Budesonide 200mcg)', category: 'Respiratory', defaultDosage: '2 puffs', defaultFrequency: 'BID', defaultDuration: '30 days', pricePerUnit: 350 },
  { name: 'Cap. Theophylline SR 200mg', category: 'Respiratory', defaultDosage: '200mg', defaultFrequency: 'BID', defaultDuration: '30 days', pricePerUnit: 8 },
  // Antacids / Gastro
  { name: 'Tab. Omeprazole 20mg', category: 'Gastro', defaultDosage: '20mg', defaultFrequency: 'OD (Before breakfast)', defaultDuration: '14 days', pricePerUnit: 3 },
  { name: 'Cap. Pantoprazole 40mg', category: 'Gastro', defaultDosage: '40mg', defaultFrequency: 'OD (Before breakfast)', defaultDuration: '14 days', pricePerUnit: 6 },
  { name: 'Susp. Antacid (Gelusil)', category: 'Gastro', defaultDosage: '10ml', defaultFrequency: 'TID (After meals)', defaultDuration: '7 days', pricePerUnit: 12 },
  // Analgesic / Fever
  { name: 'Tab. Paracetamol 500mg', category: 'Analgesic', defaultDosage: '500mg', defaultFrequency: 'TID (SOS)', defaultDuration: '5 days', pricePerUnit: 1 },
  { name: 'Tab. Ibuprofen 400mg', category: 'Analgesic', defaultDosage: '400mg', defaultFrequency: 'TID (After meals)', defaultDuration: '5 days', pricePerUnit: 2 },
  { name: 'Cap. Diclofenac 50mg', category: 'Analgesic', defaultDosage: '50mg', defaultFrequency: 'BID', defaultDuration: '5 days', pricePerUnit: 4 },
  // Antiallergic
  { name: 'Tab. Cetirizine 10mg', category: 'Antiallergic', defaultDosage: '10mg', defaultFrequency: 'HS (Night)', defaultDuration: '7 days', pricePerUnit: 3 },
  { name: 'Tab. Levocetirizine 5mg', category: 'Antiallergic', defaultDosage: '5mg', defaultFrequency: 'HS (Night)', defaultDuration: '7 days', pricePerUnit: 5 },
  { name: 'Tab. Montair (Levocetirizine + Montelukast)', category: 'Respiratory', defaultDosage: '1 tab', defaultFrequency: 'HS (Night)', defaultDuration: '30 days', pricePerUnit: 45 },
  // Vitamins & Supplements
  { name: 'Vitamin D3 4000 IU (Capsule)', category: 'Vitamin', defaultDosage: '1 cap', defaultFrequency: 'OD', defaultDuration: '30 days', pricePerUnit: 20 },
  { name: 'Tab. Vitamin B-Complex (Neurobion)', category: 'Vitamin', defaultDosage: '1 tab', defaultFrequency: 'BID', defaultDuration: '15 days', pricePerUnit: 15 },
  { name: 'Tab. Iron + Folic Acid (Ferlose)', category: 'Vitamin', defaultDosage: '1 tab', defaultFrequency: 'OD', defaultDuration: '30 days', pricePerUnit: 40 },
  { name: 'Tab. Calcium + Vitamin D3', category: 'Vitamin', defaultDosage: '1 tab', defaultFrequency: 'OD', defaultDuration: '30 days', pricePerUnit: 18 },
  // Antibiotics (prescription-only)
  { name: 'Tab. Azithromycin 500mg', category: 'Antibiotic', defaultDosage: '500mg', defaultFrequency: 'OD', defaultDuration: '3 days', pricePerUnit: 25 },
  { name: 'Tab. Cefixime 200mg', category: 'Antibiotic', defaultDosage: '200mg', defaultFrequency: 'BID', defaultDuration: '5 days', pricePerUnit: 12 },
  { name: 'Tab. Amoxicillin 500mg', category: 'Antibiotic', defaultDosage: '500mg', defaultFrequency: 'TID', defaultDuration: '5 days', pricePerUnit: 3 },
  { name: 'Tab. Levofloxacin 500mg', category: 'Antibiotic', defaultDosage: '500mg', defaultFrequency: 'OD', defaultDuration: '5 days', pricePerUnit: 22 },
]

export const MEDICINE_CATEGORIES = Array.from(new Set(MEDICINE_LIBRARY.map((m) => m.category)))
