'use client';

import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Search,
  ShoppingCart,
  MapPin,
  TrendingUp,
  Truck
} from 'lucide-react';

interface Order {
  id: string;
  statut: string;
  etablissementSante: string;
  nomDistributeur: string;
  nombreBoites: number;
  prixTotal: string;
  dateCreation: string;
  produit: {
    nom: string;
    prix: string;
  };
  delegue: {
    nom: string;
    email: string;
  };
}

export default function CommandesAdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      // Next.js API URL
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
      const token = typeof window !== 'undefined' ? localStorage.getItem('gestd_token') : null;
      
      const response = await fetch(`${baseUrl}/orders`, {
        headers: {
          'Authorization': `Bearer ${token || ''}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des commandes');
      }
      
      const data = await response.json();
      setOrders(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Impossible de se connecter au serveur API.');
      
      // Fallback mocks for demo if server fails
      setOrders([
        {
          id: '1',
          statut: 'EN_ATTENTE',
          etablissementSante: 'Hôpital Necker - Enfants Malades',
          nomDistributeur: 'Laborex',
          nombreBoites: 10,
          prixTotal: '15000',
          dateCreation: new Date().toISOString(),
          produit: { nom: 'CardioZen 50mg', prix: '1500' },
          delegue: { nom: 'Jean Representative', email: 'rep@gestd.com' }
        },
        {
          id: '2',
          statut: 'LIVREE',
          etablissementSante: 'Pharmacie de la Place',
          nomDistributeur: 'Ubipharm',
          nombreBoites: 5,
          prixTotal: '12500',
          dateCreation: new Date(Date.now() - 3600000 * 24).toISOString(),
          produit: { nom: 'PediaPure Sirop', prix: '2500' },
          delegue: { nom: 'Jean Representative', email: 'rep@gestd.com' }
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    try {
      setActionLoadingId(orderId);
      const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
      const token = typeof window !== 'undefined' ? localStorage.getItem('gestd_token') : null;
      
      const response = await fetch(`${baseUrl}/orders`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token || ''}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ orderId, status: newStatus })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour de la commande');
      }

      // Success
      await fetchOrders();
    } catch (err: any) {
      alert(`Erreur : ${err.message || 'Impossible de mettre à jour le statut.'}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  // Filter & Search logic
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.delegue.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.produit.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.etablissementSante.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.nomDistributeur.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesStatus = filterStatus === 'ALL' || order.statut === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Calculate statistics
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.statut === 'EN_ATTENTE').length,
    delivered: orders.filter(o => o.statut === 'LIVREE').length,
    totalAmount: orders
      .filter(o => o.statut === 'LIVREE')
      .reduce((sum, o) => sum + parseInt(o.prixTotal, 10), 0)
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 font-sans tracking-tight">Commandes de Produits</h1>
          <p className="text-sm text-slate-500 font-medium mt-1.5">
            Suivez, validez et gérez les livraisons de produits effectuées par vos délégués de terrain.
          </p>
        </div>
        <button 
          onClick={fetchOrders}
          className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-2 shadow-xs"
        >
          Rafraîchir
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-2xl font-black text-slate-800">{stats.total}</span>
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Commandes</span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
            <Clock className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <span className="block text-2xl font-black text-slate-800">{stats.pending}</span>
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">En Attente de Livraison</span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-2xl font-black text-slate-800">{stats.delivered}</span>
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Livraisons Réussies</span>
          </div>
        </div>

        <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-xs flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-xl font-black text-indigo-700">{stats.totalAmount.toLocaleString()} FCFA</span>
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Valeur Livrée</span>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex items-center flex-1 max-w-md">
          <Search className="absolute left-4 text-slate-450 h-4.5 w-4.5 pointer-events-none" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par délégué, produit, clinique..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs placeholder:text-slate-400 focus:outline-none focus:border-blue-600 text-slate-800"
          />
        </div>

        {/* Filter Tab Chips */}
        <div className="flex gap-2">
          {[
            { key: 'ALL', label: 'Toutes' },
            { key: 'EN_ATTENTE', label: 'En attente' },
            { key: 'LIVREE', label: 'Livrées' },
            { key: 'ANNULEE', label: 'Annulées' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilterStatus(tab.key)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                filterStatus === tab.key
                  ? 'bg-blue-600 text-white border-blue-650 shadow-xs'
                  : 'bg-white text-slate-550 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table Container */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
            <p className="text-xs text-slate-500 font-bold">Chargement des commandes...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <Package className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="text-xs text-slate-400 font-bold">Aucune commande trouvée</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-450 uppercase tracking-widest">
                  <th className="py-4 px-6">Délégué</th>
                  <th className="py-4 px-6">Produit</th>
                  <th className="py-4 px-6">Établissement</th>
                  <th className="py-4 px-6">Distributeur</th>
                  <th className="py-4 px-6 text-center">Quantité</th>
                  <th className="py-4 px-6 text-right">Montant</th>
                  <th className="py-4 px-6 text-center">Statut</th>
                  <th className="py-4 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-650">
                {filteredOrders.map((order) => {
                  const statusColors = {
                    EN_ATTENTE: 'bg-amber-100 text-amber-800 border-amber-200',
                    LIVREE: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                    ANNULEE: 'bg-rose-100 text-rose-800 border-rose-200'
                  }[order.statut] || 'bg-slate-100 text-slate-800';

                  const statusLabels = {
                    EN_ATTENTE: 'En Attente',
                    LIVREE: 'Livrée',
                    ANNULEE: 'Annulée'
                  }[order.statut] || order.statut;

                  const total = parseInt(order.prixTotal, 10).toLocaleString();

                  return (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <span className="block font-extrabold text-slate-800">{order.delegue.nom}</span>
                        <span className="block text-[10px] text-slate-400 font-semibold">{order.delegue.email}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-extrabold text-slate-800">{order.produit.nom}</span>
                      </td>
                      <td className="py-4 px-6 flex items-center gap-1.5 mt-2">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[200px]" title={order.etablissementSante}>
                          {order.etablissementSante}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="bg-slate-100 px-2 py-0.5 rounded-md font-bold text-slate-600">
                          {order.nomDistributeur}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center font-black text-slate-800">
                        {order.nombreBoites} boîtes
                      </td>
                      <td className="py-4 px-6 text-right font-black text-indigo-700">
                        {total} FCFA
                      </td>
                      <td className="py-4 px-6 text-center select-none">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${statusColors}`}>
                          {statusLabels}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center select-none">
                        {order.statut === 'EN_ATTENTE' ? (
                          <div className="flex justify-center gap-2">
                            <button
                              disabled={actionLoadingId !== null}
                              onClick={() => handleUpdateStatus(order.id, 'LIVREE')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-2.5 py-1 text-[11px] font-bold border-none transition-all cursor-pointer active:scale-95 shadow-xs flex items-center gap-1 disabled:opacity-50"
                            >
                              <Truck className="h-3 w-3" />
                              Livrer
                            </button>
                            <button
                              disabled={actionLoadingId !== null}
                              onClick={() => handleUpdateStatus(order.id, 'ANNULEE')}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg px-2 py-1 text-[11px] font-bold border border-slate-250 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                            >
                              Annuler
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-bold">Terminé</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
