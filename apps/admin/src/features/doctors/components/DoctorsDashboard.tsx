'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Card, Button, Input } from '@gestd/ui';
import { 
  Search, 
  Plus, 
  Stethoscope, 
  X,
  MessageSquare,
  Users,
  CheckCircle2,
  Clock,
  Send,
  ShieldAlert,
  Mail,
  ChevronRight,
  Trash2,
  Edit3
} from 'lucide-react';
import AddAdvisorModal from './AddAdvisorModal';
import EditAdvisorModal from './EditAdvisorModal';
import ResponseRequestModal from './ResponseRequestModal';

const PRODUCT_REPS_MAP: Record<string, string[]> = {
  'Cardio-Plus Elite': ['Sarah Jenkins', 'David Meunier'],
  'Neuro-Vial 5mg': ['Michael Chen', 'Sophie Martin'],
  'Onco-Shield V2': ['Elena Rodriguez', 'Jean Dupont'],
  'HCP Brochure Pack': ['Sarah Jenkins', 'Laure Blanc'],
  'Sample Trial Kit': ['Marc Dupuis', 'Michael Chen']
};

const AVAILABLE_PRODUCTS = Object.keys(PRODUCT_REPS_MAP);

interface MedicalAdvisor {
  id: string;
  name: string;
  specialty: string;
  email: string;
  status: 'Disponible' | 'En Consultation' | 'Indisponible';
  assignedProducts: string[];
  avatarUrl?: string;
}

interface SupportRequest {
  id: string;
  advisorId: string;
  repName: string;
  productName: string;
  subject: string;
  question: string;
  dateStr: string;
  status: 'En attente' | 'Répondu';
  answer?: string;
}

const INITIAL_ADVISORS: MedicalAdvisor[] = [
  {
    id: 'adv-1',
    name: 'Dr. Elena Rodriguez',
    specialty: 'Cardiologie',
    email: 'elena.rodriguez@gestd.com',
    status: 'Disponible',
    assignedProducts: ['Cardio-Plus Elite'],
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=80&h=80&fit=crop',
  },
  {
    id: 'adv-2',
    name: 'Dr. Pierre Lemoine',
    specialty: 'Pédiatrie',
    email: 'pierre.lemoine@gestd.com',
    status: 'Disponible',
    assignedProducts: ['HCP Brochure Pack', 'Cardio-Plus Elite'],
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop',
  },
  {
    id: 'adv-3',
    name: 'Dr. Sophie Martin',
    specialty: 'Neurologie',
    email: 'sophie.martin@gestd.com',
    status: 'En Consultation',
    assignedProducts: ['Neuro-Vial 5mg', 'Sample Trial Kit'],
    avatarUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?w=80&h=80&fit=crop',
  },
  {
    id: 'adv-4',
    name: 'Dr. Arthur Vance',
    specialty: 'Oncologie',
    email: 'arthur.vance@gestd.com',
    status: 'Indisponible',
    assignedProducts: ['Onco-Shield V2'],
    avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=80&h=80&fit=crop',
  }
];

const INITIAL_REQUESTS: SupportRequest[] = [
  {
    id: 'REQ-101',
    advisorId: 'adv-1',
    repName: 'Sarah Jenkins',
    productName: 'Cardio-Plus Elite',
    subject: 'Interactions bêta-bloquants / asthme',
    question: 'Un cardiologue me demande si le Cardio-Plus Elite est toléré chez les patients asthmatiques modérés en cas d\'hypertension résistante. Avez-vous des études cliniques ?',
    dateStr: 'Aujourd\'hui, 11:20',
    status: 'En attente'
  },
  {
    id: 'REQ-102',
    advisorId: 'adv-3',
    repName: 'Michael Chen',
    productName: 'Neuro-Vial 5mg',
    subject: 'Posologie post-AVC sévère',
    question: 'Le service de neurologie de l\'hôpital central souhaite savoir si le dosage peut être doublé les deux premières semaines post-ischémie.',
    dateStr: 'Aujourd\'hui, 09:05',
    status: 'En attente'
  },
  {
    id: 'REQ-103',
    advisorId: 'adv-2',
    repName: 'Laure Blanc',
    productName: 'Brochures Pédiatriques',
    subject: 'Tranche d\'âge d\'utilisation',
    question: 'Validation de la tranche d\'âge pour les compléments multivitaminés décrits dans le pack brochure.',
    dateStr: 'Hier, 15:45',
    status: 'Répondu',
    answer: 'La tranche d\'âge recommandée est strictement de 3 à 12 ans selon les directives de l\'étude pédiatrique Sanitas de 2022.'
  }
];

