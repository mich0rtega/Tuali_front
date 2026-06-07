/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAppStore, RouteStop } from '../store/useAppStore';
import {
  MapPin,
  Navigation,
  Clock,
  Phone,
  CreditCard,
  DollarSign,
  PackageCheck,
  AlertTriangle,
  ArrowRight,
  Check,
  Send,
  Smartphone,
  ThumbsUp,
  X,
  Compass,
  LayoutDashboard,
  Truck,
  LogOut,
  RefreshCw,
  CupSoda,
  Droplet,
  Package,
  Lightbulb
} from 'lucide-react';

interface RouteScreenProps {
  navigation: any;
}

const getProductIcon = (imageKey: string) => {
  switch (imageKey) {
    case 'coke':
      return <CupSoda size={18} className="text-[#E71832]" />;
    case 'sprite':
      return <CupSoda size={18} className="text-emerald-500" />;
    case 'water':
      return <Droplet size={18} className="text-blue-500" />;
    case 'fanta':
      return <CupSoda size={18} className="text-orange-500" />;
    case 'grape':
      return <CupSoda size={18} className="text-purple-500" />;
    default:
      return <Package size={18} className="text-slate-400" />;
  }
};

export const RouteScreen: React.FC<RouteScreenProps> = ({ navigation }) => {
  const {
    user,
    routeStops,
    substitutions,
    inventory,
    setStopStatus,
    applySubstitution,
    updateProduct,
    logout
  } = useAppStore();

  const [selectedStopId, setSelectedStopId] = useState<number>(2); // Default to active/current stop ID
  const [showSimulator, setShowSimulator] = useState<boolean>(false);
  const [simulatedSubId, setSimulatedSubId] = useState<string | null>(null);

  // Dynamically load Tailwind CSS CDN for styling on the web
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const existingScript = document.getElementById('tailwind-cdn');
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://cdn.tailwindcss.com';
        script.id = 'tailwind-cdn';
        document.head.appendChild(script);
      }
    }
  }, []);

  const handleLogout = () => {
    logout();
  };

  const handleResetDemo = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  // Enrich route stop with static coordinates and other metadata for web design
  const enrichStop = (stop: RouteStop) => {
    const metadata: Record<number, {
      coordinates: { x: number; y: number };
      owner: string;
      phone: string;
      paymentMethod: string;
      totalAmount: number;
      eta: string;
      orderItems: Array<{
        productId: string;
        name: string;
        brand: string;
        category: string;
        image: string;
        quantityOrdered: number;
        status: 'fulfilled' | 'pending' | 'substituted' | 'unavailable';
        subId?: string;
      }>;
    }> = {
      1: {
        coordinates: { x: 18, y: 72 },
        owner: 'Don Rodolfo Gómez',
        phone: '81-1254-8976',
        paymentMethod: 'Efectivo',
        totalAmount: 2450,
        eta: '08:30 AM',
        orderItems: [
          { productId: 'PRD-101', name: 'Coca-Cola Original 500ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 50, status: 'fulfilled' },
          { productId: 'PRD-104', name: 'Sprite Limón 500ml', brand: 'Sprite', category: 'Refrescos', image: 'sprite', quantityOrdered: 20, status: 'fulfilled' },
          { productId: 'PRD-201', name: 'Ciel Purificada 1L', brand: 'Ciel', category: 'Agua', image: 'water', quantityOrdered: 30, status: 'fulfilled' }
        ]
      },
      2: {
        coordinates: { x: 38, y: 52 },
        owner: 'Sra. Juana Garza',
        phone: '81-8932-4411',
        paymentMethod: 'Crédito',
        totalAmount: 3540,
        eta: '09:45 AM',
        orderItems: [
          { productId: 'PRD-101', name: 'Coca-Cola Original 500ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 80, status: 'fulfilled' },
          { productId: 'SUB-001', name: 'Coca-Cola Light 600ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 30, status: 'pending', subId: 'SUB-001' },
          { productId: 'PRD-103', name: 'Fanta Naranja 500ml', brand: 'Fanta', category: 'Refrescos', image: 'fanta', quantityOrdered: 10, status: 'fulfilled' }
        ]
      },
      3: {
        coordinates: { x: 52, y: 32 },
        owner: 'Sr. Manuel Torres',
        phone: '81-2290-7766',
        paymentMethod: 'Efectivo',
        totalAmount: 1890,
        eta: '11:15 AM',
        orderItems: [
          { productId: 'PRD-101', name: 'Coca-Cola Original 500ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 30, status: 'pending' },
          { productId: 'SUB-002', name: 'Fanta Uva 600ml', brand: 'Fanta', category: 'Refrescos', image: 'grape', quantityOrdered: 15, status: 'pending', subId: 'SUB-002' },
          { productId: 'PRD-201', name: 'Ciel Purificada 1L', brand: 'Ciel', category: 'Agua', image: 'water', quantityOrdered: 20, status: 'pending' }
        ]
      },
      4: {
        coordinates: { x: 68, y: 64 },
        owner: 'Lic. Alberto Martínez',
        phone: '81-9876-5432',
        paymentMethod: 'Transferencia',
        totalAmount: 8900,
        eta: '12:30 PM',
        orderItems: [
          { productId: 'PRD-101', name: 'Coca-Cola Original 500ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 120, status: 'pending' },
          { productId: 'PRD-102', name: 'Coca-Cola Sin Azúcar 600ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 60, status: 'pending' },
          { productId: 'PRD-104', name: 'Sprite Limón 500ml', brand: 'Sprite', category: 'Refrescos', image: 'sprite', quantityOrdered: 40, status: 'pending' }
        ]
      },
      5: {
        coordinates: { x: 82, y: 45 },
        owner: 'Doña María de la Luz',
        phone: '81-4477-9911',
        paymentMethod: 'Efectivo',
        totalAmount: 1200,
        eta: '01:45 PM',
        orderItems: [
          { productId: 'PRD-103', name: 'Fanta Naranja 500ml', brand: 'Fanta', category: 'Refrescos', image: 'fanta', quantityOrdered: 20, status: 'pending' },
          { productId: 'PRD-201', name: 'Ciel Purificada 1L', brand: 'Ciel', category: 'Agua', image: 'water', quantityOrdered: 15, status: 'pending' }
        ]
      }
    };

    const extra = metadata[stop.id] || {
      coordinates: { x: 50, y: 50 },
      owner: 'Desconocido',
      phone: 'N/A',
      paymentMethod: 'Efectivo',
      totalAmount: 0,
      eta: 'N/A',
      orderItems: []
    };

    const orderItems = extra.orderItems.map(item => {
      if (item.subId) {
        const sub = substitutions.find(s => s.id === item.subId);
        if (sub) {
          return {
            ...item,
            status: sub.status === 'applied' ? 'substituted' as const :
                    sub.status === 'notified' ? 'pending' as const : 'pending' as const
          };
        }
      }
      return item;
    });

    return {
      ...stop,
      ...extra,
      orderItems
    };
  };

  const enrichedStops = routeStops.map(enrichStop);
  const selectedStop = enrichedStops.find(s => s.id === selectedStopId) || enrichedStops[1];

  const handleMarkDelivered = (stopId: number) => {
    setStopStatus(stopId, 'Entregado');
    const currentIndex = routeStops.findIndex(s => s.id === stopId);
    if (currentIndex !== -1 && currentIndex + 1 < routeStops.length) {
      const nextStop = routeStops[currentIndex + 1];
      setStopStatus(nextStop.id, 'En camino');
      setSelectedStopId(nextStop.id);
    }
  };

  const handleSendPrompt = (subId: string) => {
    setSimulatedSubId(subId);
    setShowSimulator(true);
  };

  const handleClientDecision = (approved: boolean) => {
    if (!simulatedSubId) return;
    
    const sub = substitutions.find(s => s.id === simulatedSubId);
    if (!sub) return;

    if (approved) {
      const bestAltId = sub.alternatives[0]?.id || 'alt-1';
      applySubstitution(simulatedSubId, bestAltId);
      
      const altProductName = sub.alternatives[0]?.name;
      const targetProduct = inventory.find(p => p.name === altProductName);
      if (targetProduct) {
        updateProduct({
          ...targetProduct,
          stockActual: Math.max(0, targetProduct.stockActual - 30)
        });
      }
    } else {
      applySubstitution(simulatedSubId, 'rejected');
    }

    setShowSimulator(false);
    setSimulatedSubId(null);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans selection:bg-[#E71832] selection:text-white">
      {/* Top Application Header Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 py-3.5 px-4 md:px-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-[#E71832] rounded-lg flex items-center justify-center text-white font-black text-lg">
            T
          </div>
          <div className="text-left">
            <h1 className="text-lg font-bold text-slate-800 leading-tight">tuali</h1>
            <p className="text-[10px] text-[#723926] font-bold uppercase tracking-widest leading-none mt-0.5">Arca Continental</p>
          </div>
        </div>

        <div id="route-indicator-badge" className="hidden sm:flex items-center gap-4 bg-slate-100 py-1.5 px-3 rounded-full border border-slate-200 text-xs text-slate-600 font-medium font-mono">
          <span>Operador: <strong className="text-slate-800 font-semibold">{user.name || 'Carlos Mendoza'}</strong></span>
          <span className="text-slate-300">|</span>
          <span>Ruta: <strong className="text-slate-800 font-semibold">{user.route || 'MTY-Norte'}</strong></span>
          <span className="text-slate-300">|</span>
          <span>Camión: <strong className="text-slate-800 font-semibold">{user.truckNumber || 'AC-4829'}</strong></span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetDemo}
            title="Reiniciar Demo (Borra Cambios)"
            className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl hover:text-red-650 cursor-pointer transition-colors text-slate-500 duration-200"
          >
            <RefreshCw size={15} />
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-2 border border-[#723926]/30 text-[#723926] hover:bg-red-50 rounded-xl text-xs font-semibold cursor-pointer transition-all active:scale-95"
          >
            <LogOut size={14} />
            <span className="hidden xs:inline">Salir</span>
          </button>
        </div>
      </header>

      {/* Main Container Grid with lateral tabs */}
      <div className="w-full max-w-7xl mx-auto flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation Sidebar panel */}
        <nav className="col-span-1 lg:col-span-3 bg-white border border-gray-100 rounded-3xl p-3.5 md:p-5 shadow-sm lg:space-y-1.5 lg:sticky lg:top-24 w-full">
          <div className="hidden lg:block text-left px-3 py-2 mb-3 border-b border-slate-50">
            <span className="text-[9px] uppercase font-mono text-slate-400 font-bold">Módulos Logísticos</span>
            <p className="text-sm font-bold text-[#723926]">Navegación Tuali</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:flex lg:flex-col gap-2 lg:gap-1.5">
            {[
              { id: 'map' as const, label: 'Mapa e Interactivo', icon: Compass, color: 'text-[#E71832] bg-[#E71832]/5 border-[#E71832]/10', action: () => {} },
              { id: 'dashboard' as const, label: 'Dashboard Operaciones', icon: LayoutDashboard, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', action: () => navigation.navigate('Inicio') },
              { id: 'inventory' as const, label: 'Inventario Camión (SKU)', icon: Truck, color: 'text-emerald-700 bg-emerald-50 border-emerald-100', action: () => navigation.navigate('Inventario') },
              { id: 'incidents' as const, label: 'Incidentes de Ruta', icon: AlertTriangle, color: 'text-amber-700 bg-amber-50 border-amber-100', action: () => navigation.navigate('Más', { screen: 'Incidentes' }) }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === 'map';
              return (
                <button
                  key={tab.id}
                  type="button"
                  id={`nav-tab-${tab.id}`}
                  onClick={tab.action}
                  className={`w-full flex items-center justify-between p-3 rounded-xl lg:rounded-2xl text-[11px] sm:text-xs font-bold transition-all select-none cursor-pointer border ${
                    isActive
                      ? `${tab.color} shadow-sm`
                      : 'text-slate-600 hover:text-slate-900 border-transparent hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center gap-2 sm:gap-3 text-left">
                    <Icon size={16} className={isActive ? '' : 'text-slate-400'} />
                    <span className="truncate">{tab.label}</span>
                  </div>
                  {isActive && (
                    <span className="hidden lg:inline-block w-2 h-2 rounded-full bg-current" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="hidden lg:block pt-6 mt-6 border-t border-slate-50 text-left px-3 text-[10px] text-slate-400 leading-relaxed font-semibold">
            <p>© 2026 Arca Continental</p>
            <p className="text-[9px] mt-0.5 normal-case font-normal text-slate-400">Desarrollo de Abasto Eficiente</p>
          </div>
        </nav>

        {/* Dynamic content viewport */}
        <main className="lg:col-span-9 w-full">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            


            {/* Column 1: Store Routing Timeline (xl:col-span-4) */}
            <div className="xl:col-span-4 space-y-4">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 text-left">
                <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center justify-between">
                  <span>Ruta de Entrega</span>
                  <span className="text-2xl font-mono text-[#E71832] font-semibold">Tuali</span>
                </h3>

                <div className="relative pl-6 space-y-4">
                  {/* Vertical timeline connector */}
                  <div className="absolute left-[13px] top-4 bottom-4 w-0.5 bg-dashed border-l border-slate-200" />

                  {enrichedStops.map((store, idx) => {
                    const isSelected = selectedStop.id === store.id;
                    const completed = store.status === 'Entregado';
                    const current = store.status === 'En camino';
                    const urgent = store.status === 'Urgente';

                    let dotClass = "bg-slate-200 text-slate-500 scale-90";
                    let textClass = "text-slate-400";
                    let containerClass = "border border-transparent";

                    if (completed) {
                      dotClass = "bg-emerald-500 text-white";
                      textClass = "text-emerald-850 font-medium";
                    } else if (current) {
                      dotClass = "bg-[#E71832] text-white animate-pulse ring-4 ring-[#E71832]/20";
                      textClass = "text-slate-850 font-semibold text-slate-900";
                      containerClass = "bg-[#E71832]/5 border border-[#E71832]/10";
                    } else if (urgent) {
                      dotClass = "bg-amber-500 text-white ring-4 ring-amber-100";
                      textClass = "text-amber-800 font-semibold";
                      containerClass = "bg-amber-50 border border-amber-200";
                    } else {
                      textClass = "text-slate-700 hover:text-[#723926]";
                    }

                    if (isSelected && !current && !urgent) {
                      containerClass = "bg-slate-50 border border-slate-200 shadow-sm";
                    }

                    return (
                      <div
                        key={store.id}
                        onClick={() => setSelectedStopId(store.id)}
                        className={`flex items-start gap-4 p-2.5 rounded-xl transition-all cursor-pointer relative ${containerClass}`}
                      >
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 relative z-10 transition-transform duration-300 ${dotClass} ${isSelected ? 'scale-105' : ''}`}>
                          {completed ? <Check size={14} /> : (idx + 1)}
                        </div>

                        <div className="flex-1 min-w-0 pr-1 text-left">
                          <div className="flex items-center justify-between gap-1">
                            <p className={`text-xs truncate ${textClass} font-semibold`}>
                              {store.clientName}
                            </p>
                            <span className="text-[10px] text-slate-400 font-mono flex items-center gap-0.5 shrink-0">
                              <Clock size={10} />
                              {store.eta}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 truncate mt-0.5">
                            {store.address}
                          </p>

                          {store.status !== 'Entregado' && store.hasActiveSubstitution && (
                            <span className="mt-1 inline-flex items-center gap-1 text-[9px] bg-red-50 text-[#E71832] px-2 py-0.5 rounded-md font-semibold border border-red-100">
                              <AlertTriangle size={10} />
                              Faltante en camión detectado
                            </span>
                          )}

                          {store.status === 'Entregado' && (
                            <span className="mt-1 inline-flex items-center gap-1 text-[9px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md font-medium border border-emerald-100">
                              <PackageCheck size={10} />
                              Entrega Exitosa
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Column 2: INTERACTIVE SVG MAP */}
            <div className="xl:col-span-8 space-y-6">
              <div className="bg-slate-900 rounded-3xl p-5 border border-slate-800 shadow-md relative overflow-hidden text-left text-white min-h-[350px]">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:32px_32px] opacity-25" />
                
                <div className="relative z-10 flex items-center justify-between mb-4">
                  <div>
                    <span className="text-[10px] bg-[#E71832] font-semibold text-white px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Mapa Satelital de Precisión
                    </span>
                    <h3 className="text-md font-bold mt-1 tracking-tight flex items-center gap-1.5 text-slate-100">
                      <Navigation size={14} className="text-[#E71832]" />
                      Ruta San Nicolás de los Garza (AC-9411)
                    </h3>
                  </div>
                  
                  <div className="flex gap-2 text-[9px]">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Completado</span>
                    <span className="flex items-center gap-1 animate-pulse"><span className="w-2 h-2 rounded-full bg-[#E71832]" /> Siguiente</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-500" /> Pendiente</span>
                  </div>
                </div>

                <div className="relative w-full h-[220px] bg-indigo-950/20 border border-slate-800 rounded-2xl flex items-center justify-center p-2 overflow-hidden shadow-inner">
                  <svg className="w-full h-full absolute inset-0 text-slate-800" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {enrichedStops.slice(0, -1).map((store, idx) => {
                      const nextStore = enrichedStops[idx + 1];
                      return (
                        <g key={`road-${idx}`}>
                          <line
                            x1={store.coordinates.x}
                            y1={store.coordinates.y}
                            x2={nextStore.coordinates.x}
                            y2={nextStore.coordinates.y}
                            stroke="#334155"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                          />
                          <line
                            x1={store.coordinates.x}
                            y1={store.coordinates.y}
                            x2={nextStore.coordinates.x}
                            y2={nextStore.coordinates.y}
                            stroke={store.status === 'Entregado' && nextStore.status === 'Entregado' ? '#10b981' : (store.status === 'Entregado' && nextStore.status === 'En camino') ? '#E71832' : '#475569'}
                            strokeWidth="0.8"
                            strokeDasharray={store.status === 'Entregado' && nextStore.status === 'En camino' ? "1 1" : "none"}
                            className={store.status === 'Entregado' && nextStore.status === 'En camino' ? "animate-[dash_10s_linear_infinite]" : ""}
                            strokeLinecap="round"
                          />
                        </g>
                      );
                    })}

                    <line x1="5" y1="20" x2="95" y2="20" stroke="#1e293b" strokeWidth="0.3" strokeDasharray="3 3"/>
                    <line x1="15" y1="80" x2="85" y2="80" stroke="#1e293b" strokeWidth="0.3" strokeDasharray="3 3"/>
                    <line x1="50" y1="5" x2="50" y2="95" stroke="#1e293b" strokeWidth="0.3" strokeDasharray="3 3"/>
                  </svg>

                  {enrichedStops.map((store, idx) => {
                    const isSelected = selectedStop.id === store.id;
                    const completed = store.status === 'Entregado';
                    const current = store.status === 'En camino';
                    const urgent = store.status === 'Urgente';
                    
                    let markerColor = "bg-slate-600 border-slate-700 hover:bg-slate-500 scale-90";
                    if (completed) markerColor = "bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/20";
                    if (current) markerColor = "bg-[#E71832] border-white text-white animate-bounce scale-110 shadow-lg shadow-red-500/30";
                    if (urgent) markerColor = "bg-amber-500 border-white text-white animate-pulse scale-105 shadow-lg shadow-amber-500/30";

                    return (
                      <button
                        key={store.id}
                        onClick={() => setSelectedStopId(store.id)}
                        style={{
                          left: `${store.coordinates.x}%`,
                          top: `${store.coordinates.y}%`,
                          transform: 'translate(-50%, -50%)',
                        }}
                        className="absolute cursor-pointer transition-all duration-300 focus:outline-none"
                      >
                        <div className={`relative group`}>
                          {isSelected && (
                            <span className="absolute -inset-3.5 bg-[#E71832]/25 border border-[#E71832]/40 rounded-full animate-ping pointer-events-none" />
                          )}

                          <div className={`w-6 h-6 rounded-full border-2 ${markerColor} flex items-center justify-center text-[10px] font-bold shadow-sm relative z-10`}>
                            {completed ? <Check size={11} className="stroke-[3]" /> : (idx + 1)}
                          </div>

                          <div className="absolute opacity-0 group-hover:opacity-100 bg-slate-900 border border-slate-700 text-white py-1 px-2.5 rounded-lg text-[9px] -top-8 left-1/2 -translate-x-1/2 pointer-events-none whitespace-nowrap z-20 shadow-xl transition-opacity">
                            {store.clientName} <span className="font-mono text-[#E71832]">({store.eta})</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}

                  <div
                    id="repartidor-truck-gps-indicator"
                    style={{
                      left: `27%`,
                      top: `63%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute z-10 p-1.5 rounded-full bg-[#E71832] text-white border-2 border-white flex items-center justify-center shadow-md animate-pulse"
                  >
                    <Navigation size={10} className="rotate-45" />
                  </div>

                  <div className="absolute bottom-3 left-4 bg-slate-900/95 border border-slate-700/80 p-2.5 rounded-xl flex items-center gap-3.5 max-w-xs backdrop-blur-sm shadow-md">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-450 bg-emerald-400 animate-ping" />
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Unidad de Reparto</p>
                      <p className="text-xs text-white font-medium">Tránsito regular - San Juan</p>
                    </div>
                  </div>

                  <div className="absolute top-3 right-4 bg-[#723926]/90 border border-[#723926]/80 p-2 rounded-lg text-slate-100 text-[10px] font-mono shadow-md backdrop-blur-sm">
                    GPS: Activo | Vel: 42 km/h
                  </div>
                </div>
              </div>

              {/* Selected Store Profile and Orders Checklist */}
              <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm text-left">
                
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-gray-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                        selectedStop.status === 'Entregado' ? 'bg-emerald-100 text-emerald-800' :
                        selectedStop.status === 'En camino' ? 'bg-red-100 text-[#E71832] font-bold' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {selectedStop.status === 'Entregado' ? 'Completado' :
                         selectedStop.status === 'En camino' ? 'Parada Actual' : 'Pendiente'}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">ID: Cliente #{selectedStop.id}</span>
                    </div>
                    <h2 className="text-xl font-bold text-slate-800 mt-1">{selectedStop.clientName}</h2>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                      <MapPin size={13} className="text-slate-400 shrink-0" />
                      {selectedStop.address}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    {selectedStop.status === 'En camino' && (
                      <button
                        type="button"
                        id="finalizar-entrega-btn"
                        onClick={() => handleMarkDelivered(selectedStop.id)}
                        className="px-4 py-2 bg-emerald-600 text-white font-semibold rounded-xl text-xs hover:bg-emerald-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-650/10"
                      >
                        <Check size={14} className="stroke-[3]" />
                        Finalizar Entrega
                      </button>
                    )}

                    {selectedStop.status !== 'Entregado' && (
                      <button
                        type="button"
                        id="incidente-reportar-btn"
                        onClick={() => navigation.navigate('Más', { screen: 'Incidentes', params: { orderNumber: selectedStop.orderNumber } })}
                        className="px-3.5 py-2 border border-amber-200 bg-amber-50 text-amber-700 font-semibold rounded-xl text-xs hover:bg-amber-100 transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <AlertTriangle size={13} />
                        Reportar Incidente
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 text-xs bg-slate-50/50 rounded-2xl p-4 my-4">
                  <div>
                    <p className="text-slate-400 font-medium">Encargado</p>
                    <p className="font-bold text-slate-700 mt-0.5">{selectedStop.owner}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-medium">Teléfono contacto</p>
                    <p className="font-bold text-slate-700 mt-0.5 flex items-center gap-1">
                      <Phone size={11} className="text-slate-400" />
                      {selectedStop.phone}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-medium">Cobro Pactado</p>
                    <p className="font-bold text-slate-700 mt-0.5 flex items-center gap-1">
                      <CreditCard size={11} className="text-slate-400" />
                      {selectedStop.paymentMethod}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-medium">Importe Total</p>
                    <p className="font-extrabold text-[#723926] mt-0.5 text-sm flex items-center gap-0.5">
                      <DollarSign size={13} className="text-[#723926]" />
                      {selectedStop.totalAmount.toLocaleString('es-MX')} MXN
                    </p>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
                    <span>Lotes del Pedido Solicitado</span>
                    <span className="text-[10px] text-slate-400 normal-case font-normal">Revisar stock disponible antes del despacho</span>
                  </h3>

                  <div className="border border-slate-100 rounded-2xl divide-y divide-slate-100 overflow-hidden">
                    {selectedStop.orderItems.map((item) => {
                      const storeSub = substitutions.find(s => s.id === item.subId);
                      const isDepleted = item.subId !== undefined && storeSub?.status !== 'applied';
                      const hasSentSubstitute = storeSub ? storeSub.status === 'notified' || storeSub.status === 'applied' : false;
                      const isSubstituted = storeSub ? storeSub.status === 'applied' : false;

                      return (
                        <div key={item.productId} className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-50/50 transition-colors">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center">
                              {getProductIcon(item.image)}
                            </span>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="text-xs font-bold text-slate-700">{item.name}</p>
                                {isDepleted && (
                                  <span className="bg-red-50 text-[#E71832] text-[9px] font-bold px-1.5 py-0.5 rounded-md border border-red-100 flex items-center gap-0.5 shrink-0">
                                    <AlertTriangle size={9} /> AGOTADO
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-slate-400">
                                {item.brand} • {item.category}
                              </p>
                              <p className="text-xs text-slate-600 mt-0.5">
                                Cantidad solicitada: <strong className="text-slate-800">{item.quantityOrdered} cajas</strong>
                              </p>
                            </div>
                          </div>

                          <div className="w-full md:w-auto shrink-0 flex flex-col md:items-end gap-2 text-left">
                            {isDepleted && storeSub ? (
                              <div className="bg-amber-50/70 border border-amber-200/50 rounded-xl p-3 max-w-sm md:text-right">
                                <div className="flex items-center justify-between md:justify-end gap-2 mb-1">
                                  <span className="text-[9px] font-bold bg-[#E71832] text-white px-1.5 py-0.5 rounded uppercase tracking-wider">
                                    Pre-Sustitución Recomendada
                                  </span>
                                  <span className="text-[11px] font-extrabold text-amber-800">
                                    Confianza: {storeSub.alternatives[0]?.score || 91}%
                                  </span>
                                </div>
                                
                                <p className="text-[10px] text-slate-700 font-medium">
                                  Entregar <strong>{storeSub.alternatives[0]?.name}</strong> ({storeSub.alternatives[0]?.score}% de ventas retenidas).
                                </p>

                                <div className="my-2 p-2 bg-slate-50 border border-slate-200 rounded-xl text-left">
                                  <span className="block text-[8px] font-bold text-[#723926] uppercase tracking-wider mb-1">Vista Previa de Notificación</span>
                                  <p className="text-[10px] text-slate-650 leading-relaxed font-normal normal-case">
                                    "¡Hola! No contamos con {item.name}. Te sugerimos cambiarlo por <strong>{storeSub.alternatives[0]?.name}</strong>. Esta opción tiene un <strong>{storeSub.alternatives[0]?.score}% de afinidad</strong> porque tu tiendita ha vendido mucho {item.category} anteriormente y es un favorito de tus clientes."
                                  </p>
                                </div>

                                <div className="mt-2 flex flex-wrap gap-1.5 md:justify-end">
                                  {!hasSentSubstitute ? (
                                    <button
                                      type="button"
                                      onClick={() => handleSendPrompt(storeSub.id)}
                                      className="px-2.5 py-1 bg-[#E71832] text-white font-bold rounded-lg text-[10px] hover:bg-[#c2142a] active:scale-95 transition-all flex items-center gap-1 cursor-pointer shadow-sm"
                                    >
                                      <Send size={9} />
                                      Enviar Alerta Proactiva (Cliente)
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleSendPrompt(storeSub.id)}
                                      className="px-2.5 py-1 bg-amber-500 text-white font-bold rounded-lg text-[10px] hover:bg-amber-600 transition-all flex items-center gap-1 cursor-pointer animate-pulse"
                                    >
                                      <Smartphone size={9} />
                                      Pendiente de Respuesta
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : isSubstituted && storeSub ? (
                              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl max-w-xs md:text-right">
                                <p className="text-[10px] font-bold text-emerald-800 flex items-center gap-1 md:justify-end">
                                  <Check size={12} className="stroke-[3]" /> SUSTITUCIÓN ACEPTADA
                                </p>
                                <p className="text-[10px] text-emerald-700 mt-1">
                                  Se cargará <strong>{item.quantityOrdered} cajas de {storeSub.alternatives[0]?.name}</strong> en lugar del producto original.
                                </p>
                              </div>
                            ) : (
                              <div className="text-slate-500 text-xs py-1 px-2.5 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100 font-medium inline-block text-center self-start">
                                ✓ En Stock / Abastecido ({item.quantityOrdered} Cajas)
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>

      {/* DYNAMIC SMARTPHONE CLIENT SIMULATOR DIALOG */}
      {showSimulator && simulatedSubId && (
        <div id="arca-client-alert-modal" className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-slate-900 text-slate-150 rounded-[40px] border-8 border-slate-800 shadow-2xl overflow-hidden relative font-sans animate-in fade-in zoom-in duration-350">
            <div className="absolute top-0 inset-x-0 h-4 bg-slate-800 flex justify-center items-center">
              <div className="w-16 h-3 bg-black rounded-b-xl" />
            </div>

            <div className="bg-[#E71832] pt-6 pb-4 px-4 text-white text-center text-xs font-semibold relative">
              <span className="text-[9px] uppercase tracking-wider block text-white/80">PREVISIÓN PROACTIVA</span>
              <span className="font-extrabold text-sm tracking-tight">Portal del Cliente Arca</span>
            </div>

            <div className="p-5 bg-slate-50 min-h-[380px] text-slate-800 flex flex-col justify-between">
              <div className="bg-white border border-gray-200 p-4 rounded-2xl shadow-sm text-left">
                <div className="flex items-center gap-1.5 mb-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E71832]" />
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Aviso de Último Minuto</span>
                </div>
                
                <h4 className="text-xs font-bold text-slate-800">
                  Hola <span className="text-[#E71832]">{selectedStop.owner}</span>, de <span className="font-extrabold text-slate-900">{selectedStop.clientName}</span>
                </h4>
                
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Antes de salir de bodega, detectamos que el lote de <strong>{substitutions.find(s => s.id === simulatedSubId)?.missingProduct}</strong> se agotó.
                </p>

                <p className="text-xs font-medium text-[#723926] mt-3 p-2 bg-amber-50 rounded-xl border border-amber-100 flex items-start gap-1.5 leading-relaxed">
                  <AlertTriangle size={15} className="shrink-0 text-amber-700 mt-0.5" />
                  <span>
                    <strong>Para evitar sorpresas</strong>: Hemos previsto esta situación. Te sugerimos cambiarlo por <strong>{substitutions.find(s => s.id === simulatedSubId)?.alternatives[0]?.name}</strong>. Esta opción tiene un <strong>{substitutions.find(s => s.id === simulatedSubId)?.alternatives[0]?.score || 91}% de afinidad</strong> porque tu tiendita ha vendido mucho este tipo de productos anteriormente y tus clientes lo prefieren.
                  </span>
                </p>
              </div>

              <div className="bg-white border border-gray-150 rounded-2xl p-4 my-3 text-left">
                <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-md uppercase">
                  RELIABLE SUBSTITUTION
                </span>
                
                <div className="flex items-center justify-between gap-2 mt-3 text-xs">
                  <div>
                    <span className="text-slate-400 block font-semibold text-[9px] uppercase">Original</span>
                    <span className="font-bold text-slate-700 block text-xs truncate max-w-[120px]">
                      {substitutions.find(s => s.id === simulatedSubId)?.missingProduct}
                    </span>
                  </div>
                  <ArrowRight size={14} className="text-slate-400" />
                  <div className="text-right">
                    <span className="text-[#E71832] block font-semibold text-[9px] uppercase">Recomendado</span>
                    <span className="font-bold text-[#E71832] block text-xs truncate max-w-[120px]">
                      {substitutions.find(s => s.id === simulatedSubId)?.alternatives[0]?.name}
                    </span>
                  </div>
                </div>

                <div className="mt-3.5 pt-3.5 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed flex items-center gap-1.5">
                  <Lightbulb size={14} className="text-amber-500 inline-block shrink-0" /> <span><strong>¿Por qué?</strong> Afinidades de compra del sector registradas en el historial de Arca Continental. Aceptado por el 94% de tus clientes vecinos.</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleClientDecision(true)}
                  className="w-full py-2.5 bg-emerald-600 text-white font-semibold rounded-xl text-xs hover:bg-emerald-700 active:scale-98 transition-all flex items-center justify-center gap-1 cursor-pointer shadow-md"
                >
                  <ThumbsUp size={13} />
                  Aceptar Sustitución Propuesta
                </button>
                <button
                  type="button"
                  onClick={() => handleClientDecision(false)}
                  className="w-full py-2 border border-slate-200 text-slate-600 bg-white font-medium rounded-xl text-xs hover:bg-slate-100 active:scale-98 transition-all cursor-pointer"
                >
                  Rechazar (Cancelar Lote)
                </button>
              </div>

            </div>

            <div className="bg-slate-800 py-2.5 flex justify-center items-center">
              <div className="w-24 h-1 bg-white rounded-full opacity-60" />
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
