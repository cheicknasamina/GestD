'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Card, Button, Input } from '@gestd/ui';
import { 
  Search, 
  Plus, 
  Package, 
  AlertTriangle, 
  CheckCircle, 
  FileText, 
  Truck, 
  Printer, 
  HeartPulse, 
  Brain, 
  ShieldCheck, 
  Baby, 
  Boxes, 
  PlusCircle, 
  X
} from 'lucide-react';

interface ProductItem {
  id: string;
  name: string;
  sku: string;
  category: 'Cardiovascular' | 'Neurology' | 'Oncology' | 'Pediatrics' | 'Samples & Kits';
  badge?: 'HIGH DEMAND' | 'CRITICAL LOW' | 'NEW ARRIVAL' | 'EDUCATIONAL';
  stock: number;
  stockType: 'Units' | 'Bundles' | 'Distributed';
  imageBg: string;
  icon: React.ReactNode;
  lab: string;
  reps: string[];
  description: string;
  dosage: string;
  indications: string;
  composition: string;
  images?: string[];
}

const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: '1',
    name: 'Cardio-Plus Elite',
    sku: 'CP-E-9021',
    category: 'Cardiovascular',
    badge: 'HIGH DEMAND',
    stock: 2450,
    stockType: 'Units',
    imageBg: 'from-blue-500/20 to-indigo-500/20',
    icon: <HeartPulse className="h-12 w-12 text-indigo-600" />,
    lab: 'Sanitas Labs',
    reps: ['Sarah Jenkins', 'David Meunier'],
    description: 'Bêta-bloquant pour la prise en charge de l\'hypertension artérielle et la prévention des maladies coronariennes.',
    dosage: '1 comprimé par jour, de préférence le matin au cours du repas.',
    indications: 'Hypertension artérielle, angine de poitrine, traitement post-infarctus du myocarde.',
    composition: 'Métoprolol Succinate 50mg',
    images: [
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&h=300&fit=crop',
      'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=300&h=300&fit=crop',
      'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=300&h=300&fit=crop'
    ]
  },
  {
    id: '2',
    name: 'Neuro-Vial 5mg',
    sku: 'NV-5-3344',
    category: 'Neurology',
    badge: 'CRITICAL LOW',
    stock: 42,
    stockType: 'Units',
    imageBg: 'from-rose-500/20 to-orange-500/20',
    icon: <Brain className="h-12 w-12 text-rose-600" />,
    lab: 'BioPath Lab',
    reps: ['Michael Chen', 'Sophie Martin'],
    description: 'Soutien neurologique de nouvelle génération pour la récupération et le maintien des fonctions cognitives après un AVC.',
    dosage: '1 à 2 comprimés par jour selon prescription médicale pendant 3 mois.',
    indications: 'Troubles cognitifs légers, soutien post-ischémique cérébral, perte de mémoire liée à l\'âge.',
    composition: 'Citicoline sodique 500mg, Ginkgo Biloba',
    images: [
      'https://images.unsplash.com/photo-1607619056574-7b8d304f3c6f?w=300&h=300&fit=crop',
      'https://images.unsplash.com/photo-1550572017-edd951b55104?w=300&h=300&fit=crop'
    ]
  },
  {
    id: '3',
    name: 'Onco-Shield V2',
    sku: 'OS-V2-8801',
    category: 'Oncology',
    badge: 'NEW ARRIVAL',
    stock: 500,
    stockType: 'Units',
    imageBg: 'from-emerald-500/20 to-teal-500/20',
    icon: <ShieldCheck className="h-12 w-12 text-emerald-600" />,
    lab: 'Pfizer Labs',
    reps: ['Elena Rodriguez', 'Jean Dupont'],
    description: 'Traitement anticancéreux ciblé de dernière génération indiqué pour inhiber la prolifération des cellules tumorales.',
    dosage: '1 comprimé deux fois par jour espacé de 12 heures.',
    indications: 'Carcinome rénal avancé, cancer du poumon non à petites cellules.',
    composition: 'Erlotinib Hydrochloride 150mg',
    images: [
      'https://images.unsplash.com/photo-1626863905121-3b0c0ed7b94c?w=300&h=300&fit=crop',
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=300&h=300&fit=crop'
    ]
  },
  {
    id: '4',
    name: 'HCP Brochure Pack',
    sku: 'EDU-PK-22',
    category: 'Samples & Kits',
    badge: 'EDUCATIONAL',
    stock: 1200,
    stockType: 'Bundles',
    imageBg: 'from-slate-100 to-slate-200',
    icon: <FileText className="h-12 w-12 text-slate-500" />,
    lab: 'GestD Publications',
    reps: ['Sarah Jenkins', 'Laure Blanc'],
    description: 'Pack éducatif complet destiné aux professionnels de santé décrivant la posologie et les études cliniques.',
    dosage: 'Usage informatif à distribuer aux médecins prescripteurs lors des visites.',
    indications: 'Formation continue des praticiens, supports visuels pour tablettes.',
    composition: 'Matériel imprimé vernis mat 250g/m²',
    images: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=300&h=300&fit=crop'
    ]
  },
  {
    id: '5',
    name: 'Sample Trial Kit',
    sku: 'SK-TRIAL-01',
    category: 'Samples & Kits',
    stock: 342,
    stockType: 'Distributed',
    imageBg: 'from-amber-500/20 to-yellow-500/20',
    icon: <Boxes className="h-12 w-12 text-amber-600" />,
    lab: 'AstraZeneca',
    reps: ['Marc Dupuis', 'Michael Chen'],
    description: 'Kit de démonstration clinique avec échantillons factices pour l\'entraînement des délégués.',
    dosage: 'Pour simulation de visite terrain uniquement. Ne pas ingérer.',
    indications: 'Entraînement des délégués, démonstrations pratiques en cabinet.',
    composition: 'Éléments plastiques recyclés inertes',
    images: [
      'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=300&h=300&fit=crop'
    ]
  }
];

