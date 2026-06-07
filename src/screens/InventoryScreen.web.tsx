/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import {
  Search,
  RotateCcw,
  AlertOctagon,
  HelpCircle,
  Compass,
  LayoutDashboard,
  Truck,
  AlertTriangle,
  LogOut,
  RefreshCw
} from 'lucide-react';

interface InventoryScreenProps {
  navigation: any;
}

export const InventoryScreen: React.FC<InventoryScreenProps> = ({ navigation }) => {
  const { user, inventory, updateProduct, logout } = useAppStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedProductId, setSelectedProductId] = useState<string>('PRD-103'); // Default to Fanta (has critical prediction)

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

  // Map Zustand products to the downloaded web layout's TruckItem schema dynamically
  const getBrandFromName = (name: string) => {
    if (name.includes('Coca-Cola')) return 'Coca-Cola';
    if (name.includes('Fanta')) return 'Fanta';
    if (name.includes('Sprite')) return 'Sprite';
    if (name.includes('Ciel')) return 'Ciel';
    if (name.includes('Papas') || name.includes('Sabritas')) return 'Sabritas';
    if (name.includes('Rufles')) return 'Ruffles';
    return 'Arca';
  };

  const getImageByCategory = (category: string) => {
    if (category === 'Refrescos') return '🥤';
    if (category === 'Agua') return '💧';
    if (category === 'Snacks') return '🥔';
    return '📦';
  };

  const getPriceByCategory = (category: string) => {
    if (category === 'Refrescos') return 18;
    if (category === 'Agua') return 12;
    return 16;
  };

  const stock = inventory.map(p => {
    const quantityLoaded = Math.round(p.stockMinimo * 1.8);
    const quantityRemaining = p.stockActual;
    const status = quantityRemaining === 0 ? 'depleted' as const :
                   quantityRemaining < p.stockMinimo ? 'critical' as const : 'optimal' as const;
    return {
      productId: p.id,
      product: {
        id: p.id,
        name: p.name,
        brand: getBrandFromName(p.name),
        category: p.category,
        price: getPriceByCategory(p.category),
        image: getImageByCategory(p.category),
        popularityScore: p.id === 'PRD-101' ? 98 : p.id === 'PRD-102' ? 89 : p.id === 'PRD-103' ? 75 : 80
      },
      quantityLoaded,
      quantityRemaining,
      status,
      warehouseThreshold: p.stockMinimo
    };
  });

  // Filter stock items
  const filteredStock = stock.filter(item => {
    const matchesSearch = item.product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.product.brand.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === 'all' || item.product.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const selectedItem = stock.find(item => item.productId === selectedProductId) || stock[0];

  // Static predictions mapped to store items
  const activePrediction = selectedItem.productId === 'PRD-103' ? {
    originalProductId: 'PRD-103',
    recommendedProductId: 'PRD-104',
    confidenceScore: 0.94,
    reason: 'Excelente afinidad en este sector: 94% de clientes aprueban Sprite ante desabasto de Fanta. Ambos comparten categoría de sabor cítrico y precio idéntico.',
    salesStatRetention: 92
  } : selectedItem.productId === 'PRD-102' ? {
    originalProductId: 'PRD-102',
    recommendedProductId: 'PRD-101',
    confidenceScore: 0.98,
    reason: '98% de fidelidad de marca: el cliente prefiere retornar al sabor original clásico de Coca-Cola que cambiarse a otra categoría de sabor.',
    salesStatRetention: 97
  } : null;

  // Categories list
  const categories = ['all', 'Refrescos', 'Agua', 'Snacks'];

  const handleForceDepletion = (productId: string) => {
    const p = inventory.find(item => item.id === productId);
    if (p) {
      updateProduct({
        ...p,
        stockActual: 0
      });
    }
  };

  const handleRestoreStock = (productId: string) => {
    const p = inventory.find(item => item.id === productId);
    if (p) {
      updateProduct({
        ...p,
        stockActual: Math.round(p.stockMinimo * 1.8)
      });
    }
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
              { id: 'map' as const, label: 'Mapa e Interactivo', icon: Compass, color: 'text-[#E71832] bg-[#E71832]/5 border-[#E71832]/10', action: () => navigation.navigate('Ruta') },
              { id: 'dashboard' as const, label: 'Dashboard Operaciones', icon: LayoutDashboard, color: 'text-indigo-600 bg-indigo-50 border-indigo-100', action: () => navigation.navigate('Inicio') },
              { id: 'inventory' as const, label: 'Inventario Camión (SKU)', icon: Truck, color: 'text-emerald-700 bg-emerald-50 border-emerald-100', action: () => {} },
              { id: 'incidents' as const, label: 'Incidentes de Ruta', icon: AlertTriangle, color: 'text-amber-700 bg-amber-50 border-amber-100', action: () => navigation.navigate('Más', { screen: 'Incidentes' }) }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === 'inventory';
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
            
            {/* Simulation tools panel */}
            <div className="col-span-12 bg-white rounded-3xl border border-gray-100 p-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-[10px] bg-[#723926] text-white px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Simulador de Pérdidas de Stock
                </span>
                <h3 className="text-sm font-bold text-slate-800 mt-1">
                  Simula un desabasto repentino para ver la magia de la predicción en acción
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Presiona el botón "Agotar" para simular que no traes stock en el camión, luego ve al mapa de la ruta para ver cómo el cliente puede resolverlo proactivamente.
                </p>
              </div>
            </div>

            {/* Main Content Areas: List of stock */}
            <div className="lg:col-span-7 space-y-4">
              
              {/* Search and filters stack */}
              <div className="bg-white rounded-3xl border border-gray-100 p-5 shadow-sm space-y-4">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                    <Search size={16} />
                  </span>
                  <input
                    type="text"
                    id="inventory-search"
                    placeholder="Buscar por producto, marca o categoría..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E71832] focus:border-transparent transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                {/* Quick Filters */}
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold select-none cursor-pointer border transition-all ${
                        activeCategory === cat
                          ? 'bg-[#E71832] text-white border-transparent shadow-sm'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {cat === 'all' ? 'Ver Todos' : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Truck loaded products stream */}
              <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                
                <div className="bg-slate-50/55 border-b border-gray-100 px-6 py-3 flex justify-between items-center text-xs text-slate-400 font-bold uppercase tracking-wider">
                  <span>DETALLE SKU</span>
                  <span className="mr-8">CARGA DISPONIBLE</span>
                </div>

                <div className="divide-y divide-gray-100">
                  {filteredStock.map((item) => {
                    const selected = selectedItem.productId === item.productId;
                    const depleted = item.quantityRemaining === 0;
                    const critical = item.quantityRemaining > 0 && item.quantityRemaining < item.warehouseThreshold;

                    let badgeColor = "bg-emerald-50 text-emerald-700 border-emerald-100";
                    let badgeLabel = "Óptimo";

                    if (depleted) {
                      badgeColor = "bg-red-50 text-[#E71832] border-red-100";
                      badgeLabel = "AGOTADO";
                    } else if (critical) {
                      badgeColor = "bg-amber-50 text-amber-700 border-amber-100";
                      badgeLabel = "CRÍTICO";
                    }

                    return (
                      <div
                        key={item.productId}
                        className={`p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                          selected ? 'bg-[#723926]/5' : 'hover:bg-slate-50/50'
                        }`}
                        onClick={() => setSelectedProductId(item.productId)}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0">
                            {item.product.image}
                          </span>
                          <div className="text-left min-w-0">
                            <p className={`text-xs font-bold leading-tight truncate ${selected ? 'text-slate-900' : 'text-slate-700'}`}>
                              {item.product.name}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1 truncate">
                              {item.product.brand} • {item.product.category}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                            {badgeLabel}
                          </span>

                          <div className="text-right w-24">
                            <p className="text-xs font-mono font-black text-slate-800">
                              {item.quantityRemaining} <span className="text-[9px] text-slate-400 font-normal">/ {item.quantityLoaded}</span>
                            </p>
                            <div className="w-full bg-slate-100 h-1 rounded-full mt-1 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${depleted ? 'bg-[#E71832]' : critical ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                style={{ width: `${(item.quantityRemaining / item.quantityLoaded) * 100}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0 px-1">
                            {depleted ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRestoreStock(item.productId);
                                }}
                                title="Restaurar stock al 100%"
                                className="p-1 px-2.5 rounded-lg border border-slate-200 text-xs text-[#723926] bg-white hover:bg-slate-50 cursor-pointer transition-all flex items-center gap-0.5"
                              >
                                <RotateCcw size={12} /> Reabastecer
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleForceDepletion(item.productId);
                                }}
                                title="Simular agotamiento de stock"
                                className="p-1 px-2 rounded-lg border border-red-200 text-xs text-[#E71832] bg-red-50 hover:bg-red-100 cursor-pointer transition-all flex items-center gap-0.5"
                              >
                                <AlertOctagon size={12} /> Agotar
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>

            {/* Column 2: Selected Product Deep stats */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase">
                  Especificación SKU
                </span>

                <div className="flex items-center gap-4 mt-4 text-left">
                  <span className="text-4xl w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center shadow-inner">
                    {selectedItem.product.image}
                  </span>
                  <div>
                    <h4 className="text-md font-bold text-slate-800 leading-snug">{selectedItem.product.name}</h4>
                    <p className="text-xs text-slate-400 mt-1">{selectedItem.product.brand} • {selectedItem.product.category}</p>
                    <p className="text-xs text-slate-600 mt-0.5">Precio pactado: <strong>${selectedItem.product.price} MXN / Cto</strong></p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6 text-xs border-t border-slate-100 pt-4">
                  <div className="bg-slate-50 p-3 rounded-xl">
                    <p className="text-slate-400 font-bold lowercase">Carga de fábrica</p>
                    <p className="text-lg font-black font-mono text-slate-700 mt-0.5">{selectedItem.quantityLoaded} Cajas</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl">
                    <p className="text-slate-400 font-bold lowercase">Nivel de venta local</p>
                    <p className="text-lg font-black font-mono text-[#E71832] mt-0.5">{selectedItem.product.popularityScore}%</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-[#723926] to-[#512517] text-white rounded-3xl p-6 shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#E71832]/20 rounded-full blur-xl -translate-y-6" />

                <div className="relative z-10">
                  <span className="bg-[#E71832] text-white text-[9px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full inline-block">
                    Precisión de Afinidades Tuali-Predict
                  </span>
                  
                  <h3 className="text-md font-black mt-3 text-slate-150">Predicción de Intercambio Innovadora</h3>
                  <p className="text-xs text-yellow-105/80 mt-1">Sugerencias estadísticas de venta en caso de faltantes.</p>

                  {activePrediction ? (
                    <div className="mt-5 space-y-4">
                      <div className="bg-white/10 rounded-2xl p-4 flex items-center justify-between border border-white/5 text-xs">
                        <div>
                          <span className="text-white/50 block text-[9px] uppercase font-bold">Faltante</span>
                          <span className="font-extrabold truncate max-w-[124px] block mt-0.5 text-yellow-102">
                            {selectedItem.product.name.replace(' 600ml', '').replace(' 500ml', '')}
                          </span>
                        </div>
                        
                        <div className="flex flex-col items-center">
                          <span className="text-[10px] text-emerald-300 font-bold bg-[#10b981]/20 px-1.5 py-0.5 rounded border border-[#10b981]/10">
                            ✓ {(activePrediction.confidenceScore * 100)}%
                          </span>
                          <div className="w-12 h-0.5 bg-dashed border-t border-white/20 mt-1.5" />
                        </div>

                        <div className="text-right">
                          <span className="text-white/50 block text-[9px] uppercase font-bold">Sustituto Propuesto</span>
                          <span className="font-extrabold truncate max-w-[124px] block mt-0.5 text-emerald-400">
                            {stock.find(s => s.productId === activePrediction.recommendedProductId)?.product.name.replace(' 600ml', '').replace(' 500ml', '')}
                          </span>
                        </div>
                      </div>

                      <div className="text-xs space-y-2">
                        <p className="text-slate-200/90 leading-relaxed bg-white/5 p-3 rounded-xl border border-white/5">
                          <strong>Motivo IA:</strong> {activePrediction.reason}
                        </p>
                        
                        <div className="bg-white/5 px-3 py-2.5 rounded-xl border border-white/5 flex justify-between items-center">
                          <span className="text-slate-350">Retención de Ventas Estimado:</span>
                          <strong className="text-emerald-400 font-mono text-sm">{activePrediction.salesStatRetention}% de Ingresos preservados</strong>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 text-center py-8 border border-dashed border-white/10 rounded-2xl bg-white/5">
                      <p className="text-xs text-white/70">Este producto tiene abastecimiento local estable.</p>
                      <p className="text-[10px] text-white/50 mt-1 max-w-[200px] mx-auto">Selecciona Fanta Naranja o Coca-Cola Sin Azúcar para ver su recomendación.</p>
                    </div>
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
