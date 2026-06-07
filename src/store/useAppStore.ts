import { create } from 'zustand';
import { api, setAuthToken, ApiError } from '../services/api';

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
  cargaId?: string;
  fecha?: string;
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
  status: 'pending' | 'notified' | 'applied' | 'rejected';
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
  type: string;
  orderNumber: string;
  comment: string;
  photoUri: string | null;
  date: string;
  status: 'Pendiente' | 'En Proceso' | 'Resuelto';
}

export interface AIAlert {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}

export interface AppState {
  user: { employeeId: string; name: string; route: string; truckNumber: string; isLoggedIn: boolean };
  inventory: Product[];
  substitutions: Substitution[];
  routeStops: RouteStop[];
  incidents: Incident[];
  aiAlerts: AIAlert[];
  isLoading: boolean;
  error: string | null;
  login: (employeeId: string, password: string) => Promise<{ ok: boolean; error?: string }>;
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
  _loadAppData: (repartidorId: number) => Promise<void>;
}

// ─── Mapeo de datos del backend (Tuali_Driver) a las formas que usa el front ──

const ESTADO_SUSTITUCION_TO_STATUS: Record<string, Substitution['status']> = {
  pendiente: 'pending',
  notificada: 'notified',
  aplicada: 'applied',
  rechazada: 'rejected',
};

const inferCategory = (nombre: string): string => {
  const n = nombre.toLowerCase();
  if (/agua|ciel|topo chico|dasani/.test(n)) return 'Agua';
  if (/papas|sabritas|rufles|snack|galleta|botana/.test(n)) return 'Snacks';
  if (/leche|yogurt|lácte/.test(n)) return 'Lácteos';
  return 'Refrescos';
};

const CATEGORY_ICON: Record<string, string> = {
  Agua: 'water-outline',
  Snacks: 'nutrition-outline',
  Lácteos: 'pint-outline',
  Refrescos: 'wine-outline',
};

const mapProduct = (item: any): Product => {
  const category = inferCategory(item.nombre_producto);
  return {
    id: String(item.id),
    name: item.nombre_producto,
    category,
    stockActual: item.cantidad_actual,
    stockMinimo: item.stock_minimo,
    categoryIcon: CATEGORY_ICON[category] || 'cube-outline',
  };
};

const mapSustitucion = (item: any, clientesByCustomerId: Map<string, any>, ordenesByPedido: Map<number, any>): Substitution => {
  const orden = ordenesByPedido.get(item.id_pedido);
  const cliente = orden ? clientesByCustomerId.get(orden.customer_id) : undefined;
  return {
    id: String(item.id),
    missingProduct: item.producto_original,
    missingProductCode: item.sku_original,
    orderNumber: String(item.id_pedido),
    clientName: cliente?.nombre_negocio || `Pedido #${item.id_pedido}`,
    status: ESTADO_SUSTITUCION_TO_STATUS[item.estado] || 'pending',
    alternatives: [
      { id: `alt-${item.id}`, name: item.producto_sustituto, score: item.aceptado ? 92 : 80 },
    ],
  };
};

const mapRouteStop = (orden: any, clientesByCustomerId: Map<string, any>, sustituciones: any[]): RouteStop => {
  const cliente = clientesByCustomerId.get(orden.customer_id);
  return {
    id: orden.id_pedido,
    clientName: cliente?.nombre_negocio || `Cliente ${orden.customer_id}`,
    address: cliente?.direccion || 'Dirección no disponible',
    status: (orden.status_final as RouteStop['status']) || 'Pendiente',
    productCount: 2 + (orden.id_pedido % 5),
    hasActiveSubstitution: sustituciones.some((s) => s.id_pedido === orden.id_pedido && s.estado !== 'rechazada'),
    orderNumber: String(orden.id_pedido),
  };
};

const mapIncident = (item: any): Incident => ({
  id: String(item.id),
  type: item.tipo,
  orderNumber: item.id_pedido != null ? String(item.id_pedido) : '',
  comment: item.descripcion,
  photoUri: item.evidencia,
  date: (item.fecha || '').split('T')[0],
  status: (item.estado as Incident['status']) || 'Pendiente',
});

