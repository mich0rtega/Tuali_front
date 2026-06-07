import { create } from 'zustand';

export interface User {
  employeeId: string;
  name: string;
  route: string;
  truckNumber: string;
  isLoggedIn: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  stockActual: number;
  stockMinimo: number;
  categoryIcon: string;
}

export interface Alternative {
  id: string;
  name: string;
  score: number;
}

export interface Substitution {
  id: string;
  missingProduct: string;
  missingProductCode: string;
  orderNumber: string;
  clientName: string;
  status: 'pending' | 'applied' | 'notified';
  alternatives: Alternative[];
}

export interface RouteStop {
  id: number;
  clientName: string;
  address: string;
  status: 'Entregado' | 'En camino' | 'Pendiente' | 'Urgente';
  productCount: number;
  hasActiveSubstitution: boolean;
  orderNumber: string;
}

export interface Incident {
  id: string;
  type: 'Cliente Cerrado' | 'Producto Dañado' | 'Rechazo de Sustitución' | 'Devolución';
  orderNumber: string;
  comment: string;
  photoUri: string | null;
  date: string;
  status: 'Pendiente' | 'Resuelto' | 'En Proceso';
}

export interface AIAlert {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}

interface AppState {
  user: User;
  inventory: Product[];
  substitutions: Substitution[];
  routeStops: RouteStop[];
  incidents: Incident[];
  aiAlerts: AIAlert[];
  login: (employeeId: string, name: string) => void;
  logout: () => void;
  applySubstitution: (subId: string, altId: string) => void;
  notifyClient: (subId: string) => void;
  reportIncident: (incident: Omit<Incident, 'id' | 'date' | 'status'>) => void;
  resolveIncident: (id: string) => void;
  deleteIncident: (id: string) => void;
  toggleStopStatus: (stopId: number) => void;
  setStopStatus: (stopId: number, status: RouteStop['status']) => void;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
}

const initialInventory: Product[] = [
  { id: 'PRD-101', name: 'Coca-Cola Original 500ml', category: 'Refrescos', stockActual: 120, stockMinimo: 80, categoryIcon: 'wine-outline' },
  { id: 'PRD-102', name: 'Coca-Cola Sin Azúcar 600ml', category: 'Refrescos', stockActual: 45, stockMinimo: 40, categoryIcon: 'wine-outline' },
  { id: 'PRD-103', name: 'Fanta Naranja 500ml', category: 'Refrescos', stockActual: 15, stockMinimo: 25, categoryIcon: 'wine-outline' },
  { id: 'PRD-104', name: 'Sprite Limón 500ml', category: 'Refrescos', stockActual: 90, stockMinimo: 50, categoryIcon: 'wine-outline' },
  { id: 'PRD-201', name: 'Ciel Purificada 1L', category: 'Agua', stockActual: 75, stockMinimo: 60, categoryIcon: 'water-outline' },
  { id: 'PRD-202', name: 'Ciel Mineralizada 600ml', category: 'Agua', stockActual: 10, stockMinimo: 20, categoryIcon: 'water-outline' },
  { id: 'PRD-301', name: 'Papas Sabritas Sal 50g', category: 'Snacks', stockActual: 70, stockMinimo: 30, categoryIcon: 'nutrition-outline' },
  { id: 'PRD-302', name: 'Rufles Queso 50g', category: 'Snacks', stockActual: 20, stockMinimo: 25, categoryIcon: 'nutrition-outline' },
];

const initialSubstitutions: Substitution[] = [
  { id: 'SUB-001', missingProduct: 'Coca-Cola Light 600ml', missingProductCode: 'PRD-105', orderNumber: '98234', clientName: 'Miscelánea La Esperanza', status: 'pending', alternatives: [{ id: 'alt-1', name: 'Coca-Cola Sin Azúcar 600ml', score: 91 }, { id: 'alt-2', name: 'Sprite Limón 600ml', score: 78 }] },
  { id: 'SUB-002', missingProduct: 'Fanta Uva 600ml', missingProductCode: 'PRD-106', orderNumber: '98235', clientName: 'Tienda Don Roberto', status: 'pending', alternatives: [{ id: 'alt-3', name: 'Fanta Naranja 500ml', score: 85 }, { id: 'alt-4', name: 'Manzanita Sol 600ml', score: 72 }] },
  { id: 'SUB-003', missingProduct: 'Powerade Azul 600ml', missingProductCode: 'PRD-107', orderNumber: '98236', clientName: 'Oxxo Constitución', status: 'applied', alternatives: [{ id: 'alt-5', name: 'Powerade Naranja 600ml', score: 95 }] },
];

