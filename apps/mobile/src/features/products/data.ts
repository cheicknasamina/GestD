import { apiClient } from '@gestd/utils';

export interface Product {
  id: string;
  name: string;
  category: string;
  composition: string;
  sku: string;
  description: string;
  image: string;
  samples: number;
  maxSamples: number;
  inStock: boolean;
  dosage: string;
  indications: string;
  price: number; // In FCFA
}

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'CardioZen 50mg',
    category: 'Cardiologie',
    composition: 'Métoprolol Succinate 50mg',
    sku: 'CZ-50-CARD',
    description: 'Bêta-bloquant pour la prise en charge de l\'hypertension artérielle et la prévention des maladies coronariennes.',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400',
    samples: 425,
    maxSamples: 500,
    inStock: true,
    dosage: '1 comprimé par jour, de préférence le matin au cours du repas.',
    indications: 'Hypertension artérielle, angine de poitrine, traitement post-infarctus du myocarde.',
    price: 1500
  },
  {
    id: '2',
    name: 'PediaPure Sirop',
    category: 'Pédiatrie',
    composition: 'Vitamine D3, Vitamine C, Zinc, extrait de Sureau',
    sku: 'PP-SYR-PED',
    description: 'Complément multivitaminé spécifiquement formulé pour le soutien immunitaire et la croissance osseuse des jeunes enfants.',
    image: 'https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&q=80&w=400',
    samples: 92,
    maxSamples: 150,
    inStock: true,
    dosage: '5ml (une cuillère doseuse) deux fois par jour pour les enfants de 2 à 6 ans.',
    indications: 'Fatigue passagère, déficit d\'apport vitaminique, renforcement saisonnier de l\'immunité.',
    price: 2500
  },
  {
    id: '3',
    name: 'NeuroGuard XP',
    category: 'Neurologie',
    composition: 'Citicoline sodique 500mg, Ginkgo Biloba',
    sku: 'NG-XP-NEUR',
    description: 'Soutien neurologique de nouvelle génération pour la récupération et le maintien des fonctions cognitives après un AVC.',
    image: 'https://images.unsplash.com/photo-1607619056574-7b8d304f2b23?auto=format&fit=crop&q=80&w=400',
    samples: 0,
    maxSamples: 200,
    inStock: false,
    dosage: '1 à 2 comprimés par jour selon prescription médicale pendant 3 mois.',
    indications: 'Troubles cognitifs légers, soutien post-ischémique cérébral, perte de mémoire liée à l\'âge.',
    price: 8500
  },
  {
    id: '4',
    name: 'Insulin Rapid-V',
    category: 'Diabétologie',
    composition: 'Insuline Asparte recombinante 100 U/ml',
    sku: 'IR-V-DIAB',
    description: 'Analogue de l\'insuline à action rapide pour le contrôle glycémique prandial chez les patients diabétiques.',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=400',
    samples: 280,
    maxSamples: 300,
    inStock: true,
    dosage: 'Dose individualisée injectée par voie sous-cutanée immédiatement avant ou après le repas.',
    indications: 'Diabète de type 1 de l\'adulte et de l\'enfant, diabète de type 2 nécessitant une insulinothérapie.',
    price: 12000
  },
  {
    id: '5',
    name: 'Dermacare Plus',
    category: 'Dermatologie',
    composition: 'Céramides AP/EOP/NP, Acide Hyaluronique, Glycérine 10%',
    sku: 'DC-PLS-DERM',
    description: 'Crème hydratante hypoallergénique réparatrice pour le soulagement de l\'eczéma sévère et du psoriasis.',
    image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=400',
    samples: 540,
    maxSamples: 600,
    inStock: true,
    dosage: 'Appliquer généreusement 2 à 3 fois par jour sur les zones sèches et irritées.',
    indications: 'Sécheresse cutanée extrême, dermatite atopique, plaques squameuses de psoriasis.',
    price: 5000
  },
];

export const getStoredProducts = async (): Promise<Product[]> => {
  try {
    const data = await apiClient.get<Product[]>('/products');
    if (data && data.length > 0) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('gestd_products', JSON.stringify(data));
      }
      return data;
    }
  } catch (err) {
    console.error('Failed to fetch products from API:', err);
  }

  if (typeof window === 'undefined') return DEFAULT_PRODUCTS;
  const stored = localStorage.getItem('gestd_products');
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as Product[];
      return parsed.map((p, idx) => ({
        ...p,
        price: p.price || DEFAULT_PRODUCTS[idx]?.price || 1000
      }));
    } catch {
      return DEFAULT_PRODUCTS;
    }
  }
  return DEFAULT_PRODUCTS;
};

export const saveStoredProducts = (products: Product[]): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gestd_products', JSON.stringify(products));
  }
};
