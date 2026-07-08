'use client';

import React, { useState } from 'react';
import { Button } from '@gestd/ui';
import { X, Send } from 'lucide-react';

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

interface ResponseRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: SupportRequest | null;
  advisorName: string;
  onSubmit: (answerText: string) => void;
}

export default function ResponseRequestModal({
  isOpen,
  onClose,
  request,
  advisorName,
  onSubmit
}: ResponseRequestModalProps) {
  const [replyText, setReplyText] = useState('');

  if (!isOpen || !request) return null;

  const handleSubmitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    onSubmit(replyText.trim());
    setReplyText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Avis Médical / Scientifique</h3>
            <span className="text-xs font-semibold text-slate-400">Réf : {request.id}</span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-black text-slate-750">{request.repName} (Délégué)</span>
              <span className="text-[10px] font-bold text-slate-400">{request.dateStr}</span>
            </div>
            <div className="text-[11px] font-extrabold text-blue-650 bg-blue-50 px-2 py-0.5 rounded-lg inline-block">
              Produit : {request.productName}
            </div>
            <p className="text-xs font-semibold text-slate-600 leading-relaxed italic">
              &ldquo;{request.question}&rdquo;
            </p>
          </div>

          <form onSubmit={handleSubmitSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Rédiger la réponse scientifique (par {advisorName})
              </label>
              <textarea
                required
                rows={4}
                placeholder="Saisissez les informations scientifiques ou la posologie validée..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-805 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
              />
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
                className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5"
              >
                <Send className="h-4 w-4" />
                Envoyer au délégué
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
