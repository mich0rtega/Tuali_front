import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { AppHeader } from '../components/AppHeader';

interface MoreScreenProps {
  navigation: any;
}

export const MoreScreen: React.FC<MoreScreenProps> = ({ navigation }) => {
  const { user, logout } = useAppStore();

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas salir de tu sesión de trabajo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Cerrar Sesión', style: 'destructive', onPress: () => logout() },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Más Opciones" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Perfil */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarInitials}>
              {(user.name || 'CM').split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user.name || 'Carlos Mendoza'}</Text>
            <Text style={styles.profileId}>Repartidor · ID {user.employeeId || 'ARC-12345'}</Text>
          </View>
          <View style={styles.activeBadge}>
            <View style={styles.activeDot} />
            <Text style={styles.activeText}>Activo</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Ionicons name="speedometer-outline" size={18} color="#723926" />
            <Text style={styles.statValue}>78%</Text>
            <Text style={styles.statLabel}>Combustible</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="time-outline" size={18} color="#723926" />
            <Text style={styles.statValue}>4h 12m</Text>
            <Text style={styles.statLabel}>Turno</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="navigate-outline" size={18} color="#723926" />
            <Text style={styles.statValue}>12.4 km</Text>
            <Text style={styles.statLabel}>Recorridos</Text>
          </View>
        </View>

        {/* Servicios en campo */}
        <Text style={styles.menuTitle}>SERVICIOS EN CAMPO</Text>
        <View style={styles.menuCard}>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Incidentes')} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Reportar incidente">
            <View style={styles.menuItemLeft}>
              <View style={[styles.menuIconBg, { backgroundColor: '#FDF2F2' }]}>
                <Ionicons name="warning-outline" size={20} color="#E71832" />
              </View>
              <Text style={styles.menuItemText}>Reportar Incidente</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#CCCCCC" />
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Predicciones')} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Ver análisis de sustituciones">
            <View style={styles.menuItemLeft}>
              <View style={[styles.menuIconBg, { backgroundColor: '#FFF9E6' }]}>
                <Ionicons name="bar-chart-outline" size={20} color="#F5A623" />
              </View>
              <Text style={styles.menuItemText}>Análisis de Sustituciones</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#CCCCCC" />
          </TouchableOpacity>
        </View>

        {/* Soporte y cuenta */}
        <Text style={styles.menuTitle}>SOPORTE Y CUENTA</Text>
        <View style={styles.menuCard}>
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate('Ayuda')} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Ayuda y soporte">
            <View style={styles.menuItemLeft}>
              <View style={[styles.menuIconBg, { backgroundColor: '#F0F0F3' }]}>
                <Ionicons name="help-buoy-outline" size={20} color="#666666" />
              </View>
              <Text style={styles.menuItemText}>Ayuda y Soporte</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#CCCCCC" />
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity style={styles.menuItem} onPress={handleLogout} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Cerrar sesión">
            <View style={styles.menuItemLeft}>
              <View style={[styles.menuIconBg, { backgroundColor: '#FFF5F6' }]}>
                <Ionicons name="log-out-outline" size={20} color="#E71832" />
              </View>
              <Text style={[styles.menuItemText, { color: '#E71832', fontWeight: 'bold' }]}>Cerrar Sesión</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#CCCCCC" />
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>Tuali Repartidor v2.4.0 · Arca Continental</Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  scrollContent: { padding: 16, paddingBottom: 24 },
  profileCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#EAEAEA', padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  avatarContainer: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#E71832', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarInitials: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 16, fontWeight: 'bold', color: '#222222' },
  profileId: { fontSize: 12, color: '#666666', marginTop: 2 },
  activeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E8FAF0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#1DB954' },
  activeText: { fontSize: 11, fontWeight: 'bold', color: '#1a7a3e' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, gap: 8 },
  statBox: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 12, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: '#EAEAEA', gap: 4 },
  statValue: { fontSize: 14, fontWeight: 'bold', color: '#222222' },
  statLabel: { fontSize: 9, color: '#666666', fontWeight: '600', textAlign: 'center' },
  menuTitle: { fontSize: 11, fontWeight: 'bold', color: '#999999', letterSpacing: 1, marginBottom: 8, marginLeft: 4 },
  menuCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#EAEAEA', marginBottom: 20, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center' },
  menuIconBg: { width: 36, height: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuItemText: { fontSize: 14, fontWeight: '600', color: '#222222' },
  separator: { height: 0.5, backgroundColor: '#F2F2F2', marginLeft: 62 },
  versionText: { textAlign: 'center', color: '#CCCCCC', fontSize: 11, fontWeight: '500', marginTop: 10 },
});
