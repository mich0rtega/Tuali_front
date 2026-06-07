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
  RefreshCw,
  CupSoda,
  Droplet,
  Cookie,
  Package,
  X,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

// Helper de mapeo de imágenes de producto
const getProductImage = (name: string) => {
  const n = name.toLowerCase().replace(/\s*-\s*/g, '-');
  if (n.includes('coca-cola zero') || n.includes('coca-cola light') || n.includes('coca-cola sin')) {
    return 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('coca-cola')) {
    return 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('powerade')) {
    return 'https://images.unsplash.com/photo-1525397053281-a37d8a2ff7ce?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('del valle')) {
    return 'https://images.unsplash.com/photo-1579630942078-100a2f8e9052?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('topo chico') || n.includes('ciel') || n.includes('agua') || n.includes('water')) {
    return 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('fanta')) {
    return 'https://images.unsplash.com/photo-1624517452488-04869289c4ca?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('sprite')) {
    return 'https://images.unsplash.com/photo-1625772291427-59c251d1e4ca?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('papas') || n.includes('sabritas') || n.includes('rufles') || n.includes('snack')) {
    return 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=120&auto=format&fit=crop&q=60';
  }
  return 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=120&auto=format&fit=crop&q=60';
};

interface InventoryScreenProps {
  navigation: any;
}

