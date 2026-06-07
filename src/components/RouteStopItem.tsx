import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteStop } from '../store/useAppStore';

interface RouteStopItemProps {
  stop: RouteStop;
  index: number;
  isExpanded: boolean;
  onPress: () => void;
  onToggleStatus: (stopId: number) => void;
}

export const RouteStopItem: React.FC<RouteStopItemProps> = ({
  stop,
  index,
  isExpanded,
  onPress,
  onToggleStatus,
}) => {
  const getStatusColor = (status: RouteStop['status']): string => {
    switch (status) {
      case 'Entregado':
        return '#1DB954'; // Verde
      case 'En camino':
        return '#2196F3'; // Azul
      case 'Pendiente':
        return '#F5A623'; // Amarillo
      case 'Urgente':
        return '#E71832'; // Rojo
      default:
        return '#666';
    }
  };

  const isCompleted = stop.status === 'Entregado';

  return (
    <View style={[styles.container, isExpanded && styles.containerExpanded]}>
      <TouchableOpacity
        style={styles.headerRow}
        onPress={onPress}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`Parada ${index + 1}: ${stop.clientName}, Estado: ${stop.status}. ${
          isExpanded ? 'Toca para contraer' : 'Toca para ver detalles'
        }`}
      >
        {/* Circle indicator */}
        <View style={styles.leftIndicator}>
          {isCompleted ? (
            <View style={[styles.circle, styles.circleCompleted]}>
              <Ionicons name="checkmark" size={16} color="#FFFFFF" />
            </View>
          ) : (
            <View
              style={[
                styles.circle,
                stop.status === 'Urgente' ? styles.circleUrgent : styles.circlePending,
              ]}
            >
              <Text style={styles.circleText}>{index + 1}</Text>
            </View>
          )}
        </View>

        {/* Text Details */}
        <View style={styles.textContainer}>
          <Text style={styles.clientName}>{stop.clientName}</Text>
          <Text style={styles.address} numberOfLines={isExpanded ? 0 : 1}>
            {stop.address}
          </Text>

          {/* Badges row */}
          <View style={styles.badgesRow}>
            {/* Status Badge */}
            <View style={[styles.badge, { backgroundColor: getStatusColor(stop.status) + '15' }]}>
              <View
                style={[styles.badgeDot, { backgroundColor: getStatusColor(stop.status) }]}
              />
              <Text style={[styles.badgeText, { color: getStatusColor(stop.status) }]}>
                {stop.status}
              </Text>
            </View>

            {/* Product Count Badge */}
            <View style={[styles.badge, styles.badgeSecondary]}>
              <Ionicons name="cube-outline" size={12} color="#666666" style={{ marginRight: 3 }} />
              <Text style={[styles.badgeText, { color: '#666666' }]}>
                {stop.productCount} uds
              </Text>
            </View>

            {/* Active Substitution Badge */}
            {stop.hasActiveSubstitution && (
              <View style={[styles.badge, styles.badgeUrgent]}>
                <Ionicons
                  name="repeat-outline"
                  size={12}
                  color="#E71832"
                  style={{ marginRight: 3 }}
                />
                <Text style={[styles.badgeText, { color: '#E71832', fontWeight: 'bold' }]}>
                  1 sust.
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Right Arrow */}
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color="#666666"
          style={styles.arrowIcon}
        />
      </TouchableOpacity>

      {/* Expanded Order Details */}
      {isExpanded && (
        <View style={styles.detailsContainer}>
          <View style={styles.divider} />
          
          <View style={styles.detailsRow}>
            <Text style={styles.detailsLabel}>Número de Pedido:</Text>
            <Text style={styles.detailsValue}>#{stop.orderNumber}</Text>
          </View>

          <View style={styles.detailsRow}>
            <Text style={styles.detailsLabel}>Artículos a entregar:</Text>
            <Text style={styles.detailsValue}>{stop.productCount} unidades de carga</Text>
          </View>

          {stop.hasActiveSubstitution && (
            <View style={styles.sustWarning}>
              <Ionicons name="alert-circle" size={16} color="#E71832" />
              <Text style={styles.sustWarningText}>
                Este pedido requiere una sustitución de producto. Por favor revisa la pestaña de 'Sustituciones'.
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.actionButton,
              isCompleted ? styles.actionButtonRevert : styles.actionButtonComplete,
            ]}
            onPress={() => onToggleStatus(stop.id)}
            accessibilityRole="button"
            accessibilityLabel={isCompleted ? "Marcar como pendiente" : "Confirmar entrega"}
          >
            <Ionicons
              name={isCompleted ? 'refresh-outline' : 'checkmark-circle-outline'}
              size={16}
              color="#FFFFFF"
              style={{ marginRight: 6 }}
            />
            <Text style={styles.actionButtonText}>
              {isCompleted ? 'Deshacer Entrega (Marcar Pendiente)' : 'Confirmar Entrega Realizada'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    marginBottom: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  containerExpanded: {
    borderColor: '#723926', // Acabado de la identidad secundaria al expandir
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  leftIndicator: {
    marginRight: 12,
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleCompleted: {
    backgroundColor: '#1DB954', // Verde Arca
  },
  circleUrgent: {
    backgroundColor: '#E71832', // Rojo Arca
  },
  circlePending: {
    backgroundColor: '#723926', // Café secundario
  },
  circleText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  textContainer: {
    flex: 1,
    paddingRight: 6,
  },
  clientName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#222222',
  },
  address: {
    fontSize: 12,
    color: '#666666',
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 6,
    flexWrap: 'wrap',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  badgeSecondary: {
    backgroundColor: '#F0F0F0',
  },
  badgeUrgent: {
    backgroundColor: '#FDF2F2',
  },
  arrowIcon: {
    alignSelf: 'center',
  },
  detailsContainer: {
    padding: 14,
    backgroundColor: '#FAF8F7', // Toque café muy sutil para la identidad visual
  },
  divider: {
    height: 1,
    backgroundColor: '#EAEAEA',
    marginBottom: 12,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailsLabel: {
    fontSize: 13,
    color: '#666666',
  },
  detailsValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#222222',
  },
  sustWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF2F2',
    padding: 10,
    borderRadius: 8,
    marginTop: 6,
    marginBottom: 12,
    gap: 8,
  },
  sustWarningText: {
    color: '#E71832',
    fontSize: 11,
    flex: 1,
    lineHeight: 14,
  },
  actionButton: {
    borderRadius: 12,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: 6,
  },
  actionButtonComplete: {
    backgroundColor: '#E71832',
  },
  actionButtonRevert: {
    backgroundColor: '#723926',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
});
