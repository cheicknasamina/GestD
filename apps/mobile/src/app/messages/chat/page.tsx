'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  ArrowLeft,
  Send,
  MoreVertical,
  Check,
  CheckCheck,
  Phone,
  Video
} from 'lucide-react';
import NavigationLayout from '@/components/layout/NavigationLayout';

interface Message {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
  status?: 'sent' | 'delivered' | 'read';
}

const mockConversations: Record<string, { senderName: string; avatar: string; online: boolean; messages: Message[] }> = {
  '1': {
    senderName: 'Dr. Elias Thorne',
    avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150',
    online: true,
    messages: [
      { id: 'm1', sender: 'them', text: 'Bonjour Marcus, as-tu reçu les échantillons pour le lot HepB ?', time: '14:15' },
      { id: 'm2', sender: 'me', text: 'Bonjour Dr. Thorne, oui, bien reçus ce matin.', time: '14:18', status: 'read' },
      { id: 'm3', sender: 'them', text: 'Excellent. Les résultats d\'analyses pour le lot HepB sont joints ci-dessous. Merci de les examiner.', time: '14:20' }
    ]
  },
  '2': {
    senderName: 'Sarah Jenkins (Lab-X)',
    avatar: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=150',
    online: false,
    messages: [
      { id: 'm1', sender: 'me', text: 'Bonjour Sarah, as-tu finalisé l\'audit de stock ?', time: '09:05', status: 'read' },
      { id: 'm2', sender: 'them', text: 'Mise à jour de l\'inventaire confirmée pour la Zone 4.', time: '09:15' }
    ]
  },
  '3': {
    senderName: 'Équipe Logistique',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
    online: false,
    messages: [
      { id: 'm1', sender: 'them', text: 'Bonjour à tous, voici la feuille de route pour cette semaine.', time: 'Hier' },
      { id: 'm2', sender: 'them', text: 'PDF: Renseignements_Itineraires_Hebdo_V2.pdf', time: 'Hier' }
    ]
  }
};

const defaultReplies = [
  "D'accord, je regarde ça rapidement.",
  "Merci pour l'information !",
  "Parfait, on fait comme ça.",
  "Je vous recontacte dès que j'ai du nouveau.",
  "Entendu, merci Marcus."
];

function ChatContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const chatId = searchParams.get('id') || '1';

  const chatInfo = mockConversations[chatId] || mockConversations['1'];
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize messages list
  useEffect(() => {
    if (chatInfo) {
      setMessages(chatInfo.messages);
    }
  }, [chatId]);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'me',
      text: inputText.trim(),
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      status: 'sent'
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');

    // Simulate message delivery status updates
    setTimeout(() => {
      setMessages(prev => 
        prev.map(m => m.id === userMessage.id ? { ...m, status: 'delivered' } : m)
      );
    }, 1000);

    setTimeout(() => {
      setMessages(prev => 
        prev.map(m => m.id === userMessage.id ? { ...m, status: 'read' } : m)
      );
    }, 2000);

    // Simulate typing and auto-reply
    setTimeout(() => {
      setIsTyping(true);
    }, 2500);

    setTimeout(() => {
      setIsTyping(false);
      const randomReply = defaultReplies[Math.floor(Math.random() * defaultReplies.length)];
      const replyMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'them',
        text: randomReply,
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, replyMessage]);
    }, 4500);
  };

  return (
    <NavigationLayout>
      <div className="flex flex-col h-[100vh] bg-slate-50 relative">
        {/* Chat Header */}
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10 shadow-xs select-none">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => router.push('/messages')}
              className="p-1 hover:bg-slate-100 rounded-xl text-blue-600 transition-colors border-none bg-transparent cursor-pointer flex items-center justify-center"
            >
              <ArrowLeft className="h-6 w-6" />
            </button>
            
            {/* Avatar & Info */}
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="h-10.5 w-10.5 rounded-full overflow-hidden bg-slate-100 border border-slate-200">
                  <img src={chatInfo.avatar} alt={chatInfo.senderName} className="h-full w-full object-cover" />
                </div>
                {chatInfo.online && (
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-white shadow-sm" />
                )}
              </div>
              <div className="text-left">
                <h4 className="font-extrabold text-slate-900 text-sm leading-tight">{chatInfo.senderName}</h4>
                <span className="text-[10px] text-slate-400 font-semibold block">
                  {chatInfo.online ? 'En ligne' : 'Hors-ligne'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="flex items-center gap-2 text-slate-400">
            <button className="p-2 hover:bg-slate-50 hover:text-slate-655 rounded-xl transition-colors border-none bg-transparent cursor-pointer flex items-center justify-center">
              <Phone className="h-4.5 w-4.5" />
            </button>
            <button className="p-2 hover:bg-slate-50 hover:text-slate-655 rounded-xl transition-colors border-none bg-transparent cursor-pointer flex items-center justify-center">
              <Video className="h-4.5 w-4.5" />
            </button>
            <button className="p-2 hover:bg-slate-50 hover:text-slate-655 rounded-xl transition-colors border-none bg-transparent cursor-pointer flex items-center justify-center">
              <MoreVertical className="h-4.5 w-4.5" />
            </button>
          </div>
        </header>

        {/* Message Feed Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((message) => {
            const isMe = message.sender === 'me';
            return (
              <div key={message.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-xs ${
                  isMe 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                }`}>
                  <p className="leading-relaxed">{message.text}</p>
                  <div className={`flex items-center justify-end gap-1 text-[9px] mt-1.5 font-bold ${
                    isMe ? 'text-blue-100' : 'text-slate-455'
                  }`}>
                    <span>{message.time}</span>
                    {isMe && (
                      <span className="flex items-center">
                        {message.status === 'sent' && <Check className="h-3 w-3" />}
                        {message.status === 'delivered' && <CheckCheck className="h-3 w-3 text-blue-200" />}
                        {message.status === 'read' && <CheckCheck className="h-3 w-3 text-emerald-300" />}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start animate-fade-in">
              <div className="bg-white text-slate-800 border border-slate-100 rounded-2xl rounded-tl-none px-4 py-3.5 flex items-center gap-1 shadow-xs">
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form 
          onSubmit={handleSend}
          className="bg-white border-t border-slate-200 px-4 py-3 flex items-center gap-3 sticky bottom-0 z-10"
        >
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Écrire un message..."
            className="flex-grow rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 bg-slate-50 transition-all text-slate-800"
          />
          <button 
            type="submit"
            disabled={!inputText.trim()}
            className="h-10.5 w-10.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center cursor-pointer transition-colors active:scale-95 border-none disabled:opacity-40 disabled:pointer-events-none shadow-md shadow-blue-500/20"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>
    </NavigationLayout>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#F8F9FB] flex items-center justify-center text-slate-400 font-sans">
        <div className="text-center space-y-2">
          <svg className="animate-spin h-8 w-8 text-blue-600 mx-auto" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-sm font-semibold">Chargement de la discussion...</p>
        </div>
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}