const initialRouteStops: RouteStop[] = [
  { id: 1, clientName: 'Oxxo Constitución', address: 'Av. Constitución #120, Centro', status: 'Entregado', productCount: 4, hasActiveSubstitution: false, orderNumber: '98230' },
  { id: 2, clientName: 'Miscelánea La Esperanza', address: 'Calle Juárez #45, Obispado', status: 'En camino', productCount: 3, hasActiveSubstitution: true, orderNumber: '98234' },
  { id: 3, clientName: 'Tienda Don Roberto', address: 'Av. Morones Prieto #890', status: 'Pendiente', productCount: 5, hasActiveSubstitution: true, orderNumber: '98235' },
  { id: 4, clientName: 'Farmacia del Ahorro #7', address: 'Blvd. Manuel Gómez #230', status: 'Urgente', productCount: 2, hasActiveSubstitution: false, orderNumber: '98236' },
  { id: 5, clientName: 'FEMSA Sucursal Centro', address: 'Calle Hidalgo #890', status: 'Pendiente', productCount: 6, hasActiveSubstitution: false, orderNumber: '98237' },
];

const initialIncidents: Incident[] = [
  { id: 'INC-001', type: 'Cliente Cerrado', orderNumber: '98219', comment: 'El local estaba cerrado con llave.', photoUri: null, date: '2025-01-14', status: 'Pendiente' },
  { id: 'INC-002', type: 'Producto Dañado', orderNumber: '98215', comment: 'Botella de Coca-Cola 2L golpeada.', photoUri: null, date: '2025-01-13', status: 'En Proceso' },
];

const initialAIAlerts: AIAlert[] = [
  { id: 'ai-1', title: 'Fanta Naranja: stock crítico', description: '15 unidades disponibles vs 35 pedidos activos. Riesgo de agotamiento alto.', severity: 'high' },
  { id: 'ai-2', title: 'Desvío inteligente sugerido', description: 'Tráfico detectado en Av. Morones. Ruta alternativa reduce 12 minutos.', severity: 'medium' },
  { id: 'ai-3', title: 'Ciel Mineralizada: nivel bajo', description: '10 unidades disponibles. Stock mínimo: 20. Considera reabasto.', severity: 'medium' },
];

export const useAppStore = create<AppState>((set) => ({
  user: { employeeId: '', name: '', route: 'MTY-Norte', truckNumber: 'AC-4829', isLoggedIn: false },
  inventory: initialInventory,
  substitutions: initialSubstitutions,
  routeStops: initialRouteStops,
  incidents: initialIncidents,
  aiAlerts: initialAIAlerts,

  login: (employeeId, name) => set((state) => ({ user: { ...state.user, employeeId, name, isLoggedIn: true } })),
  logout: () => set((state) => ({ user: { ...state.user, isLoggedIn: false, employeeId: '', name: '' } })),
  applySubstitution: (subId, altId) => set((state) => ({ substitutions: state.substitutions.map((s) => s.id === subId ? { ...s, status: 'applied' } : s) })),
  notifyClient: (subId) => set((state) => ({ substitutions: state.substitutions.map((s) => s.id === subId ? { ...s, status: 'notified' } : s) })),
  reportIncident: (incident) => set((state) => ({ incidents: [{ ...incident, id: `INC-${Date.now()}`, date: new Date().toISOString().split('T')[0], status: 'Pendiente' }, ...state.incidents] })),
  resolveIncident: (id) => set((state) => ({ incidents: state.incidents.map((i) => i.id === id ? { ...i, status: 'Resuelto' } : i) })),
  deleteIncident: (id) => set((state) => ({ incidents: state.incidents.filter((i) => i.id !== id) })),
  toggleStopStatus: (stopId) => set((state) => {
    const order: RouteStop['status'][] = ['Pendiente', 'En camino', 'Entregado'];
    return { routeStops: state.routeStops.map((s) => s.id === stopId ? { ...s, status: order[(order.indexOf(s.status) + 1) % order.length] } : s) };
  }),
  setStopStatus: (stopId, status) => set((state) => ({ routeStops: state.routeStops.map((s) => s.id === stopId ? { ...s, status } : s) })),
  addProduct: (product) => set((state) => ({ inventory: [...state.inventory, product] })),
  updateProduct: (product) => set((state) => ({ inventory: state.inventory.map((p) => p.id === product.id ? product : p) })),
  deleteProduct: (id) => set((state) => ({ inventory: state.inventory.filter((p) => p.id !== id) })),
}));
