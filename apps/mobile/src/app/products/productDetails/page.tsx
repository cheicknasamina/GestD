'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card } from '@gestd/ui';
import { 
  ArrowLeft, 
  Package, 
  Info, 
  FileText, 
  Share2, 
  CheckCircle2, 
  Plus, 
  ShieldAlert, 
  FileCheck,
  ClipboardList,
  Maximize2,
  X
} from 'lucide-react';
import NavigationLayout from '@/components/layout/NavigationLayout';
import { Toast } from '@/components/Toast';
import { Product, getStoredProducts, saveStoredProducts } from '@/features/products/data';

function ProductDetailsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productId = searchParams.get('id');

  const [products, setProducts] = useState<Product[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'usage' | 'clinical'>('overview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  useEffect(() => {
    getStoredProducts().then(stored => {
      setProducts(stored);
      const found = stored.find(p => p.id === productId);
      if (found) {
        setProduct(found);
      }
    });
  }, [productId]);

  if (!product) {
    return (
      <NavigationLayout>
        <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-400 space-y-4">
          <Package className="h-16 w-16 text-slate-300 animate-pulse" />
          <p className="text-sm font-semibold">Produit non trouvé</p>
          <button 
            onClick={() => router.push('/products')}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 px-5 text-xs font-bold transition-all border-none cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour au catalogue
          </button>
        </div>
      </NavigationLayout>
    );
  }

  const progressPercent = (product.samples / product.maxSamples) * 100;

  const handleRequestProductSamples = () => {
    const updatedProducts = products.map(p => {
      if (p.id === product.id) {
        const isOutOfStock = !p.inStock;
        const newSamples = isOutOfStock ? 25 : Math.min(p.maxSamples, p.samples + 50);
        return {
          ...p,
          samples: newSamples,
          inStock: true
        };
      }
      return p;
    });

    setProducts(updatedProducts);
    saveStoredProducts(updatedProducts);
    
    // Update local product display state
    const found = updatedProducts.find(p => p.id === product.id);
    if (found) {
      setProduct(found);
    }

    showToast("✓ Échantillons demandés avec succès pour ce produit !");
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleOpenBrochure = (name: string) => {
    showToast(`Ouverture de la brochure de ${name}...`);
  };

  const handleShareBrochure = (name: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`https://catalogue.gestd.com/brochures/${name.toLowerCase().replace(/\s+/g, '-')}`);
      showToast(`✓ Lien de la brochure de ${name} copié dans le presse-papiers !`);
    } else {
      showToast(`Lien de la brochure partagé !`);
    }
  };

  return (
    <NavigationLayout>
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 md:px-6 py-6 space-y-6">
        {/* Back navigation & Page header */}
        <div className="flex items-center gap-4 select-none">
          <button 
            onClick={() => router.push('/products')}
            className="p-3 bg-white/40 border border-white/50 text-slate-650 hover:text-blue-600 hover:border-blue-200/50 rounded-2xl transition-all cursor-pointer backdrop-blur-xs active:scale-95 flex items-center justify-center"
            title="Retour"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <span className="text-[10px] font-black tracking-widest text-blue-650 uppercase bg-blue-50 px-2.5 py-1 rounded-md">
              {product.category}
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-tight mt-1">
              {product.name}
            </h1>
          </div>
        </div>

        {/* Layout Grid: Image & Main Details */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Column 1: Image & Stock Card (5/12 grid span for large presentation image) */}
          <div className="md:col-span-5 space-y-6">
            <Card className="glacial-glass rounded-3xl overflow-hidden flex flex-col group/img">
              {/* Zoomable Image Container */}
              <div 
                onClick={() => setIsImageModalOpen(true)}
                className="relative aspect-video md:aspect-auto md:h-[400px] w-full overflow-hidden bg-slate-50 shrink-0 cursor-zoom-in"
              >
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-105" 
                />
                <div className="absolute top-4 left-4 select-none">
                  <span className={`text-[9px] font-black tracking-widest px-3 py-1.5 rounded-lg shadow-sm ${
                    product.inStock 
                      ? 'bg-emerald-500 text-white' 
                      : 'bg-rose-500 text-white'
                  }`}>
                    {product.inStock ? 'EN STOCK' : 'RUPTURE'}
                  </span>
                </div>
                {/* Floating Presentation Overlay Action */}
                <div className="absolute inset-0 bg-black/35 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-2 text-white font-extrabold text-xs select-none">
                  <Maximize2 className="h-6 w-6" />
                  <span>Présenter Plein Écran</span>
                </div>
              </div>
              <div className="p-5 space-y-4">
                {/* SKU Code */}
                <div className="flex justify-between items-center text-xs pb-3 border-b border-slate-50 select-none">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">SKU Référence</span>
                  <span className="font-extrabold text-slate-800 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{product.sku}</span>
                </div>

                {/* Samples remaining section */}
                <div className="space-y-2 select-none">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                    <span>Échantillons</span>
                    <span className={`font-black ${product.inStock ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {product.samples} / {product.maxSamples} restants
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full w-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        product.inStock ? 'bg-emerald-500' : 'bg-slate-350'
                      }`} 
                      style={{ width: `${progressPercent}%` }} 
                    />
                  </div>
                </div>

                {/* Add samples button */}
                <button
                  onClick={handleRequestProductSamples}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 px-4 text-xs font-extrabold transition-all border-none cursor-pointer shadow-lg shadow-blue-500/20 active:scale-95"
                >
                  <Plus className="h-4 w-4" />
                  Réapprovisionner
                </button>
              </div>
            </Card>

            {/* Document actions Card */}
            <Card className="glacial-glass rounded-3xl p-5 space-y-4">
              <h3 className="font-bold text-slate-400 text-[10px] uppercase tracking-wider select-none">Documents utiles</h3>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenBrochure(product.name)}
                  className="flex-grow bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl py-3 px-4 text-xs font-bold transition-all border-none cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <FileText className="h-4 w-4 text-slate-500" />
                  Brochure
                </button>
                <button
                  type="button"
                  onClick={() => handleShareBrochure(product.name)}
                  className="p-3 rounded-xl border border-slate-200 bg-white text-slate-450 hover:bg-slate-50 hover:text-slate-700 cursor-pointer active:scale-95 shrink-0 flex items-center justify-center"
                  title="Partager la brochure"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          </div>

          {/* Column 2: Details & Tabs (7/12 grid span) */}
          <div className="md:col-span-7 flex flex-col space-y-6">
            <Card className="glacial-glass rounded-3xl p-6 flex-grow flex flex-col">
              {/* Tab Navigation header */}
              <div className="flex border-b border-slate-100 pb-px gap-6 overflow-x-auto scrollbar-none flex-nowrap mb-6 select-none">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`pb-3 text-xs font-extrabold transition-all border-b-2 whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'overview'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-400 hover:text-slate-650'
                  }`}
                >
                  <ClipboardList className="h-4 w-4" />
                  Présentation
                </button>
                <button
                  onClick={() => setActiveTab('usage')}
                  className={`pb-3 text-xs font-extrabold transition-all border-b-2 whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'usage'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-400 hover:text-slate-650'
                  }`}
                >
                  <Info className="h-4 w-4" />
                  Posologie & Indications
                </button>
                <button
                  onClick={() => setActiveTab('clinical')}
                  className={`pb-3 text-xs font-extrabold transition-all border-b-2 whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'clinical'
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-400 hover:text-slate-650'
                  }`}
                >
                  <ShieldAlert className="h-4 w-4" />
                  Sécurité & Effets
                </button>
              </div>

              {/* Tab Contents */}
              <div className="flex-1 text-slate-700 space-y-6">
                {activeTab === 'overview' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="space-y-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 select-none">Substance active & Composition</h4>
                      <p className="text-sm font-semibold text-slate-800 bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed">
                        {product.composition}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 select-none">Description du produit</h4>
                      <p className="text-sm font-medium leading-relaxed text-slate-600">
                        {product.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 select-none">
                      <div className="p-4 rounded-2xl border border-slate-100 bg-emerald-50/30 flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                        <div>
                          <h5 className="text-xs font-extrabold text-slate-800">Visite médicale prête</h5>
                          <p className="text-[11px] text-slate-500 font-medium mt-0.5">Brochure numérique et échantillons disponibles pour distribution.</p>
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl border border-slate-100 bg-blue-50/30 flex items-start gap-3">
                        <FileCheck className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                        <div>
                          <h5 className="text-xs font-extrabold text-slate-800">Validation réglementaire</h5>
                          <p className="text-[11px] text-slate-500 font-medium mt-0.5">Produit conforme aux normes sanitaires et exigences de traçabilité.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'usage' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="space-y-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 select-none">Indications Thérapeutiques</h4>
                      <p className="text-sm font-medium leading-relaxed text-slate-600 bg-blue-50/20 p-4 rounded-2xl border border-blue-100/50">
                        {product.indications}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 select-none">Posologie & Mode d'administration</h4>
                      <p className="text-sm font-medium leading-relaxed text-slate-650 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        {product.dosage}
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'clinical' && (
                  <div className="space-y-6 animate-fade-in">
                    <div className="space-y-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 select-none">Mises en garde & Contre-indications</h4>
                      <div className="p-4 rounded-2xl border border-rose-100 bg-rose-50/30 flex items-start gap-3 text-slate-600 text-xs leading-relaxed font-semibold">
                        <ShieldAlert className="h-5 w-5 text-rose-500 shrink-0" />
                        <div className="space-y-2">
                          <p>
                            Ne pas administrer en cas d'hypersensibilité connue à la substance active ou à l'un des excipients.
                          </p>
                          <p>
                            Une surveillance accrue est recommandée chez les patients présentant des insuffisances rénales ou hépatiques sévères.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 select-none">Effets indésirables possibles</h4>
                      <ul className="list-disc pl-5 text-xs text-slate-500 font-medium space-y-1">
                        <li>Troubles gastro-intestinaux légers (nausées, dyspepsie).</li>
                        <li>Sensations vertigineuses ou fatigue passagère en début de traitement.</li>
                        <li>Réactions cutanées bénignes (prurit, éruptions).</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Full-screen Image Modal for Presentation Mode */}
      {isImageModalOpen && (
        <div 
          onClick={() => setIsImageModalOpen(false)}
          className="fixed inset-0 bg-slate-950/95 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in cursor-zoom-out select-none"
        >
          <button 
            onClick={() => setIsImageModalOpen(false)}
            className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors border-none cursor-pointer flex items-center justify-center shadow-lg"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="max-w-4xl w-full max-h-[85vh] overflow-hidden rounded-3xl border border-white/10 shadow-2xl relative bg-slate-900" onClick={(e) => e.stopPropagation()}>
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-auto max-h-[85vh] object-contain mx-auto" 
            />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-6 text-white">
              <span className="text-[10px] font-black tracking-widest text-blue-400 uppercase bg-blue-950/60 px-2.5 py-1 rounded-md border border-blue-900/30">
                {product.category}
              </span>
              <h3 className="text-xl font-extrabold mt-2 leading-tight">{product.name}</h3>
              <p className="text-xs text-slate-350 font-semibold mt-1">Composition : {product.composition}</p>
            </div>
          </div>
        </div>
      )}

      {/* Reusable Toast */}
      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}
    </NavigationLayout>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-[#F8F9FB] flex items-center justify-center text-slate-400 font-sans">
        <div className="text-center space-y-2">
          <svg className="animate-spin h-8 w-8 text-blue-600 mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-sm font-semibold">Chargement des détails...</p>
        </div>
      </main>
    }>
      <ProductDetailsContent />
    </Suspense>
  );
}
