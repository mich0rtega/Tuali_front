/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAppStore, Incident } from '../store/useAppStore';
import {
  AlertCircle,
  Plus,
  Calendar,
  Compass,
  Check,
  Trash2,
  LayoutDashboard,
  Truck,
  AlertTriangle,
  LogOut,
  RefreshCw,
  MapPin
} from 'lucide-react';

interface IncidentsScreenProps {
  navigation: any;
}

export const IncidentsScreen: React.FC<IncidentsScreenProps> = ({ navigation }) => {
  const {
    user,
    incidents,
    routeStops,
    reportIncident,
    resolveIncident,
    deleteIncident,
    logout
  } = useAppStore();

  const [description, setDescription] = useState('');
  const [type, setType] = useState<'traffic' | 'accident' | 'roadblock' | 'vehicle_issue' | 'dev_refusal' | 'other'>('traffic');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high'>('medium');
  const [storeId, setStoreId] = useState<string>('');

  const [activeRouteIndex, setActiveRouteIndex] = useState<number>(0);
  const [notification, setNotification] = useState<string | null>(null);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    const store = routeStops.find(s => String(s.id) === storeId);
    const orderNumber = store ? store.orderNumber : 'Ruta-General';

    let mappedType: Incident['type'] = 'Cliente Cerrado';
    if (type === 'accident') mappedType = 'Producto Dañado';
    if (type === 'roadblock') mappedType = 'Rechazo de Sustitución';
    if (type === 'vehicle_issue') mappedType = 'Devolución';
    if (type === 'dev_refusal') mappedType = 'Devolución';

    const comment = `[${type}] [severity: ${severity}] ${description.trim()}`;

    reportIncident({
      type: mappedType,
      orderNumber,
      comment,
      photoUri: null
    });

    setNotification('Incidente reportado exitosamente. Se recalculó la ruta.');
    setDescription('');
    setStoreId('');

    setTimeout(() => setNotification(null), 4000);
  };

  const handleBypassRoute = (index: number) => {
    setActiveRouteIndex(index);
    setNotification(`Ruta modificada: Ahora conduciendo por ${index === 0 ? 'Trayecto Estándar' : 'Vía Alterna (Av. Universidad Bypass)'}`);
    setTimeout(() => setNotification(null), 4000);
  };

  // Parse incidents from Zustand store back to the web UI schema
  const parsedIncidents = incidents.map(inc => {
    let incType = 'other';
    let incSeverity = 'medium';
    let incDescription = inc.comment;
    let incStoreId = '';

    const match = inc.comment.match(/^\[(.*?)\]\s*\[severity:\s*(.*?)\]\s*(.*)$/);
    if (match) {
      incType = match[1];
      incSeverity = match[2];
      incDescription = match[3];
    } else {
      if (inc.type === 'Cliente Cerrado') incType = 'traffic';
      else if (inc.type === 'Producto Dañado') incType = 'accident';
      else if (inc.type === 'Rechazo de Sustitución') incType = 'roadblock';
      else if (inc.type === 'Devolución') incType = 'vehicle_issue';
      
      incSeverity = inc.type === 'Cliente Cerrado' ? 'high' : 'medium';
    }

    const matchedStore = routeStops.find(s => s.orderNumber === inc.orderNumber);
    if (matchedStore) {
      incStoreId = String(matchedStore.id);
    }

    return {
      id: inc.id,
      type: incType,
      description: incDescription,
      timestamp: inc.date || 'Hoy',
      status: inc.status === 'Resuelto' ? 'resolved' : 'active',
      severity: incSeverity,
      storeId: incStoreId
    };
  });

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
              { id: 'map' as const, label: 'Mapa e Interactivo', icon: Compass, color: 'text-[#E71832] bg-[#E71832]/5 border-[#E71832]/10', action: () => navigation.navigate('Ruta') },
              { id: 'dashboard' as const, label: 'Dashboard Operaciones', icon: LayoutDashboard, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', action: () => navigation.navigate('Inicio') },
              { id: 'inventory' as const, label: 'Inventario Camión (SKU)', icon: Truck, color: 'text-emerald-700 bg-emerald-50 border-emerald-100', action: () => navigation.navigate('Inventario') },
              { id: 'incidents' as const, label: 'Incidentes de Ruta', icon: AlertTriangle, color: 'text-amber-700 bg-amber-50 border-amber-100', action: () => {} }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === 'incidents';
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
            
            {/* Alert toast notifications banner */}
            {notification && (
              <div className="col-span-12 bg-[#723926] border border-[#723926]/40 text-white p-3.5 rounded-2xl text-xs flex items-center justify-between shadow-md animate-bounce">
                <div className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-400 stroke-[3]" />
                  <span className="font-semibold">{notification}</span>
                </div>
                <span className="text-[10px] bg-white/20 py-0.5 px-2 rounded font-mono">SISTEMA RE-RUTEO</span>
              </div>
            )}

            {/* Column 1: Report Incident Form (col-span-5) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                <span className="text-[10px] bg-red-50 text-[#E71832] font-bold px-2.5 py-0.5 rounded-full uppercase">
                  Centro de Despacho AC
                </span>
                <h3 className="text-lg font-black mt-3 text-slate-800">Reportar Accidente o Demora</h3>
                <p className="text-xs text-slate-500 mt-1">Registra eventos imprevistos para alertar al cliente y cambiar de ruta.</p>

                <form onSubmit={handleSubmit} className="space-y-4 mt-6">
                  
                  {/* Incident Type Select */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 block">Tipo de Incidencia</label>
                    <select
                      id="incident-type"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E71832] transition-all cursor-pointer"
                      value={type}
                      onChange={(e: any) => setType(e.target.value)}
                    >
                      <option value="traffic">Tránsito Atascado (Embotellamiento)</option>
                      <option value="roadblock">Calle Cerrada / Obra Municipal</option>
                      <option value="accident">Accidente de Tránsito</option>
                      <option value="vehicle_issue">Desperfecto Mecánico (Camión)</option>
                      <option value="dev_refusal">Devolución (Sustitución rechazada)</option>
                      <option value="other">Situación Inusual</option>
                    </select>
                  </div>

                  {/* Severity selection */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 block">Severidad / Impacto de Demora</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: 'low' as const, label: 'Línea (+5m)', color: 'border-yellow-200 text-yellow-600 hover:bg-yellow-50' },
                        { value: 'medium' as const, label: 'Media (+15m)', color: 'border-amber-200 text-amber-700 hover:bg-amber-50' },
                        { value: 'high' as const, label: 'Crítica (+35m)', color: 'border-red-200 text-[#E71832] hover:bg-red-50' }
                      ].map((sev) => (
                        <button
                          key={sev.value}
                          type="button"
                          onClick={() => setSeverity(sev.value)}
                          className={`border p-2 rounded-xl text-[10px] font-bold text-center transition-all cursor-pointer ${
                            severity === sev.value
                              ? 'bg-slate-900 border-slate-900 text-white'
                              : sev.color
                          }`}
                        >
                          {sev.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Associated Store */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 block">Tienda Más Cercana o Afectada</label>
                    <select
                      id="incident-store"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E71832] transition-all cursor-pointer"
                      value={storeId}
                      onChange={(e) => setStoreId(e.target.value)}
                    >
                      <option value="">Ninguna - Demora General de Ruta</option>
                      {routeStops.map(store => (
                        <option key={store.id} value={store.id}>
                          {store.clientName} ({store.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Incident Description */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 block">Descripción Narrativa</label>
                    <textarea
                      id="incident-description"
                      rows={3}
                      placeholder="Describe qué ocurrió de forma concisa..."
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E71832] transition-all"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    id="report-incident-btn"
                    className="w-full py-2.5 bg-[#E71832] text-white font-semibold rounded-xl text-xs hover:bg-[#c2142a] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-[#E71832]/10"
                  >
                    <Plus size={14} className="stroke-[3]" />
                    Notificar Incidencia
                  </button>
                </form>
              </div>
            </div>

            {/* Column 2: Active incident timeline & ALTERNATIVE BYPASS ROADS */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Dynamic Route Bypass options Matrix (Cambio de ruta) */}
              <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                <span className="text-[10px] bg-[#723926] text-white font-bold px-2.5 py-0.5 rounded-full uppercase">
                  Alternativas de Trayecto Activas
                </span>
                <h3 className="text-lg font-black mt-3 text-slate-800">Recalcular Tránsito: Redireccionamiento</h3>
                <p className="text-xs text-slate-500 mt-1">Si hay incidentes, cambia tu ruta para liberar demoras en las tiendas.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                  
                  {/* Route index 0: Standard route */}
                  <div
                    onClick={() => handleBypassRoute(0)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      activeRouteIndex === 0
                        ? 'border-[#E71832] bg-red-50/10'
                        : 'border-slate-100 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex justify-between items-start text-left">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">1. Trayecto Estándar</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Vía López Mateos / Av. Central</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        activeRouteIndex === 0 ? 'bg-[#E71832] text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {activeRouteIndex === 0 ? 'Conduciendo' : 'Seleccionar'}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-left">
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <p className="text-slate-400 font-bold text-[9px] uppercase">Rendimiento</p>
                        <p className="font-extrabold text-slate-700 mt-0.5">Demora de Tráfico</p>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <p className="text-slate-400 font-bold text-[9px] uppercase">Arribo Promedio</p>
                        <p className="font-extrabold text-[#723926] mt-0.5">Establecido</p>
                      </div>
                    </div>
                  </div>

                  {/* Route index 1: Bypass route via Av. Universidad */}
                  <div
                    onClick={() => handleBypassRoute(1)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                      activeRouteIndex === 1
                        ? 'border-emerald-600 bg-emerald-50/20'
                        : 'border-slate-100 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex justify-between items-start text-left">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
                          2. Bypass Av. Universidad
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded uppercase">
                            veloz
                          </span>
                        </h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Añade +1.8 km (Evita embotellamiento)</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        activeRouteIndex === 1 ? 'bg-emerald-600 text-white' : 'bg-green-50 text-green-700 border border-green-150'
                      }`}>
                        {activeRouteIndex === 1 ? 'Conduciendo' : 'Desviar Aquí'}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-left">
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <p className="text-slate-400 font-bold text-[9px] uppercase">Ahorro Estimado</p>
                        <p className="font-extrabold text-emerald-600 mt-0.5">-25 min en ruta</p>
                      </div>
                      <div className="bg-slate-50 p-2.5 rounded-xl">
                        <p className="text-slate-400 font-bold text-[9px] uppercase">Estatus de vialidad</p>
                        <p className="font-extrabold text-slate-700 mt-0.5 flex items-center gap-1">
                          Flujo Libre <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                        </p>
                      </div>
                    </div>
                  </div>

                </div>

                <p className="text-[11px] text-slate-400 mt-4 leading-relaxed font-mono">
                  *Nota: Al desviar el trayecto hacia el Bypass, se actualizarán dinámicamente las estimaciones de arribo (ETA Countdown) de tus siguientes paradas de entrega en el camión.
                </p>
              </div>

              {/* Active Log entries list */}
              <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 mb-4">Registro Histórico de Incidentes del Turno</h3>

                <div className="space-y-3">
                  {parsedIncidents.length === 0 ? (
                    <div className="text-center py-6 border border-dashed border-slate-100 rounded-xl bg-slate-50/50">
                      <Compass size={24} className="mx-auto text-slate-350 opacity-60 mb-2" />
                      <p className="text-xs text-slate-500 font-medium">No hay incidentes activos registrados.</p>
                      <p className="text-[10px] text-slate-400 mt-1">El trayecto fluye según los plazos acordados.</p>
                    </div>
                  ) : (
                    parsedIncidents.map((inc) => (
                      <div key={inc.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-4 text-left">
                        <div className="flex gap-3">
                          <span className={`p-2.5 rounded-xl self-start ${
                            inc.severity === 'high' ? 'bg-red-50 text-[#E71832] border border-red-150' :
                            inc.severity === 'medium' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            <AlertCircle size={16} />
                          </span>

                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-800">
                                {inc.type === 'traffic' ? 'Embotellamiento Vial' :
                                 inc.type === 'accident' ? 'Accidente reportado' :
                                 inc.type === 'roadblock' ? 'Obra / Desvío calle' :
                                 inc.type === 'vehicle_issue' ? 'Desperfecto Mecánico' :
                                 inc.type === 'dev_refusal' ? 'Devolución (Sust. rechazada)' : 'Incidencia operativa'}
                              </span>
                              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${
                                inc.status === 'resolved' ? 'bg-green-150 text-green-800' : 'bg-[#723926]/10 text-[#723926]'
                              }`}>
                                {inc.status === 'resolved' ? 'Resuelto' : 'Activo'}
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                              {inc.description}
                            </p>
                            
                            {inc.storeId && (
                              <p className="text-[10px] text-[#723926] mt-1.5 font-semibold flex items-center gap-1">
                                <MapPin size={11} className="text-[#723926]" /> Ubicación: {routeStops.find(s => String(s.id) === inc.storeId)?.clientName}
                              </p>
                            )}

                            <p className="text-[9px] text-slate-400 mt-2 font-mono flex items-center gap-1">
                              <Calendar size={10} />
                              Reportado: {inc.timestamp}
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-1.5 shrink-0 self-center">
                          {inc.status === 'active' && (
                            <button
                              type="button"
                              onClick={() => resolveIncident(inc.id)}
                              className="p-1 px-2.5 bg-emerald-600 text-white font-bold text-[10px] rounded-lg hover:bg-emerald-700 transition-all flex items-center gap-0.5 cursor-pointer"
                            >
                              Resolver
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => deleteIncident(inc.id)}
                            title="Eliminar Reporte"
                            className="p-1.5 text-slate-400 hover:bg-slate-150 rounded-lg hover:text-red-650 cursor-pointer transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>
        </main>
      </div>
    </div>
  );
};
