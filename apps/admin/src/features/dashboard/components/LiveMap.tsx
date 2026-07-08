'use client';

import React from 'react';
import { Card } from '@gestd/ui';
import { Maximize2, RotateCw } from 'lucide-react';

export default function LiveMap() {
  return (
    <Card className="bg-white border border-slate-100 flex flex-col h-full overflow-hidden hover:shadow-xl hover:shadow-slate-100/50 transition-all duration-300">
      {/* Map Header */}
      <div className="p-5 border-b border-slate-50 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[14px] font-bold text-slate-800">
            Carte des Délégués en Direct
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors">
            <Maximize2 className="h-4 w-4" />
          </button>
          <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors">
            <RotateCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Map Content Viewport */}
      <div className="flex-1 relative bg-sky-50 overflow-hidden min-h-[360px]">
        <svg
          className="absolute inset-0 w-full h-full select-none"
          viewBox="0 0 600 400"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* New Jersey Landmass */}
          <path d="M -50 -50 L 190 -50 L 170 50 L 210 110 L 230 160 L 220 220 L 250 250 L 285 300 L 260 450 L -50 450 Z" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" />
          {/* Manhattan Island */}
          <path d="M 230 -50 L 310 -50 L 415 150 L 375 250 L 350 280 L 325 295 L 310 290 L 285 240 L 225 100 Z" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
          {/* Brooklyn & Queens */}
          <path d="M 370 295 C 380 280, 400 270, 420 270 L 650 270 L 650 450 L 300 450 L 335 340 Z" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" />
          {/* Bronx */}
          <path d="M 350 -50 L 650 -50 L 650 240 L 430 240 L 370 -10 Z" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" />
          {/* Central Park */}
          <rect x="290" y="30" width="40" height="100" transform="rotate(22 310 80)" fill="#f0fdf4" stroke="#dcfce7" strokeWidth="1" rx="2" />

          {/* Street grid — Manhattan */}
          <line x1="260" y1="20" x2="310" y2="140" stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="280" y1="10" x2="330" y2="130" stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="300" y1="0"  x2="350" y2="120" stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="240" y1="60" x2="320" y2="30"  stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="260" y1="100" x2="340" y2="70" stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="280" y1="140" x2="360" y2="110" stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="300" y1="180" x2="380" y2="150" stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="320" y1="220" x2="400" y2="190" stroke="#f1f5f9" strokeWidth="1.5" />
          {/* Brooklyn streets */}
          <line x1="400" y1="310" x2="520" y2="310" stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="420" y1="340" x2="540" y2="340" stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="440" y1="370" x2="560" y2="370" stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="420" y1="290" x2="420" y2="410" stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="460" y1="290" x2="460" y2="410" stroke="#f1f5f9" strokeWidth="1.5" />
          <line x1="500" y1="290" x2="500" y2="410" stroke="#f1f5f9" strokeWidth="1.5" />

          {/* Bridges */}
          <line x1="175" y1="20" x2="250" y2="20" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="3 2" />
          <path d="M 180 150 Q 230 150 280 155" fill="none" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M 210 230 Q 255 240 300 245" fill="none" stroke="#e2e8f0" strokeWidth="2" strokeDasharray="4 4" />
          <line x1="328" y1="290" x2="385" y2="315" stroke="#cbd5e1" strokeWidth="3" />
          <line x1="338" y1="282" x2="395" y2="305" stroke="#cbd5e1" strokeWidth="2.5" />
          <line x1="365" y1="250" x2="420" y2="275" stroke="#cbd5e1" strokeWidth="2.5" />

          {/* Labels */}
          <text x="180" y="200" fill="#94a3b8" fontSize="10" fontWeight="bold" letterSpacing="2" transform="rotate(-65 180 200)">HUDSON RIVER</text>
          <text x="390" y="240" fill="#94a3b8" fontSize="10" fontWeight="bold" letterSpacing="2" transform="rotate(45 390 240)">EAST RIVER</text>
          <text x="70"  y="80"  fill="#cbd5e1" fontSize="14" fontWeight="800" letterSpacing="1">NEW JERSEY</text>
          <text x="315" y="160" fill="#94a3b8" fontSize="14" fontWeight="800" letterSpacing="1.5">MANHATTAN</text>
          <text x="470" y="360" fill="#cbd5e1" fontSize="14" fontWeight="800" letterSpacing="1">BROOKLYN</text>
          <text x="120" y="270" fill="#94a3b8" fontSize="9"  fontWeight="bold">Jersey City</text>
          <text x="145" y="145" fill="#94a3b8" fontSize="9"  fontWeight="bold">Hoboken</text>
          <text x="210" y="325" fill="#94a3b8" fontSize="9"  fontWeight="bold">Statue de la Liberté</text>

          {/* Délégués actifs — bleu */}
          <g><circle cx="280" cy="110" r="12" fill="#3b82f6" fillOpacity="0.25" className="animate-ping" style={{ transformOrigin: '280px 110px' }} /><circle cx="280" cy="110" r="6" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" /></g>
          <g><circle cx="160" cy="120" r="12" fill="#3b82f6" fillOpacity="0.25" className="animate-ping" style={{ transformOrigin: '160px 120px' }} /><circle cx="160" cy="120" r="6" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" /></g>
          <g><circle cx="430" cy="320" r="12" fill="#3b82f6" fillOpacity="0.25" className="animate-ping" style={{ transformOrigin: '430px 320px' }} /><circle cx="430" cy="320" r="6" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" /></g>
          <g><circle cx="490" cy="350" r="12" fill="#3b82f6" fillOpacity="0.25" className="animate-ping" style={{ transformOrigin: '490px 350px' }} /><circle cx="490" cy="350" r="6" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" /></g>

          {/* En clinique — vert */}
          <g><circle cx="340" cy="170" r="12" fill="#10b981" fillOpacity="0.25" className="animate-ping" style={{ transformOrigin: '340px 170px' }} /><circle cx="340" cy="170" r="6" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" /></g>
          <g><circle cx="305" cy="235" r="12" fill="#10b981" fillOpacity="0.25" className="animate-ping" style={{ transformOrigin: '305px 235px' }} /><circle cx="305" cy="235" r="6" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" /></g>
          <g><circle cx="380" cy="80"  r="12" fill="#10b981" fillOpacity="0.25" className="animate-ping" style={{ transformOrigin: '380px 80px'  }} /><circle cx="380" cy="80"  r="6" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" /></g>

          {/* Hors ligne — gris */}
          <circle cx="215" cy="300" r="5" fill="#64748b" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="520" cy="300" r="5" fill="#64748b" stroke="#ffffff" strokeWidth="1.5" />
        </svg>

        {/* Légende */}
        <div className="absolute bottom-5 left-5 bg-white/90 backdrop-blur-md px-4 py-3 rounded-2xl border border-slate-100 shadow-lg flex flex-col gap-2 z-10">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500 inline-block shadow-sm"></span>
            <span className="text-[11px] font-bold text-slate-700">Délégués actifs (14)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 inline-block shadow-sm"></span>
            <span className="text-[11px] font-bold text-slate-700">En clinique (8)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-400 inline-block shadow-sm"></span>
            <span className="text-[11px] font-bold text-slate-700">Hors ligne (3)</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
