'use client';

import React, { useState, useMemo } from 'react';
import { Card, Button, Input } from '@gestd/ui';
import { 
  ClipboardCheck, 
  Search, 
  Plus, 
  X, 
  ShieldAlert, 
  CheckCircle2, 
  MapPin, 
  Users, 
  Calendar, 
  FileSpreadsheet,
  AlertTriangle,
  FileText,
  UserCheck
} from 'lucide-react';

interface AuditRecord {
  id: string;
  targetName: string; // Etablissement ou Délégué audité
  targetType: 'Délégué' | 'Établissement' | 'Pharmacie';
  auditType: 'Tracé GPS' | 'Stock Échantillons' | 'Conformité Réglementaire' | 'Chaîne du Froid';
  auditor: string;
  dateStr: string;
  score: number; // 0 to 100
  status: 'Conforme' | 'Non-Conforme' | 'Action Requise';
  details: string;
}

const INITIAL_AUDITS: AuditRecord[] = [
  {
    id: 'AUD-001',
    targetName: 'Robert Martin',
    targetType: 'Délégué',
    auditType: 'Tracé GPS',
    auditor: 'Arthur Vance',
    dateStr: '14 Oct 2023',
    score: 62,
    status: 'Non-Conforme',
    details: 'Écart de 1.62km détecté lors du checkout au Cabinet Bernard. Explication fournie : travaux de voirie et stationnement éloigné.'
  },
  {
    id: 'AUD-002',
    targetName: 'Pharmacie Centrale',
    targetType: 'Pharmacie',
    auditType: 'Chaîne du Froid',
    auditor: 'GestD Admin',
    dateStr: '12 Oct 2023',
    score: 98,
    status: 'Conforme',
    details: 'Vérification du stockage des vaccins thermolabiles. Température stable à +4°C. Registres à jour.'
  },
  {
    id: 'AUD-003',
    targetName: 'Sarah Jenkins',
    targetType: 'Délégué',
    auditType: 'Stock Échantillons',
    auditor: 'Arthur Vance',
    dateStr: '10 Oct 2023',
    score: 100,
    status: 'Conforme',
    details: 'Audit du coffre de démonstration. Concordance parfaite entre le stock théorique et les échantillons physiques distribués.'
  },
  {
    id: 'AUD-004',
    targetName: 'Centre Médical AYA',
    targetType: 'Établissement',
    auditType: 'Conformité Réglementaire',
    auditor: 'Clara Dubois',
    dateStr: '08 Oct 2023',
    score: 85,
    status: 'Action Requise',
    details: 'Licence d\'exercice en cours de renouvellement. Les visites de prospection peuvent continuer mais les dépôts de produits réglementés sont suspendus.'
  }
];