export default function InventoryHub() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
        const token = typeof window !== 'undefined' ? localStorage.getItem('gestd_token') : null;
        const response = await fetch(`${baseUrl}/products`, {
          headers: {
            'Authorization': `Bearer ${token || ''}`,
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) {
          throw new Error('Erreur lors du chargement des produits');
        }
        const data = await response.json();
        
        // Map category names to dashboard categories
        const mapped = data.map((p: any) => {
          let cat = p.category;
          if (cat === 'Cardiology' || cat === 'Cardiologie') cat = 'Cardiovascular';
          else if (cat === 'Neurology' || cat === 'Neurologie') cat = 'Neurology';
          else if (cat === 'Oncology' || cat === 'Oncologie') cat = 'Oncology';
          else if (cat === 'Pediatrics' || cat === 'Pédiatrie') cat = 'Pediatrics';
          else cat = 'Samples & Kits';

          return {
            ...p,
            category: cat,
            icon: cat === 'Cardiovascular' ? <HeartPulse className="h-12 w-12 text-indigo-600" /> :
                  cat === 'Neurology' ? <Brain className="h-12 w-12 text-rose-600" /> :
                  cat === 'Oncology' ? <ShieldCheck className="h-12 w-12 text-emerald-600" /> :
                  cat === 'Pediatrics' ? <Baby className="h-12 w-12 text-blue-600" /> :
                  <Boxes className="h-12 w-12 text-amber-600" />
          };
        });

        setProducts(mapped);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Impossible de se connecter au serveur API.');
        
        // Fallback to static if API fails
        const mappedStatic = INITIAL_PRODUCTS.map(p => ({
          ...p,
          icon: p.category === 'Cardiovascular' ? <HeartPulse className="h-12 w-12 text-indigo-600" /> :
                p.category === 'Neurology' ? <Brain className="h-12 w-12 text-rose-600" /> :
                p.category === 'Oncology' ? <ShieldCheck className="h-12 w-12 text-emerald-600" /> :
                p.category === 'Pediatrics' ? <Baby className="h-12 w-12 text-blue-600" /> :
                <Boxes className="h-12 w-12 text-amber-600" />
        }));
        setProducts(mappedStatic);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'All' | 'Cardiovascular' | 'Neurology' | 'Oncology' | 'Pediatrics' | 'Samples & Kits'>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Form state for adding new product
  const [newName, setNewName] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newCategory, setNewCategory] = useState<'Cardiovascular' | 'Neurology' | 'Oncology' | 'Pediatrics' | 'Samples & Kits'>('Cardiovascular');
  const [newStock, setNewStock] = useState('500');
  const [newBadge, setNewBadge] = useState<string>('NONE');
  const [newLab, setNewLab] = useState('Sanitas Labs');
  const [newReps, setNewReps] = useState<string[]>([]);
  const [newDescription, setNewDescription] = useState('');
  const [newDosage, setNewDosage] = useState('');
  const [newIndications, setNewIndications] = useState('');
  const [newComposition, setNewComposition] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  // Details Modal state
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<ProductItem | null>(null);
  const [activeDetailImageIndex, setActiveDetailImageIndex] = useState(0);

  // List of available labs and reps
  const availableLabs = ['Sanitas Labs', 'BioPath Lab', 'Pfizer Labs', 'AstraZeneca', 'Roche', 'Novartis', 'GestD Publications'];
  const availableReps = ['Sarah Jenkins', 'Michael Chen', 'Elena Rodriguez', 'David Meunier', 'Laure Blanc', 'Marc Dupuis', 'Sophie Martin', 'Jean Dupont'];

  // Filtered products list
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesSearch = 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.lab.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = activeTab === 'All' || product.category === activeTab;
      
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, activeTab]);

  // Dynamic statistics
  const stats = useMemo(() => {
    const totalInStock = products.reduce((acc, curr) => curr.stockType !== 'Distributed' ? acc + curr.stock : acc, 0);
    const lowStockCount = products.filter(p => p.stock < 100).length;
    const samplesDistributed = products.find(p => p.sku === 'SK-TRIAL-01')?.stock || 342;
    
    return {
      totalInStock: (totalInStock / 1000).toFixed(1) + 'k',
      lowStockCount,
      samplesDistributed
    };
  }, [products]);

  const handleRefillProduct = (id: string, name: string) => {
    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, stock: 500, badge: p.badge === 'CRITICAL LOW' ? undefined : p.badge };
      }
      return p;
    }));
    
    setToastMessage(`Stock de ${name} réapprovisionné à 500 unités !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const currentCount = uploadedImages.length;
    if (currentCount >= 3) {
      setToastMessage("Limite de 3 images maximum atteinte.");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      return;
    }

    const maxNewFiles = 3 - currentCount;
    const filesArray = Array.from(files).slice(0, maxNewFiles);
    
    filesArray.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setUploadedImages(prev => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setUploadedImages(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newSku.trim()) return;

    // Pick appropriate icon based on category
    let categoryIcon = <Package className="h-12 w-12 text-blue-600" />;
    let categoryBg = 'from-blue-500/20 to-indigo-500/20';

    if (newCategory === 'Cardiovascular') {
      categoryIcon = <HeartPulse className="h-12 w-12 text-indigo-600" />;
      categoryBg = 'from-indigo-500/20 to-blue-500/20';
    } else if (newCategory === 'Neurology') {
      categoryIcon = <Brain className="h-12 w-12 text-rose-600" />;
      categoryBg = 'from-rose-500/20 to-orange-500/20';
    } else if (newCategory === 'Oncology') {
      categoryIcon = <ShieldCheck className="h-12 w-12 text-emerald-600" />;
      categoryBg = 'from-emerald-500/20 to-teal-500/20';
    } else if (newCategory === 'Pediatrics') {
      categoryIcon = <Baby className="h-12 w-12 text-amber-600" />;
      categoryBg = 'from-amber-500/20 to-yellow-500/20';
    } else if (newCategory === 'Samples & Kits') {
      categoryIcon = <Boxes className="h-12 w-12 text-slate-600" />;
      categoryBg = 'from-slate-100 to-slate-200';
    }

    const newProduct: ProductItem = {
      id: String(products.length + 1),
      name: newName,
      sku: newSku.toUpperCase(),
      category: newCategory,
      badge: newBadge !== 'NONE' ? newBadge as ProductItem['badge'] : undefined,
      stock: parseInt(newStock) || 0,
      stockType: newCategory === 'Samples & Kits' ? 'Bundles' : 'Units',
      imageBg: categoryBg,
      icon: categoryIcon,
      lab: newLab,
      reps: newReps.length > 0 ? newReps : ['Non assigné'],
      description: newDescription || 'Aucune description disponible.',
      dosage: newDosage || 'Non spécifié.',
      indications: newIndications || 'Non spécifié.',
      composition: newComposition || 'Non spécifié.',
      images: uploadedImages.length > 0 ? uploadedImages : ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&h=300&fit=crop']
    };

    setProducts([...products, newProduct]);
    setShowAddModal(false);
    
    // Reset Form
    setNewName('');
    setNewSku('');
    setNewCategory('Cardiovascular');
    setNewStock('500');
    setNewBadge('NONE');
    setNewLab('Sanitas Labs');
    setNewReps([]);
    setNewDescription('');
    setNewDosage('');
    setNewIndications('');
    setNewComposition('');
    setUploadedImages([]);

    setToastMessage(`Produit ${newName} ajouté à l'inventaire !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const triggerActionMessage = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-blue-700 font-sans">
            Hub d&apos;Inventaire
          </h2>
          <p className="text-slate-400 text-[13px] font-bold uppercase tracking-wider mt-0.5">
            Gestion de 1 240 références dans 12 régions
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Input
              icon={<Search className="h-4.5 w-4.5 text-slate-400" />}
              placeholder="Rechercher dans l'inventaire..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border-slate-100 bg-white hover:bg-slate-50 focus:bg-white text-[13.5px] py-2"
            />
          </div>
        </div>
      </div>

      {/* Stats and Shipment Card row */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Metric cards container */}
        <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Card 1: In stock */}
          <Card className="p-4 bg-white border border-slate-100 flex flex-col justify-between shadow-xs">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">En Stock</span>
              <div className="flex items-baseline gap-1.5 mt-2">
                <span className="text-2xl font-black text-slate-800">{stats.totalInStock}</span>
                <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">+2.4%</span>
              </div>
            </div>
          </Card>

          {/* Card 2: Low Stock */}
          <Card className="p-4 bg-white border border-slate-100 flex flex-col justify-between shadow-xs">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Stock Faible</span>
              <div className="flex items-baseline gap-1.5 mt-2">
                <span className="text-2xl font-black text-slate-800">{stats.lowStockCount}</span>
                <span className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-full">Alerte</span>
              </div>
            </div>
          </Card>

          {/* Card 3: Samples Out */}
          <Card className="p-4 bg-white border border-slate-100 flex flex-col justify-between shadow-xs">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Échantillons</span>
              <div className="flex items-baseline gap-1.5 mt-2">
                <span className="text-2xl font-black text-slate-800">{stats.samplesDistributed}</span>
                <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full">Actif</span>
              </div>
            </div>
          </Card>

          {/* Card 4: Brochures */}
          <Card className="p-4 bg-white border border-slate-100 flex flex-col justify-between shadow-xs">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Brochures</span>
              <div className="flex items-baseline gap-1.5 mt-2">
                <span className="text-2xl font-black text-slate-800">4.5k</span>
                <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">Complet</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Stock Refill Banner Card */}
        <Card className="lg:col-span-1 bg-blue-600 border-none text-white p-5 flex flex-col justify-between shadow-md relative overflow-hidden group">
          <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-4 translate-y-4 group-hover:scale-110 transition-transform duration-300">
            <Truck className="h-32 w-32" />
          </div>
          <div>
            <h3 className="text-[16px] font-extrabold tracking-tight">Ravitaillement du Stock</h3>
            <p className="text-[12px] text-blue-100 font-semibold mt-1">Dernier arrivage il y a 2h</p>
          </div>
          <button 
            onClick={() => triggerActionMessage('Ouverture du panneau de logistique des livraisons…')}
            className="w-full bg-white/10 hover:bg-white/20 active:scale-95 text-white border-none py-2.5 rounded-xl text-xs font-bold transition-all mt-4 cursor-pointer"
          >
            Gérer les Livraisons
          </button>
        </Card>
      </div>

      {/* Tabs category filter */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
        {[
          { key: 'All', label: 'Tous les Produits' },
          { key: 'Cardiovascular', label: 'Cardiovasculaire' },
          { key: 'Neurology', label: 'Neurologie' },
          { key: 'Oncology', label: 'Oncologie' },
          { key: 'Pediatrics', label: 'Pédiatrie' },
          { key: 'Samples & Kits', label: 'Échantillons & Kits' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              activeTab === tab.key 
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grid of Product Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredProducts.map((product) => {
          const isCritical = product.badge === 'CRITICAL LOW';
          const isHighDemand = product.badge === 'HIGH DEMAND';
          const isNewArrival = product.badge === 'NEW ARRIVAL';
          const isEducational = product.badge === 'EDUCATIONAL';

          let progressPercent = 100;
          if (product.stockType !== 'Distributed') {
            progressPercent = Math.min(100, Math.round((product.stock / 2500) * 100));
          } else {
            progressPercent = 65; // Static representation for distributed kit progress bar
          }

          return (
            <Card key={product.id} className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
              {/* Product Header Graphic */}
              <div className={`h-40 bg-gradient-to-br ${product.imageBg} flex items-center justify-center relative`}>
                {product.badge && (
                  <span className={`absolute top-4 left-4 text-[9px] font-black px-2 py-1 rounded-md tracking-wider ${
                    isCritical ? 'bg-rose-500 text-white animate-pulse' :
                    isHighDemand ? 'bg-indigo-600 text-white' :
                    isNewArrival ? 'bg-blue-500 text-white' : 'bg-slate-800 text-white'
                  }`}>
                    {isCritical ? 'STOCK CRITIQUE' :
                     isHighDemand ? 'DEMANDE FORTE' :
                     isNewArrival ? 'NOUVEAUTÉ' : 'MATÉRIEL ÉDUCATIF'}
                  </span>
                )}
                {product.icon}
              </div>

              {/* Product Info */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[15px] font-extrabold text-slate-800 leading-tight">
                      {product.name}
                    </h4>
                  </div>
                  <span className="text-[11px] font-bold text-slate-400 block mt-1">
                    Réf : {product.sku}
                  </span>
                  
                  <div className="mt-3 space-y-2 bg-slate-50/50 p-2.5 rounded-2xl border border-slate-100/80">
                    <div className="text-[11.5px] font-semibold text-slate-500 flex items-center justify-between">
                      <span>Labo :</span>
                      <span className="font-extrabold text-slate-700">{product.lab}</span>
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500">
                      <span className="block mb-1">Délégués assignés :</span>
                      <div className="flex flex-wrap gap-1">
                        {product.reps.map((rep, idx) => (
                          <span key={idx} className="bg-blue-50 text-blue-700 border border-blue-100/50 px-2 py-0.5 rounded-lg text-[9.5px] font-bold">
                            {rep}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  {/* Stock level indicators */}
                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-slate-400 mb-1.5">
                      <span>
                        {product.stockType === 'Distributed' ? 'Échantillons Distribués' : 
                         product.stockType === 'Bundles' ? 'Kits Disponibles' : 'Stock Actuel'}
                      </span>
                      <span className={isCritical ? 'text-rose-500 font-extrabold' : 'text-slate-700 font-extrabold'}>
                        {product.stock.toLocaleString('fr-FR')} {product.stockType === 'Distributed' ? 'distribués' : product.stockType === 'Bundles' ? 'packs' : 'unités'}
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${
                        isCritical ? 'bg-rose-500' : 'bg-emerald-500'
                      }`} style={{ width: `${progressPercent}%` }}></div>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex gap-2">
                    {isCritical ? (
                      <button
                        onClick={() => handleRefillProduct(product.id, product.name)}
                        className="flex-1 bg-rose-500 hover:bg-rose-600 text-white border-none py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer text-center"
                      >
                        Réapprovisionner
                      </button>
                    ) : (
                      <button
                        onClick={() => { setSelectedProductForDetail(product); setActiveDetailImageIndex(0); setShowDetailModal(true); }}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border-none py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer text-center"
                      >
                        Détails
                      </button>
                    )}
                    
                    {!isCritical && !isEducational && product.stockType !== 'Distributed' && (
                      <button 
                        onClick={() => triggerActionMessage(`Modification de la référence ${product.name}…`)}
                        className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 border-none rounded-xl cursor-pointer flex items-center justify-center"
                      >
                        <Plus className="h-4.5 w-4.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}

        {/* Add New Product Dotted Box */}
        <button 
          onClick={() => setShowAddModal(true)}
          className="border-2 border-dashed border-slate-200 hover:border-blue-400 bg-slate-50/40 hover:bg-blue-50/10 rounded-3xl p-6 flex flex-col items-center justify-center gap-4 text-center min-h-[300px] transition-all cursor-pointer"
        >
          <div className="p-4 bg-white rounded-full shadow-sm text-blue-600 border border-slate-100">
            <PlusCircle className="h-8 w-8" />
          </div>
          <div>
            <span className="block text-[14px] font-extrabold text-slate-800">Ajouter un Produit</span>
            <span className="block text-[11px] font-semibold text-slate-400 mt-1">Enregistrer une référence ou un kit</span>
          </div>
        </button>
      </div>

      {/* Asset Management Section Title */}
      <div className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-xl font-extrabold text-slate-800">Gestion des Ressources</h3>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mt-0.5">
            Gestion du matériel promotionnel et des échantillons
          </p>
        </div>
        <div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => triggerActionMessage('Génération des étiquettes à imprimer en cours…')}
            className="flex items-center gap-2 border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Imprimer les Étiquettes
          </Button>
        </div>
      </div>

      {/* Bottom two side cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sample Distribution List Card */}
        <Card className="p-5 bg-white border border-slate-100 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5 border-b border-slate-50 pb-3">
              <div>
                <h4 className="text-[15px] font-extrabold text-slate-800">Distribution d&apos;Échantillons</h4>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mt-0.5">Études actives</span>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { name: 'Dr. Sarah Miller', details: 'Cardio-Plus Elite (10 unités)', status: 'SHIPPED', statusLabel: 'Envoyé', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
                { name: 'Hôpital Général du Nord', details: 'Kit d\'Essai Neuro-Vial (5 unités)', status: 'IN TRANSIT', statusLabel: 'En transit', color: 'bg-blue-50 text-blue-600 border-blue-100' },
                { name: 'Dr. Pierre Lemoine', details: 'Sirop PediaPure (8 unités)', status: 'DELIVERED', statusLabel: 'Livré', color: 'bg-slate-100 text-slate-600 border-slate-200' }
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div>
                    <span className="block text-[13px] font-bold text-slate-700">{item.name}</span>
                    <span className="block text-[11px] font-medium text-slate-400 mt-0.5">{item.details}</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${item.color}`}>
                    {item.statusLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => triggerActionMessage('Affichage du journal de distribution…')}
            className="w-full text-slate-600 hover:bg-slate-50 border-none font-bold text-xs mt-6 py-2 bg-slate-50/50"
          >
            Voir Toutes les Distributions
          </Button>
        </Card>

        {/* Promotional Library Print Material Card */}
        <Card className="p-5 bg-white border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between mb-5 border-b border-slate-50 pb-3">
            <div>
              <h4 className="text-[15px] font-extrabold text-slate-800">Bibliothèque Promotionnelle</h4>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mt-0.5">Matériel d&apos;information</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'GUIDE PRODUIT V4', value: '2 410', isOk: true },
              { label: 'AFFICHES CLINIQUES', value: '114', isOk: false },
              { label: 'DÉPLIANTS PATIENTS', value: '5 000', isOk: true },
              { label: 'KITS USB NUMÉRIQUES', value: '45', isOk: false }
            ].map((lib, i) => (
              <div key={i} className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 tracking-wide">{lib.label}</span>
                  <span className="block text-xl font-extrabold text-slate-700 mt-1">{lib.value}</span>
                </div>
                {lib.isOk ? (
                  <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-bold text-slate-800">Ajouter un Produit</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="space-y-4">
              <div>
                <Input
                  label="Nom du Produit"
                  required
                  placeholder="Ex: Cardio-Plus Elite"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="border-slate-200 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    label="Référence (SKU)"
                    required
                    placeholder="Ex: CP-E-9021"
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <Input
                    type="number"
                    label="Quantité Initiale"
                    min="1"
                    placeholder="500"
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Catégorie</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ProductItem['category'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Cardiovascular">Cardiovasculaire</option>
                    <option value="Neurology">Neurologie</option>
                    <option value="Oncology">Oncologie</option>
                    <option value="Pediatrics">Pédiatrie</option>
                    <option value="Samples & Kits">Échantillons &amp; Kits</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Badge</label>
                  <select
                    value={newBadge}
                    onChange={(e) => setNewBadge(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="NONE">Aucun</option>
                    <option value="HIGH DEMAND">Demande Forte</option>
                    <option value="NEW ARRIVAL">Nouveauté</option>
                    <option value="EDUCATIONAL">Éducatif</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Laboratoire fabricant</label>
                <select
                  value={newLab}
                  onChange={(e) => setNewLab(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  {availableLabs.map(lab => (
                    <option key={lab} value={lab}>{lab}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 block">Comité de Délégués assignés</label>
                <div className="border border-slate-200 rounded-2xl p-3 max-h-32 overflow-y-auto space-y-2 bg-slate-50/50">
                  {availableReps.map(rep => (
                    <label key={rep} className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-700 hover:text-slate-900 select-none">
                      <input
                        type="checkbox"
                        checked={newReps.includes(rep)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewReps([...newReps, rep]);
                          } else {
                            setNewReps(newReps.filter(r => r !== rep));
                          }
                        }}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                      />
                      <span>{rep}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Description du produit</label>
                <textarea
                  placeholder="Ex: Bêta-bloquant pour la prise en charge de l'hypertension..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary h-16 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Input
                    label="Composition"
                    placeholder="Ex: Métoprolol 50mg"
                    value={newComposition}
                    onChange={(e) => setNewComposition(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <Input
                    label="Posologie (Dosage)"
                    placeholder="Ex: 1 comprimé par jour"
                    value={newDosage}
                    onChange={(e) => setNewDosage(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Input
                  label="Indications thérapeutiques"
                  placeholder="Ex: Hypertension artérielle, angine de poitrine..."
                  value={newIndications}
                  onChange={(e) => setNewIndications(e.target.value)}
                  className="border-slate-200 bg-white"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 block">Galerie d'images (2 à 3 images)</label>
                
                {/* Upload box */}
                <div className="border-2 border-dashed border-slate-200 hover:border-blue-400 bg-slate-50/50 rounded-2xl p-4 transition-all relative flex flex-col items-center justify-center gap-1 text-center cursor-pointer min-h-24">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    disabled={uploadedImages.length >= 3}
                  />
                  <div className="p-2 bg-white rounded-full shadow-xs border border-slate-100 text-blue-600">
                    <Plus className="h-5 w-5" />
                  </div>
                  <span className="block text-xs font-bold text-slate-700">Cliquez pour ajouter des images</span>
                  <span className="block text-[10px] font-semibold text-slate-400">Max 3 images ({uploadedImages.length}/3)</span>
                </div>

                {/* Uploaded image previews */}
                {uploadedImages.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    {uploadedImages.map((img, idx) => (
                      <div key={idx} className="relative h-16 w-16 bg-white border border-slate-100 rounded-xl overflow-hidden shadow-xs flex items-center justify-center shrink-0">
                        <img src={img} alt={`Aperçu ${idx + 1}`} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1 right-1 p-0.5 bg-rose-500 hover:bg-rose-600 text-white rounded-full border-none cursor-pointer flex items-center justify-center shadow-sm transition-transform active:scale-90"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-slate-100 pt-5 mt-6 flex justify-end gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowAddModal(false)}
                  className="border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  Annuler
                </Button>
                <Button 
                  type="submit" 
                  variant="primary"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Enregistrer
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      {showDetailModal && selectedProductForDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-lg p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-800">{selectedProductForDetail.name}</h3>
                <span className="text-[11px] font-bold text-slate-400">Réf : {selectedProductForDetail.sku}</span>
              </div>
              <button 
                onClick={() => { setShowDetailModal(false); setSelectedProductForDetail(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 text-slate-700">
              {/* Product Image Carousel */}
              {selectedProductForDetail.images && selectedProductForDetail.images.length > 0 && (
                <div className="space-y-3">
                  <div className="relative h-48 w-full bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden flex items-center justify-center p-4">
                    <img 
                      src={selectedProductForDetail.images[activeDetailImageIndex] || selectedProductForDetail.images[0]} 
                      alt={selectedProductForDetail.name} 
                      className="h-full max-w-full object-contain rounded-xl select-none"
                    />
                  </div>
                  {/* Thumbnails */}
                  {selectedProductForDetail.images.length > 1 && (
                    <div className="flex gap-2 justify-center">
                      {selectedProductForDetail.images.map((img, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveDetailImageIndex(idx)}
                          className={`h-11 w-11 rounded-lg overflow-hidden border-2 cursor-pointer bg-white transition-all ${
                            activeDetailImageIndex === idx ? 'border-blue-600 ring-2 ring-blue-100' : 'border-slate-200 hover:border-slate-450'
                          }`}
                        >
                          <img src={img} alt="Miniature" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Laboratoire</span>
                  <span className="text-sm font-bold text-slate-800">{selectedProductForDetail.lab}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Catégorie</span>
                  <span className="text-sm font-bold text-slate-800">{selectedProductForDetail.category}</span>
                </div>
              </div>

              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Description</span>
                <p className="text-sm bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100/80 leading-relaxed text-slate-650">{selectedProductForDetail.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Composition</span>
                  <p className="text-xs bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100/80 leading-relaxed text-slate-655">{selectedProductForDetail.composition}</p>
                </div>
                <div>
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Posologie (Dosage)</span>
                  <p className="text-xs bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100/80 leading-relaxed text-slate-655">{selectedProductForDetail.dosage}</p>
                </div>
              </div>

              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Indications</span>
                <p className="text-xs bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100/80 leading-relaxed text-slate-655">{selectedProductForDetail.indications}</p>
              </div>

              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Délégués assignés (Comité)</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProductForDetail.reps.map((rep, idx) => (
                    <span key={idx} className="bg-blue-50 text-blue-700 border border-blue-100/50 px-3 py-1 rounded-xl text-[11px] font-bold">
                      {rep}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 flex justify-end">
                <Button 
                  onClick={() => { setShowDetailModal(false); setSelectedProductForDetail(null); }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 border-none font-bold py-2.5 px-5"
                >
                  Fermer
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {showToast && (
        <div className="fixed bottom-5 right-5 z-55 bg-slate-900/90 backdrop-blur-xs text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <span className="text-[13px] font-bold">{toastMessage}</span>
          <button 
            onClick={() => setShowToast(false)}
            className="text-slate-400 hover:text-white border-none bg-transparent cursor-pointer flex"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
