'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Product } from '../data';
import { apiClient } from '@gestd/utils';

export interface OrderProductModalProps {
  product: Product | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export default function OrderProductModal({ product, onClose, onSuccess }: OrderProductModalProps) {
  const [establishments, setEstablishments] = useState<Array<{ nom: string; type: string; adresse: string }>>([]);
  const [selectedEstablishment, setSelectedEstablishment] = useState('');
  const [selectedDistributor, setSelectedDistributor] = useState('Laborex');
  const [customDistributor, setCustomDistributor] = useState('');
  const [orderBoxes, setOrderBoxes] = useState<number>(1);
  const [orderLoading, setOrderLoading] = useState(false);

  useEffect(() => {
    if (!product) return;

    const fetchEstablishments = async () => {
      try {
        const data = await apiClient.get<Array<{ nom: string; type: string; adresse: string }>>('/establishments');
        setEstablishments(data);
      } catch (err) {
        console.error('Failed to load establishments:', err);
        setEstablishments([
          { nom: 'Hôpital Necker - Enfants Malades', type: 'Hôpital', adresse: '149 Rue de Sèvres, 75015 Paris' },
          { nom: 'Pharmacie de la Place', type: 'Pharmacie', adresse: '10 Place de la République, 75011 Paris' },
          { nom: 'Pharmacie des Écoles', type: 'Pharmacie', adresse: '5 Rue des Écoles, 75005 Paris' }
        ]);
      }
    };
    fetchEstablishments();
  }, [product]);

  if (!product) return null;

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEstablishment) {
      alert("Veuillez sélectionner un établissement de santé.");
      return;
    }
    const finalDistributor = selectedDistributor === 'Autre' ? customDistributor : selectedDistributor;
    if (!finalDistributor) {
      alert("Veuillez spécifier un distributeur.");
      return;
    }

    setOrderLoading(true);
    try {
      await apiClient.post('/orders', {
        produitId: product.sku,
        etablissementSante: selectedEstablishment,
        nomDistributeur: finalDistributor,
        nombreBoites: orderBoxes,
      });

      onSuccess(`✓ Commande de ${orderBoxes} boîtes de ${product.name} soumise avec succès !`);
      setOrderBoxes(1);
      setSelectedEstablishment('');
      setSelectedDistributor('Laborex');
      setCustomDistributor('');
      onClose();
    } catch (err: any) {
      console.error('Failed to submit order:', err);
      alert(`Erreur : ${err.info?.message || err.message || 'Impossible de soumettre la commande.'}`);
    } finally {
      setOrderLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-scale-up border border-slate-100">
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-tr from-blue-600 to-blue-700 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors border-none cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
          <span className="bg-white/20 text-[9px] font-black tracking-widest px-2.5 py-0.5 rounded-full uppercase">
            Nouvelle Commande
          </span>
          <h2 className="text-xl font-extrabold mt-2 leading-tight">Passer une commande</h2>
          <p className="text-xs text-blue-100 font-semibold mt-1">Délégué connecté • Enregistrement en direct (FCFA)</p>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleOrderSubmit} className="p-6 space-y-4 text-slate-750">
          {/* Product Info Block */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">Produit sélectionné</span>
              <p className="text-sm font-extrabold text-slate-800">{product.name}</p>
              <p className="text-xs text-slate-500 font-semibold">{product.composition}</p>
            </div>
            <div className="text-right">
              <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">Prix unitaire</span>
              <p className="text-sm font-extrabold text-blue-600">{product.price.toLocaleString()} FCFA</p>
            </div>
          </div>

          {/* Establishment Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Établissement de santé
            </label>
            <select
              value={selectedEstablishment}
              onChange={(e) => setSelectedEstablishment(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              required
            >
              <option value="">-- Sélectionner un établissement --</option>
              {establishments.map((est, idx) => (
                <option key={idx} value={est.nom}>
                  {est.nom} ({est.type})
                </option>
              ))}
            </select>
          </div>

          {/* Distributor Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Distributeur
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['Laborex', 'Ubipharm', 'Copharm', 'Autre'].map((dist) => (
                <button
                  key={dist}
                  type="button"
                  onClick={() => setSelectedDistributor(dist)}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selectedDistributor === dist
                      ? 'bg-slate-800 text-white border-slate-850'
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {dist === 'Autre' ? 'Autre (Saisie)' : dist}
                </button>
              ))}
            </div>
            {selectedDistributor === 'Autre' && (
              <input
                type="text"
                placeholder="Saisir le nom du distributeur..."
                value={customDistributor}
                onChange={(e) => setCustomDistributor(e.target.value)}
                className="w-full mt-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                required
              />
            )}
          </div>

          {/* Quantity Input */}
          <div className="grid grid-cols-2 gap-4 items-center pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Nombre de boîtes
              </label>
              <div className="flex items-center gap-2">
                <button 
                  type="button" 
                  onClick={() => setOrderBoxes(prev => Math.max(1, prev - 1))}
                  className="w-9 h-9 rounded-xl bg-slate-100 text-slate-650 hover:bg-slate-200 flex items-center justify-center border-none cursor-pointer text-base font-bold active:scale-95"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  value={orderBoxes}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    setOrderBoxes(isNaN(val) ? 1 : Math.max(1, val));
                  }}
                  className="w-16 py-1.5 rounded-xl border border-slate-200 text-center font-extrabold text-slate-800 text-xs focus:outline-none focus:border-blue-650"
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setOrderBoxes(prev => prev + 1)}
                  className="w-9 h-9 rounded-xl bg-slate-100 text-slate-655 hover:bg-slate-200 flex items-center justify-center border-none cursor-pointer text-base font-bold active:scale-95"
                >
                  +
                </button>
              </div>
            </div>

            {/* Total Price Block */}
            <div className="p-3 bg-blue-50/50 rounded-2xl border border-blue-100/50 text-right">
              <span className="text-[9px] font-extrabold uppercase tracking-wider text-blue-500">Prix total automatique</span>
              <p className="text-lg font-black text-blue-700">{(product.price * orderBoxes).toLocaleString()} FCFA</p>
            </div>
          </div>

          {/* Modal Footer Buttons */}
          <div className="flex gap-3 pt-4 border-t border-slate-100 justify-end">
            <button 
              type="button" 
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl py-2.5 px-5 text-xs transition-colors border-none cursor-pointer"
            >
              Annuler
            </button>
            <button 
              type="submit"
              disabled={orderLoading}
              className="bg-blue-600 hover:bg-blue-750 text-white font-bold rounded-xl py-2.5 px-6 text-xs transition-all border-none cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/10 active:scale-95 disabled:opacity-50"
            >
              {orderLoading ? (
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
              ) : 'Soumettre'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
