'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Card, Button, Input } from '@gestd/ui';
import { 
  Search, 
  Send, 
  Bell, 
  ShieldAlert, 
  FileText, 
  CheckCircle2, 
  User, 
  Volume2, 
  Users, 
  Check, 
  X, 
  AlertTriangle,
  Megaphone,
  Mail
} from 'lucide-react';

interface Chat {
  id: string;
  repName: string;
  repRole: string;
  avatar?: string;
  online: boolean;
  unreadCount: number;
  lastMessage: string;
  lastMessageTime: string;
  messages: {
    id: string;
    sender: 'admin' | 'rep';
    text: string;
    time: string;
  }[];
}

interface SystemNotification {
  id: string;
  type: 'gps_alert' | 'visit_pending' | 'report_submitted';
  title: string;
  description: string;
  time: string;
  repName: string;
  read: boolean;
}

const INITIAL_CHATS: Chat[] = [
  {
    id: '1',
    repName: 'Sarah Jenkins',
    repRole: 'Déléguée (Zone NE-1)',
    avatar: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150',
    online: true,
    unreadCount: 2,
    lastMessage: 'Bonjour, j\'ai fini la visite du cabinet AYA, le rapport est soumis avec ma position GPS.',
    lastMessageTime: '13:42',
    messages: [
      { id: '1-1', sender: 'admin', text: 'Bonjour Sarah, as-tu pu déposer les échantillons pédiatriques ?', time: '13:30' },
      { id: '1-2', sender: 'rep', text: 'Oui, 10 kits de démonstration pédiatriques déposés.', time: '13:35' },
      { id: '1-3', sender: 'rep', text: 'Bonjour, j\'ai fini la visite du cabinet AYA, le rapport est soumis avec ma position GPS.', time: '13:42' }
    ]
  },
  {
    id: '2',
    repName: 'Michael Chen',
    repRole: 'Délégué (Zone SW-3)',
    avatar: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=150',
    online: true,
    unreadCount: 0,
    lastMessage: 'D\'accord, je m\'occupe de la pharmacie Centrale à 15h.',
    lastMessageTime: '10:15',
    messages: [
      { id: '2-1', sender: 'admin', text: 'Bonjour Michael, n\'oublie pas d\'enregistrer la signature du pharmacien.', time: '10:05' },
      { id: '2-2', sender: 'rep', text: 'D\'accord, je m\'occupe de la pharmacie Centrale à 15h.', time: '10:15' }
    ]
  },
  {
    id: '3',
    repName: 'David Meunier',
    repRole: 'Délégué (Zone SE-2)',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    online: false,
    unreadCount: 0,
    lastMessage: 'La déviation était due à des travaux sur la route, je me suis garé plus loin.',
    lastMessageTime: 'Hier',
    messages: [
      { id: '3-1', sender: 'admin', text: 'Attention, nous voyons un écart GPS de 1.6km sur votre rapport de visite du cabinet Bernard.', time: 'Hier 16:30' },
      { id: '3-2', sender: 'rep', text: 'La déviation était due à des travaux sur la route, je me suis garé plus loin.', time: 'Hier 16:45' }
    ]
  }
];

const INITIAL_NOTIFICATIONS: SystemNotification[] = [
  {
    id: 'n1',
    type: 'gps_alert',
    title: 'Alerte Déviation GPS',
    description: 'Le délégué Robert Martin s\'est enregistré à 1.6km de la clinique Bernard.',
    time: 'Il y a 10 min',
    repName: 'Robert Martin',
    read: false
  },
  {
    id: 'n2',
    type: 'visit_pending',
    title: 'Rapport en Attente de Contrôle',
    description: 'Sarah Jenkins a soumis un rapport multi-contact pour le Centre Médical AYA.',
    time: 'Il y a 25 min',
    repName: 'Sarah Jenkins',
    read: false
  },
  {
    id: 'n3',
    type: 'report_submitted',
    title: 'Rapport Validé Automatiquement',
    description: 'Jean Dupont a validé son itinéraire à la Clinique du Parc (Conformité GPS: 7m).',
    time: 'Il y a 1 heure',
    repName: 'Jean Dupont',
    read: true
  }
];

