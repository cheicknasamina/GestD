'use client';

import React, { useState, useEffect } from 'react';
import { Button, Input } from '@gestd/ui';
import { X } from 'lucide-react';

interface MedicalAdvisor {
  id: string;
  name: string;
  specialty: string;
  email: string;
  status: 'Disponible' | 'En Consultation' | 'Indisponible';
  assignedProducts: string[];
  avatarUrl?: string;
}

interface EditAdvisorModalProps {
  isOpen: boolean;
  onClose: () => void;
  advisor: MedicalAdvisor | null;
  onSubmit: (updated: {
    id: string;
    name: string;
    email: string;
    specialty: string;
    status: 'Disponible' | 'En Consultation' | 'Indisponible';
    assignedProducts: string[];
  }) => void;
  specialties: string[];
  availableProducts: string[];
}

export default function EditAdvisorModal({
  isOpen,
  onClose,
  advisor,
  onSubmit,
  specialties,
  availableProducts
}: EditAdvisorModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [status, setStatus] = useState<'Disponible' | 'En Consultation' | 'Indisponible'>('Disponible');
  const [assignedProducts, setAssignedProducts] = useState<string[]>([]);

  // Update states when advisor changes
  useEffect(() => {
    if (advisor) {
      setName(advisor.name);
      setEmail(advisor.email);
      setSpecialty(advisor.specialty);
      setStatus(advisor.status);
      setAssignedProducts(advisor.assignedProducts || []);
    }
  }, [advisor]);

  if (!isOpen || !advisor) return null;

  const handleSubmitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    onSubmit({
      id: advisor.id,
      name,
      email,
      specialty,
      status,
      assignedProducts
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200 overflow-y-auto max-h-[90vh]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
          <h3 className="text-lg font-bold text-slate-800">Modifier le Médecin Conseil</h3>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmitSubmit} className="space-y-4">
          <div>
            <Input
              label="Nom complet (avec titre)"
              required
              placeholder="Ex: Dr. Elena Rodriguez"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border-slate-200 bg-white"
            />
          </div>

          <div>
            <Input
              label="Adresse Email"
              type="email"
              required
              placeholder="Ex: elena.rodriguez@gestd.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border-slate-200 bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Spécialité</label>
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                {specialties.filter(s => s !== 'Tous').map(spec => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Statut</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="Disponible">Disponible</option>
                <option value="En Consultation">En Consultation</option>
                <option value="Indisponible">Indisponible</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700 block">Produits sous supervision scientifique</label>
            <div className="border border-slate-200 rounded-2xl p-3 max-h-32 overflow-y-auto space-y-2 bg-slate-50/50">
              {availableProducts.map(prod => (
                <label key={prod} className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-700 hover:text-slate-900 select-none">
                  <input
                    type="checkbox"
                    checked={assignedProducts.includes(prod)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setAssignedProducts([...assignedProducts, prod]);
                      } else {
                        setAssignedProducts(assignedProducts.filter(p => p !== prod));
                      }
                    }}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                  />
                  <span>{prod}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 mt-6 flex justify-end gap-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              className="border-slate-200 hover:bg-slate-50 text-slate-700"
            >
              Annuler
            </Button>
            <Button 
              type="submit" 
              variant="primary"
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Enregistrer les modifications
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