const mapAlertsFromStockBajo = (items: any[]): AIAlert[] =>
  items.map((it, idx) => ({
    id: `stock-${idx}`,
    title: `${it.nombre_producto}: stock bajo`,
    description: `${it.cantidad_actual} unidades disponibles vs ${it.stock_minimo} de mínimo. Riesgo de agotamiento.`,
    severity: it.cantidad_actual <= it.stock_minimo / 2 ? 'high' : 'medium',
  }));

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAppStore = create<AppState>((set, get) => ({
  user: { employeeId: '', name: '', route: 'MTY-Norte', truckNumber: 'AC-4829', isLoggedIn: false },
  inventory: [],
  substitutions: [],
  routeStops: [],
  incidents: [],
  aiAlerts: [],
  isLoading: false,
  error: null,

  login: async (employeeId, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post<{ token: string; user: any }>('/auth/login', {
        empleado_id: employeeId,
        password,
      });
      setAuthToken(res.token);
      set((state) => ({
        user: { ...state.user, employeeId: res.user.empleado_id, name: res.user.nombre, isLoggedIn: true },
      }));
      await get()._loadAppData(res.user.id);
      set({ isLoading: false });
      return { ok: true };
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'No se pudo conectar con el servidor.';
      set({ isLoading: false, error: message });
      return { ok: false, error: message };
    }
  },

  logout: () => {
    setAuthToken(null);
    set({
      user: { employeeId: '', name: '', route: 'MTY-Norte', truckNumber: 'AC-4829', isLoggedIn: false },
      inventory: [],
      substitutions: [],
      routeStops: [],
      incidents: [],
      aiAlerts: [],
    });
  },

  // Carga toda la información necesaria tras iniciar sesión: ruta del día,
  // pedidos, clientes, inventario, sustituciones, incidentes y alertas.
  _loadAppData: async (repartidorId) => {
    try {
      const [rutas, inventarioRes, sustitucionesRaw, incidentesRes, clientesRes, dashboard] = await Promise.all([
        api.get<any[]>(`/rutas/repartidor/${repartidorId}`),
        api.get<{ data: any[] }>('/inventario'),
        api.get<any[]>('/sustituciones'),
        api.get<{ data: any[] }>('/incidentes'),
        api.get<{ data: any[] }>('/clientes'),
        api.get<any>(`/dashboard/${repartidorId}`).catch(() => null),
      ]);

      const clientesByCustomerId = new Map<string, any>(clientesRes.data.map((c) => [c.customer_id, c]));

      const hoy = new Date().toISOString().split('T')[0];
      const ruta = rutas.find((r) => r.fecha === hoy) || rutas[0];

      const ordenes = ruta ? await api.get<any[]>(`/ordenes/ruta/${ruta.id}`) : [];
      const ordenesByPedido = new Map<number, any>(ordenes.map((o) => [o.id_pedido, o]));

      set({
        inventory: inventarioRes.data.map(mapProduct),
        substitutions: sustitucionesRaw.map((s) => mapSustitucion(s, clientesByCustomerId, ordenesByPedido)),
        routeStops: ordenes.map((o) => mapRouteStop(o, clientesByCustomerId, sustitucionesRaw)),
        incidents: incidentesRes.data.map(mapIncident),
        aiAlerts: dashboard?.stock_bajo ? mapAlertsFromStockBajo(dashboard.stock_bajo) : [],
        user: ruta ? { ...get().user, route: `Ruta #${ruta.id}` } : get().user,
      });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'No se pudieron cargar los datos del servidor.';
      set({ error: message });
    }
  },

  applySubstitution: (subId, _altId) => {
    set((state) => ({ substitutions: state.substitutions.map((s) => s.id === subId ? { ...s, status: 'applied' } : s) }));
    api.put(`/sustituciones/${subId}`, { estado: 'aplicada', aceptado: true }).catch(() => {});
  },

  notifyClient: (subId) => {
    set((state) => ({ substitutions: state.substitutions.map((s) => s.id === subId ? { ...s, status: 'notified' } : s) }));
    api.put(`/sustituciones/${subId}`, { estado: 'notificada' }).catch(() => {});
  },

  reportIncident: (incident) => {
    const idPedido = incident.orderNumber ? parseInt(incident.orderNumber, 10) : null;
    api
      .post<{ data: any }>('/incidentes', {
        id_pedido: Number.isFinite(idPedido) ? idPedido : null,
        tipo: incident.type,
        descripcion: incident.comment,
        evidencia: incident.photoUri || null,
      })
      .then((res) => {
        set((state) => ({ incidents: [mapIncident(res.data), ...state.incidents] }));
      })
      .catch(() => {
        set((state) => ({
          incidents: [{ ...incident, id: `INC-${Date.now()}`, date: new Date().toISOString().split('T')[0], status: 'Pendiente' }, ...state.incidents],
        }));
      });
  },

  resolveIncident: (id) => {
    set((state) => ({ incidents: state.incidents.map((i) => i.id === id ? { ...i, status: 'Resuelto' } : i) }));
    api.put(`/incidentes/${id}`, { estado: 'Resuelto' }).catch(() => {});
  },

  deleteIncident: (id) => {
    set((state) => ({ incidents: state.incidents.filter((i) => i.id !== id) }));
    api.delete(`/incidentes/${id}`).catch(() => {});
  },

  toggleStopStatus: (stopId) => {
    const order: RouteStop['status'][] = ['Pendiente', 'En camino', 'Entregado'];
    const stop = get().routeStops.find((s) => s.id === stopId);
    if (!stop) return;
    const nextStatus = order[(order.indexOf(stop.status) + 1) % order.length];
    get().setStopStatus(stopId, nextStatus);
  },

  setStopStatus: (stopId, status) => {
    set((state) => ({ routeStops: state.routeStops.map((s) => s.id === stopId ? { ...s, status } : s) }));
    api.put(`/ordenes/${stopId}/status`, { status_final: status }).catch(() => {});
  },

  addProduct: (product) => {
    set((state) => ({ inventory: [...state.inventory, product] }));
    api
      .post<{ data: any }>('/inventario', {
        sku: product.id,
        nombre_producto: product.name,
        cantidad_actual: product.stockActual,
        stock_minimo: product.stockMinimo,
      })
      .then((res) => {
        set((state) => ({ inventory: state.inventory.map((p) => p.id === product.id ? mapProduct(res.data) : p) }));
      })
      .catch(() => {});
  },

  updateProduct: (product) => {
    set((state) => ({ inventory: state.inventory.map((p) => p.id === product.id ? product : p) }));
    api
      .put(`/inventario/${product.id}`, {
        nombre_producto: product.name,
        cantidad_actual: product.stockActual,
        stock_minimo: product.stockMinimo,
      })
      .catch(() => {});
  },

  deleteProduct: (id) => {
    set((state) => ({ inventory: state.inventory.filter((p) => p.id !== id) }));
    api.delete(`/inventario/${id}`).catch(() => {});
  },
}));
