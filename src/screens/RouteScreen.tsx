import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
  Alert,
  Platform,
  Animated,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Line } from 'react-native-svg';
import { useAppStore, RouteStop } from '../store/useAppStore';
import { AppHeader } from '../components/AppHeader';

interface EnrichedRouteStop extends RouteStop {
  coordinates: { x: number; y: number };
  owner: string;
  phone: string;
  paymentMethod: string;
  totalAmount: number;
  eta: string;
  orderItems: Array<{
    productId: string;
    name: string;
    brand: string;
    category: string;
    image: string;
    quantityOrdered: number;
    status: 'fulfilled' | 'pending' | 'substituted' | 'unavailable';
    subId?: string;
  }>;
}

const getProductIcon = (imageKey: string) => {
  switch (imageKey) {
    case 'coke':
      return <Ionicons name="wine-outline" size={18} color="#E71832" />;
    case 'sprite':
      return <Ionicons name="ellipse-outline" size={14} color="#10b981" />;
    case 'water':
      return <Ionicons name="water-outline" size={18} color="#3b82f6" />;
    case 'fanta':
      return <Ionicons name="ellipse" size={14} color="#f97316" />;
    case 'grape':
      return <Ionicons name="ellipse" size={14} color="#a855f7" />;
    default:
      return <Ionicons name="cube-outline" size={18} color="#64748b" />;
  }
};

