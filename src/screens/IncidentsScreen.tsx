import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore, Incident } from '../store/useAppStore';
import { AppHeader } from '../components/AppHeader';

interface IncidentsScreenProps {
  navigation: any;
}

type IncidentType = Incident['type'];

export const IncidentsScreen: React.FC<IncidentsScreenProps> = ({ navigation }) => {
  const { incidents, routeStops, reportIncident } = useAppStore();

  const [selectedType, setSelectedType] = useState<IncidentType | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [photoAttached, setPhotoAttached] = useState<boolean>(false);
  const [showOrderDropdown, setShowOrderDropdown] = useState<boolean>(false);

  const handleSelectType = (type: IncidentType) => {
    setSelectedType(type);
    // Autofill order with the first available if not set
    if (!selectedOrder && routeStops.length > 0) {
      setSelectedOrder(routeStops[0].orderNumber);
    }
  };

  const handleAttachPhoto = () => {
    setPhotoAttached(true);
    Alert.alert('Cámara Tuali', 'Foto de evidencia capturada con éxito (evidencia_incidente.jpg).');
  };

  const handleSubmit = () => {
    if (!selectedType) return;

    if (!comment.trim()) {
      Alert.alert('Campo Requerido', 'Por favor ingresa un comentario descriptivo del incidente.');
      return;
    }

    reportIncident({
      type: selectedType,
      orderNumber: selectedOrder,
      comment: comment,
      photoUri: photoAttached ? 'file:///mock/photo.jpg' : null,
    });

    Alert.alert('Incidente Reportado', 'El reporte se ha registrado y enviado a mesa de control.');
    
    // Reset form
    setSelectedType(null);
    setSelectedOrder('');
    setComment('');
    setPhotoAttached(false);
  };

  const getIncidentIcon = (type: IncidentType): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case 'Cliente Cerrado':
        return 'storefront-outline';
      case 'Producto Dañado':
        return 'cube-outline';
      case 'Rechazo de Sustitución':
        return 'close-circle-outline';
      case 'Devolución':
        return 'arrow-undo-outline';
      default:
        return 'alert-circle-outline';
    }
  };

  const getIncidentColor = (type: IncidentType): string => {
    switch (type) {
      case 'Cliente Cerrado':
        return '#E71832'; // Rojo
      case 'Producto Dañado':
        return '#F5A623'; // Amarillo
      case 'Rechazo de Sustitución':
        return '#E71832'; // Rojo
      case 'Devolución':
        return '#666666'; // Gris
      default:
        return '#666666';
    }
  };

  const getStatusColor = (status: Incident['status']): string => {
    switch (status) {
      case 'Pendiente':
        return '#F5A623';
      case 'En Proceso':
        return '#2196F3';
      case 'Resuelto':
        return '#1DB954';
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="Reportar Incidente"
        showBack={true}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Tipo de Incidente</Text>
        
        {/* Incident Type Grid (2x2) */}
        <View style={styles.typeGrid}>
          <View style={styles.gridRow}>
            {/* Cliente Cerrado */}
            <TouchableOpacity
              style={[
                styles.typeCard,
                { borderLeftColor: '#E71832' },
                selectedType === 'Cliente Cerrado' && styles.typeCardSelected,
              ]}
              onPress={() => handleSelectType('Cliente Cerrado')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Incidente: Cliente Cerrado"
            >
              <Ionicons name="storefront" size={28} color="#E71832" />
              <Text style={styles.typeCardText}>Cliente Cerrado</Text>
            </TouchableOpacity>

            {/* Producto Dañado */}
            <TouchableOpacity
              style={[
                styles.typeCard,
                { borderLeftColor: '#F5A623' },
                selectedType === 'Producto Dañado' && styles.typeCardSelected,
              ]}
              onPress={() => handleSelectType('Producto Dañado')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Incidente: Producto Dañado"
            >
              <Ionicons name="cube" size={28} color="#F5A623" />
              <Text style={styles.typeCardText}>Producto Dañado</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.gridRow}>
            {/* Rechazo de Sustitución */}
            <TouchableOpacity
              style={[
                styles.typeCard,
                { borderLeftColor: '#E71832' },
                selectedType === 'Rechazo de Sustitución' && styles.typeCardSelected,
              ]}
              onPress={() => handleSelectType('Rechazo de Sustitución')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Incidente: Rechazo de Sustitución"
            >
              <Ionicons name="close-circle" size={28} color="#E71832" />
              <Text style={styles.typeCardText}>Rechazo Sust.</Text>
            </TouchableOpacity>

            {/* Devolución */}
            <TouchableOpacity
              style={[
                styles.typeCard,
                { borderLeftColor: '#666666' },
                selectedType === 'Devolución' && styles.typeCardSelected,
              ]}
              onPress={() => handleSelectType('Devolución')}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Incidente: Devolución"
            >
              <Ionicons name="arrow-undo" size={28} color="#666666" />
              <Text style={styles.typeCardText}>Devolución (Sust. rechazada)</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Expandable Inline Form */}
        {selectedType && (
          <View style={styles.formContainer}>
            <Text style={styles.formTitle}>Detalles del Reporte: {selectedType}</Text>
            {selectedType === 'Devolución' && (
              <Text style={styles.formTip}>* Registrar devolución de productos debido a que el cliente no aceptó la propuesta de sustitución.</Text>
            )}

            {/* Selector de Pedido */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Pedido Afectado</Text>
              <TouchableOpacity
                style={styles.dropdownTrigger}
                onPress={() => setShowOrderDropdown(!showOrderDropdown)}
                accessibilityRole="button"
                accessibilityLabel="Seleccionar pedido afectado"
              >
                <Text style={styles.dropdownValue}>
                  {selectedOrder
                    ? `Pedido #${selectedOrder} - ${
                        routeStops.find((s) => s.orderNumber === selectedOrder)?.clientName || ''
                      }`
                    : 'Seleccionar Pedido'}
                </Text>
                <Ionicons
                  name={showOrderDropdown ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color="#666666"
                />
              </TouchableOpacity>

              {/* Simple dropdown overlay list */}
              {showOrderDropdown && (
                <View style={styles.dropdownList}>
                  {routeStops.map((stop) => (
                    <TouchableOpacity
                      key={stop.id}
                      style={styles.dropdownItem}
                      onPress={() => {
                        setSelectedOrder(stop.orderNumber);
                        setShowOrderDropdown(false);
                      }}
                    >
                      <Text style={styles.dropdownItemText}>
                        #{stop.orderNumber} - {stop.clientName}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Campo Comentario */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Comentarios o Evidencia</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Escribe aquí los detalles de la incidencia..."
                placeholderTextColor="#999"
                value={comment}
                onChangeText={setComment}
                multiline={true}
                numberOfLines={4}
                textAlignVertical="top"
                accessibilityLabel="Comentarios del incidente"
              />
            </View>

            {/* Botón de Cámara y Enviar */}
            <View style={styles.formActions}>
              <TouchableOpacity
                style={[styles.cameraButton, photoAttached && styles.cameraButtonAttached]}
                onPress={handleAttachPhoto}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Tomar foto de evidencia"
              >
                <Ionicons
                  name={photoAttached ? 'checkmark-circle' : 'camera'}
                  size={20}
                  color={photoAttached ? '#1DB954' : '#723926'}
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.cameraButtonText, photoAttached && styles.cameraButtonAttachedText]}>
                  {photoAttached ? 'Foto Adjunta' : 'Tomar Foto'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmit}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Enviar Reporte de Incidente"
              >
                <Text style={styles.submitButtonText}>Enviar Reporte</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Incidentes Activos List */}
        <Text style={styles.sectionTitle}>Incidentes Activos</Text>
        <View style={styles.incidentsList}>
          {incidents.length === 0 ? (
            <View style={styles.emptyList}>
              <Text style={styles.emptyText}>No hay incidentes reportados hoy</Text>
            </View>
          ) : (
            incidents.map((incident) => {
              const iconColor = getIncidentColor(incident.type);
              const statusColor = getStatusColor(incident.status);

              return (
                <View key={incident.id} style={styles.incidentRow}>
                  <View style={[styles.iconContainer, { backgroundColor: iconColor + '10' }]}>
                    <Ionicons name={getIncidentIcon(incident.type)} size={22} color={iconColor} />
                  </View>

                  <View style={styles.incidentInfo}>
                    <View style={styles.incidentHeaderRow}>
                      <Text style={styles.incidentTypeText}>{incident.type}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: statusColor + '15' }]}>
                        <Text style={[styles.statusBadgeText, { color: statusColor }]}>
                          {incident.status}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.incidentMeta}>
                      Pedido #{incident.orderNumber} · {incident.date}
                    </Text>
                    <Text style={styles.incidentComment} numberOfLines={2}>
                      {incident.comment}
                    </Text>
                    {incident.photoUri && (
                      <View style={styles.evidenceBadge}>
                        <Ionicons name="image" size={12} color="#1DB954" style={{ marginRight: 4 }} />
                        <Text style={styles.evidenceBadgeText}>Ver Evidencia Adjunta</Text>
                      </View>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 12,
  },
  typeGrid: {
    marginBottom: 16,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 10,
  },
  typeCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    borderLeftWidth: 4,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    height: 90,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 3,
    elevation: 1,
  },
  typeCardSelected: {
    borderColor: '#723926',
    borderWidth: 2,
    borderLeftWidth: 4,
    backgroundColor: '#FAF8F7',
  },
  typeCardText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#222222',
    marginTop: 8,
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  formTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#723926',
    marginBottom: 14,
  },
  formTip: {
    fontSize: 11,
    color: '#666666',
    fontStyle: 'italic',
    marginBottom: 12,
    marginTop: -8,
  },
  formGroup: {
    marginBottom: 14,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#666666',
    marginBottom: 6,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#EAEAEA',
    borderRadius: 10,
    height: 40,
    paddingHorizontal: 12,
  },
  dropdownValue: {
    fontSize: 13,
    color: '#222222',
  },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAEAEA',
    borderRadius: 10,
    marginTop: 4,
    maxHeight: 150,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F2',
  },
  dropdownItemText: {
    fontSize: 13,
    color: '#444444',
  },
  textInput: {
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#EAEAEA',
    borderRadius: 10,
    padding: 10,
    height: 80,
    fontSize: 13,
    color: '#222222',
  },
  formActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  cameraButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#723926',
    borderRadius: 12,
    height: 40,
  },
  cameraButtonAttached: {
    borderColor: '#1DB954',
    backgroundColor: '#F3FBF5',
  },
  cameraButtonText: {
    color: '#723926',
    fontWeight: 'bold',
    fontSize: 13,
  },
  cameraButtonAttachedText: {
    color: '#1DB954',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#E71832',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  incidentsList: {
    gap: 12,
  },
  emptyList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#EAEAEA',
  },
  emptyText: {
    color: '#888888',
    fontSize: 13,
    fontWeight: '500',
  },
  incidentRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  incidentInfo: {
    flex: 1,
  },
  incidentHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  incidentTypeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#222222',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  incidentMeta: {
    fontSize: 11,
    color: '#666666',
    marginTop: 2,
  },
  incidentComment: {
    fontSize: 12,
    color: '#444444',
    marginTop: 6,
    lineHeight: 16,
  },
  evidenceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  evidenceBadgeText: {
    fontSize: 11,
    color: '#1DB954',
    fontWeight: 'bold',
  },
});
