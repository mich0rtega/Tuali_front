import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Line } from 'react-native-svg';
import { useAppStore } from '../store/useAppStore';
import { MetricCard } from '../components/MetricCard';
import { AlertBanner } from '../components/AlertBanner';
import { getSemaforoColor } from '../components/SemaforoIndicator';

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
  const insets = useSafeAreaInsets();
  const { user, routeStops, substitutions, incidents, aiAlerts, inventory } = useAppStore();
  const [notifVisible, setNotifVisible] = useState(false);

  const pendingOrders = routeStops.filter((s) => s.status !== 'Entregado').length;
  const activeSubs = substitutions.filter((s) => s.status === 'pending').length;
  const activeIncidentsCount = incidents.filter((i) => i.status === 'Pendiente').length;
  const totalStops = routeStops.length;
  const deliveredStops = routeStops.filter((s) => s.status === 'Entregado').length;
  const completionPct = totalStops > 0 ? Math.round((deliveredStops / totalStops) * 100) : 0;

  const criticalProducts = inventory
    .filter((p) => p.stockActual < p.stockMinimo * 1.5)
    .sort((a, b) => (a.stockActual < a.stockMinimo ? -1 : 1));

  const notifications = [
    { id: 'n1', type: 'success' as const, title: 'Camión verificado', desc: 'AC-4829 cargado y listo para salida.', time: 'Hace 5 min' },
    { id: 'n2', type: 'warning' as const, title: 'Desvío de ruta sugerido', desc: 'Tráfico en Av. Morones — ruta alternativa activa.', time: 'Hace 12 min' },
    { id: 'n3', type: 'danger' as const, title: 'Stock crítico: Fanta 500ml', desc: 'Quedan 15 unidades. Solicitar reabasto.', time: 'Hace 20 min' },
  ];

  const notifTypeColor = { success: '#1DB954', warning: '#F5A623', danger: '#E71832' };
  const notifTypeIcon = { success: 'checkmark-circle-outline', warning: 'warning-outline', danger: 'alert-circle-outline' };

  const orderStatusData = (() => {
    const entregado = routeStops.filter((s) => s.status === 'Entregado').length;
    const urgente = routeStops.filter((s) => s.status === 'Urgente').length;
    const pendiente = routeStops.filter((s) => s.status === 'Pendiente' || s.status === 'En camino').length;
    return [
      { label: 'Entregados', total: entregado, color: '#10b981' },
      { label: 'Pendientes', total: pendiente, color: '#94a3b8' },
      { label: 'Urgentes', total: urgente, color: '#f59e0b' },
    ];
  })();

  const subTotal = substitutions.length;
  const subAceptadas = substitutions.filter((s) => s.status === 'applied').length;
  const subPct = subTotal > 0 ? Math.round((subAceptadas / subTotal) * 100) : 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#E71832" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greetingText}>Buenos días,</Text>
            <Text style={styles.userName}>{user.name || 'Carlos Mendoza'}</Text>
          </View>
          <TouchableOpacity
            onPress={() => setNotifVisible(!notifVisible)}
            style={styles.bellButton}
            accessibilityRole="button"
            accessibilityLabel="Ver notificaciones"
          >
            <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
            {notifications.length > 0 && <View style={styles.bellBadge} />}
          </TouchableOpacity>
        </View>

        {/* Notificaciones dropdown */}
        {notifVisible && (
          <View style={styles.notifDropdown}>
            <View style={styles.notifHeader}>
              <Text style={styles.notifHeaderTitle}>Notificaciones</Text>
              <TouchableOpacity onPress={() => setNotifVisible(false)}>
                <Ionicons name="close" size={18} color="#666" />
              </TouchableOpacity>
            </View>
            {notifications.map((n) => (
              <TouchableOpacity
                key={n.id}
                style={[styles.notifItem, { borderLeftColor: notifTypeColor[n.type] }]}
                onPress={() => {
                  setNotifVisible(false);
                  if (n.id === 'n1' || n.id === 'n3') {
                    navigation.navigate('Inventario');
                  } else if (n.id === 'n2') {
                    navigation.navigate('Ruta');
                  }
                }}
                accessibilityRole="button"
                accessibilityLabel={`Ver detalle de ${n.title}`}
              >
                <Ionicons name={notifTypeIcon[n.type] as any} size={18} color={notifTypeColor[n.type]} style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.notifTitle}>{n.title}</Text>
                  <Text style={styles.notifDesc}>{n.desc}</Text>
                  <Text style={styles.notifTime}>{n.time}</Text>
                </View>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.notifMarkAll}>
              <Text style={styles.notifMarkAllText}>Marcar todas como leídas</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Tarjeta identidad */}
        <View style={styles.identityCard}>
          <View style={styles.identityRow}>
            <View style={styles.identityCol}>
              <Text style={styles.identityLabel}>ID REPARTIDOR</Text>
              <Text style={styles.identityValue}>{user.employeeId || 'ARC-12345'}</Text>
            </View>
            <View style={[styles.identityCol, { alignItems: 'center' }]}>
              <Text style={styles.identityLabel}>RUTA</Text>
              <Text style={styles.identityValue}>{user.route || 'MTY-Norte'}</Text>
            </View>
            <View style={[styles.identityCol, { alignItems: 'flex-end' }]}>
              <Text style={styles.identityLabel}>CAMIÓN</Text>
              <Text style={styles.identityValue}>{user.truckNumber || 'AC-4829'}</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Acceso Directo al Mapa */}
        <TouchableOpacity
          style={styles.mapShortcutCard}
          onPress={() => navigation.navigate('Ruta')}
          accessibilityRole="button"
          accessibilityLabel="Ir al mapa de ruta"
        >
          <View style={styles.mapShortcutHeader}>
            <Ionicons name="map-outline" size={18} color="#E71832" />
            <Text style={styles.mapShortcutTitle}>Mapa de Ruta Activo</Text>
            <View style={styles.backSyncBadge}>
              <View style={styles.backSyncDot} />
              <Text style={styles.backSyncText}>CONECTADO</Text>
            </View>
          </View>

          {/* Embedded Map Area */}
          <View style={styles.miniMapContainer}>
            <Svg style={StyleSheet.absoluteFillObject} viewBox="0 0 100 100" preserveAspectRatio="none">
              {routeStops.slice(0, -1).map((store, idx) => {
                const nextStore = routeStops[idx + 1];
                const coords = stopCoords[store.id] || { x: 50, y: 50 };
                const nextCoords = stopCoords[nextStore.id] || { x: 50, y: 50 };
                let strokeColor = "#cbd5e1";
                let strokeWidth = 2;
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
                  <Line
                    key={`road-${idx}`}
                    x1={coords.x}
                    y1={coords.y}
                    x2={nextCoords.x}
                    y2={nextCoords.y}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={isDashed ? "3 3" : undefined}
                    strokeLinecap="round"
                  />
                );
              })}
            </Svg>

            {/* Map Markers */}
            {routeStops.map((store, idx) => {
              const coords = stopCoords[store.id] || { x: 50, y: 50 };
              const completed = store.status === 'Entregado';
              const current = store.status === 'En camino';
              const urgent = store.status === 'Urgente';

              let markerBg = "#94a3b8";
              let markerBorder = "#cbd5e1";
              if (completed) {
                markerBg = "#10b981";
                markerBorder = "#34d399";
              } else if (current) {
                markerBg = "#E71832";
                markerBorder = "#FFFFFF";
              } else if (urgent) {
                markerBg = "#f59e0b";
                markerBorder = "#FFFFFF";
              }

              return (
                <View
                  key={store.id}
                  style={[
                    styles.miniMarker,
                    {
                      left: `${coords.x}%`,
                      top: `${coords.y}%`,
                      backgroundColor: markerBg,
                      borderColor: markerBorder,
                    }
                  ]}
                >
                  {completed ? (
                    <Ionicons name="checkmark" size={6} color="#FFF" />
                  ) : (
                    <Text style={styles.miniMarkerText}>{idx + 1}</Text>
                  )}
                </View>
              );
            })}

            {/* Truck Indicator */}
            <View style={[styles.miniTruckGps, { left: '27%', top: '63%' }]}>
              <Ionicons name="navigate" size={7} color="#FFF" style={{ transform: [{ rotate: '45deg' }] }} />
            </View>
          </View>

          <View style={styles.mapShortcutInfoRow}>
            <View style={styles.mapShortcutInfo}>
              <Text style={styles.mapShortcutLabel}>PROGRESO DE RUTA</Text>
              <Text style={styles.mapShortcutVal}>
                {deliveredStops} de {totalStops} clientes entregados ({completionPct}%)
              </Text>
            </View>
            <View style={styles.mapGoButton}>
              <Text style={styles.mapGoButtonText}>Ver Detalles</Text>
              <Ionicons name="chevron-forward" size={14} color="#E71832" />
            </View>
          </View>
        </TouchableOpacity>

        {/* Métricas */}
        <Text style={styles.sectionTitle}>Métricas del Día</Text>
        <View style={styles.gridRow}>
          <MetricCard value={pendingOrders} label="Pedidos Pendientes" valueColor="#222222" onPress={() => navigation.navigate('Ruta')} />
          <MetricCard value={activeSubs} label="Sustituciones" valueColor="#E71832" onPress={() => navigation.navigate('Sustituciones')} />
        </View>
        <View style={[styles.gridRow, { marginTop: 8 }]}>
          <MetricCard value={activeIncidentsCount} label="Incidentes" valueColor="#F5A623" onPress={() => navigation.navigate('Más', { screen: 'Incidentes' })} />
          <MetricCard value={`${completionPct}%`} label="Ruta Completada" valueColor="#1DB954" onPress={() => navigation.navigate('Ruta')} />
        </View>

        {/* Gráficos Operativos */}
        <Text style={styles.sectionTitle}>Análisis de Operación</Text>
        
        {/* Gráfico 1: Estado de Pedidos */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Estado de Pedidos</Text>
          <Text style={styles.chartSubtitle}>Distribución actual de las órdenes en la ruta del día</Text>
          
          <View style={styles.barChartContainer}>
            {/* Y-Axis */}
            <View style={styles.chartYAxis}>
              <Text style={styles.yAxisLabel}>10</Text>
              <Text style={styles.yAxisLabel}>5</Text>
              <Text style={styles.yAxisLabel}>0</Text>
            </View>
            
            {/* Bars */}
            <View style={styles.chartBarsRow}>
              {orderStatusData.map((item, idx) => {
                const maxVal = Math.max(10, ...orderStatusData.map(d => d.total));
                const pct = maxVal > 0 ? (item.total / maxVal) * 100 : 0;
                
                return (
                  <View key={idx} style={styles.chartBarCol}>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { backgroundColor: item.color, height: `${pct}%` }]} />
                    </View>
                    <Text style={styles.barLabel}>{item.label}</Text>
                    <Text style={styles.barVal}>{item.total}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Gráfico 2: Efectividad de Sustituciones */}
        <View style={[styles.chartCard, { marginTop: 10 }]}>
          <Text style={styles.chartTitle}>Eficiencia de Sustituciones</Text>
          <Text style={styles.chartSubtitle}>Porcentaje de sugerencias aceptadas</Text>
          
          <View style={styles.subGaugeContainer}>
            <View style={styles.subGaugeTextContainer}>
              <Text style={styles.subGaugePercentage}>{subPct}%</Text>
              <Text style={styles.subGaugeLabel}>Aceptación</Text>
            </View>
            <View style={styles.subBarContainer}>
              <View style={styles.subBarLabelRow}>
                <Text style={styles.subBarLabel}>Sustituciones Aceptadas</Text>
                <Text style={styles.subBarValue}>{subAceptadas} de {subTotal}</Text>
              </View>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { backgroundColor: '#10b981', width: `${subPct}%` as any }]} />
              </View>
            </View>
          </View>
        </View>



        {/* Stock crítico */}
        <View style={[styles.sectionHeader, { marginTop: 14 }]}>
          <Ionicons name="warning-outline" size={18} color="#723926" />
          <Text style={styles.sectionTitleInline}>Control de Stock Crítico</Text>
        </View>
        <View style={styles.criticalCard}>
          <Text style={styles.criticalCardDesc}>Productos con inventario bajo en el camión. Reabastece pronto.</Text>
          {criticalProducts.map((prod) => {
            const color = getSemaforoColor(prod.stockActual, prod.stockMinimo);
            const maxRef = prod.stockMinimo * 1.5;
            const pct = Math.min(prod.stockActual / maxRef, 1);
            return (
              <View key={prod.id} style={styles.progressItem}>
                <View style={styles.progressTextRow}>
                  <Text style={styles.productName}>{prod.name}</Text>
                  <View style={styles.stockBadge}>
                    <View style={[styles.stockDot, { backgroundColor: color }]} />
                    <Text style={[styles.productStock, { color }]}>{prod.stockActual}/{prod.stockMinimo}</Text>
                  </View>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { backgroundColor: color, width: `${pct * 100}%` as any }]} />
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  header: { backgroundColor: '#E71832', paddingHorizontal: 16, paddingBottom: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  greetingText: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '600' },
  userName: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' },
  bellButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  bellBadge: { position: 'absolute', top: 9, right: 10, width: 9, height: 9, borderRadius: 5, backgroundColor: '#F5A623', borderWidth: 1.5, borderColor: '#E71832' },
  notifDropdown: { backgroundColor: '#FFFFFF', borderRadius: 14, marginBottom: 12, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5 },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: '#F0F0F0' },
  notifHeaderTitle: { fontSize: 14, fontWeight: 'bold', color: '#222' },
  notifItem: { flexDirection: 'row', alignItems: 'flex-start', padding: 12, borderBottomWidth: 0.5, borderBottomColor: '#F5F5F5', borderLeftWidth: 3, borderLeftColor: '#CCC' },
  notifTitle: { fontSize: 13, fontWeight: 'bold', color: '#222' },
  notifDesc: { fontSize: 11, color: '#666', marginTop: 2, lineHeight: 15 },
  notifTime: { fontSize: 10, color: '#999', marginTop: 3 },
  notifMarkAll: { padding: 12, alignItems: 'center' },
  notifMarkAllText: { fontSize: 13, color: '#E71832', fontWeight: '600' },
  identityCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 6, elevation: 3, marginTop: 4 },
  identityRow: { flexDirection: 'row', justifyContent: 'space-between' },
  identityCol: { flex: 1 },
  identityLabel: { fontSize: 9, color: '#999999', fontWeight: 'bold', letterSpacing: 1, marginBottom: 4 },
  identityValue: { fontSize: 14, fontWeight: 'bold', color: '#222222' },
  scrollContent: { padding: 16, paddingBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#222222', marginBottom: 10, marginTop: 14 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 6, marginTop: 10 },
  sectionTitleInline: { fontSize: 15, fontWeight: 'bold', color: '#222222' },
  gridRow: { flexDirection: 'row', justifyContent: 'space-between' },
  criticalCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#EAEAEA', padding: 16 },
  criticalCardDesc: { fontSize: 12, color: '#666666', marginBottom: 14, lineHeight: 16 },
  progressItem: { marginBottom: 14 },
  progressTextRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  productName: { fontSize: 13, fontWeight: '600', color: '#222222', flex: 1, paddingRight: 10 },
  stockBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stockDot: { width: 7, height: 7, borderRadius: 4 },
  productStock: { fontSize: 12, fontWeight: 'bold' },
  progressBarBg: { height: 6, backgroundColor: '#EAEAEA', borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 3 },
  
  // Map Shortcut styles
  mapShortcutCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  mapShortcutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  mapShortcutTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#222222',
    flex: 1,
  },
  miniMapContainer: {
    height: 120,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  miniMarker: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -7,
    marginTop: -7,
  },
  miniMarkerText: {
    fontSize: 7,
    color: '#FFF',
    fontWeight: 'bold',
  },
  miniTruckGps: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E71832',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -6,
    marginTop: -6,
    borderWidth: 1,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 1,
  },
  mapShortcutInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mapGoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  mapGoButtonText: {
    fontSize: 12,
    color: '#E71832',
    fontWeight: 'bold',
  },
  mapShortcutInfo: {
    flex: 1,
  },
  mapShortcutLabel: {
    fontSize: 9,
    color: '#999999',
    fontWeight: 'bold',
  },
  mapShortcutVal: {
    fontSize: 12,
    fontWeight: '600',
    color: '#222222',
    marginTop: 2,
  },
  backSyncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f4ea',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
  },
  backSyncDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#137333',
  },
  backSyncText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#137333',
  },

  // Chart styles
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAEAEA',
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#222222',
  },
  chartSubtitle: {
    fontSize: 11,
    color: '#666666',
    marginTop: 2,
    marginBottom: 12,
  },
  // Chart Bar styles
  barChartContainer: {
    flexDirection: 'row',
    height: 140,
    marginTop: 10,
    marginBottom: 8,
    alignItems: 'stretch',
  },
  chartYAxis: {
    width: 20,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingRight: 6,
    paddingBottom: 22,
  },
  yAxisLabel: {
    fontSize: 9,
    color: '#999999',
    fontWeight: 'bold',
  },
  chartBarsRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EAEAEA',
    paddingBottom: 4,
  },
  chartBarCol: {
    alignItems: 'center',
    width: 70,
  },
  barTrack: {
    width: 18,
    height: 90,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '105%',
    borderRadius: 4,
  },
  barLabel: {
    fontSize: 9,
    color: '#666666',
    marginTop: 4,
    fontWeight: 'bold',
  },
  barVal: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#222222',
    marginTop: 1,
  },

  // Gauge styles
  subGaugeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  subGaugeTextContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e6f4ea',
    borderWidth: 2,
    borderColor: '#10b981',
  },
  subGaugePercentage: {
    fontSize: 16,
    fontWeight: '900',
    color: '#137333',
  },
  subGaugeLabel: {
    fontSize: 8,
    color: '#137333',
    fontWeight: 'bold',
  },
  subBarContainer: {
    flex: 1,
  },
  subBarLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  subBarLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#222222',
  },
  subBarValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666666',
  },
});

