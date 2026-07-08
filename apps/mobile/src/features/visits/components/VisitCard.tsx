'use client';

import React from 'react';
import { Card } from '@gestd/ui';
import { Visit } from '../types';
import { 
  User, 
  Building2, 
  ChevronRight, 
  MapPin, 
  Clock, 
  BriefcaseMedical, 
  Store, 
  FlaskConical, 
  CornerUpRight
} from 'lucide-react';

interface VisitCardProps {
  visit: Visit;
  variant?: 'default' | 'compact';
  onStartVisit?: (id: string) => void;
}

export function VisitCard({ visit, variant = 'default', onStartVisit }: VisitCardProps) {
  const isCheckedIn = visit.status === 'CHECKED_IN' || visit.statut === 'ENREGISTREE';
  const isCompleted = visit.status === 'COMPLETED' || visit.statut === 'TERMINEE';
  const isCancelled = visit.status === 'CANCELLED' || visit.statut === 'ANNULEE';
  const isPlanned = visit.status === 'PLANNED' || visit.statut === 'PLANIFIEE';

  const docName = visit.medecin?.nom || visit.doctor?.name || 'Visite';
  const docSpecialty = visit.medecin?.specialite || visit.doctor?.specialty || 'Adresse de la Clinique';
  const docHospitalName = visit.medecin?.hopital?.nom || visit.doctor?.hospital?.name || 'Adresse de la Clinique';
  const dateValue = visit.timeLabel || visit.scheduledDate || visit.datePlanifiee;

  // Compact Variant Renderer
  if (variant === 'compact') {
    const isPlace = 
      visit.type === 'pharma' || 
      visit.type === 'lab' || 
      docName.toLowerCase().includes('clinique') || 
      docName.toLowerCase().includes('hôpital') || 
      docName.toLowerCase().includes('hub') ||
      docName.toLowerCase().includes('laboratory') ||
      docName.toLowerCase().includes('center');

    const handleClick = () => {
      if (onStartVisit) {
        onStartVisit(visit.id);
      }
    };

    return (
      <div 
        onClick={handleClick}
        className="flex items-center justify-between p-4 bg-white border border-slate-100 shadow-sm shadow-slate-100/50 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center">
            {isPlace ? (
              <Building2 className="h-5 w-5 text-blue-600" />
            ) : (
              <User className="h-5 w-5 text-blue-600" />
            )}
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              {docName}
            </h4>
            <p className="text-xs text-slate-400">
              {docSpecialty} • {visit.timeLabel || 'À définir'}
            </p>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-slate-300" />
      </div>
    );
  }

  // Default Full Card Variant
  let statusBadgeColor = 'bg-slate-100 text-slate-500';
  let statusLabel = 'Planifiée';
  if (isCheckedIn) {
    statusBadgeColor = 'bg-[#D1FAE5] text-[#065F46] border border-[#A7F3D0]/50';
    statusLabel = 'En cours';
  } else if (isCompleted) {
    statusBadgeColor = 'bg-emerald-100 text-emerald-800';
    statusLabel = 'Complétée';
  } else if (isCancelled) {
    statusBadgeColor = 'bg-red-100 text-red-800';
    statusLabel = 'Annulée';
  }

  // Render Icon based on visit type
  let cardIcon = <BriefcaseMedical className="h-5 w-5 text-emerald-600" />;
  let iconBg = 'bg-emerald-50';
  if (visit.type === 'pharma') {
    cardIcon = <Store className="h-5 w-5 text-blue-600" />;
    iconBg = 'bg-blue-50';
  } else if (visit.type === 'lab') {
    cardIcon = <FlaskConical className="h-5 w-5 text-indigo-650" />;
    iconBg = 'bg-indigo-50';
  }

  return (
    <Card className="border border-slate-150/40 bg-white rounded-[20px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.015)] relative">
      <div className="flex gap-4 items-start">
        <div className={`p-2.5 rounded-xl ${iconBg} shrink-0 mt-1`}>
          {cardIcon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start gap-2">
            <h3 className="font-extrabold text-slate-800 text-base leading-tight truncate">
              {docName}
            </h3>
            <div className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide flex items-center gap-1 ${statusBadgeColor}`}>
              {isCheckedIn && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />}
              {statusLabel}
            </div>
          </div>

          {/* Address */}
          <div className="flex gap-2 text-slate-500 mt-3 items-center">
            <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-500 truncate">
              {docHospitalName}
            </span>
          </div>

          {/* Time */}
          <div className="flex gap-2 text-slate-500 mt-2 items-center">
            <Clock className="h-4 w-4 text-slate-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-500">
              {dateValue}
            </span>
          </div>

          {/* Card Footer Actions */}
          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
            {isCheckedIn ? (
              <>
                {/* Overlapping small initials */}
                <div className="flex -space-x-1.5 overflow-hidden select-none">
                  <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-blue-100 text-blue-600 text-[9px] font-extrabold flex items-center justify-center">ER</div>
                  <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-indigo-100 text-indigo-600 text-[9px] font-extrabold flex items-center justify-center">JS</div>
                </div>
                <button
                  onClick={() => onStartVisit && onStartVisit(visit.id)}
                  className="text-blue-600 hover:text-blue-700 font-extrabold text-xs cursor-pointer border-none bg-transparent"
                >
                  Voir les détails
                </button>
              </>
            ) : isCompleted ? (
              <div className="bg-slate-50 p-2 rounded-xl text-left w-full">
                <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Note de Visite</span>
                <p className="text-slate-600 text-xs italic truncate mt-0.5">
                  "{visit.notes || 'Aucun compte-rendu saisi.'}"
                </p>
              </div>
            ) : isPlanned ? (
              <div className="flex gap-2 w-full">
                <button
                  onClick={() => onStartVisit && onStartVisit(visit.id)}
                  className="flex-grow bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 text-xs font-extrabold transition-colors border-none cursor-pointer text-center"
                >
                  Commencer la visite
                </button>
                <button
                  className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-55 hover:text-slate-700 cursor-pointer active:scale-95 shrink-0"
                  title="Itinéraire"
                >
                  <CornerUpRight className="h-4 w-4" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
}
