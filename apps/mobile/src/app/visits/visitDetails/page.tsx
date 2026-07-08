'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@gestd/ui';
import { apiClient, formatTime } from '@gestd/utils';
import { 
  ArrowLeft,
  CheckCircle2,
  Check,
  Camera,
  SendHorizontal,
  Plus,
  Minus,
  MapPin,
  X,
  UserPlus,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  Minus as MinusIcon,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import NavigationLayout from '@/components/layout/NavigationLayout';
import { Visit } from '@/features/visits/types';

/* ─── Types ─── */
interface ContactEntry {
  id: string;
  name: string;
  specialty: string;
  productsShown: string[];
  samplesGiven: number;
  feedback: 'INTERESTED' | 'NEUTRAL' | 'NOT_INTERESTED';
  notes: string;
  expanded: boolean;
}

/* ─── Mock Data ─── */
const mockVisit: Visit = {
  id: 'mock-elena',
  status: 'CHECKED_IN',
  scheduledDate: new Date().toISOString(),
  checkInTime: new Date(Date.now() - 14 * 60 * 1000 - 34 * 1000).toISOString(),
  doctor: {
    name: 'Dr. Elena Rodriguez',
    specialty: 'Spécialiste en Cardiologie',
    hospital: {
      name: "Centre Médical AYA",
      address: "127 Medical Dr, NY 10024"
    }
  }
};

const mockVisitsList: Visit[] = [
  {
    id: 'mock-elena',
    status: 'CHECKED_IN',
    scheduledDate: new Date().toISOString(),
    doctor: {
      name: 'Dr. Elena Rodriguez',
      specialty: 'Centre Médical Sanitas, Étage 4',
      hospital: { name: 'Centre Médical Sanitas, Étage 4', address: 'Sanitas Medical Center, Floor 4' }
    },
    timeLabel: '09:30 - 10:30 (Durée : 60 min)',
    type: 'doctor',
    isToday: true
  },
  {
    id: 'mock-pharma',
    status: 'PLANNED',
    scheduledDate: new Date().toISOString(),
    doctor: {
      name: 'Central Pharma Hub',
      specialty: "122 Boulevard de l'Innovation, Aile Est",
      hospital: { name: "122 Boulevard de l'Innovation, Aile Est", address: '122 Innovation Blvd, East Wing' }
    },
    timeLabel: '14:00 - 15:00',
    type: 'pharma',
    isToday: true
  },
  {
    id: 'mock-biopath',
    status: 'PLANNED',
    scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    doctor: {
      name: 'BioPath Laboratory',
      specialty: 'Parc des Sciences, Suite 202',
      hospital: { name: 'Parc des Sciences, Suite 202', address: 'Science Park, Suite 202' }
    },
    timeLabel: '10:00 - 11:30',
    type: 'lab',
    isToday: false
  }
];

const ALL_PRODUCTS = ['CardioGuard XL', 'NeuroPlex-D', 'VasaDirect Plus', 'OxiPure 500', 'HepaShield Pro', 'DermaCare 200'];

/* ─── Helpers ─── */
function buildInitialContact(visit: Visit): ContactEntry {
  return {
    id: 'contact-main',
    name: visit.doctor?.name || '',
    specialty: visit.doctor?.specialty || '',
    productsShown: ['CardioGuard XL', 'OxiPure 500'],
    samplesGiven: 0,
    feedback: 'NEUTRAL',
    notes: '',
    expanded: true,
  };
}

function feedbackLabel(f: ContactEntry['feedback']) {
  if (f === 'INTERESTED') return { label: 'Intéressé', cls: 'bg-emerald-100 text-emerald-700' };
  if (f === 'NOT_INTERESTED') return { label: 'Non intéressé', cls: 'bg-red-100 text-red-700' };
  return { label: 'Neutre', cls: 'bg-slate-100 text-slate-600' };
}

/* ─── Component ─── */
function VisitDetailsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const visitId = searchParams.get('id');

  const [activeVisit, setActiveVisit] = useState<Visit | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  /* Multi-contact state */
  const [contacts, setContacts] = useState<ContactEntry[]>([]);
  const [globalNotes, setGlobalNotes] = useState('');

  /* Other state */
  const [auditPhoto, setAuditPhoto] = useState<string | null>(null);
  const [elapsedTime, setElapsedTime] = useState('14:34');
  const [geoStatus, setGeoStatus] = useState<'idle' | 'acquiring' | 'success' | 'denied'>('idle');
  const [addContactOpen, setAddContactOpen] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactSpecialty, setNewContactSpecialty] = useState('');

  /* Fetch visit */
  useEffect(() => {
    const fetchVisit = async () => {
      try {
        setLoading(true);
        let match: Visit | undefined;

        if (typeof window !== 'undefined') {
          const localVisitsStr = localStorage.getItem('gestd_local_visits');
          if (localVisitsStr) {
            const localVisits: Visit[] = JSON.parse(localVisitsStr);
            match = localVisits.find(v => v.id === visitId);
          }
        }

        if (!match) {
          try {
            const data = await apiClient.get<Visit[]>('/visits');
            const apiMatch = data.find(v => v.id === visitId);
            if (apiMatch) {
              const scheduledDate = apiMatch.scheduledDate || apiMatch.datePlanifiee || new Date().toISOString();
              const docName = apiMatch.medecin?.nom || apiMatch.doctor?.name || '';
              const isToday = new Date(scheduledDate).toDateString() === new Date().toDateString();
              let type: 'doctor' | 'pharma' | 'lab' = 'doctor';
              if (docName.toLowerCase().includes('pharma') || docName.toLowerCase().includes('hub')) type = 'pharma';
              else if (docName.toLowerCase().includes('lab') || docName.toLowerCase().includes('biopath')) type = 'lab';
              match = { ...apiMatch, isToday, timeLabel: formatTime(scheduledDate), type };
            }
          } catch (e) {
            console.error('Failed to fetch from API:', e);
          }
        }

        if (!match) {
          match = mockVisitsList.find(v => v.id === visitId) || mockVisit;
        }

        setActiveVisit(match);
        setContacts([buildInitialContact(match)]);
      } catch (err) {
        console.error('Failed to fetch visit details:', err);
        setActiveVisit(mockVisit);
        setContacts([buildInitialContact(mockVisit)]);
      } finally {
        setLoading(false);
      }
    };

    if (visitId) {
      fetchVisit();
    } else {
      setActiveVisit(mockVisit);
      setContacts([buildInitialContact(mockVisit)]);
      setLoading(false);
    }
  }, [visitId]);

  /* Timer */
  useEffect(() => {
    if (!activeVisit) return;
    let startTime = Date.now() - (14 * 60 + 34) * 1000;
    if (activeVisit.checkInTime) {
      const parsedTime = new Date(activeVisit.checkInTime).getTime();
      if (!isNaN(parsedTime)) startTime = parsedTime;
    }
    const updateTimer = () => {
      const diffSecs = Math.max(0, Math.floor((Date.now() - startTime) / 1000));
      const mins = Math.floor(diffSecs / 60);
      const secs = diffSecs % 60;
      setElapsedTime(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [activeVisit]);

  /* Contact helpers */
  const updateContact = (id: string, patch: Partial<ContactEntry>) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c));
  };

  const toggleContactProduct = (contactId: string, product: string) => {
    setContacts(prev => prev.map(c => {
      if (c.id !== contactId) return c;
      const has = c.productsShown.includes(product);
      return { ...c, productsShown: has ? c.productsShown.filter(p => p !== product) : [...c.productsShown, product] };
    }));
  };

  const removeContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  const addContact = () => {
    if (!newContactName.trim()) return;
    const newC: ContactEntry = {
      id: `contact-${Date.now()}`,
      name: newContactName.trim(),
      specialty: newContactSpecialty.trim(),
      productsShown: [],
      samplesGiven: 0,
      feedback: 'NEUTRAL',
      notes: '',
      expanded: true,
    };
    setContacts(prev => [...prev, newC]);
    setNewContactName('');
    setNewContactSpecialty('');
    setAddContactOpen(false);
  };

  const handleSimulateUpload = () => {
    setAuditPhoto('https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&q=80&w=400');
  };

  const handleDiscardDraft = async () => {
    if (!activeVisit) return;
    if (confirm('Voulez-vous vraiment abandonner et annuler cette visite ?')) {
      setSubmitLoading(true);
      try {
        if (!activeVisit.id.startsWith('mock-')) {
          await apiClient.post('/visits/cancel', { visitId: activeVisit.id });
        }
      } catch (err) {
        console.error('Cancel API failed:', err);
      } finally {
        if (typeof window !== 'undefined') {
          const localVisitsStr = localStorage.getItem('gestd_local_visits');
          let visitsList: Visit[] = [];
          if (localVisitsStr) visitsList = JSON.parse(localVisitsStr);
          const existingIdx = visitsList.findIndex(v => v.id === activeVisit.id);
          if (existingIdx > -1) {
            visitsList[existingIdx] = { ...visitsList[existingIdx], status: 'CANCELLED' };
          } else {
            visitsList.push({ ...activeVisit, status: 'CANCELLED' });
          }
          localStorage.setItem('gestd_local_visits', JSON.stringify(visitsList));
        }
        setSubmitLoading(false);
        router.push('/visits');
      }
    }
  };

  const handleCompleteSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeVisit) return;
    if (contacts.length === 0) { alert('Veuillez avoir au moins un contact consulté.'); return; }

    setSubmitLoading(true);

    /* GPS */
    let checkOutLatitude: number | undefined;
    let checkOutLongitude: number | undefined;
    if (typeof window !== 'undefined' && navigator.geolocation) {
      setGeoStatus('acquiring');
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 })
        );
        checkOutLatitude = position.coords.latitude;
        checkOutLongitude = position.coords.longitude;
        setGeoStatus('success');
      } catch {
        setGeoStatus('denied');
      }
    } else {
      setGeoStatus('denied');
    }

    try {
      const doctorName = activeVisit.doctor?.name || 'Dr_Unknown';
      if (!activeVisit.id.startsWith('mock-')) {
        await apiClient.post('/visits/complete', {
          visitId: activeVisit.id,
          notes: globalNotes,
          feedback: contacts[0]?.feedback || 'NEUTRAL',
          signatureImage: `base64_sig_${doctorName.replace(/\s+/g, '_')}`,
          contacts: contacts.map(c => ({
            name: c.name,
            specialty: c.specialty,
            productsShown: c.productsShown,
            samplesGiven: c.samplesGiven,
            feedback: c.feedback,
            notes: c.notes,
          })),
          photoUrl: auditPhoto || undefined,
          checkOutLatitude,
          checkOutLongitude,
        });
      }

      /* Save visit status locally */
      const updateLocalVisits = () => {
        const localVisitsStr = localStorage.getItem('gestd_local_visits');
        const visitsList: Visit[] = localVisitsStr ? JSON.parse(localVisitsStr) : [];
        const idx = visitsList.findIndex(v => v.id === activeVisit.id);
        const updated = { ...activeVisit, status: 'COMPLETED' as const, notes: globalNotes };
        if (idx > -1) visitsList[idx] = { ...visitsList[idx], ...updated };
        else visitsList.push(updated);
        localStorage.setItem('gestd_local_visits', JSON.stringify(visitsList));
      };

      /* Save report entry locally */
      const saveLocalReport = () => {
        const reportsStr = localStorage.getItem('gestd_local_reports');
        const reports: object[] = reportsStr ? JSON.parse(reportsStr) : [];
        reports.unshift({
          id: `report-${Date.now()}`,
          visitId: activeVisit.id,
          title: `Rapport — ${docHospitalName}`,
          centerName: docHospitalName || '',
          date: new Date().toISOString(),
          type: 'VISIT_SUMMARY',
          status: 'PENDING',
          contacts: contacts.map(c => ({ name: c.name, specialty: c.specialty, feedback: c.feedback })),
          globalNotes,
          hasGps: geoStatus === 'success',
        });
        localStorage.setItem('gestd_local_reports', JSON.stringify(reports));
      };

      if (typeof window !== 'undefined') {
        updateLocalVisits();
        saveLocalReport();
      }

      router.push('/visits');
    } catch (err) {
      console.error('Completion failed:', err);
      if (typeof window !== 'undefined') {
        const localVisitsStr = localStorage.getItem('gestd_local_visits');
        const visitsList: Visit[] = localVisitsStr ? JSON.parse(localVisitsStr) : [];
        const idx = visitsList.findIndex(v => v.id === activeVisit.id);
        const updated = { ...activeVisit, status: 'COMPLETED' as const, notes: globalNotes };
        if (idx > -1) visitsList[idx] = { ...visitsList[idx], ...updated };
        else visitsList.push(updated);
        localStorage.setItem('gestd_local_visits', JSON.stringify(visitsList));

        const reportsStr = localStorage.getItem('gestd_local_reports');
        const reports: object[] = reportsStr ? JSON.parse(reportsStr) : [];
        reports.unshift({
          id: `report-${Date.now()}`,
          visitId: activeVisit.id,
          title: `Rapport — ${docHospitalName}`,
          centerName: docHospitalName || '',
          date: new Date().toISOString(),
          type: 'VISIT_SUMMARY',
          status: 'PENDING',
          contacts: contacts.map(c => ({ name: c.name, specialty: c.specialty, feedback: c.feedback })),
          globalNotes,
          hasGps: geoStatus === 'success',
        });
        localStorage.setItem('gestd_local_reports', JSON.stringify(reports));
      }
      router.push('/visits');
    } finally {
      setSubmitLoading(false);
    }
  };

  /* ─── Render States ─── */
  if (loading) {
    return (
      <main className="min-h-screen bg-[#F8F9FB] flex items-center justify-center text-slate-400 font-sans">
        <div className="text-center space-y-2">
          <svg className="animate-spin h-8 w-8 text-blue-600 mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-sm font-semibold">Chargement des détails de la visite...</p>
        </div>
      </main>
    );
  }

  if (!activeVisit) {
    return (
      <main className="min-h-screen bg-[#F8F9FB] flex items-center justify-center text-slate-550 font-sans p-6">
        <div className="text-center space-y-4">
          <p className="font-bold">Visite introuvable.</p>
          <Button onClick={() => router.push('/visits')}>Retour aux visites</Button>
        </div>
      </main>
    );
  }

  const docName = activeVisit.medecin?.nom || activeVisit.doctor?.name || 'Centre';
  const docSpecialty = activeVisit.medecin?.specialite || activeVisit.doctor?.specialty || '';
  const docHospitalName = activeVisit.medecin?.hopital?.nom || activeVisit.doctor?.hospital?.name || docName;
  const docHospitalAddress = activeVisit.medecin?.hopital?.adresse || activeVisit.doctor?.hospital?.address || '';

  return (
    <NavigationLayout>
      <div className="flex-grow max-w-5xl mx-auto w-full px-4 md:px-6 py-6 flex flex-col min-h-screen bg-[#F8F9FB]">

        {/* Header */}
        <header className="flex justify-between items-center py-4 px-4 bg-white border-b border-slate-100 sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => router.push('/visits')}
              className="p-1 hover:bg-slate-100 rounded-lg text-blue-600 transition-colors border-none bg-transparent cursor-pointer">
              <ArrowLeft className="h-6 w-6" />
            </button>
            <div>
              <h1 className="text-base font-bold text-blue-800 leading-tight">Rapport de Visite</h1>
              <p className="text-[10px] text-slate-400 font-semibold">{docHospitalName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded-lg">
              ⏱ {elapsedTime}
            </span>
            <div className="h-8 w-8 rounded-full border border-slate-200 overflow-hidden bg-slate-100">
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150" alt="Avatar" className="h-full w-full object-cover" />
            </div>
          </div>
        </header>

        {/* Form */}
        <div className="flex-1 px-4 py-4 overflow-y-auto space-y-6">

          {/* Centre Card */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.015)] flex gap-4 items-center">
            <div className="h-14 w-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-extrabold text-xl shrink-0">
              {(docHospitalName || 'C').charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-base font-extrabold text-slate-800 leading-tight truncate">
                {docHospitalName}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{docSpecialty}</p>
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                  {contacts.length} contact{contacts.length > 1 ? 's' : ''} consulté{contacts.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>

          {/* ── Contacts Section ── */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-slate-800 text-sm">Contacts Consultés</h3>
              <button
                type="button"
                onClick={() => setAddContactOpen(o => !o)}
                className="flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl border-none cursor-pointer transition-colors"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Ajouter un contact
              </button>
            </div>

            {/* Add contact form */}
            {addContactOpen && (
              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 space-y-3 animate-fade-in">
                <p className="text-xs font-bold text-blue-700">Nouveau contact au même centre</p>
                <input
                  type="text"
                  placeholder="Nom (ex: Dr. Koné Ibrahim)"
                  value={newContactName}
                  onChange={e => setNewContactName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800"
                />
                <input
                  type="text"
                  placeholder="Spécialité (ex: Cardiologue)"
                  value={newContactSpecialty}
                  onChange={e => setNewContactSpecialty(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 text-slate-800"
                />
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setAddContactOpen(false)}
                    className="text-xs text-slate-500 font-bold px-3 py-1.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                    Annuler
                  </button>
                  <button type="button" onClick={addContact}
                    className="text-xs text-white font-bold px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 border-none cursor-pointer">
                    Ajouter
                  </button>
                </div>
              </div>
            )}

            {/* Contact cards */}
            {contacts.map((contact, idx) => {
              const fb = feedbackLabel(contact.feedback);
              return (
                <div key={contact.id} className="bg-white border border-slate-100 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.015)] overflow-hidden">
                  {/* Contact Header */}
                  <div className="flex items-center justify-between p-4 cursor-pointer select-none"
                    onClick={() => updateContact(contact.id, { expanded: !contact.expanded })}>
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-extrabold text-sm shrink-0">
                        {contact.name.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="font-bold text-slate-800 text-sm leading-tight">{contact.name || 'Contact sans nom'}</p>
                        <p className="text-[10px] text-slate-400 font-semibold">{contact.specialty || 'Spécialité non précisée'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${fb.cls}`}>{fb.label}</span>
                      {idx > 0 && (
                        <button type="button" onClick={e => { e.stopPropagation(); removeContact(contact.id); }}
                          className="p-1 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg border-none bg-transparent cursor-pointer">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      {contact.expanded ? <ChevronUp className="h-4 w-4 text-slate-300" /> : <ChevronDown className="h-4 w-4 text-slate-300" />}
                    </div>
                  </div>

                  {/* Contact Body */}
                  {contact.expanded && (
                    <div className="border-t border-slate-100 p-4 space-y-4">

                      {/* Feedback */}
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Réaction du contact</p>
                        <div className="flex gap-2">
                          {(['INTERESTED', 'NEUTRAL', 'NOT_INTERESTED'] as const).map(f => (
                            <button key={f} type="button"
                              onClick={() => updateContact(contact.id, { feedback: f })}
                              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                                contact.feedback === f
                                  ? f === 'INTERESTED' ? 'bg-emerald-500 text-white border-emerald-500'
                                  : f === 'NOT_INTERESTED' ? 'bg-red-500 text-white border-red-500'
                                  : 'bg-slate-600 text-white border-slate-600'
                                  : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                              }`}>
                              {f === 'INTERESTED' && <ThumbsUp className="h-3.5 w-3.5" />}
                              {f === 'NEUTRAL' && <MinusIcon className="h-3.5 w-3.5" />}
                              {f === 'NOT_INTERESTED' && <ThumbsDown className="h-3.5 w-3.5" />}
                              <span className="hidden sm:inline">
                                {f === 'INTERESTED' ? 'Intéressé' : f === 'NEUTRAL' ? 'Neutre' : 'Refus'}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Products */}
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Produits présentés</p>
                        <div className="flex flex-wrap gap-2">
                          {ALL_PRODUCTS.map(p => (
                            <button key={p} type="button"
                              onClick={() => toggleContactProduct(contact.id, p)}
                              className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-all active:scale-95 ${
                                contact.productsShown.includes(p)
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-slate-100 text-slate-600 border-transparent hover:bg-slate-200'
                              }`}>
                              {p}
                              {contact.productsShown.includes(p) && <Check className="h-3 w-3" />}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Samples */}
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Échantillons donnés</p>
                        <div className="flex items-center gap-4 max-w-[180px]">
                          <button type="button" onClick={() => updateContact(contact.id, { samplesGiven: Math.max(0, contact.samplesGiven - 1) })}
                            className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center border-none cursor-pointer">
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="text-xl font-extrabold text-slate-800 min-w-[28px] text-center">{contact.samplesGiven}</span>
                          <button type="button" onClick={() => updateContact(contact.id, { samplesGiven: contact.samplesGiven + 1 })}
                            className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 flex items-center justify-center border-none cursor-pointer">
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Notes */}
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Notes spécifiques</p>
                        <textarea
                          value={contact.notes}
                          onChange={e => updateContact(contact.id, { notes: e.target.value })}
                          placeholder="Remarques, engagement, date de suivi..."
                          className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 h-20 resize-none"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* ── Right-side extras (2-col on desktop) ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Audit Photo */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.015)] space-y-3">
              <h3 className="font-bold text-slate-800 text-sm">Photo d'Audit du Stock</h3>
              {auditPhoto ? (
                <div className="relative rounded-xl overflow-hidden border border-slate-200 animate-fade-in">
                  <img src={auditPhoto} alt="Photo Audit" className="w-full h-36 object-cover" />
                  <button type="button" onClick={() => setAuditPhoto(null)}
                    className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full border-none cursor-pointer">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button type="button" onClick={handleSimulateUpload}
                  className="w-full border border-dashed border-slate-200 bg-white hover:bg-slate-50 rounded-xl p-4 flex items-center justify-center gap-2 cursor-pointer transition-colors h-14">
                  <Camera className="h-5 w-5 text-slate-400" />
                  <span className="text-slate-400 text-xs font-semibold">Prendre photo (Stock/Enseigne)</span>
                </button>
              )}
            </div>

            {/* Global Notes */}
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.015)] space-y-3">
              <h3 className="font-bold text-slate-800 text-sm">Notes Générales de la Visite</h3>
              <textarea
                value={globalNotes}
                onChange={e => setGlobalNotes(e.target.value)}
                placeholder="Observations générales, ambiance du centre, opportunités..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 h-24 resize-none"
              />
            </div>
          </div>

          {/* Map */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.015)] space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-slate-800 text-sm">Contrôle de Localisation</h3>
              <div className="flex items-center gap-1.5 text-emerald-600 font-bold text-[10px] uppercase tracking-wider">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span>Suivi Position en Direct</span>
              </div>
            </div>
            <div className="relative w-full h-44 rounded-xl overflow-hidden border border-slate-150 bg-[#EAF2F8] select-none">
              <svg className="w-full h-full" viewBox="0 0 400 220" xmlns="http://www.w3.org/2000/svg">
                <rect width="400" height="220" fill="#F4F6F8" />
                <path d="M 120 -10 Q 140 80 100 150 T 80 230 L 0 230 L 0 -10 Z" fill="#D3E4F6" />
                <line x1="0" y1="30" x2="400" y2="30" stroke="#FFFFFF" strokeWidth="3" />
                <line x1="0" y1="70" x2="400" y2="70" stroke="#FFFFFF" strokeWidth="3" />
                <line x1="0" y1="120" x2="400" y2="120" stroke="#FFFFFF" strokeWidth="3" />
                <line x1="0" y1="170" x2="400" y2="170" stroke="#FFFFFF" strokeWidth="3" />
                <line x1="60" y1="0" x2="60" y2="220" stroke="#FFFFFF" strokeWidth="2.5" />
                <line x1="180" y1="0" x2="190" y2="220" stroke="#FFFFFF" strokeWidth="3.5" />
                <line x1="330" y1="0" x2="310" y2="220" stroke="#FFFFFF" strokeWidth="3.5" />
                <text x="200" y="160" fill="#788895" fontSize="11" fontWeight="extrabold" fontFamily="sans-serif">Centre AYA</text>
                <circle cx="185" cy="115" r="28" fill="#2563EB" fillOpacity="0.08" stroke="#2563EB" strokeWidth="1" strokeDasharray="3,3" />
                <circle cx="185" cy="115" r="16" fill="#2563EB" fillOpacity="0.12" />
                <g transform="translate(185, 115)">
                  <path d="M 0 -18 C -5 -18, -8 -13, -8 -8 C -8 -2, 0 0, 0 0 C 0 0, 8 -2, 8 -8 C 8 -13, 5 -18, 0 -18 Z" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1.5" />
                  <circle cx="0" cy="-9" r="2.5" fill="#FFFFFF" />
                </g>
              </svg>
              <div className="absolute bottom-2 left-2 right-2 bg-white/90 backdrop-blur-xs py-1 px-3 rounded-lg border border-slate-100 flex items-center justify-between text-[10px] font-bold text-slate-600">
                <span>{docHospitalAddress || 'Adresse du centre'}</span>
                <span className="text-slate-400">•</span>
                <span>Précision : +/- 4m</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 pt-4 border-t border-slate-100 bg-transparent pb-4">
            {geoStatus === 'acquiring' && (
              <div className="flex items-center gap-2 text-blue-600 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 text-xs font-semibold animate-pulse">
                <svg className="animate-spin h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Acquisition de la position GPS en cours...
              </div>
            )}
            {geoStatus === 'success' && (
              <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 text-xs font-semibold">
                <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                Position GPS capturée — vérification terrain activée
              </div>
            )}
            {geoStatus === 'denied' && (
              <div className="flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2 text-xs font-semibold">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                GPS indisponible — rapport soumis sans coordonnées
              </div>
            )}
            <div className="flex gap-4">
              <button type="button" onClick={handleDiscardDraft} disabled={submitLoading}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl py-3 px-6 text-sm transition-all cursor-pointer border-none flex-1 max-w-[150px] text-center active:scale-95 disabled:opacity-50">
                Annuler
              </button>
              <button type="button" onClick={() => handleCompleteSubmit()} disabled={submitLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl py-3 px-6 text-sm transition-all cursor-pointer border-none flex-grow flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 active:scale-95 disabled:opacity-50 disabled:pointer-events-none">
                {submitLoading && geoStatus === 'acquiring' ? (
                  <><svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg> Localisation GPS...</>
                ) : submitLoading ? (
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                ) : (
                  <><SendHorizontal className="h-4 w-4" /> Soumettre le Rapport ({contacts.length} contact{contacts.length > 1 ? 's' : ''})</>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>
    </NavigationLayout>
  );
}

export default function VisitDetailsPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-[#F8F9FB] flex items-center justify-center text-slate-400 font-sans">
        <div className="text-center space-y-2">
          <svg className="animate-spin h-8 w-8 text-blue-600 mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-sm font-semibold">Chargement...</p>
        </div>
      </main>
    }>
      <VisitDetailsContent />
    </Suspense>
  );
}
