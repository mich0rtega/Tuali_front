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
import { useAppStore } from '../store/useAppStore';
import { MetricCard } from '../components/MetricCard';
import { AlertBanner } from '../components/AlertBanner';
import { getSemaforoColor } from '../components/SemaforoIndicator';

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
    { id: 'n2', type: 'warning' as const, title: 'Desvío sugerido por IA', desc: 'Tráfico en Av. Morones — ruta alternativa activa.', time: 'Hace 12 min' },
    { id: 'n3', type: 'danger' as const, title: 'Stock crítico: Fanta 500ml', desc: 'Quedan 15 unidades. Solicitar reabasto.', time: 'Hace 20 min' },
  ];

  const notifTypeColor = { success: '#1DB954', warning: '#F5A623', danger: '#E71832' };
  const notifTypeIcon = { success: 'checkmark-circle-outline', warning: 'warning-outline', danger: 'alert-circle-outline' };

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
              <View key={n.id} style={[styles.notifItem, { borderLeftColor: notifTypeColor[n.type] }]}>
                <Ionicons name={notifTypeIcon[n.type] as any} size={18} color={notifTypeColor[n.type]} style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.notifTitle}>{n.title}</Text>
                  <Text style={styles.notifDesc}>{n.desc}</Text>
                  <Text style={styles.notifTime}>{n.time}</Text>
                </View>
              </View>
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
              <Text style={styles.identityValue}>{user.employeeId || 'ARC-38920'}</Text>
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

        {/* Alertas IA */}
        <View style={styles.sectionHeader}>
          <Ionicons name="hardware-chip-outline" size={18} color="#E71832" />
          <Text style={styles.sectionTitleInline}>Alertas IA de Ruta</Text>
        </View>
        {aiAlerts.map((alert) => (
          <AlertBanner key={alert.id} title={alert.title} description={alert.description} severity={alert.severity} />
        ))}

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
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#222222', marginBottom: 10, marginTop: 4 },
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
});
