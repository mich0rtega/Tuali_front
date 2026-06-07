/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  AlertTriangle,
  TrendingUp,
  MapPin,
  Truck,
  RefreshCw,
  Layers,
  CheckCircle2,
  Factory,
  LogOut,
  Compass,
  LayoutDashboard,
  Key,
  ArrowRight,
  Bell,
  X,
  Check
} from 'lucide-react';

const stopCoords: Record<number, { x: number; y: number }> = {
  1: { x: 18, y: 72 },
  2: { x: 38, y: 52 },
  3: { x: 52, y: 32 },
  4: { x: 68, y: 64 },
  5: { x: 82, y: 45 },
};

interface DashboardScreenProps {
  navigation: any;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const {
    user,
    routeStops,
    substitutions,
    inventory,
    logout
  } = useAppStore();

  const [syncNotif, setSyncNotif] = useState<string | null>(null);
  const [notifVisible, setNotifVisible] = useState(false);

  const notifications = [
    { id: 'n1', type: 'success' as const, title: 'Camión verificado', desc: 'AC-4829 cargado y listo para salida.', time: 'Hace 5 min' },
    { id: 'n2', type: 'warning' as const, title: 'Desvío de ruta sugerido', desc: 'Tráfico en Av. Morones — ruta alternativa activa.', time: 'Hace 12 min' },
    { id: 'n3', type: 'danger' as const, title: 'Stock crítico: Fanta 500ml', desc: 'Quedan 15 unidades. Solicitar reabasto.', time: 'Hace 20 min' },
  ];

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

  // 1. Calculate General Stats from the Zustand Store
  const totalStoresCount = routeStops.length;
  const completedStoresCount = routeStops.filter((s) => s.status === 'Entregado').length;

  const salesSavedBySubstitution = substitutions
    .filter((s) => s.status === 'applied')
    .length * 540;

  const totalLoaded = inventory.reduce((acc, item) => acc + Math.round(item.stockMinimo * 1.8), 0);
  const totalRemaining = inventory.reduce((acc, item) => acc + item.stockActual, 0);
  const utilizationPercent = totalLoaded > 0 ? Math.min(100, Math.round(((totalLoaded - totalRemaining) / totalLoaded) * 100)) : 0;

  const criticalItems = inventory.filter((item) => item.stockActual < item.stockMinimo);

  // 2. Prepare charts data
  // Data for Chart 1: Truck inventory status
  const inventoryChartData = inventory.map((item) => ({
    name: item.name.replace(' Original', '').replace(' Sin Azúcar', '').replace(' Purificada', '').replace(' Mineralizada', ''),
    Cargado: Math.round(item.stockMinimo * 1.8),
    Disponible: item.stockActual,
    severity: item.stockActual === 0 ? 'depleted' : item.stockActual < item.stockMinimo ? 'critical' : 'optimal'
  }));

  // Data for Chart 2: Smart substitution performance breakdown
  const subsAceptadas = substitutions.filter((s) => s.status === 'applied').length;
  const substitutionChartData = [
    { name: 'Sustituciones Aceptadas', value: subsAceptadas, color: '#10b981' },
    { name: 'Sustituciones Pendientes', value: Math.max(0, substitutions.length - subsAceptadas), color: '#E71832' }
  ];

  const handleLogout = () => {
    logout();
  };