export default function AuditsPage() {
  const [audits, setAudits] = useState<AuditRecord[]>(INITIAL_AUDITS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('Tous');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState<AuditRecord | null>(null);

  // Form State
  const [targetName, setTargetName] = useState('');
  const [targetType, setTargetType] = useState<AuditRecord['targetType']>('Délégué');
  const [auditType, setAuditType] = useState<AuditRecord['auditType']>('Tracé GPS');
  const [auditor, setAuditor] = useState('GestD Admin');
  const [score, setScore] = useState('90');
  const [status, setStatus] = useState<AuditRecord['status']>('Conforme');
  const [details, setDetails] = useState('');

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const filteredAudits = useMemo(() => {
    return audits.filter(audit => {
      const matchesSearch = 
        audit.targetName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        audit.auditType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        audit.auditor.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = selectedStatus === 'Tous' || audit.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [audits, searchQuery, selectedStatus]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetName.trim() || !details.trim()) return;

    const parsedScore = parseInt(score) || 100;
    let autoStatus: AuditRecord['status'] = status;
    if (parsedScore < 70) autoStatus = 'Non-Conforme';
    else if (parsedScore < 90 && autoStatus === 'Conforme') autoStatus = 'Action Requise';

    const newAudit: AuditRecord = {
      id: `AUD-00${audits.length + 1}`,
      targetName: targetName.trim(),
      targetType,
      auditType,
      auditor,
      dateStr: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }),
      score: parsedScore,
      status: autoStatus,
      details: details.trim()
    };

    setAudits([newAudit, ...audits]);
    setShowAddModal(false);

    // Reset Form
    setTargetName('');
    setTargetType('Délégué');
    setAuditType('Tracé GPS');
    setScore('90');
    setStatus('Conforme');
    setDetails('');

    setToastMessage(`Rapport d'audit ${newAudit.id} enregistré !`);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Quick stats
  const auditStats = useMemo(() => {
    const total = audits.length;
    const compliant = audits.filter(a => a.status === 'Conforme').length;
    const action = audits.filter(a => a.status === 'Action Requise').length;
    const nonCompliant = audits.filter(a => a.status === 'Non-Conforme').length;
    const averageScore = Math.round(audits.reduce((acc, curr) => acc + curr.score, 0) / total);

    return {
      total,
      compliant,
      action,
      nonCompliant,
      averageScore
    };
  }, [audits]);

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-blue-700 font-sans flex items-center gap-3">
            <ClipboardCheck className="h-8 w-8 text-blue-600" />
            Audits & Conformité
          </h2>
          <p className="text-slate-400 text-[13px] font-bold uppercase tracking-wider mt-0.5">
            Suivi réglementaire, écarts GPS et inventaires produits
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
            Nouveau Rapport d'Audit
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-5 bg-white border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <ClipboardCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Audits Totaux</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{auditStats.total}</span>
          </div>
        </Card>

        <Card className="p-5 bg-white border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Conformes</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{auditStats.compliant}</span>
          </div>
        </Card>

        <Card className="p-5 bg-white border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Non-Conformes</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{auditStats.nonCompliant}</span>
          </div>
        </Card>

        <Card className="p-5 bg-white border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <UserCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[11px] font-bold text-slate-400 uppercase">Score Moyen</span>
            <span className="text-2xl font-black text-slate-800 mt-0.5">{auditStats.averageScore}%</span>
          </div>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 bg-white border border-slate-100 flex flex-col md:flex-row items-center gap-4 shadow-sm">
        <div className="w-full md:flex-1">
          <Input
            icon={<Search className="h-5 w-5 text-slate-400" />}
            placeholder="Rechercher un audit par cible, type ou auditeur..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-slate-100 bg-slate-50/50 hover:bg-slate-50 focus:bg-white"
          />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto font-bold text-slate-700">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 w-full md:w-auto">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-transparent border-none text-[13px] font-bold text-slate-700 focus:outline-none cursor-pointer w-full"
            >
              <option value="Tous">Tous les Statuts</option>
              <option value="Conforme">Conforme</option>
              <option value="Action Requise">Action Requise</option>
              <option value="Non-Conforme">Non-Conforme</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Table grid */}
      <Card className="bg-white border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">ID Audit</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Cible Audité</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Type d'Audit</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Auditeur</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Score</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-4 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredAudits.length > 0 ? (
                filteredAudits.map((audit) => (
                  <tr key={audit.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="text-[12.5px] font-extrabold text-slate-700">
                        {audit.id}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <span className="block text-[13px] font-black text-slate-800">
                          {audit.targetName}
                        </span>
                        <span className="block text-[10px] font-bold text-slate-400 mt-0.5">
                          Type : {audit.targetType}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[12.5px] font-semibold text-slate-600">
                        {audit.auditType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[12.5px] font-semibold text-slate-600">
                        {audit.auditor}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-[12.5px] font-medium">
                      {audit.dateStr}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`text-[12.5px] font-extrabold ${
                          audit.score >= 90 ? 'text-emerald-600' : audit.score >= 70 ? 'text-amber-600' : 'text-rose-600'
                        }`}>
                          {audit.score}%
                        </span>
                        <div className="w-12 bg-slate-100 h-1.5 rounded-full overflow-hidden hidden sm:block">
                          <div className={`h-full rounded-full ${
                            audit.score >= 90 ? 'bg-emerald-500' : audit.score >= 70 ? 'bg-amber-500' : 'bg-rose-500'
                          }`} style={{ width: `${audit.score}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                        audit.status === 'Conforme' 
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                          : audit.status === 'Action Requise'
                          ? 'bg-amber-50 text-amber-600 border-amber-100'
                          : 'bg-rose-50 text-rose-600 border-rose-100'
                      }`}>
                        {audit.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => { setSelectedAudit(audit); setShowDetailModal(true); }}
                        className="px-3.5 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors border-none cursor-pointer"
                      >
                        Consulter
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-400 text-[14px]">
                    Aucun rapport d'audit enregistré.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Audit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-bold text-slate-800">Enregistrer un Rapport d'Audit</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <Input
                  label="Cible audité (Délégué ou Établissement)"
                  required
                  placeholder="Ex: Robert Martin"
                  value={targetName}
                  onChange={(e) => setTargetName(e.target.value)}
                  className="border-slate-200 bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Type de Cible</label>
                  <select
                    value={targetType}
                    onChange={(e) => setTargetType(e.target.value as AuditRecord['targetType'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Délégué">Délégué</option>
                    <option value="Établissement">Établissement</option>
                    <option value="Pharmacie">Pharmacie</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Type d'Audit</label>
                  <select
                    value={auditType}
                    onChange={(e) => setAuditType(e.target.value as AuditRecord['auditType'])}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Tracé GPS">Tracé GPS</option>
                    <option value="Stock Échantillons">Stock Échantillons</option>
                    <option value="Conformité Réglementaire">Conformité Réglementaire</option>
                    <option value="Chaîne du Froid">Chaîne du Froid</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    label="Auditeur"
                    required
                    placeholder="Ex: GestD Admin"
                    value={auditor}
                    onChange={(e) => setAuditor(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>

                <div>
                  <Input
                    label="Score d'Audit (%)"
                    type="number"
                    min="0"
                    max="100"
                    required
                    placeholder="Ex: 90"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    className="border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Statut initial</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AuditRecord['status'])}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value="Conforme">Conforme</option>
                  <option value="Action Requise">Action Requise</option>
                  <option value="Non-Conforme">Non-Conforme</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Observations / Détails d'Audit</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Détails des points contrôlés et des écarts éventuels..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-805 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                />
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

      {/* Detail Audit Modal */}
      {showDetailModal && selectedAudit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Détails du Rapport d'Audit</h3>
                <span className="text-xs font-semibold text-slate-400">Réf : {selectedAudit.id}</span>
              </div>
              <button 
                onClick={() => { setShowDetailModal(false); setSelectedAudit(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 text-slate-700">
              <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-650 flex items-center justify-center shrink-0">
                  <ClipboardCheck className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-800 leading-tight">
                    {selectedAudit.targetName}
                  </h4>
                  <span className="text-xs font-bold text-slate-400 block mt-1">
                    Cible : {selectedAudit.targetType}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Type d'Audit</span>
                  <span className="text-xs font-bold text-slate-800 block mt-0.5">{selectedAudit.auditType}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Auditeur</span>
                  <span className="text-xs font-bold text-slate-800 block mt-0.5">{selectedAudit.auditor}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Date d'audit</span>
                  <span className="text-xs font-bold text-slate-800 block mt-0.5">{selectedAudit.dateStr}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide">Score Final</span>
                  <span className={`text-xs font-black block mt-0.5 ${
                    selectedAudit.score >= 90 ? 'text-emerald-600' : selectedAudit.score >= 70 ? 'text-amber-600' : 'text-rose-600'
                  }`}>{selectedAudit.score}%</span>
                </div>
              </div>

              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Statut de Conformité</span>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold border ${
                  selectedAudit.status === 'Conforme' 
                    ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                    : selectedAudit.status === 'Action Requise'
                    ? 'bg-amber-50 text-amber-600 border-amber-100'
                    : 'bg-rose-50 text-rose-600 border-rose-100'
                }`}>
                  {selectedAudit.status}
                </span>
              </div>

              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Observations / Détails d'Audit</span>
                <p className="text-xs bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100/80 leading-relaxed text-slate-650 italic">
                  &ldquo;{selectedAudit.details}&rdquo;
                </p>
              </div>

              <div className="border-t border-slate-100 pt-5 flex justify-end">
                <Button 
                  onClick={() => { setShowDetailModal(false); setSelectedAudit(null); }}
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