export const RouteScreen: React.FC = () => {
  const {
    user,
    routeStops,
    substitutions,
    inventory,
    setStopStatus,
    applySubstitution,
    updateProduct,
    logout,
  } = useAppStore();

  const [selectedStopId, setSelectedStopId] = useState<number>(2); // Default to active/current stop ID
  const [showSimulator, setShowSimulator] = useState<boolean>(false);
  const [simulatedSubId, setSimulatedSubId] = useState<string | null>(null);

  // Pulse animation for selected stop ping ring and simulator buttons
  const [pulseAnim] = useState(new Animated.Value(0.6));
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.0,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.6,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const completedCount = routeStops.filter((s) => s.status === 'Entregado').length;
  const pendingCount = routeStops.filter((s) => s.status === 'Pendiente' || s.status === 'En camino').length;
  const urgentCount = routeStops.filter((s) => s.status === 'Urgente').length;

  const enrichStop = (stop: RouteStop): EnrichedRouteStop => {
    const metadata: Record<number, {
      coordinates: { x: number; y: number };
      owner: string;
      phone: string;
      paymentMethod: string;
      totalAmount: number;
      eta: string;
      orderItems: Array<{
        productId: string;
        name: string;
        brand: string;
        category: string;
        image: string;
        quantityOrdered: number;
        status: 'fulfilled' | 'pending' | 'substituted' | 'unavailable';
        subId?: string;
      }>;
    }> = {
      1: {
        coordinates: { x: 18, y: 72 },
        owner: 'Don Rodolfo Gómez',
        phone: '81-1254-8976',
        paymentMethod: 'Efectivo',
        totalAmount: 2450,
        eta: '08:30 AM',
        orderItems: [
          { productId: 'PRD-101', name: 'Coca-Cola Original 500ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 50, status: 'fulfilled' },
          { productId: 'PRD-104', name: 'Sprite Limón 500ml', brand: 'Sprite', category: 'Refrescos', image: 'sprite', quantityOrdered: 20, status: 'fulfilled' },
          { productId: 'PRD-201', name: 'Ciel Purificada 1L', brand: 'Ciel', category: 'Agua', image: 'water', quantityOrdered: 30, status: 'fulfilled' }
        ]
      },
      2: {
        coordinates: { x: 38, y: 52 },
        owner: 'Sra. Juana Garza',
        phone: '81-8932-4411',
        paymentMethod: 'Crédito',
        totalAmount: 3540,
        eta: '09:45 AM',
        orderItems: [
          { productId: 'PRD-101', name: 'Coca-Cola Original 500ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 80, status: 'fulfilled' },
          { productId: 'SUB-001', name: 'Coca-Cola Light 600ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 30, status: 'pending', subId: 'SUB-001' },
          { productId: 'PRD-103', name: 'Fanta Naranja 500ml', brand: 'Fanta', category: 'Refrescos', image: 'fanta', quantityOrdered: 10, status: 'fulfilled' }
        ]
      },
      3: {
        coordinates: { x: 52, y: 32 },
        owner: 'Sr. Manuel Torres',
        phone: '81-2290-7766',
        paymentMethod: 'Efectivo',
        totalAmount: 1890,
        eta: '11:15 AM',
        orderItems: [
          { productId: 'PRD-101', name: 'Coca-Cola Original 500ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 30, status: 'pending' },
          { productId: 'SUB-002', name: 'Fanta Uva 600ml', brand: 'Fanta', category: 'Refrescos', image: 'grape', quantityOrdered: 15, status: 'pending', subId: 'SUB-002' },
          { productId: 'PRD-201', name: 'Ciel Purificada 1L', brand: 'Ciel', category: 'Agua', image: 'water', quantityOrdered: 20, status: 'pending' }
        ]
      },
      4: {
        coordinates: { x: 68, y: 64 },
        owner: 'Lic. Alberto Martínez',
        phone: '81-9876-5432',
        paymentMethod: 'Transferencia',
        totalAmount: 8900,
        eta: '12:30 PM',
        orderItems: [
          { productId: 'PRD-101', name: 'Coca-Cola Original 500ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 120, status: 'pending' },
          { productId: 'PRD-102', name: 'Coca-Cola Sin Azúcar 600ml', brand: 'Coca-Cola', category: 'Refrescos', image: 'coke', quantityOrdered: 60, status: 'pending' },
          { productId: 'PRD-104', name: 'Sprite Limón 500ml', brand: 'Sprite', category: 'Refrescos', image: 'sprite', quantityOrdered: 40, status: 'pending' }
        ]
      },
      5: {
        coordinates: { x: 82, y: 45 },
        owner: 'Doña María de la Luz',
        phone: '81-4477-9911',
        paymentMethod: 'Efectivo',
        totalAmount: 1200,
        eta: '01:45 PM',
        orderItems: [
          { productId: 'PRD-103', name: 'Fanta Naranja 500ml', brand: 'Fanta', category: 'Refrescos', image: 'fanta', quantityOrdered: 20, status: 'pending' },
          { productId: 'PRD-201', name: 'Ciel Purificada 1L', brand: 'Ciel', category: 'Agua', image: 'water', quantityOrdered: 15, status: 'pending' }
        ]
      }
    };

    const extra = metadata[stop.id] || {
      coordinates: { x: 50, y: 50 },
      owner: 'Desconocido',
      phone: 'N/A',
      paymentMethod: 'Efectivo',
      totalAmount: 0,
      eta: 'N/A',
      orderItems: []
    };

    const orderItems = extra.orderItems.map(item => {
      if (item.subId) {
        const sub = substitutions.find(s => s.id === item.subId);
        if (sub) {
          return {
            ...item,
            status: sub.status === 'applied' ? 'substituted' as const :
                    sub.status === 'notified' ? 'pending' as const : 'pending' as const
          };
        }
      }
      return item;
    });

    return {
      ...stop,
      ...extra,
      orderItems
    };
  };

  const enrichedStops = routeStops.map(enrichStop);
  const selectedStop = enrichedStops.find(s => s.id === selectedStopId) || enrichedStops[1];

  const handleMarkDelivered = (stopId: number) => {
    setStopStatus(stopId, 'Entregado');
    const currentIndex = routeStops.findIndex(s => s.id === stopId);
    if (currentIndex !== -1 && currentIndex + 1 < routeStops.length) {
      const nextStop = routeStops[currentIndex + 1];
      setStopStatus(nextStop.id, 'En camino');
      setSelectedStopId(nextStop.id);
      Alert.alert('Ruta Tuali', 'Parada completada. Siguiente parada en camino.');
    } else {
      Alert.alert('Ruta Tuali', '¡Felicidades! Has completado todas las entregas del día.');
    }
  };

  const handleSendPrompt = (subId: string) => {
    setSimulatedSubId(subId);
    setShowSimulator(true);
  };

  const handleClientDecision = (approved: boolean) => {
    if (!simulatedSubId) return;
    
    const sub = substitutions.find(s => s.id === simulatedSubId);
    if (!sub) return;

    if (approved) {
      const bestAltId = sub.alternatives[0]?.id || 'alt-1';
      applySubstitution(simulatedSubId, bestAltId);
      
      const altProductName = sub.alternatives[0]?.name;
      const targetProduct = inventory.find(p => p.name === altProductName);
      if (targetProduct) {
        updateProduct({
          ...targetProduct,
          stockActual: Math.max(0, targetProduct.stockActual - 30)
        });
      }
      Alert.alert('Cambio Aceptado', `El cliente aceptó la sustitución por ${altProductName}.`);
    } else {
      applySubstitution(simulatedSubId, 'rejected');
      Alert.alert('Cambio Rechazado', 'El cliente rechazó la sustitución.');
    }

    setShowSimulator(false);
    setSimulatedSubId(null);
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Mi Ruta de Entrega" />
      <StatusBar barStyle="light-content" backgroundColor="#E71832" />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Operator Info badge */}
        <View style={styles.operatorInfoBar}>
          <Text style={styles.operatorInfoText}>
            Operador: <Text style={styles.boldText}>{user.name || 'Carlos Mendoza'}</Text>  |  Ruta: <Text style={styles.boldText}>{user.route || 'MTY-Norte'}</Text>  |  Camión: <Text style={styles.boldText}>{user.truckNumber || 'AC-4829'}</Text>
          </Text>
        </View>

        {/* Summary Chips */}
        <View style={styles.chipsContainer}>
          <View style={[styles.chip, styles.chipGreen]}>
            <Ionicons name="checkmark-circle-outline" size={14} color="#1a7a3e" />
            <Text style={[styles.chipNumber, { color: '#1a7a3e' }]}>{completedCount}</Text>
            <Text style={[styles.chipLabel, { color: '#1a7a3e' }]}>Completadas</Text>
          </View>
          <View style={[styles.chip, styles.chipYellow]}>
            <Ionicons name="time-outline" size={14} color="#7a4e00" />
            <Text style={[styles.chipNumber, { color: '#7a4e00' }]}>{pendingCount}</Text>
            <Text style={[styles.chipLabel, { color: '#7a4e00' }]}>Pendientes</Text>
          </View>
          <View style={[styles.chip, styles.chipRed]}>
            <Ionicons name="warning-outline" size={14} color="#E71832" />
            <Text style={[styles.chipNumber, { color: '#E71832' }]}>{urgentCount}</Text>
            <Text style={[styles.chipLabel, { color: '#E71832' }]}>Urgentes</Text>
          </View>
        </View>



        {/* Interactive Map */}
        <Text style={styles.sectionTitle}>Mapa e Interactivo de Ruta</Text>
        <View style={styles.mapSection}>
          <View style={styles.mapBase}>
            {/* SVG Roads */}
            <Svg style={StyleSheet.absoluteFillObject} viewBox="0 0 100 100" preserveAspectRatio="none">
              {enrichedStops.slice(0, -1).map((store, idx) => {
                const nextStore = enrichedStops[idx + 1];
                let strokeColor = "#334155";
                let strokeWidth = 1.6;
                let isDashed = false;

                if (store.status === 'Entregado' && nextStore.status === 'Entregado') {
                  strokeColor = "#10b981";
                } else if (store.status === 'Entregado' && nextStore.status === 'En camino') {
                  strokeColor = "#E71832";
                  isDashed = true;
                }

                return (
                  <Line
                    key={`road-${idx}`}
                    x1={store.coordinates.x}
                    y1={store.coordinates.y}
                    x2={nextStore.coordinates.x}
                    y2={nextStore.coordinates.y}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeDasharray={isDashed ? "2 2" : undefined}
                    strokeLinecap="round"
                  />
                );
              })}
            </Svg>

            {/* Stops overlays */}
            {enrichedStops.map((store, idx) => {
              const isSelected = selectedStop.id === store.id;
              const completed = store.status === 'Entregado';
              const current = store.status === 'En camino';
              const urgent = store.status === 'Urgente';

              let markerBg = "#475569";
              let markerBorder = "#64748b";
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
                <TouchableOpacity
                  key={store.id}
                  onPress={() => setSelectedStopId(store.id)}
                  style={[
                    styles.markerButton,
                    {
                      left: `${store.coordinates.x}%`,
                      top: `${store.coordinates.y}%`,
                    }
                  ]}
                >
                  {isSelected && (
                    <Animated.View
                      style={[
                        styles.markerPing,
                        {
                          opacity: pulseAnim.interpolate({
                            inputRange: [0.6, 1],
                            outputRange: [0.6, 0]
                          }),
                          transform: [{
                            scale: pulseAnim.interpolate({
                              inputRange: [0.6, 1],
                              outputRange: [1, 2.2]
                            })
                          }]
                        }
                      ]}
                    />
                  )}
                  <View style={[styles.markerCircle, { backgroundColor: markerBg, borderColor: markerBorder }]}>
                    {completed ? (
                      <Ionicons name="checkmark" size={10} color="#FFF" style={{ fontWeight: 'bold' }} />
                    ) : (
                      <Text style={styles.markerText}>{idx + 1}</Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* Repartidor Truck GPS Indicator */}
            <View
              style={[
                styles.truckGpsIndicator,
                {
                  left: `27%`,
                  top: `63%`,
                }
              ]}
            >
              <Ionicons name="navigate" size={9} color="#FFF" style={{ transform: [{ rotate: '45deg' }] }} />
            </View>

            {/* GPS Speed Overlay */}
            <View style={styles.mapSpeedLabel}>
              <Text style={styles.mapSpeedLabelText}>GPS: Activo | Vel: 42 km/h</Text>
            </View>

            {/* Map Status Info Overlay */}
            <View style={styles.mapOverlayLabel}>
              <View style={styles.pingDot} />
              <View>
                <Text style={styles.mapOverlayTitle}>Unidad de Reparto</Text>
                <Text style={styles.mapOverlayDesc}>Tránsito regular · San Juan</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Timeline Stop Picker */}
        <Text style={styles.sectionTitle}>Lista de Paradas</Text>
        <View style={styles.timelineContainer}>
          {enrichedStops.map((store, idx) => {
            const isSelected = selectedStop.id === store.id;
            const completed = store.status === 'Entregado';
            const current = store.status === 'En camino';
            const urgent = store.status === 'Urgente';

            let dotColor = "#94a3b8";
            let textColor = "#475569";
            let itemBg = "transparent";
            let itemBorder = "transparent";

            if (completed) {
              dotColor = "#10b981";
              textColor = "#047857";
            } else if (current) {
              dotColor = "#E71832";
              textColor = "#0f172a";
              itemBg = "rgba(231, 24, 50, 0.04)";
              itemBorder = "rgba(231, 24, 50, 0.1)";
            } else if (urgent) {
              dotColor = "#f59e0b";
              textColor = "#b45309";
              itemBg = "rgba(245, 158, 11, 0.04)";
              itemBorder = "rgba(245, 158, 11, 0.2)";
            }

            if (isSelected && !current && !urgent) {
              itemBg = "#f8fafc";
              itemBorder = "#cbd5e1";
            }

            return (
              <TouchableOpacity
                key={store.id}
                onPress={() => setSelectedStopId(store.id)}
                style={[
                  styles.timelineItem,
                  { backgroundColor: itemBg, borderColor: itemBorder },
                  isSelected && styles.timelineItemSelected
                ]}
              >
                <View style={[styles.timelineDot, { backgroundColor: dotColor }]}>
                  {completed ? (
                    <Ionicons name="checkmark" size={12} color="#FFF" />
                  ) : (
                    <Text style={styles.timelineDotText}>{idx + 1}</Text>
                  )}
                </View>

                <View style={styles.timelineContent}>
                  <View style={styles.timelineHeaderRow}>
                    <Text style={[styles.timelineClientName, { color: textColor }]}>
                      {store.clientName}
                    </Text>
                    <Text style={styles.timelineEta}>
                      <Ionicons name="time-outline" size={10} color="#94a3b8" /> {store.eta}
                    </Text>
                  </View>
                  <Text style={styles.timelineAddress} numberOfLines={1}>
                    {store.address}
                  </Text>

                  {store.status !== 'Entregado' && store.hasActiveSubstitution && (
                    <View style={styles.timelineBadgeWarning}>
                      <Ionicons name="alert-circle" size={10} color="#E71832" />
                      <Text style={styles.timelineBadgeWarningText}>Faltante en camión</Text>
                    </View>
                  )}

                  {store.status === 'Entregado' && (
                    <View style={styles.timelineBadgeSuccess}>
                      <Ionicons name="cube" size={10} color="#10b981" />
                      <Text style={styles.timelineBadgeSuccessText}>Entrega Exitosa</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected Store Details */}
        {selectedStop && (
          <View style={styles.detailsContainer}>
            <View style={styles.detailsHeader}>
              <View style={styles.detailsHeaderBadges}>
                <Text
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor:
                        selectedStop.status === 'Entregado' ? '#D1FAE5' :
                        selectedStop.status === 'En camino' ? '#FEE2E2' :
                        '#F1F5F9',
                      color:
                        selectedStop.status === 'Entregado' ? '#065F46' :
                        selectedStop.status === 'En camino' ? '#991B1B' :
                        '#475569',
                    }
                  ]}
                >
                  {selectedStop.status === 'Entregado' ? 'Completado' :
                   selectedStop.status === 'En camino' ? 'Parada Actual' : 'Pendiente'}
                </Text>
                <Text style={styles.clientIdText}>ID: Cliente #{selectedStop.id}</Text>
              </View>

              <Text style={styles.clientHeaderTitle}>{selectedStop.clientName}</Text>
              <View style={styles.clientAddressRow}>
                <Ionicons name="location-outline" size={12} color="#64748b" />
                <Text style={styles.clientAddressText}>{selectedStop.address}</Text>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtonsRow}>
                {selectedStop.status === 'En camino' && (
                  <TouchableOpacity
                    style={styles.btnDeliver}
                    onPress={() => handleMarkDelivered(selectedStop.id)}
                  >
                    <Ionicons name="checkmark-sharp" size={14} color="#FFF" />
                    <Text style={styles.btnDeliverText}>Finalizar Entrega</Text>
                  </TouchableOpacity>
                )}
                {selectedStop.status !== 'Entregado' && (
                  <TouchableOpacity
                    style={styles.btnIncident}
                    onPress={() => Alert.alert('Reportar Incidente', 'Módulo de incidentes reportados.')}
                  >
                    <Ionicons name="warning-outline" size={14} color="#B45309" />
                    <Text style={styles.btnIncidentText}>Reportar Incidente</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Profile Info Grid */}
            <View style={styles.metaGrid}>
              <View style={styles.metaCol}>
                <Text style={styles.metaLabel}>Encargado</Text>
                <Text style={styles.metaVal}>{selectedStop.owner}</Text>
              </View>
              <View style={styles.metaCol}>
                <Text style={styles.metaLabel}>Contacto</Text>
                <Text style={styles.metaVal}>{selectedStop.phone}</Text>
              </View>
              <View style={styles.metaCol}>
                <Text style={styles.metaLabel}>Cobro Pactado</Text>
                <Text style={styles.metaVal}>{selectedStop.paymentMethod}</Text>
              </View>
              <View style={styles.metaCol}>
                <Text style={styles.metaLabel}>Importe Total</Text>
                <Text style={styles.metaValImportant}>${selectedStop.totalAmount.toLocaleString('es-MX')} MXN</Text>
              </View>
            </View>

            {/* Order Items Checklist */}
            <View style={styles.orderListTitleRow}>
              <Text style={styles.orderListTitle}>Lotes del Pedido</Text>
              <Text style={styles.orderListSub}>Revisar inventario antes de despachar</Text>
            </View>

            <View style={styles.orderItemsBox}>
              {selectedStop.orderItems.map((item) => {
                const storeSub = substitutions.find(s => s.id === item.subId);
                const isDepleted = item.subId !== undefined && storeSub?.status !== 'applied';
                const hasSentSubstitute = storeSub ? storeSub.status === 'notified' || storeSub.status === 'applied' : false;
                const isSubstituted = storeSub ? storeSub.status === 'applied' : false;

                return (
                  <View key={item.productId} style={styles.orderItemRow}>
                    <View style={styles.orderItemMain}>
                      <View style={styles.orderItemIconContainer}>
                        {getProductIcon(item.image)}
                      </View>
                      <View style={styles.orderItemDetails}>
                        <View style={styles.orderItemNameRow}>
                          <Text style={styles.orderItemName}>{item.name}</Text>
                          {isDepleted && (
                            <Text style={styles.orderItemLabelWarning}>AGOTADO</Text>
                          )}
                        </View>
                        <Text style={styles.orderItemMeta}>{item.brand} • {item.category}</Text>
                        <Text style={styles.orderItemQty}>
                          Cantidad: <Text style={styles.orderItemBold}>{item.quantityOrdered} cajas</Text>
                        </Text>
                      </View>
                    </View>

                    {/* Pre-Substitution Alerts & Flow */}
                    {isDepleted && storeSub ? (
                      <View style={styles.preSubBanner}>
                        <View style={styles.preSubHeader}>
                          <Text style={styles.preSubTitle}>Pre-Sustitución Recomendada</Text>
                          <Text style={styles.preSubScore}>Confianza: {storeSub.alternatives[0]?.score}%</Text>
                        </View>
                        <Text style={styles.preSubText}>
                          Entregar <Text style={styles.orderItemBold}>{storeSub.alternatives[0]?.name}</Text> ({storeSub.alternatives[0]?.score}% de ventas retenidas).
                        </Text>

                        {!hasSentSubstitute ? (
                          <TouchableOpacity
                            style={styles.btnProactiveAlert}
                            onPress={() => handleSendPrompt(storeSub.id)}
                          >
                            <Ionicons name="send-outline" size={12} color="#FFF" />
                            <Text style={styles.btnProactiveAlertText}>Enviar Alerta Proactiva (Cliente)</Text>
                          </TouchableOpacity>
                        ) : (
                          <Animated.View style={{ opacity: pulseAnim }}>
                            <TouchableOpacity
                              style={styles.btnPendingResponse}
                              onPress={() => handleSendPrompt(storeSub.id)}
                            >
                              <Ionicons name="phone-portrait-outline" size={12} color="#FFF" />
                              <Text style={styles.btnPendingResponseText}>Pendiente de Respuesta</Text>
                            </TouchableOpacity>
                          </Animated.View>
                        )}
                      </View>
                    ) : isSubstituted && storeSub ? (
                      <View style={styles.subAcceptedBanner}>
                        <Text style={styles.subAcceptedTitle}>
                          <Ionicons name="checkmark-circle" size={12} color="#065F46" /> SUSTITUCIÓN ACEPTADA
                        </Text>
                        <Text style={styles.subAcceptedDesc}>
                          Se cargará <Text style={styles.orderItemBold}>{item.quantityOrdered} cajas de {storeSub.alternatives[0]?.name}</Text> en lugar del original.
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.inStockBadge}>✓ En Stock / Abastecido ({item.quantityOrdered} Cajas)</Text>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      {/* SMARTPHONE CLIENT SIMULATOR DIALOG */}
      {showSimulator && simulatedSubId && (
        <Modal visible={showSimulator} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.phoneContainer}>
              <View style={styles.phoneNotchBar}>
                <View style={styles.phoneNotch} />
              </View>

              <View style={styles.phoneHeader}>
                <Text style={styles.phoneHeaderSub}>PREVISIÓN PROACTIVA</Text>
                <Text style={styles.phoneHeaderTitle}>Portal del Cliente Arca</Text>
              </View>

              <View style={styles.phoneScreen}>
                <View style={styles.phoneAlertCard}>
                  <View style={styles.phoneAlertHeader}>
                    <View style={styles.phoneAlertDot} />
                    <Text style={styles.phoneAlertTag}>Aviso de Último Minuto</Text>
                  </View>

                  <Text style={styles.phoneAlertTitle}>
                    Hola <Text style={{ color: '#E71832', fontWeight: 'bold' }}>{selectedStop.owner}</Text>, de <Text style={{ fontWeight: 'bold' }}>{selectedStop.clientName}</Text>
                  </Text>

                  <Text style={styles.phoneAlertDesc}>
                    Antes de salir de bodega, detectamos que el lote de <Text style={{ fontWeight: 'bold' }}>{substitutions.find(s => s.id === simulatedSubId)?.missingProduct}</Text> se agotó.
                  </Text>

                  <View style={styles.phoneWarningBox}>
                    <Ionicons name="alert-circle" size={16} color="#B45309" style={{ marginTop: 1 }} />
                    <Text style={styles.phoneWarningText}>
                      <Text style={{ fontWeight: 'bold' }}>Evitamos sorpresas</Text>: Hemos previsto esto. Basado en tus ventas del sector, te pre-seleccionamos:
                    </Text>
                  </View>
                </View>

                {/* Substitution Details */}
                <View style={styles.phoneSubCard}>
                  <Text style={styles.phoneSubCardTag}>SUSTITUCIÓN DE CONFIANZA</Text>

                  <View style={styles.phoneSubComparison}>
                    <View>
                      <Text style={styles.phoneSubLabel}>Original</Text>
                      <Text style={styles.phoneSubVal} numberOfLines={1}>
                        {substitutions.find(s => s.id === simulatedSubId)?.missingProduct}
                      </Text>
                    </View>
                    <Ionicons name="arrow-forward" size={14} color="#94a3b8" />
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[styles.phoneSubLabel, { color: '#E71832' }]}>Recomendado</Text>
                      <Text style={styles.phoneSubValRecommended} numberOfLines={1}>
                        {substitutions.find(s => s.id === simulatedSubId)?.alternatives[0]?.name}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.phoneSubReason}>
                    <Ionicons name="bulb-outline" size={14} color="#F5A623" /> <Text style={{ fontWeight: 'bold' }}>¿Por qué?</Text> Historial de afinidad de compra de Arca Continental. Aceptado por el 94% de tus clientes vecinos.
                  </Text>
                </View>

                {/* Simulator Action Buttons */}
                <View style={styles.phoneActionsRow}>
                  <TouchableOpacity
                    style={styles.phoneBtnAccept}
                    onPress={() => handleClientDecision(true)}
                  >
                    <Ionicons name="thumbs-up-sharp" size={14} color="#FFF" />
                    <Text style={styles.phoneBtnAcceptText}>Aceptar Cambio</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.phoneBtnReject}
                    onPress={() => handleClientDecision(false)}
                  >
                    <Ionicons name="close-circle-sharp" size={14} color="#475569" />
                    <Text style={styles.phoneBtnRejectText}>Rechazar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContainer: {
    padding: 14,
    paddingBottom: 32,
  },
  operatorInfoBar: {
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAEAEA',
  },
  operatorInfoText: {
    fontSize: 10,
    color: '#64748b',
  },
  boldText: {
    fontWeight: 'bold',
    color: '#334155',
  },
  chipsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    paddingVertical: 8,
    gap: 4,
    borderWidth: 1,
  },
  chipGreen: {
    backgroundColor: '#E8FAF0',
    borderColor: 'rgba(29,185,84,0.2)',
  },
  chipYellow: {
    backgroundColor: '#FFF8EC',
    borderColor: 'rgba(245,166,35,0.2)',
  },
  chipRed: {
    backgroundColor: '#FDF2F2',
    borderColor: 'rgba(231,24,50,0.15)',
  },
  chipNumber: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  chipLabel: {
    fontSize: 9,
    fontWeight: '600',
  },
  simulatorBanner: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  simulatorBannerText: {
    flex: 1,
  },
  simulatorBannerTag: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#92400E',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  simulatorBannerTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 2,
  },
  simulatorBannerDesc: {
    fontSize: 10,
    color: '#4B5563',
    marginTop: 2,
    lineHeight: 14,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  mapSection: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 6,
    height: 230,
    position: 'relative',
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  mapBase: {
    flex: 1,
    position: 'relative',
  },
  markerButton: {
    position: 'absolute',
    width: 24,
    height: 24,
    marginLeft: -12,
    marginTop: -12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  markerPing: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(231, 24, 50, 0.35)',
    borderWidth: 1.5,
    borderColor: '#E71832',
  },
  markerCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  markerText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#FFF',
  },
  truckGpsIndicator: {
    position: 'absolute',
    marginLeft: -7,
    marginTop: -7,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#E71832',
    borderWidth: 1.5,
    borderColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 15,
  },
  mapSpeedLabel: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(114, 57, 38, 0.9)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  mapSpeedLabelText: {
    fontSize: 8,
    color: '#FFF',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: 'bold',
  },
  mapOverlayLabel: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1E293B',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34d399',
  },
  mapOverlayTitle: {
    fontSize: 8,
    color: '#94a3b8',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  mapOverlayDesc: {
    fontSize: 9,
    color: '#FFF',
    fontWeight: '500',
  },
  timelineContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    padding: 10,
    marginBottom: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    marginBottom: 6,
  },
  timelineItemSelected: {
    borderColor: '#cbd5e1',
  },
  timelineDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  timelineDotText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFF',
  },
  timelineContent: {
    flex: 1,
  },
  timelineHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineClientName: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  timelineEta: {
    fontSize: 10,
    color: '#94a3b8',
  },
  timelineAddress: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  timelineBadgeWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: '#FEE2E2',
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  timelineBadgeWarningText: {
    fontSize: 9,
    color: '#E71832',
    fontWeight: 'bold',
  },
  timelineBadgeSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: '#D1FAE5',
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  timelineBadgeSuccessText: {
    fontSize: 9,
    color: '#10b981',
    fontWeight: 'medium',
  },
  detailsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    padding: 14,
    marginBottom: 20,
  },
  detailsHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 10,
    marginBottom: 12,
  },
  detailsHeaderBadges: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 6,
    fontSize: 9,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  clientIdText: {
    fontSize: 10,
    color: '#94a3b8',
  },
  clientHeaderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginTop: 6,
  },
  clientAddressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  clientAddressText: {
    fontSize: 11,
    color: '#64748b',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  btnDeliver: {
    flex: 1,
    height: 36,
    backgroundColor: '#10b981',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  btnDeliverText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  btnIncident: {
    flex: 1,
    height: 36,
    borderWidth: 1,
    borderColor: '#FCD34D',
    backgroundColor: '#FFFBEB',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  btnIncidentText: {
    color: '#B45309',
    fontSize: 12,
    fontWeight: 'bold',
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 10,
    gap: 10,
    marginBottom: 16,
  },
  metaCol: {
    width: '47%',
  },
  metaLabel: {
    fontSize: 8.5,
    color: '#94a3b8',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  metaVal: {
    fontSize: 11,
    color: '#334155',
    fontWeight: 'bold',
    marginTop: 2,
  },
  metaValImportant: {
    fontSize: 11,
    color: '#723926',
    fontWeight: '900',
    marginTop: 2,
  },
  orderListTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  orderListTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  orderListSub: {
    fontSize: 9,
    color: '#94a3b8',
  },
  orderItemsBox: {
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderRadius: 12,
    overflow: 'hidden',
  },
  orderItemRow: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  orderItemMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  orderItemImage: {
    fontSize: 20,
    width: 36,
    height: 36,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    textAlign: 'center',
    lineHeight: 36,
  },
  orderItemDetails: {
    flex: 1,
  },
  orderItemNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  orderItemName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  orderItemLabelWarning: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FEE2E2',
    borderWidth: 0.5,
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    fontSize: 8,
    fontWeight: 'bold',
    color: '#EF4444',
  },
  orderItemMeta: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 1,
  },
  orderItemQty: {
    fontSize: 11,
    color: '#475569',
    marginTop: 1,
  },
  orderItemBold: {
    fontWeight: 'bold',
    color: '#0F172A',
  },
  preSubBanner: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FEF3C7',
    borderRadius: 10,
    padding: 8,
    marginTop: 10,
  },
  preSubHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  preSubTitle: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#D97706',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  preSubScore: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#B45309',
  },
  preSubText: {
    fontSize: 10,
    color: '#4B5563',
    lineHeight: 14,
  },
  btnProactiveAlert: {
    backgroundColor: '#E71832',
    height: 28,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 8,
  },
  btnProactiveAlertText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  btnPendingResponse: {
    backgroundColor: '#F5A623',
    height: 28,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 8,
  },
  btnPendingResponseText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  subAcceptedBanner: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 10,
    padding: 8,
    marginTop: 8,
  },
  subAcceptedTitle: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#065F46',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  subAcceptedDesc: {
    fontSize: 10,
    color: '#047857',
    marginTop: 2,
    lineHeight: 14,
  },
  inStockBadge: {
    fontSize: 10,
    color: '#047857',
    fontWeight: 'bold',
    backgroundColor: '#ECFDF5',
    borderColor: '#D1FAE5',
    borderWidth: 0.5,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  phoneContainer: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#0F172A',
    borderRadius: 36,
    borderWidth: 6,
    borderColor: '#1E293B',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  phoneNotchBar: {
    height: 16,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneNotch: {
    width: 60,
    height: 6,
    backgroundColor: '#000',
    borderRadius: 3,
  },
  phoneHeader: {
    backgroundColor: '#E71832',
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  phoneHeaderSub: {
    fontSize: 8,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  phoneHeaderTitle: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  phoneScreen: {
    backgroundColor: '#F1F5F9',
    padding: 14,
    minHeight: 320,
    justifyContent: 'space-between',
  },
  phoneAlertCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  phoneAlertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  phoneAlertDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E71832',
  },
  phoneAlertTag: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  phoneAlertTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 4,
  },
  phoneAlertDesc: {
    fontSize: 10,
    color: '#4B5563',
    marginTop: 4,
    lineHeight: 14,
  },
  phoneWarningBox: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: '#FEF3C7',
    borderWidth: 0.5,
    borderColor: '#FDE68A',
    padding: 6,
    borderRadius: 8,
    marginTop: 8,
  },
  phoneWarningText: {
    flex: 1,
    fontSize: 9,
    color: '#92400E',
    lineHeight: 12,
  },
  phoneSubCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 10,
    marginTop: 8,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
  },
  phoneSubCardTag: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#065F46',
    backgroundColor: '#D1FAE5',
    alignSelf: 'flex-start',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  phoneSubComparison: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  phoneSubLabel: {
    fontSize: 8,
    color: '#94a3b8',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  phoneSubVal: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#334155',
    maxWidth: 100,
  },
  phoneSubValRecommended: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#E71832',
    maxWidth: 100,
  },
  phoneSubReason: {
    borderTopWidth: 0.5,
    borderTopColor: '#F1F5F9',
    paddingTop: 6,
    marginTop: 8,
    fontSize: 9,
    color: '#64748b',
    lineHeight: 12,
  },
  phoneActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  phoneBtnAccept: {
    flex: 1,
    height: 36,
    backgroundColor: '#059669',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  phoneBtnAcceptText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  phoneBtnReject: {
    flex: 1,
    height: 36,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#FFF',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  phoneBtnRejectText: {
    color: '#475569',
    fontSize: 11,
    fontWeight: 'bold',
  },
  orderItemIconContainer: {
    width: 36,
    height: 36,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