const AVAILABLE_REPS = ['Sarah Jenkins', 'Michael Chen', 'Elena Rodriguez', 'David Meunier', 'Laure Blanc', 'Marc Dupuis', 'Sophie Martin', 'Jean Dupont'];
const SPECIALTIES = ['Tous', 'Cardiologie', 'Pédiatrie', 'Neurologie', 'Oncologie'];

const getAdvisorReps = (assignedProducts: string[]): string[] => {
  const repsSet = new Set<string>();
  assignedProducts.forEach(prod => {
    const reps = PRODUCT_REPS_MAP[prod] || [];
    reps.forEach(rep => repsSet.add(rep));
  });
  return Array.from(repsSet);
};

export default function DoctorsDashboard() {
  const [advisors, setAdvisors] = useState<MedicalAdvisor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
        const token = typeof window !== 'undefined' ? localStorage.getItem('gestd_token') : null;
        const response = await fetch(`${baseUrl}/doctors`, {
          headers: {
            'Authorization': `Bearer ${token || ''}`,
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) {
          throw new Error('Erreur lors du chargement des médecins');
        }
        const data = await response.json();
        setAdvisors(data);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Impossible de se connecter au serveur API.');
        setAdvisors(INITIAL_ADVISORS);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const [requests, setRequests] = useState<SupportRequest[]>(INITIAL_REQUESTS);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('Tous');
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAdvisor, setEditingAdvisor] = useState<MedicalAdvisor | null>(null);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<SupportRequest | null>(null);
  
  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const filteredAdvisors = useMemo(() => {
    return advisors.filter(adv => {
      const matchesSearch = 
        adv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        adv.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        adv.specialty.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesSpecialty = selectedSpecialty === 'Tous' || adv.specialty === selectedSpecialty;
      return matchesSearch && matchesSpecialty;
    });
  }, [advisors, searchQuery, selectedSpecialty]);

  const handleAddAdvisorSubmit = (newAdvData: {
    name: string;
    email: string;
    specialty: string;
    status: MedicalAdvisor['status'];
    assignedProducts: string[];
  }) => {
    const newAdv: MedicalAdvisor = {
      id: `adv-${advisors.length + 1}`,
      name: newAdvData.name.startsWith('Dr. ') ? newAdvData.name.trim() : `Dr. ${newAdvData.name.trim()}`,
      specialty: newAdvData.specialty,
      email: newAdvData.email.trim(),
      status: newAdvData.status,
      assignedProducts: newAdvData.assignedProducts,
      avatarUrl: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?w=80&h=80&fit=crop`
    };

    setAdvisors([...advisors, newAdv]);
    setShowAddModal(false);

    setToastMessage(`Médecin Conseil ${newAdv.name} enregistré avec succès !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleEditAdvisorClick = (adv: MedicalAdvisor) => {
    setEditingAdvisor(adv);
    setShowEditModal(true);
  };

  const handleEditAdvisorSubmit = (updated: {
    id: string;
    name: string;
    email: string;
    specialty: string;
    status: MedicalAdvisor['status'];
    assignedProducts: string[];
  }) => {
    setAdvisors(prev => prev.map(adv => {
      if (adv.id === updated.id) {
        return {
          ...adv,
          name: updated.name.startsWith('Dr. ') ? updated.name.trim() : `Dr. ${updated.name.trim()}`,
          specialty: updated.specialty,
          email: updated.email.trim(),
          status: updated.status,
          assignedProducts: updated.assignedProducts
        };
      }
      return adv;
    }));

    setShowEditModal(false);
    setEditingAdvisor(null);

    setToastMessage(`Médecin Conseil modifié avec succès !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleDeleteAdvisor = (id: string, name: string) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le médecin conseil ${name} ?`)) {
      setAdvisors(prev => prev.filter(adv => adv.id !== id));
      setToastMessage(`Médecin Conseil ${name} supprimé.`);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  const handleSendResponseSubmit = (answerText: string) => {
    if (!selectedRequest) return;

    setRequests(prev => prev.map(req => {
      if (req.id === selectedRequest.id) {
        return {
          ...req,
          status: 'Répondu',
          answer: answerText
        };
      }
      return req;
    }));

    setShowResponseModal(false);
    
    // Success Toast
    setToastMessage(`Réponse envoyée au délégué ${selectedRequest.repName} !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // KPIs
  const kpis = useMemo(() => {
    const totalRequests = requests.length;
    const pending = requests.filter(r => r.status === 'En attente').length;
    const resolved = requests.filter(r => r.status === 'Répondu').length;
    const availableAdvisors = advisors.filter(a => a.status === 'Disponible').length;

    return {
      totalRequests,
      pending,
      resolved,
      availableAdvisors
    };
  }, [requests, advisors]);

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-blue-700 font-sans flex items-center gap-3">
            <Stethoscope className="h-8 w-8 text-blue-600" />
            Médecins Conseils & Support Scientifique
          </h2>
          <p className="text-slate-400 text-[13px] font-bold uppercase tracking-wider mt-0.5">
            Support médical délégués, questions produits, et répartitions
          </p>
        </div>
        <div>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="h-4.5 w-4.5" />
            Ajouter un Médecin Conseil
          </Button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-5 bg-white border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-605 flex items-center justify-center shrink-0">
            <Stethoscope className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Médecins Conseils</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{advisors.length}</span>
          </div>
        </Card>

        <Card className="p-5 bg-white border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Requêtes en Attente</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{kpis.pending}</span>
          </div>
        </Card>

        <Card className="p-5 bg-white border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Requêtes Résolues</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{kpis.resolved}</span>
          </div>
        </Card>

        <Card className="p-5 bg-white border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-650 flex items-center justify-center shrink-0">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Advisors Disponibles</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{kpis.availableAdvisors}</span>
          </div>
        </Card>
      </div>

      {/* Main Grid: Advisors List and Support Request Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Advisors List (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          <Card className="p-4 bg-white border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center gap-4">
            <div className="w-full sm:flex-1">
              <Input
                icon={<Search className="h-5 w-5 text-slate-400" />}
                placeholder="Rechercher un médecin conseil par nom, spécialité..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border-slate-100 bg-slate-50/50 hover:bg-slate-50 focus:bg-white"
              />
            </div>
            
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 w-full sm:w-auto font-bold text-slate-700 shrink-0">
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="bg-transparent border-none text-[13px] font-bold text-slate-700 focus:outline-none cursor-pointer w-full"
              >
                {SPECIALTIES.map(spec => (
                  <option key={spec} value={spec}>{spec === 'Tous' ? 'Toutes Spécialités' : spec}</option>
                ))}
              </select>
            </div>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {filteredAdvisors.map(adv => {
              const pendingRequests = requests.filter(r => r.advisorId === adv.id && r.status === 'En attente').length;
              return (
                <Card key={adv.id} className="p-5 bg-white border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between h-full">
                  <div className="space-y-4">
                    {/* Header: Avatar, Status indicator and title */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-full overflow-hidden bg-slate-150 border border-slate-200 flex items-center justify-center font-bold text-slate-500 text-sm">
                          {adv.avatarUrl ? (
                            <img src={adv.avatarUrl} alt={adv.name} className="h-full w-full object-cover" />
                          ) : (
                            <span>{adv.name.split(' ').map(n => n[0]).join('')}</span>
                          )}
                        </div>
                        <div>
                          <h4 className="text-[13.5px] font-black text-slate-800 leading-none">{adv.name}</h4>
                          <span className="text-[10.5px] font-bold text-slate-400 mt-1 block">{adv.specialty}</span>
                        </div>
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${
                        adv.status === 'Disponible' 
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                          : adv.status === 'En Consultation'
                          ? 'bg-amber-50 text-amber-600 border-amber-100'
                          : 'bg-rose-50 text-rose-600 border-rose-100'
                      }`}>
                        {adv.status}
                      </span>
                    </div>

                    {/* Email */}
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <Mail className="h-4 w-4 text-slate-400" />
                      <span>{adv.email}</span>
                    </div>

                    {/* Assigned Products List */}
                    <div className="space-y-1.5 border-t border-slate-50 pt-3">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Produits gérés ({adv.assignedProducts.length})</span>
                      <div className="flex flex-wrap gap-1">
                        {adv.assignedProducts.map((prod, idx) => (
                          <span key={idx} className="bg-blue-50 text-blue-700 border border-blue-100/50 px-2 py-0.5 rounded-lg text-[10.5px] font-extrabold">
                            {prod}
                          </span>
                        ))}
                        {adv.assignedProducts.length === 0 && (
                          <span className="text-[10.5px] font-semibold text-slate-400 italic">Aucun produit assigné</span>
                        )}
                      </div>
                    </div>

                    {/* Assigned Delegates List (Derived Dynamically) */}
                    <div className="space-y-1.5 border-t border-slate-50 pt-3">
                      {(() => {
                        const derivedReps = getAdvisorReps(adv.assignedProducts);
                        return (
                          <>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide block">Délégués associés ({derivedReps.length})</span>
                            <div className="flex flex-wrap gap-1">
                              {derivedReps.map((rep, idx) => (
                                <span key={idx} className="bg-slate-50 text-slate-600 border border-slate-100/60 px-2 py-0.5 rounded-lg text-[10.5px] font-semibold">
                                  {rep}
                                </span>
                              ))}
                              {derivedReps.length === 0 && (
                                <span className="text-[10.5px] font-semibold text-slate-400 italic">Aucun délégué associé</span>
                              )}
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Footer Stats requests and action buttons */}
                  <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <span className="text-[10.5px] font-bold text-slate-400">Requêtes :</span>
                      <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                        pendingRequests > 0 ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {pendingRequests} en attente
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleEditAdvisorClick(adv)}
                        className="p-1.5 hover:bg-blue-50 rounded-lg text-slate-400 hover:text-blue-600 transition-colors border-none bg-transparent cursor-pointer"
                        title="Modifier"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteAdvisor(adv.id, adv.name)}
                        className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-400 hover:text-rose-600 transition-colors border-none bg-transparent cursor-pointer"
                        title="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Right Side: Request Inbox Queue (5 cols) */}
        <Card className="lg:col-span-5 bg-white border border-slate-100 p-5 shadow-sm space-y-4 h-[600px] flex flex-col overflow-hidden">
          <div className="border-b border-slate-150 pb-3 flex items-center justify-between shrink-0">
            <div>
              <h4 className="text-[14.5px] font-black text-slate-800">Inbox Requêtes Scientifiques</h4>
              <span className="text-[11px] font-bold text-slate-400 block mt-0.5">Demandes d'avis médicaux des délégués</span>
            </div>
            <MessageSquare className="h-5 w-5 text-blue-600" />
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {requests.map(req => {
              const isPending = req.status === 'En attente';
              const advisor = advisors.find(a => a.id === req.advisorId);
              
              return (
                <div key={req.id} className={`p-4 rounded-2xl border transition-colors ${
                  isPending 
                    ? 'bg-amber-50/20 border-amber-100 hover:bg-amber-50/40' 
                    : 'bg-slate-50/30 border-slate-100 hover:bg-slate-55/60'
                }`}>
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <span className="text-[11px] font-extrabold text-blue-650 bg-blue-50 px-2 py-0.5 rounded-lg">
                      {req.productName}
                    </span>
                    <span className="text-[9.5px] font-bold text-slate-400">{req.dateStr}</span>
                  </div>
                  
                  <h5 className="font-extrabold text-[12.5px] text-slate-800 mt-2">{req.subject}</h5>
                  <p className="text-[11.5px] font-medium text-slate-550 mt-1 leading-relaxed">
                    &ldquo;{req.question}&rdquo;
                  </p>

                  <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-200/50">
                    <div className="text-[10px] font-bold text-slate-400">
                      De : <span className="text-slate-600 font-extrabold">{req.repName}</span>
                      <span className="mx-1.5">|</span>
                      À : <span className="text-slate-600 font-extrabold">{advisor ? advisor.name : 'Médecin conseil'}</span>
                    </div>

                    {isPending ? (
                      <button
                        onClick={() => { setSelectedRequest(req); setShowResponseModal(true); }}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg border-none text-[10.5px] font-extrabold transition-colors cursor-pointer"
                      >
                        Répondre
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Répondu
                      </span>
                    )}
                  </div>

                  {req.answer && (
                    <div className="bg-white border border-slate-100 rounded-xl p-2.5 mt-2.5 text-[11px] leading-relaxed font-medium text-slate-600 italic">
                      <span className="block font-black text-slate-700 not-italic text-[9.5px] uppercase mb-0.5">Réponse du Médecin Conseil :</span>
                      {req.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

      </div>

      {/* Add Advisor Modal */}
      <AddAdvisorModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddAdvisorSubmit}
        specialties={SPECIALTIES}
        availableProducts={AVAILABLE_PRODUCTS}
      />

      {/* Edit Advisor Modal */}
      <EditAdvisorModal
        isOpen={showEditModal}
        onClose={() => { setShowEditModal(false); setEditingAdvisor(null); }}
        advisor={editingAdvisor}
        onSubmit={handleEditAdvisorSubmit}
        specialties={SPECIALTIES}
        availableProducts={AVAILABLE_PRODUCTS}
      />

      {/* Response Request Modal */}
      <ResponseRequestModal
        isOpen={showResponseModal}
        onClose={() => { setShowResponseModal(false); setSelectedRequest(null); }}
        request={selectedRequest}
        advisorName={advisors.find(a => a.id === selectedRequest?.advisorId)?.name || 'Médecin Conseil'}
        onSubmit={handleSendResponseSubmit}
      />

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
