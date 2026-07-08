'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Search,
  Bell,
  X,
  ShieldAlert,
  FileText,
  CheckCircle2
} from 'lucide-react';
import NavigationLayout from '@/components/layout/NavigationLayout';
import { Toast } from '@/components/Toast';

interface ChatMessage {
  id: string;
  sender: string;
  preview: string;
  time: string;
  unread: boolean;
  online: boolean;
  initials: string;
  image: string;
}

export default function MessagesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'Chats' | 'Notifications'>('Chats');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Chat message dataset
  const [chats, setChats] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'Dr. Elias Thorne',
      preview: 'Les résultats d\'analyses pour le lot HepB sont joints ci-dessous. Merci de les examiner...',
      time: '14:20',
      unread: true,
      online: true,
      initials: 'ET',
      image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150'
    },
    {
      id: '2',
      sender: 'Sarah Jenkins (Lab-X)',
      preview: 'Mise à jour de l\'inventaire confirmée pour la Zone 4.',
      time: '09:15',
      unread: false,
      online: false,
      initials: 'SJ',
      image: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150'
    },
    {
      id: '3',
      sender: 'Équipe Logistique',
      preview: 'PDF: Renseignements_Itineraires_Hebdo_V2.pdf',
      time: 'Hier',
      unread: false,
      online: false,
      initials: 'EL',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'
    }
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const handleOpenChat = (sender: string, id: string) => {
    // Mark as read
    setChats(prev => prev.map(c => c.id === id ? { ...c, unread: false } : c));
    router.push(`/messages/chat?id=${id}`);
  };

  const filteredChats = chats.filter(chat => 
    chat.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <NavigationLayout>
      {/* Main Content Area */}
      <div className="flex-1 max-w-5xl mx-auto w-full px-4 md:px-6 py-4 md:py-6 space-y-6">
        {/* Mobile top bar */}
        <header className="flex justify-between items-center py-2 bg-transparent select-none md:hidden">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-extrabold text-blue-700">Messages</h1>
          </div>
          <div className="flex items-center gap-3">
            {/* Bell Icon Notification Indicator */}
            <button 
              onClick={() => showToast("Vous avez 3 notifications non lues")}
              className="relative p-1.5 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors border-none bg-transparent cursor-pointer"
            >
              <Bell className="h-5.5 w-5.5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>
            
            <div className="h-9 w-9 rounded-full border border-slate-200 overflow-hidden bg-slate-100 shadow-xs">
              <img 
                src="https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150" 
                alt="Avatar" 
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </header>

        {/* Desktop Header */}
        <header className="hidden md:flex justify-between items-center py-2 border-b border-slate-200 select-none">
          <h1 className="text-2xl font-extrabold text-blue-700">Centre de Messagerie</h1>
          <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-bold">
            {chats.filter(c => c.unread).length} non lu(s)
          </span>
        </header>

        {/* Tab Switcher */}
        <div className="bg-[#E4E8EE]/40 p-1.5 rounded-2xl flex gap-1 select-none lg:hidden">
          <button
            onClick={() => setActiveTab('Chats')}
            className={`flex-1 py-3 text-center text-xs font-bold rounded-xl transition-all cursor-pointer border-none flex items-center justify-center gap-1.5 ${
              activeTab === 'Chats' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Discussions
          </button>
          <button
            onClick={() => setActiveTab('Notifications')}
            className={`flex-1 py-3 text-center text-xs font-bold rounded-xl transition-all cursor-pointer border-none flex items-center justify-center gap-1.5 ${
              activeTab === 'Notifications' 
                ? 'bg-blue-600 text-white shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Notifications
            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
              activeTab === 'Notifications' ? 'bg-white text-blue-600' : 'bg-rose-500 text-white'
            }`}>
              3
            </span>
          </button>
        </div>

        {/* Responsive Grid Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: Search & Chat items */}
          <div className={`space-y-4 lg:col-span-7 ${activeTab === 'Chats' ? 'block' : 'hidden lg:block'}`}>
            {/* Search Bar Input */}
            <div className="relative flex items-center">
              <Search className="absolute left-4 text-slate-400 h-5 w-5 pointer-events-none" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher des discussions..."
                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 shadow-[0_2px_8px_rgba(0,0,0,0.01)] transition-all text-slate-800"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 border-none bg-transparent cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Conversation list */}
            <div className="space-y-3">
              {filteredChats.map((chat) => (
                <button 
                  key={chat.id}
                  type="button"
                  onClick={() => handleOpenChat(chat.sender, chat.id)}
                  className={`w-full flex items-center justify-between p-4 bg-white border border-slate-100 shadow-[0_2px_12px_rgba(0,0,0,0.01)] rounded-2xl hover:bg-slate-55/80 transition-all cursor-pointer text-left relative group ${
                    chat.unread ? 'border-l-4 border-l-blue-600 pl-3' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Avatar with relative online badge status */}
                    <div className="relative shrink-0">
                      <div className="h-12 w-12 rounded-full overflow-hidden bg-slate-100 border border-slate-200">
                        <img src={chat.image} alt={chat.sender} className="w-full h-full object-cover" />
                      </div>
                      <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white shadow-xs ${
                        chat.online ? 'bg-emerald-500' : 'bg-slate-350'
                      }`} />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-slate-900 text-sm">{chat.sender}</h4>
                        {chat.unread && <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />}
                      </div>
                      <p className="text-xs font-semibold text-slate-500 line-clamp-1 leading-relaxed pr-6">
                        {chat.preview}
                      </p>
                    </div>
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 shrink-0 select-none">
                    {chat.time}
                  </div>
                </button>
              ))}

              {filteredChats.length === 0 && (
                <div className="text-center py-10 bg-white border border-dashed border-slate-200 rounded-2xl space-y-2">
                  <p className="font-bold text-slate-600 text-xs">Aucune discussion trouvée</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: System Alerts & Notifications */}
          <div className={`space-y-4 lg:col-span-5 ${activeTab === 'Notifications' ? 'block' : 'hidden lg:block'}`}>
            <h3 className="hidden lg:block text-xs font-extrabold text-slate-400 uppercase tracking-widest pb-1 select-none">
              Alertes & Notifications
            </h3>

            {/* Interactive Alert Card */}
            <div className="bg-blue-50/50 border border-blue-100 rounded-3xl p-5 shadow-sm space-y-4 flex flex-col justify-between">
              <div className="flex gap-4">
                <div className="h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-500/20">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-black text-blue-800 text-sm leading-none">Alerte Nouvelle Mission</h4>
                  <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                    Demande urgente de livraison d\'insuline pour le centre médical St. Jude. Veuillez confirmer votre itinéraire.
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => showToast("Affichage des détails de la mission...")}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl py-3 text-xs transition-colors cursor-pointer text-center active:scale-95 shadow-md shadow-blue-500/10"
              >
                VOIR LA MISSION
              </button>
            </div>

            {/* System Status Card */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.015)] flex gap-4">
              <div className="h-10 w-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5 text-white" />
              </div>
              <div className="space-y-1">
                <h4 className="font-black text-emerald-800 text-sm leading-none">Certification Renouvelée</h4>
                <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                  Votre certification de conformité aux Bonnes Pratiques de Fabrication (BPF) a été vérifiée pour les 12 prochains mois.
                </p>
              </div>
            </div>

            {/* Simulated System Update Notification */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.015)] flex gap-4">
              <div className="h-10 w-10 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-black text-indigo-800 text-sm leading-none">Nouveau Rapport Hebdomadaire</h4>
                <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                  Le rapport d\'échantillonnage de la région Nord a été publié par l\'administration.
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Reusable Toast */}
      {toastMessage && (
        <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      )}
    </NavigationLayout>
  );
}
