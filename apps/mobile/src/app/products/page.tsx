'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@gestd/ui';
import { 
  Search, 
  Package,
  Info,
  FileText,
  Share2,
  X,
  Plus
} from 'lucide-react';
import NavigationLayout from '@/components/layout/NavigationLayout';
import { Toast } from '@/components/Toast';
import { Product, getStoredProducts, saveStoredProducts } from '@/features/products/data';
import OrderProductModal from '@/features/products/components/OrderProductModal';
import { apiClient } from '@gestd/utils';

export default function ProductsPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Toutes les catégories');
  
  // Interactive Modal state
  const [activeInfoProduct, setActiveInfoProduct] = useState<Product | null>(null);
  
  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Products dataset (initialized as empty to avoid server/client hydration mismatch)
  const [productsList, setProductsList] = useState<Product[]>([]);

  // Order state hook
  const [orderProduct, setOrderProduct] = useState<Product | null>(null);
  const [hasDeliveryBadge, setHasDeliveryBadge] = useState(false);

  useEffect(() => {
    getStoredProducts().then(setProductsList);

    // Fetch orders to check if First Delivery badge is unlocked
    apiClient.get<any[]>('/orders')
      .then(orders => {
        const hasDelivered = orders.some(o => o.statut === 'LIVREE' || o.statut === 'LIVRE');
        setHasDeliveryBadge(hasDelivered);
      })
      .catch(err => console.error('Failed to load orders for products page badge:', err));
  }, []);

  // Request samples simulation
  const handleRequestSamples = () => {
    const updated = productsList.map(p => {
      if (!p.inStock) {
        // If out of stock, replenish slightly and make in stock
        return {
          ...p,
          samples: 25,
          inStock: true
        };
      }
      // Restock up to maxSamples
      const newSamples = Math.min(p.maxSamples, p.samples + 50);
      return {
        ...p,
        samples: newSamples
      };
    });
    setProductsList(updated);
    saveStoredProducts(updated);
    showToast("✓ Échantillons supplémentaires demandés avec succès !");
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

  // Filtering logic
  const filteredProducts = productsList.filter(prod => {
    const matchesSearch = 
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.composition.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.sku.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = 
      selectedCategory === 'Toutes les catégories' || 
      prod.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const categories = [
    'Toutes les catégories',
    'Cardiologie',
    'Pédiatrie',
    'Neurologie',
    'Diabétologie',
    'Dermatologie'
  ];

  return (
    <NavigationLayout>
      {/* Main Responsive Content Area */}
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 md:px-6 py-4 md:py-6 space-y-6">
        {/* Mobile top bar */}
        <header className="flex justify-between items-center py-2 bg-transparent select-none md:hidden">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-extrabold text-blue-700">GestD Médical</h1>
          </div>
          <div className="h-9 w-9 rounded-full border border-slate-200 overflow-hidden bg-slate-100 shadow-xs">
            <img 
              src="https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150" 
              alt="Avatar" 
              className="h-full w-full object-cover"
            />
          </div>
        </header>

        {/* Page Titles Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-tight">Catalogue de Produits</h1>
              {hasDeliveryBadge && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-black bg-amber-100 text-amber-800 border border-amber-200 shrink-0 shadow-sm animate-pulse" title="Badge Première Livraison Débloqué !">
                  🏆 LIVREUR ÉMÉRITE
                </span>
              )}
            </div>
            <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
              Gérez les échantillons médicaux et les brochures de produits pour vos visites de terrain.
            </p>
          </div>
          <button 
            type="button"
            onClick={handleRequestSamples}
            className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 px-5 text-xs font-extrabold transition-all border-none cursor-pointer shadow-lg shadow-blue-500/20 active:scale-95 shrink-0 self-start md:self-auto"
          >
            <Plus className="h-4 w-4" />
            Demander des échantillons
          </button>
        </div>

        {/* Search Bar Input */}
        <div className="relative flex items-center">
          <Search className="absolute left-4 text-slate-400 h-5 w-5 pointer-events-none" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom, composition ou SKU..."
            className="w-full pl-11 pr-4 py-3 glacial-input rounded-xl text-sm placeholder:text-slate-400 focus:outline-none transition-all text-slate-800"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 p-1 hover:bg-slate-100/50 rounded-full text-slate-400 hover:text-slate-650 border-none bg-transparent cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none select-none flex-nowrap md:flex-wrap">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-all shrink-0 border ${
                  isSelected 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 active:scale-95 glow-primary' 
                    : 'bg-white/40 border-white/50 text-slate-650 backdrop-blur-xs hover:bg-white/70 hover:text-slate-800 active:scale-95'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Products Grid Layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {filteredProducts.map((product) => {
            const progressPercent = (product.samples / product.maxSamples) * 100;
            return (
              <Card 
                key={product.id} 
                onClick={() => router.push(`/products/productDetails?id=${product.id}`)}
                className="glacial-glass glacial-glass-hover rounded-3xl overflow-hidden flex flex-col group cursor-pointer"
              >
                {/* Product Image and Stock Tag */}
                <div className="relative aspect-video w-full overflow-hidden bg-slate-100/50 shrink-0">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" 
                  />
                  <div className="absolute top-3 left-3 select-none">
                    <span className={`text-[9px] font-black tracking-widest px-2.5 py-1 rounded-md shadow-xs ${
                      product.inStock 
                        ? 'bg-emerald-500 text-white' 
                        : 'bg-rose-500 text-white'
                    }`}>
                      {product.inStock ? 'EN STOCK' : 'RUPTURE DE STOCK'}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                  {/* Title & Info icon */}
                  <div>
                    <div className="flex justify-between items-center select-none">
                      <h3 className="font-extrabold text-slate-800 text-base group-hover:text-blue-600 transition-colors">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveInfoProduct(product);
                        }}
                        className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all border-none bg-transparent cursor-pointer"
                        title="Détails de composition"
                      >
                        <Info className="h-4.5 w-4.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed mt-2 line-clamp-2">
                      {product.description}
                    </p>
                  </div>

                  {/* Samples Progress Bar */}
                  <div className="space-y-1.5 select-none">
                    <div className="h-2 bg-slate-100 rounded-full w-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          product.inStock ? 'bg-emerald-500' : 'bg-slate-350'
                        }`} 
                        style={{ width: `${progressPercent}%` }} 
                      />
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-400">
                      <span>Échantillons restants</span>
                      <span className={`font-black ${product.inStock ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {product.samples} / {product.maxSamples} Éch.
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-1.5 pt-2 border-t border-slate-50" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => handleOpenBrochure(product.name)}
                      className="px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl py-2.5 text-xs font-bold transition-all border-none cursor-pointer flex items-center justify-center gap-1 active:scale-95"
                    >
                      <FileText className="h-3.5 w-3.5 text-slate-500" />
                      Doc
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderProduct(product)}
                      className="flex-grow bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 text-xs font-extrabold transition-all border-none cursor-pointer flex items-center justify-center gap-1 active:scale-95 shadow-md shadow-blue-500/10"
                    >
                      Commander
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareBrochure(product.name)}
                      className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-450 hover:bg-slate-50 hover:text-slate-700 cursor-pointer active:scale-95 shrink-0"
                      title="Partager le lien"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Empty state */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-16 bg-white border border-dashed border-slate-200 rounded-3xl space-y-3">
            <div className="h-12 w-12 rounded-full bg-slate-55 flex items-center justify-center mx-auto text-slate-400">
              <Package className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-slate-700 text-sm">Aucun produit trouvé</p>
              <p className="text-xs text-slate-400 font-medium">Modifiez votre recherche ou sélectionnez une autre catégorie.</p>
            </div>
          </div>
        )}
      </div>

      {/* Info Product Modal Overlay */}
      {activeInfoProduct && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-scale-up border border-white/60">
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white relative">
              <button 
                onClick={() => setActiveInfoProduct(null)}
                className="absolute top-4 right-4 p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors border-none cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
              <span className="bg-white/20 text-[9px] font-black tracking-widest px-2.5 py-0.5 rounded-full uppercase">
                {activeInfoProduct.category}
              </span>
              <h2 className="text-xl font-extrabold mt-2 leading-tight">{activeInfoProduct.name}</h2>
              <p className="text-xs text-blue-100 font-semibold mt-1">Composition : {activeInfoProduct.composition}</p>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-slate-750">
              <div className="space-y-1">
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">Description générale</span>
                <p className="text-xs font-semibold leading-relaxed text-slate-600">
                  {activeInfoProduct.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">SKU Référence</span>
                  <span className="block text-xs font-extrabold text-slate-800">{activeInfoProduct.sku}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">Statut Stock</span>
                  <span className={`inline-block text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded ${
                    activeInfoProduct.inStock ? 'bg-emerald-50/50 text-emerald-700 border border-emerald-100' : 'bg-rose-50/50 text-rose-700 border border-rose-100'
                  }`}>
                    {activeInfoProduct.inStock ? 'En stock' : 'En rupture'}
                  </span>
                </div>
              </div>

              <div className="space-y-1 pt-1 border-t border-slate-100">
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">Posologie Recommandée</span>
                <p className="text-xs font-semibold leading-relaxed text-slate-650">
                  {activeInfoProduct.dosage}
                </p>
              </div>

              <div className="space-y-1 pt-1 border-t border-slate-100">
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">Indications Principales</span>
                <p className="text-xs font-semibold leading-relaxed text-slate-650">
                  {activeInfoProduct.indications}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-white/45 border-t border-white/50 flex justify-end">
              <button 
                type="button"
                onClick={() => setActiveInfoProduct(null)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl py-2 px-5 text-xs transition-colors border-none cursor-pointer active:scale-95"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reusable Order Product Modal */}
      <OrderProductModal 
        product={orderProduct} 
        onClose={() => setOrderProduct(null)} 
        onSuccess={(msg) => showToast(msg)} 
      />

      {/* Reusable Toast */}
      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}
    </NavigationLayout>
  );
}