export const InventoryScreen: React.FC<InventoryScreenProps> = ({ navigation }) => {
  const { user, inventory, updateProduct, logout } = useAppStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'categorias' | 'cargaHoy' | 'cargas'>('categorias');
  const [expandedWebGroups, setExpandedWebGroups] = useState<Record<string, boolean>>({});
  const [selectedProductId, setSelectedProductId] = useState<string>('PRD-103'); // Default to Fanta
  const [webModalVisible, setWebModalVisible] = useState(false);
  const [webModalMode, setWebModalMode] = useState<'create' | 'edit'>('edit');
  const [webFormProductId, setWebFormProductId] = useState<string | null>(null);
  const [webFormName, setWebFormName] = useState('');
  const [webFormCat, setWebFormCat] = useState('Refrescos');
  const [webFormStock, setWebFormStock] = useState('');
  const [webFormMin, setWebFormMin] = useState('');

  const handleOpenCrudModal = (prod: any | null, mode: 'create' | 'edit') => {
    setWebModalMode(mode);
    if (prod) {
      setWebFormProductId(prod.id);
      setWebFormName(prod.name);
      setWebFormCat(prod.category);
      setWebFormStock(String(prod.stockActual));
      setWebFormMin(String(prod.stockMinimo));
    }
    setWebModalVisible(true);
  };

  const handleWebSave = () => {
    if (!webFormStock) {
      alert('Completa todos los campos');
      return;
    }
    const originalProd = inventory.find(i => i.id === webFormProductId);
    if (originalProd) {
      updateProduct?.({
        ...originalProd,
        stockActual: Number(webFormStock),
        cargaId: 'Carga #101',
        fecha: '2026-06-07'
      });
    }
    setWebModalVisible(false);
  };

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
    if (category === 'Refrescos') return <CupSoda size={18} className="text-[#E71832]" />;
    if (category === 'Agua') return <Droplet size={18} className="text-blue-500" />;
    if (category === 'Snacks') return <Cookie size={18} className="text-amber-600" />;
    return <Package size={18} className="text-slate-500" />;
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
      warehouseThreshold: p.stockMinimo,
      cargaId: p.cargaId || 'Sin Carga',
      fecha: p.fecha || 'Sin Fecha'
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
  const activePrediction = selectedItem ? (selectedItem.productId === 'PRD-103' ? {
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
  } : null) : null;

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
                  Simula un desabasto repentino para ver el análisis de sustitución en acción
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

                {/* View Mode Switcher */}
                <div className="flex gap-2 p-1 bg-slate-150 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setViewMode('categorias')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer border-0 ${
                      viewMode === 'categorias' ? 'bg-white text-slate-850 shadow-sm' : 'text-slate-550 hover:text-slate-700 bg-transparent'
                    }`}
                  >
                    Catálogo
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('cargaHoy')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer border-0 ${
                      viewMode === 'cargaHoy' ? 'bg-white text-slate-850 shadow-sm' : 'text-slate-550 hover:text-slate-700 bg-transparent'
                    }`}
                  >
                    Carga de Hoy
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('cargas')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer border-0 ${
                      viewMode === 'cargas' ? 'bg-white text-slate-850 shadow-sm' : 'text-slate-550 hover:text-slate-700 bg-transparent'
                    }`}
                  >
                    Historial
                  </button>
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
                  <div className="flex items-center gap-4">
                    <span className="mr-4">CARGA DISPONIBLE</span>
                  </div>
                </div>

                <div className="divide-y divide-gray-100">
                  {(() => {
                    if (viewMode === 'categorias') {
                      // Group products by Category
                      const categoryGroupsMap: Record<string, typeof stock> = {};
                      filteredStock.forEach((item) => {
                        const cat = item.product.category;
                        if (!categoryGroupsMap[cat]) {
                          categoryGroupsMap[cat] = [];
                        }
                        categoryGroupsMap[cat].push(item);
                      });
                      const categoryGroups = Object.keys(categoryGroupsMap).map((cat) => ({
                        category: cat,
                        items: categoryGroupsMap[cat]
                      }));

                      if (categoryGroups.length === 0) {
                        return (
                          <div className="p-8 text-center text-slate-400 text-sm">
                            No se encontraron productos
                          </div>
                        );
                      }

                      return categoryGroups.map((group) => (
                        <div key={group.category} className="p-4 bg-white border-b border-gray-100 last:border-0">
                          {/* Category header */}
                          <div className="flex items-center gap-2 mb-3 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            {getImageByCategory(group.category)}
                            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{group.category}</h4>
                          </div>

                          {/* Items in Category */}
                          <div className="space-y-2">
                            {group.items.map((item) => {
                              const selected = selectedItem && selectedItem.productId === item.productId;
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
                                  className={`p-3 rounded-2xl flex items-center justify-between gap-4 transition-colors cursor-pointer border ${
                                    selected ? 'bg-[#723926]/5 border-[#723926]/10' : 'hover:bg-slate-50/55 border-transparent'
                                  }`}
                                  onClick={() => setSelectedProductId(item.productId)}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <img
                                      src={getProductImage(item.product.name)}
                                      className="w-10 h-10 object-cover rounded-xl shadow-sm border border-slate-100 shrink-0"
                                      alt={item.product.name}
                                    />
                                    <div className="text-left min-w-0">
                                      <p className={`text-xs font-bold leading-tight truncate ${selected ? 'text-slate-900' : 'text-slate-700'}`}>
                                        {item.product.name}
                                      </p>
                                      <p className="text-[9px] text-slate-400 mt-1 truncate">
                                        {item.cargaId} · {item.fecha}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3 shrink-0">
                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                                      {badgeLabel}
                                    </span>

                                    <div className="text-right w-20">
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

                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const originalProd = inventory.find(i => i.id === item.productId);
                                        if (originalProd) {
                                          const isAlreadyLoaded = originalProd.cargaId === 'Carga #101' && originalProd.fecha === '2026-06-07';
                                          updateProduct({
                                            ...originalProd,
                                            stockActual: isAlreadyLoaded ? originalProd.stockActual + 1 : originalProd.stockActual,
                                            cargaId: 'Carga #101',
                                            fecha: '2026-06-07'
                                          });
                                        }
                                      }}
                                      className="w-7 h-7 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center cursor-pointer shadow-sm active:scale-95 transition-all border-0 font-bold text-base"
                                      title="Sumar 1 unidad a la carga de hoy"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ));
                    } else if (viewMode === 'cargaHoy') {
                      // Filter stock items that are in today's load
                      const todayStock = filteredStock.filter(item => item.cargaId === 'Carga #101' && item.fecha === '2026-06-07' && item.quantityRemaining > 0);
                      
                      // Group today's load products by Category
                      const categoryGroupsMap: Record<string, typeof stock> = {};
                      todayStock.forEach((item) => {
                        const cat = item.product.category;
                        if (!categoryGroupsMap[cat]) {
                          categoryGroupsMap[cat] = [];
                        }
                        categoryGroupsMap[cat].push(item);
                      });
                      const categoryGroups = Object.keys(categoryGroupsMap).map((cat) => ({
                        category: cat,
                        items: categoryGroupsMap[cat]
                      }));

                      if (todayStock.length === 0) {
                        return (
                          <div className="p-8 text-center text-slate-400 text-sm space-y-1">
                            <p className="font-bold">La carga de hoy está vacía</p>
                            <p className="text-xs text-slate-400">Presiona el "+" de algún producto en el Catálogo para cargarlo.</p>
                          </div>
                        );
                      }

                      return categoryGroups.map((group) => (
                        <div key={group.category} className="p-4 bg-white border-b border-gray-100 last:border-0">
                          {/* Category header */}
                          <div className="flex items-center gap-2 mb-3 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            {getImageByCategory(group.category)}
                            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{group.category}</h4>
                          </div>

                          {/* Items in Category */}
                          <div className="space-y-2">
                            {group.items.map((item) => {
                              const selected = selectedItem && selectedItem.productId === item.productId;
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
                                  className={`p-3 rounded-2xl flex items-center justify-between gap-4 transition-colors cursor-pointer border ${
                                    selected ? 'bg-[#723926]/5 border-[#723926]/10' : 'hover:bg-slate-50/55 border-transparent'
                                  }`}
                                  onClick={() => setSelectedProductId(item.productId)}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <img
                                      src={getProductImage(item.product.name)}
                                      className="w-10 h-10 object-cover rounded-xl shadow-sm border border-slate-100 shrink-0"
                                      alt={item.product.name}
                                    />
                                    <div className="text-left min-w-0">
                                      <p className={`text-xs font-bold leading-tight truncate ${selected ? 'text-slate-900' : 'text-slate-700'}`}>
                                        {item.product.name}
                                      </p>
                                      <p className="text-[9px] text-slate-400 mt-1 truncate">
                                        {item.cargaId} · {item.fecha}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-3 shrink-0">
                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                                      {badgeLabel}
                                    </span>

                                    <div className="text-right w-20">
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

                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const originalProd = inventory.find(i => i.id === item.productId);
                                        if (originalProd) {
                                          const isAlreadyLoaded = originalProd.cargaId === 'Carga #101' && originalProd.fecha === '2026-06-07';
                                          updateProduct({
                                            ...originalProd,
                                            stockActual: isAlreadyLoaded ? originalProd.stockActual + 1 : originalProd.stockActual,
                                            cargaId: 'Carga #101',
                                            fecha: '2026-06-07'
                                          });
                                        }
                                      }}
                                      className="w-7 h-7 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center cursor-pointer shadow-sm active:scale-95 transition-all border-0 font-bold text-base"
                                      title="Sumar 1 unidad a la carga de hoy"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ));
                    } else {
                      // Group products by Carga and Date
                      const groupedStock: Record<string, typeof stock> = {};
                      filteredStock.forEach((item) => {
                        const key = `${item.cargaId}_${item.fecha}`;
                        if (!groupedStock[key]) {
                          groupedStock[key] = [];
                        }
                        groupedStock[key].push(item);
                      });

                      const stockGroups = Object.keys(groupedStock).map((key) => {
                        const [cargaId, fecha] = key.split('_');
                        return {
                          key,
                          cargaId,
                          fecha,
                          items: groupedStock[key]
                        };
                      });
                      stockGroups.sort((a, b) => b.fecha.localeCompare(a.fecha) || b.cargaId.localeCompare(a.cargaId));

                      if (stockGroups.length === 0) {
                        return (
                          <div className="p-8 text-center text-slate-400 text-sm">
                            No se encontraron productos
                          </div>
                        );
                      }

                      return stockGroups.map((group) => {
                        const isExpanded = !!expandedWebGroups[group.key];
                        return (
                          <div key={group.key} className="p-4 bg-white border-b border-gray-100 last:border-0 text-left">
                            {/* Header del grupo */}
                            <div 
                              onClick={() => {
                                setExpandedWebGroups(prev => ({ ...prev, [group.key]: !prev[group.key] }));
                              }}
                              className="flex items-center gap-2 mb-3 bg-slate-50 hover:bg-slate-100/80 p-2.5 rounded-xl border border-slate-100 cursor-pointer select-none transition-colors"
                            >
                              <Truck size={16} className="text-[#E71832]" />
                              <div>
                                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{group.cargaId}</h4>
                                <p className="text-[10px] text-slate-500 font-medium">{group.fecha}</p>
                              </div>
                              <div className="ml-auto flex items-center gap-2">
                                {isExpanded ? (
                                  <ChevronUp size={16} className="text-slate-400" />
                                ) : (
                                  <ChevronDown size={16} className="text-slate-400" />
                                )}
                              </div>
                            </div>

                            {/* Items del grupo (rendered only when expanded) */}
                            {isExpanded && (
                              <div className="space-y-2 pl-1 transition-all">
                                {group.items.map((item) => {
                                  const depleted = item.quantityRemaining === 0;
                                  const critical = item.quantityRemaining > 0 && item.quantityRemaining < item.warehouseThreshold;
                                  const qtyLoaded = item.quantityLoaded;
                                  const qtyRemaining = item.quantityRemaining;
                                  const qtySalidas = Math.max(0, qtyLoaded - qtyRemaining);

                                  let badgeColor = "bg-emerald-50 text-emerald-700 border-emerald-100";
                                  let badgeLabel = "Óptimo";

                                  if (depleted) {
                                    badgeColor = "bg-red-50 text-[#E71832] border-red-100";
                                    badgeLabel = "AGOTADO";
                                  } else if (critical) {
                                    badgeColor = "bg-amber-50 text-amber-700 border-amber-100";
                                    badgeLabel = "CRÍTICO";
                                  }

                                  let textBadgeColor = depleted ? 'text-red-500' : critical ? 'text-amber-500' : 'text-emerald-500';

                                  return (
                                    <div
                                      key={item.productId}
                                      className="p-3 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-100 bg-white hover:border-slate-200 transition-colors"
                                    >
                                      <div className="flex items-center gap-3 min-w-0">
                                        <img
                                          src={getProductImage(item.product.name)}
                                          className="w-10 h-10 object-cover rounded-xl shadow-sm border border-slate-100 shrink-0"
                                          alt={item.product.name}
                                        />
                                        <div className="text-left min-w-0">
                                          <p className="text-xs font-bold leading-tight text-slate-700 truncate">
                                            {item.product.name}
                                          </p>
                                          <p className="text-[9px] text-slate-400 mt-1 truncate">
                                            {item.product.category} • Código: {item.productId}
                                          </p>
                                        </div>
                                      </div>

                                      <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0">
                                        <div className="flex gap-4 text-center">
                                          <div className="bg-blue-50/60 border border-blue-100/40 px-3 py-1.5 rounded-xl min-w-[70px]">
                                            <span className="block text-[8px] font-bold text-blue-500 uppercase tracking-wide">Entradas</span>
                                            <span className="text-xs font-black text-blue-700 font-mono">{qtyLoaded}</span>
                                          </div>
                                          <div className="bg-amber-50/60 border border-amber-100/40 px-3 py-1.5 rounded-xl min-w-[70px]">
                                            <span className="block text-[8px] font-bold text-amber-500 uppercase tracking-wide">Salidas</span>
                                            <span className="text-xs font-black text-amber-700 font-mono">{qtySalidas}</span>
                                          </div>
                                          <div className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl min-w-[70px]">
                                            <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">Stock</span>
                                            <span className={`text-xs font-black font-mono ${textBadgeColor}`}>{qtyRemaining}</span>
                                          </div>
                                        </div>

                                        <span className={`text-[9px] font-bold px-2 py-1 rounded-full border shrink-0 ${badgeColor}`}>
                                          {badgeLabel}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      });
                    }
                  })()}
                </div>

              </div>
            </div>

            {/* Column 2: Selected Product Deep stats */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
                <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase">
                  Especificación SKU
                </span>

                {selectedItem && (
                  <>
                    <div className="flex items-center gap-4 mt-4 text-left">
                      <img
                        src={getProductImage(selectedItem.product.name)}
                        className="w-16 h-16 object-cover rounded-2xl shadow-md border border-slate-100 shrink-0"
                        alt={selectedItem.product.name}
                      />
                      <div>
                        <h4 className="text-md font-bold text-slate-800 leading-snug">{selectedItem.product.name}</h4>
                        <p className="text-xs text-slate-400 mt-1">{selectedItem.product.category} • Código: {selectedItem.productId}</p>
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

                    <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => handleOpenCrudModal(inventory.find(i => i.id === selectedItem.productId) || null, 'edit')}
                        className="w-full py-2.5 bg-[#E71832] hover:bg-red-750 text-white text-xs font-bold rounded-xl transition-all border-0 cursor-pointer text-center"
                      >
                        Ajustar Stock
                      </button>
                    </div>
                  </>
                )}
              </div>

              <div className="bg-gradient-to-br from-[#723926] to-[#512517] text-white rounded-3xl p-6 shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#E71832]/20 rounded-full blur-xl -translate-y-6" />

                <div className="relative z-10">
                  <span className="bg-[#E71832] text-white text-[9px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full inline-block">
                    Frecuencias de Afinidades Tuali-Analyst
                  </span>
                  
                  <h3 className="text-md font-black mt-3 text-slate-150">Análisis de Sustitución Histórica</h3>
                  <p className="text-xs text-yellow-100/85 mt-1">Sugerencias estadísticas de venta en caso de faltantes.</p>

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
                          <strong>Motivo del análisis:</strong> {activePrediction.reason}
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

      {/* Web CRUD Modal */}
      {webModalVisible && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-slate-100 text-slate-800 text-left relative animate-in zoom-in duration-200">
            <button
              type="button"
              onClick={() => setWebModalVisible(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer border-0 bg-transparent p-0"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-black text-slate-900 mb-4">
              Detalle de Producto
            </h3>

            <div className="space-y-4">
              <div className="flex items-center gap-4 bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                <img
                  src={getProductImage(webFormName)}
                  className="w-14 h-14 object-cover rounded-xl shadow-sm border border-slate-200"
                  alt={webFormName}
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-800 leading-tight">{webFormName}</h4>
                  <p className="text-xs text-slate-400 mt-1">{webFormCat} • Código: {webFormProductId}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Stock Mínimo</span>
                  <span className="text-md font-mono font-black text-slate-700 mt-1 block">{webFormMin} pzas</span>
                </div>
                <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-100 text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Carga / Fecha</span>
                  <span className="text-[11px] font-bold text-[#E71832] mt-1 block truncate">
                    {inventory.find(i => i.id === webFormProductId)?.cargaId || 'Sin Carga'}
                  </span>
                </div>
              </div>

              {/* Stepper for Stock Actual */}
              <div className="border-t border-slate-100 pt-4 text-center">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Ajustar Stock Actual</label>
                <div className="flex items-center justify-center gap-6 mt-1">
                  <button
                     type="button"
                     onClick={() => setWebFormStock(prev => String(Math.max(0, Number(prev) - 1)))}
                     className="w-10 h-10 rounded-full bg-slate-150 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer text-xl font-bold select-none border-0"
                  >
                    -
                  </button>
                  <div className="min-w-[70px]">
                    <span className="text-2xl font-black font-mono text-slate-800">{webFormStock}</span>
                    <span className="text-[10px] text-slate-400 block font-semibold">unidades</span>
                  </div>
                  <button
                     type="button"
                     onClick={() => setWebFormStock(prev => String(Number(prev) + 1))}
                     className="w-10 h-10 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center cursor-pointer text-xl font-bold select-none border-0 shadow-sm"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setWebModalVisible(false)}
                  className="flex-1 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold rounded-xl transition-all cursor-pointer bg-white"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleWebSave}
                  className="flex-1 py-2.5 bg-[#E71832] hover:bg-red-750 text-white text-xs font-bold rounded-xl transition-all cursor-pointer border-0 shadow-sm"
                >
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