  const handleResetDemo = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex flex-col font-sans selection:bg-[#E71832] selection:text-white">
      {/* Top Application Header Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100 py-3.5 px-4 md:px-6 shadow-sm flex items-center justify-between">
        {/* Logo and Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-[#E71832] rounded-lg flex items-center justify-center text-white font-black text-lg">
            T
          </div>
          <div className="text-left">
            <h1 className="text-lg font-bold text-slate-800 leading-tight">tuali</h1>
            <p className="text-[10px] text-[#723926] font-bold uppercase tracking-widest leading-none mt-0.5">Arca Continental</p>
          </div>
        </div>

        {/* Global route indicator details */}
        <div id="route-indicator-badge" className="hidden sm:flex items-center gap-4 bg-slate-100 py-1.5 px-3 rounded-full border border-slate-200 text-xs text-slate-600 font-medium font-mono">
          <span>Operador: <strong className="text-slate-800 font-semibold">{user.name || 'Carlos Mendoza'}</strong></span>
          <span className="text-slate-300">|</span>
          <span>Ruta: <strong className="text-slate-800 font-semibold">{user.route || 'MTY-Norte'}</strong></span>
          <span className="text-slate-300">|</span>
          <span>Camión: <strong className="text-slate-800 font-semibold">{user.truckNumber || 'AC-4829'}</strong></span>
        </div>

        {/* Utility operators buttons */}
        <div className="flex items-center gap-2">
          {/* Notifications dropdown */}
          <div className="relative">
            <button
              type="button"
              id="web-notif-btn"
              onClick={() => setNotifVisible(!notifVisible)}
              className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer text-slate-500 relative transition-colors duration-200"
            >
              <Bell size={15} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-500 rounded-full" />
            </button>
            {notifVisible && (
              <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 p-4 space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-gray-50">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Notificaciones</h4>
                  <button type="button" onClick={() => setNotifVisible(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer border-0 bg-transparent p-0">
                    <X size={14} />
                  </button>
                </div>
                <div className="space-y-2">
                  {notifications.map((n) => {
                    const typeColors = {
                      success: 'border-emerald-500 text-emerald-600 bg-emerald-50/50',
                      warning: 'border-amber-500 text-amber-600 bg-amber-50/50',
                      danger: 'border-rose-500 text-rose-600 bg-rose-50/50',
                    };
                    return (
                      <div
                        key={n.id}
                        onClick={() => {
                          setNotifVisible(false);
                          if (n.id === 'n1' || n.id === 'n3') {
                            navigation.navigate('Inventario');
                          } else if (n.id === 'n2') {
                            navigation.navigate('Ruta');
                          }
                        }}
                        className={`flex items-start gap-2.5 p-2.5 border-l-2 rounded-r-xl border border-y-slate-100 border-r-slate-100 hover:bg-slate-50 transition-colors cursor-pointer text-left ${typeColors[n.type]}`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-800 leading-tight">{n.title}</p>
                          <p className="text-[10px] text-slate-500 mt-1 leading-snug">{n.desc}</p>
                          <span className="text-[9px] text-slate-400 block mt-1.5 font-medium">{n.time}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Reset button to default demo state */}
          <button
            type="button"
            id="reset-demo-btn"
            onClick={handleResetDemo}
            title="Reiniciar Demo (Borra Cambios)"
            className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl hover:text-red-650 cursor-pointer transition-colors text-slate-500 duration-200"
          >
            <RefreshCw size={15} />
          </button>

          {/* Sign out */}
          <button
            type="button"
            id="sign-out-btn"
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
              { id: 'map' as const, label: 'Mapa e Interactivo', icon: Compass, color: 'text-[#E71832] bg-[#E71832]/5 border-[#E71832]/10', action: () => navigation.navigate('Ruta') },
              { id: 'dashboard' as const, label: 'Dashboard Operaciones', icon: LayoutDashboard, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', action: () => {} },
              { id: 'inventory' as const, label: 'Inventario Camión (SKU)', icon: Truck, color: 'text-emerald-700 bg-emerald-50 border-emerald-100', action: () => navigation.navigate('Inventario') },
              { id: 'incidents' as const, label: 'Incidentes de Ruta', icon: AlertTriangle, color: 'text-amber-700 bg-amber-50 border-amber-100', action: () => navigation.navigate('Más', { screen: 'Incidentes' }) }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === 'dashboard';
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
        <main className="lg:col-span-9 w-full space-y-6">
          {/* Driver profile summary panel */}
          <div className="bg-white border border-gray-100 text-slate-800 p-5 md:p-6 rounded-3xl relative overflow-hidden shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
            <div className="absolute top-0 right-0 w-80 h-80 bg-red-50/50 rounded-full translate-x-24 -translate-y-24 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-50/40 rounded-full -translate-x-16 translate-y-16 blur-2xl pointer-events-none" />

            <div className="relative z-10 flex items-center gap-4 w-full md:w-auto">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"
                alt="Operador"
                className="w-12 h-12 md:w-14 md:h-14 rounded-2xl border border-slate-200 object-cover shrink-0"
              />
              <div className="min-w-0">
                <span className="text-[10px] bg-red-50 text-[#E71832] font-semibold px-2.5 py-0.5 rounded-full tracking-wider uppercase inline-block mb-1">
                  Operador de Ruta Activo
                </span>
                <h2 className="text-lg md:text-xl font-extrabold tracking-tight text-slate-950 truncate">
                  {user.name || 'Carlos Mendoza'}
                </h2>
                <div className="flex flex-wrap gap-x-3 gap-y-2 mt-1.5 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><MapPin size={13} className="text-slate-400" /> Sector: <strong className="text-slate-700 font-semibold">{user.route || 'MTY-Norte'}</strong></span>
                  <span className="hidden sm:inline text-slate-350">•</span>
                  <span className="flex items-center gap-1"><Truck size={13} className="text-slate-400" /> Placas/No: <strong className="text-slate-700 font-semibold">{user.truckNumber || 'AC-4829'}</strong></span>
                  <span className="hidden sm:inline text-slate-350">•</span>
                  <span className="flex items-center gap-1"><Key size={13} className="text-slate-400" /> ID Repartidor: <strong className="text-slate-700 font-semibold">{user.employeeId || 'ARC-12345'}</strong></span>
                </div>
              </div>
            </div>

            <div className="relative z-10 bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-2xl flex items-center gap-3 w-full md:w-auto">
              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shrink-0" />
              <div className="text-xs text-left">
                <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">JORNADA</p>
                <p className="font-extrabold text-slate-900">En Curso</p>
              </div>
            </div>
          </div>

          {/* Map Shortcut Banner */}
          <div className="bg-white border border-gray-100 p-5 md:p-6 rounded-3xl shadow-sm text-left relative overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="absolute top-0 right-0 w-80 h-80 bg-red-50/20 rounded-full translate-x-24 -translate-y-24 blur-3xl pointer-events-none" />
            <div className="flex flex-col justify-between h-full space-y-4 relative z-10">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#E71832] tracking-wider bg-red-50 px-2.5 py-0.5 rounded-full inline-block mb-1.5">
                  Tránsito y Entrega de Ruta
                </span>
                <h3 className="text-lg md:text-xl font-extrabold text-slate-900 leading-tight">Mapa de Ruta Activo</h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Visualización en tiempo real del progreso de reparto y sugerencias de desvío por tráfico.
                </p>
                <div className="mt-3 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Entregado: <strong className="text-slate-800 font-semibold">{completedStoresCount}</strong> de {totalStoresCount} paradas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-[#E71832] rounded-full animate-pulse" />
                    <span>Siguiente cliente en camino</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigation.navigate('Ruta')}
                className="w-fit px-5 py-2.5 bg-[#E71832] hover:bg-red-750 text-white font-extrabold text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-2 border-0"
              >
                Ver Mapa de Ruta
                <ArrowRight size={14} />
              </button>
            </div>

            {/* Embedded Route Map SVG Preview */}
            <div className="relative w-full h-[180px] bg-slate-900/5 border border-slate-100 rounded-2xl flex items-center justify-center p-2 overflow-hidden shadow-inner">
              <svg className="w-full h-full absolute inset-0 text-slate-350" viewBox="0 0 100 100" preserveAspectRatio="none">
                {routeStops.slice(0, -1).map((store, idx) => {
                  const nextStore = routeStops[idx + 1];
                  const coords = stopCoords[store.id] || { x: 50, y: 50 };
                  const nextCoords = stopCoords[nextStore.id] || { x: 50, y: 50 };
                  let strokeColor = "#cbd5e1";
                  let isDashed = false;

                  if (store.status === 'Entregado' && nextStore.status === 'Entregado') {
                    strokeColor = "#10b981";
                  } else if (store.status === 'Entregado' && nextStore.status === 'En camino') {
                    strokeColor = "#E71832";
                    isDashed = true;
                  } else if (nextStore.status === 'En camino') {
                    strokeColor = "#E71832";
                    isDashed = true;
                  }

                  return (
                    <g key={`road-${idx}`}>
                      <line
                        x1={coords.x}
                        y1={coords.y}
                        x2={nextCoords.x}
                        y2={nextCoords.y}
                        stroke="#e2e8f0"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <line
                        x1={coords.x}
                        y1={coords.y}
                        x2={nextCoords.x}
                        y2={nextCoords.y}
                        stroke={strokeColor}
                        strokeWidth="1"
                        strokeDasharray={isDashed ? "2 2" : "none"}
                        strokeLinecap="round"
                      />
                    </g>
                  );
                })}
              </svg>

              {routeStops.map((store, idx) => {
                const coords = stopCoords[store.id] || { x: 50, y: 50 };
                const completed = store.status === 'Entregado';
                const current = store.status === 'En camino';
                const urgent = store.status === 'Urgente';

                let markerColor = "bg-slate-400 border-slate-300 text-white";
                if (completed) markerColor = "bg-emerald-500 border-emerald-400 text-white";
                if (current) markerColor = "bg-[#E71832] border-white text-white animate-bounce";
                if (urgent) markerColor = "bg-amber-500 border-white text-white animate-pulse";

                return (
                  <div
                    key={store.id}
                    style={{
                      left: `${coords.x}%`,
                      top: `${coords.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute pointer-events-none"
                  >
                    <div className={`w-5 h-5 rounded-full border-2 ${markerColor} flex items-center justify-center text-[8px] font-bold shadow-sm`}>
                      {completed ? <Check size={8} className="stroke-[3]" /> : (idx + 1)}
                    </div>
                  </div>
                );
              })}

              {/* Truck Indicator */}
              <div
                style={{
                  left: `27%`,
                  top: `63%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute w-4 h-4 bg-[#E71832] border border-white rounded-full flex items-center justify-center shadow-md shadow-red-500/20"
              >
                <Compass size={10} className="text-white transform rotate-45" />
              </div>
            </div>
          </div>

          {/* Bento Grid KPI Stats Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1: Route Progress */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="p-2.5 bg-red-50 text-[#E71832] rounded-xl shrink-0">
                  <MapPin size={18} />
                </span>
                <span className="text-[10px] bg-slate-50 text-slate-500 px-2 py-0.5 rounded-full font-bold">
                  Ruta
                </span>
              </div>
              <div className="mt-4">
                <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Avance de tiendas</p>
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  {completedStoresCount} / {totalStoresCount}
                </h3>
                <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div
                    className="bg-[#E71832] h-full rounded-full transition-all duration-500"
                    style={{ width: `${totalStoresCount > 0 ? (completedStoresCount / totalStoresCount) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>

            {/* KPI 2: Revenue Saved via substitutions */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="p-2.5 bg-[#723926]/10 text-[#723926] rounded-xl shrink-0">
                  <TrendingUp size={18} />
                </span>
                <span className="text-[10px] bg-[#E71832]/10 text-[#E71832] px-2 py-0.5 rounded-full font-bold">
                  Modelo Activo
                </span>
              </div>
              <div className="mt-4">
                <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Ventas Salvadas</p>
                <h3 className="text-2xl font-black text-slate-900 mt-1 flex items-baseline gap-1">
                  ${salesSavedBySubstitution.toLocaleString('es-MX')}
                  <span className="text-xs text-slate-400 font-normal">MXN</span>
                </h3>
                <p className="text-[10px] text-emerald-600 mt-2 font-medium">
                  ✓ {substitutions.filter((s) => s.status === 'applied').length} sugerencias aplicadas
                </p>
              </div>
            </div>

            {/* KPI 3: Truck Cargo Util */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
                  <Truck size={18} />
                </span>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                  Despacho
                </span>
              </div>
              <div className="mt-4">
                <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Capacidad Entregada</p>
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  {utilizationPercent}%
                </h3>
                <p className="text-[10px] text-slate-500 mt-2">
                  Entregado {totalLoaded - totalRemaining} de {totalLoaded} pzas.
                </p>
              </div>
            </div>

            {/* KPI 4: Shortages Danger Warnings */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all text-left flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className={`p-2.5 rounded-xl shrink-0 ${criticalItems.length > 0 ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'}`}>
                  <AlertTriangle size={18} />
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${criticalItems.length > 0 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>
                  {criticalItems.length} Alertas
                </span>
              </div>
              <div className="mt-4">
                <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Bajo Stock en Camión</p>
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  {inventory.filter((item) => item.stockActual === 0).length} Agotados
                </h3>
                <p className="text-[10px] text-amber-700 font-semibold mt-2 truncate">
                  {criticalItems.length > 0
                    ? `Reponer: ${criticalItems.slice(0, 2).map((p) => p.name.split(' ')[0]).join(', ')}`
                    : 'Stock óptimo'}
                </p>
              </div>
            </div>
          </div>

          {/* Main Charts & Analytics Dashboard Displays */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chart 1: Products Loading Inventory Bar (col-span-8) */}
            <div className="lg:col-span-8 bg-white border border-gray-100 rounded-3xl p-5 md:p-6 shadow-sm text-left">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Carga Inicial Vs. Stock Actual</span>
                  <h4 className="text-base font-bold text-slate-800 mt-0.5">Inventario Crítico y Control de Stock</h4>
                </div>
                <span className="text-xs bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 text-slate-600">
                  <Layers size={13} />
                  SKU Críticos
                </span>
              </div>

              <div className="w-full h-[260px] md:h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={inventoryChartData}
                    margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
                  >
                    <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '11px', border: 'none' }}
                    />
                    <Bar dataKey="Cargado" fill="#e2e8f0" radius={[4, 4, 0, 0]} barSize={16} />
                    <Bar dataKey="Disponible" fill="#E71832" radius={[4, 4, 0, 0]} barSize={16}>
                      {inventoryChartData.map((entry: any, index: number) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.severity === 'depleted' ? '#f43f5e' : entry.severity === 'critical' ? '#f59e0b' : '#E71832'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Table index footer for chart */}
              <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-[10px] sm:text-[11px] border-t border-slate-100 pt-3">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-3 h-1.5 rounded bg-slate-300 inline-block" /> Carga Mínima (Referencia)
                </span>
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-3 h-1.5 rounded bg-[#E71832] inline-block" /> Abastecido (Óptimo)
                </span>
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-3 h-1.5 rounded bg-amber-500 inline-block" /> Bajo Stock / Alerta
                </span>
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-3 h-1.5 rounded bg-rose-500 inline-block" /> Agotado (Faltante)
                </span>
              </div>
            </div>

            {/* Chart 2: Revenue saved breakdown (col-span-4) */}
            <div className="lg:col-span-4 bg-white border border-gray-100 rounded-3xl p-5 md:p-6 shadow-sm text-left flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Mitigación de Quiebres</span>
                <h4 className="text-base font-bold text-slate-900 mt-0.5">Efectividad del Modelo</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">Impacto de la pre-sustitución sobre las ventas totales de la ruta.</p>
              </div>

              <div className="w-full h-[180px] flex items-center justify-center my-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={substitutionChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {substitutionChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`${value} sugerencias`, 'Impacto']}
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '11px', border: 'none' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 border-t border-slate-50 pt-3">
                {substitutionChartData.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full inline-block shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="text-slate-600 font-medium truncate">{item.name}</span>
                    </div>
                    <span className="font-extrabold text-slate-800 shrink-0">
                      {`${item.value} sugerencias`}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Warehouse Operator Warning Hub ("Alerta Bodega") */}
            {syncNotif && (
              <div className="lg:col-span-12 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs flex items-center justify-between shadow-sm animate-in fade-in duration-300">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span className="font-semibold">{syncNotif}</span>
                </div>
                <span className="text-[9px] bg-emerald-200/60 text-emerald-800 font-bold px-2 py-0.5 rounded tracking-wide uppercase">BODEGA SYNC</span>
              </div>
            )}

            <div className="lg:col-span-12 bg-white border border-gray-100 rounded-3xl p-5 md:p-6 shadow-sm text-left">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 mb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 bg-amber-50 text-[#723926] border border-amber-100 rounded-xl">
                    <Factory size={18} />
                  </span>
                  <div>
                    <span className="text-[9px] font-extrabold text-[#723926] uppercase bg-amber-100/50 px-2 py-0.5 rounded tracking-wide">
                      MÓDULO BODEGA ARCA CONTINENTAL
                    </span>
                    <h4 className="text-base font-bold text-slate-800">Abastecimiento Preventivo en Bodega</h4>
                  </div>
                </div>

                <button
                  type="button"
                  id="bodega-sync-btn"
                  onClick={() => {
                    setSyncNotif('Notificación enviada a Operadores de Carga en Bodega San Nicolás. Siguiente camión de despacho prioritario.');
                    setTimeout(() => setSyncNotif(null), 5000);
                  }}
                  className="w-full sm:w-auto px-4 py-2 bg-[#723926] text-white border-0 text-xs font-semibold rounded-xl hover:bg-[#5a2c1d] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <RefreshCw size={13} className="animate-spin" />
                  Notificar Reposición Inmediata
                </button>
              </div>

              <p className="text-xs text-slate-500 mb-4 max-w-3xl leading-relaxed">
                Tuali anticipa los productos del camión de reparto que se están agotando por alta demanda. Esto permite al personal de bodega reponer las tarimas con anterioridad y asegurar que los siguientes camiones salgan con el stock completo, evitando decisiones a ciegas.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Dynamically render warning items for depleted or critical stock from our store */}
                {criticalItems.length > 0 ? (
                  criticalItems.slice(0, 3).map((prod) => {
                    const isDepleted = prod.stockActual === 0;
                    return (
                      <div
                        key={prod.id}
                        className={`p-4 border rounded-2xl flex items-center justify-between gap-3 ${
                          isDepleted
                            ? 'bg-red-50/50 border-red-100'
                            : 'bg-amber-50/60 border-amber-200/50'
                        }`}
                      >
                        <div className="text-left">
                          <div
                            className={`flex items-center gap-1.5 mb-1 w-fit px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                              isDepleted
                                ? 'bg-red-100 text-[#E71832]'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            <AlertTriangle size={10} /> {isDepleted ? 'Agotado en Ruta' : 'Stock Crítico'}
                          </div>
                          <h5 className="text-xs font-bold text-slate-800">{prod.name}</h5>
                          <p className="text-[10px] text-slate-500 mt-1">
                            Min: {prod.stockMinimo} | Categoria: <strong>{prod.category}</strong>
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className={`text-11px font-extrabold ${isDepleted ? 'text-[#E71832]' : 'text-amber-700'}`}>
                            {prod.stockActual} pzas
                          </p>
                          <span className="text-[8px] uppercase font-bold text-[#723926] tracking-wider block mt-1">
                            {isDepleted ? 'Cargar +50 pzas' : 'Reponer Rack'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-6 col-span-3 text-center border border-dashed border-slate-200 rounded-2xl">
                    <p className="text-xs text-slate-400">No hay desabastos reportados en el camión.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