export default function AdminMessagesPage() {
  const [chats, setChats] = useState<Chat[]>(INITIAL_CHATS);
  const [notifications, setNotifications] = useState<SystemNotification[]>(INITIAL_NOTIFICATIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'chats' | 'notifications'>('chats');
  
  // Selection
  const [selectedChatId, setSelectedChatId] = useState<string>('1');
  const [inputText, setInputText] = useState('');

  // Broadcasting State
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastTarget, setBroadcastTarget] = useState('all');
  const [broadcastCategory, setBroadcastCategory] = useState<'info' | 'warning' | 'urgent'>('info');

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);

  const selectedChat = useMemo(() => {
    return chats.find(c => c.id === selectedChatId) || chats[0] || null;
  }, [chats, selectedChatId]);

  // Scroll to bottom when message arrives
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.messages]);

  const filteredChats = useMemo(() => {
    return chats.filter(chat => 
      chat.repName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [chats, searchQuery]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedChat) return;

    const newMessage = {
      id: `${selectedChat.id}-${selectedChat.messages.length + 1}`,
      sender: 'admin' as const,
      text: inputText.trim(),
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    };

    setChats(prevChats => prevChats.map(c => {
      if (c.id === selectedChat.id) {
        return {
          ...c,
          lastMessage: newMessage.text,
          lastMessageTime: newMessage.time,
          messages: [...c.messages, newMessage]
        };
      }
      return c;
    }));

    setInputText('');

    // Simulate reply after 1.5 seconds
    setTimeout(() => {
      const replies = [
        "Bien reçu, je note.",
        "Merci pour l'information, je m'en occupe de suite.",
        "D'accord, je ferai la mise à jour lors de ma prochaine synchronisation."
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];

      const repReply = {
        id: `${selectedChat.id}-${selectedChat.messages.length + 2}`,
        sender: 'rep' as const,
        text: randomReply,
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      };

      setChats(prevChats => prevChats.map(c => {
        if (c.id === selectedChat.id) {
          return {
            ...c,
            lastMessage: repReply.text,
            lastMessageTime: repReply.time,
            messages: [...c.messages, repReply]
          };
        }
        return c;
      }));
    }, 1500);
  };

  const handleMarkAsRead = (chatId: string) => {
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, unreadCount: 0 } : c));
  };

  const handleSelectChat = (chatId: string) => {
    setSelectedChatId(chatId);
    handleMarkAsRead(chatId);
  };

  const handleNotificationAction = (notificationId: string, repName: string, action: 'validate' | 'contact') => {
    if (action === 'validate') {
      setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
      setToastMessage(`Rapport de ${repName} validé avec succès !`);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } else {
      // Find chat or open discussion
      const existingChat = chats.find(c => c.repName === repName);
      if (existingChat) {
        setSelectedChatId(existingChat.id);
        setActiveTab('chats');
      } else {
        // Create quick simulation
        setToastMessage(`Ouverture de la discussion avec ${repName}...`);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 2000);
      }
    }
  };

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;

    setToastMessage(`Message de diffusion envoyé à la cible : ${broadcastTarget === 'all' ? 'Tous les délégués' : 'Secteur spécifié'}`);
    setShowToast(true);
    setShowBroadcastModal(false);
    setBroadcastMessage('');
    setTimeout(() => setShowToast(false), 3000);
  };

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;
  const unreadChatsCount = chats.reduce((acc, c) => acc + c.unreadCount, 0);

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-blue-700 font-sans flex items-center gap-3">
            <Mail className="h-8 w-8 text-blue-600" />
            Messagerie & Notifications
          </h2>
          <p className="text-slate-400 text-[13px] font-bold uppercase tracking-wider mt-0.5">
            Centre de communication avec les délégués médicaux
          </p>
        </div>
        <div>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={() => setShowBroadcastModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Megaphone className="h-4.5 w-4.5" />
            Diffuser un Message
          </Button>
        </div>
      </div>

      {/* Navigation tabs for Messages and Alerts */}
      <div className="flex gap-4 border-b border-slate-200 pb-1">
        <button
          onClick={() => setActiveTab('chats')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer bg-transparent border-none px-2 flex items-center gap-2 ${
            activeTab === 'chats' 
              ? 'border-blue-600 text-blue-600' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Discussions avec délégués
          {unreadChatsCount > 0 && (
            <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shrink-0">
              {unreadChatsCount}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer bg-transparent border-none px-2 flex items-center gap-2 ${
            activeTab === 'notifications' 
              ? 'border-blue-600 text-blue-600' 
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          Alertes de conformité & rapports
          {unreadNotificationsCount > 0 && (
            <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shrink-0">
              {unreadNotificationsCount}
            </span>
          )}
        </button>
      </div>

      {/* Main Area */}
      {activeTab === 'chats' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[600px] items-stretch">
          
          {/* Discussions side list (4 cols) */}
          <Card className="lg:col-span-4 bg-white border border-slate-100 shadow-sm flex flex-col p-4 overflow-hidden h-full">
            <div className="relative mb-4 flex items-center shrink-0">
              <Search className="absolute left-3.5 text-slate-400 h-4.5 w-4.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Rechercher un délégué..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-[13.5px] font-semibold text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {filteredChats.length > 0 ? (
                filteredChats.map(chat => {
                  const isSelected = chat.id === selectedChatId;
                  return (
                    <button
                      key={chat.id}
                      onClick={() => handleSelectChat(chat.id)}
                      className={`w-full flex items-start gap-3 p-3 rounded-2xl transition-all cursor-pointer border-none text-left ${
                        isSelected 
                          ? 'bg-blue-50/70 border border-blue-100' 
                          : 'bg-transparent hover:bg-slate-50 border border-transparent'
                      }`}
                    >
                      <div className="relative shrink-0 mt-0.5">
                        <div className="h-10 w-10 rounded-full overflow-hidden bg-slate-150 border border-slate-200 flex items-center justify-center font-bold text-slate-500 text-sm">
                          {chat.avatar ? (
                            <img src={chat.avatar} alt={chat.repName} className="h-full w-full object-cover" />
                          ) : (
                            <span>{chat.repName.split(' ').map(n => n[0]).join('')}</span>
                          )}
                        </div>
                        <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-white shadow-xs ${
                          chat.online ? 'bg-emerald-500' : 'bg-slate-300'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="block text-[13px] font-black text-slate-800 truncate">{chat.repName}</span>
                          <span className="text-[10px] font-semibold text-slate-400 shrink-0">{chat.lastMessageTime}</span>
                        </div>
                        <p className="text-[11.5px] font-medium text-slate-500 line-clamp-1 mt-0.5">
                          {chat.lastMessage}
                        </p>
                      </div>
                      {chat.unreadCount > 0 && (
                        <span className="h-4.5 min-w-4.5 px-1 bg-blue-600 text-white rounded-full flex items-center justify-center text-[9px] font-black shrink-0 self-center">
                          {chat.unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })
              ) : (
                <div className="text-center py-10 text-xs text-slate-400 italic">
                  Aucune conversation trouvée.
                </div>
              )}
            </div>
          </Card>

          {/* Active Chat view (8 cols) */}
          <Card className="lg:col-span-8 bg-white border border-slate-100 shadow-sm flex flex-col justify-between overflow-hidden h-full">
            {selectedChat ? (
              <>
                {/* Header */}
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/20 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="h-10 w-10 rounded-full overflow-hidden bg-slate-150 border border-slate-200 flex items-center justify-center font-bold text-slate-500 text-sm">
                        {selectedChat.avatar ? (
                          <img src={selectedChat.avatar} alt={selectedChat.repName} className="h-full w-full object-cover" />
                        ) : (
                          <span>{selectedChat.repName.split(' ').map(n => n[0]).join('')}</span>
                        )}
                      </div>
                      <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border border-white shadow-xs ${
                        selectedChat.online ? 'bg-emerald-500' : 'bg-slate-300'
                      }`} />
                    </div>
                    <div>
                      <h4 className="text-[13.5px] font-black text-slate-800 leading-none">{selectedChat.repName}</h4>
                      <span className="text-[10.5px] font-bold text-slate-400 mt-1 block">{selectedChat.repRole}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    selectedChat.online ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}>
                    {selectedChat.online ? 'En ligne' : 'Hors ligne'}
                  </span>
                </div>

                {/* Messages Body */}
                <div className="flex-1 overflow-y-auto p-5 bg-slate-50/20 space-y-4">
                  {selectedChat.messages.map(msg => {
                    const isAdmin = msg.sender === 'admin';
                    return (
                      <div 
                        key={msg.id}
                        className={`flex flex-col max-w-[75%] ${isAdmin ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                      >
                        <div className={`p-3.5 rounded-2xl text-[12.5px] font-medium leading-relaxed ${
                          isAdmin 
                            ? 'bg-blue-600 text-white rounded-tr-none' 
                            : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none shadow-xs'
                        }`}>
                          {msg.text}
                        </div>
                        <span className="text-[9.5px] font-bold text-slate-400 mt-1 select-none">
                          {msg.time}
                        </span>
                      </div>
                    );
                  })}
                  <div ref={chatEndRef} />
                </div>

                {/* Input area */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 flex items-center gap-3 bg-white shrink-0">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Écrire votre message..."
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-100 focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600 rounded-xl text-sm placeholder:text-slate-400 focus:outline-none transition-all text-slate-800"
                  />
                  <button
                    type="submit"
                    className="h-10 w-10 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center justify-center border-none shadow-sm cursor-pointer active:scale-95 transition-transform"
                  >
                    <Send className="h-4.5 w-4.5" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 italic">
                Sélectionnez une discussion pour démarrer.
              </div>
            )}
          </Card>

        </div>
      ) : (
        /* Alerts & Notifications Area */
        <div className="space-y-4 max-w-4xl">
          {notifications.map(notif => {
            const isUnread = !notif.read;
            return (
              <Card 
                key={notif.id}
                className={`p-5 bg-white border border-slate-100 rounded-3xl shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden ${
                  isUnread ? 'border-l-4 border-l-blue-600 pl-4' : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
                    notif.type === 'gps_alert' 
                      ? 'bg-rose-50 text-rose-600' 
                      : notif.type === 'visit_pending'
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-emerald-50 text-emerald-600'
                  }`}>
                    {notif.type === 'gps_alert' ? (
                      <AlertTriangle className="h-5 w-5" />
                    ) : notif.type === 'visit_pending' ? (
                      <FileText className="h-5 w-5" />
                    ) : (
                      <CheckCircle2 className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-[13.5px] font-black text-slate-800">{notif.title}</h4>
                      <span className="text-[10px] font-bold text-slate-400">{notif.time}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-500 mt-1 leading-relaxed">{notif.description}</p>
                    <span className="text-[10.5px] font-extrabold text-blue-650 bg-blue-50 px-2 py-0.5 rounded-lg inline-block mt-1.5">
                      Délégué : {notif.repName}
                    </span>
                  </div>
                </div>

                {/* Actions row */}
                <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
                  {notif.type === 'visit_pending' && isUnread && (
                    <button
                      onClick={() => handleNotificationAction(notif.id, notif.repName, 'validate')}
                      className="px-3.5 py-1.5 text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors border-none cursor-pointer"
                    >
                      Valider le rapport
                    </button>
                  )}
                  {notif.type === 'gps_alert' && isUnread && (
                    <button
                      onClick={() => handleNotificationAction(notif.id, notif.repName, 'contact')}
                      className="px-3.5 py-1.5 text-xs font-extrabold text-white bg-blue-650 hover:bg-blue-700 rounded-xl transition-colors border-none cursor-pointer"
                    >
                      Ouvrir Discussion
                    </button>
                  )}
                  {isUnread && notif.type === 'report_submitted' && (
                    <button
                      onClick={() => setNotifications(notifications.map(n => n.id === notif.id ? { ...n, read: true } : n))}
                      className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                      title="Marquer comme lu"
                    >
                      <Check className="h-4.5 w-4.5" />
                    </button>
                  )}
                  {!isUnread && (
                    <span className="text-[11px] font-bold text-slate-400 italic">Traité</span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Broadcast Message Modal */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-7 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <h3 className="text-lg font-bold text-slate-800">Diffuser un Message Général</h3>
              <button 
                onClick={() => setShowBroadcastModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors border-none bg-transparent cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleBroadcastSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Cible de diffusion</label>
                  <select
                    value={broadcastTarget}
                    onChange={(e) => setBroadcastTarget(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="all">Tous les délégués</option>
                    <option value="NE-1">Secteur Nord-Est (NE-1)</option>
                    <option value="SW-3">Secteur Sud-Ouest (SW-3)</option>
                    <option value="CE-1">Secteur Centre (CE-1)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Catégorie d'urgence</label>
                  <select
                    value={broadcastCategory}
                    onChange={(e) => setBroadcastCategory(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="info">Information (Standard)</option>
                    <option value="warning">Attention (Importante)</option>
                    <option value="urgent">Urgence (Critique)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Message de diffusion</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Écrivez le message de diffusion à envoyer aux délégués..."
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-805 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                />
              </div>

              <div className="border-t border-slate-100 pt-5 mt-6 flex justify-end gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowBroadcastModal(false)}
                  className="border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  Annuler
                </Button>
                <Button 
                  type="submit" 
                  variant="primary"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Diffuser le message
                </Button>
              </div>
            </form>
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
