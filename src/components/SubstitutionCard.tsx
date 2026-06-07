import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Substitution, Alternative } from '../store/useAppStore';

interface SubstitutionCardProps {
  substitution: Substitution;
  onApply: (subId: string, altId: string) => void;
  onNotify: (subId: string) => void;
}

export const SubstitutionCard: React.FC<SubstitutionCardProps> = ({
  substitution,
  onApply,
  onNotify,
}) => {
  // Find the alternative with the highest score as default
  const sortedAlternatives = [...substitution.alternatives].sort((a, b) => b.score - a.score);
  const bestOptionId = sortedAlternatives[0]?.id;

  const [selectedAltId, setSelectedAltId] = useState<string>(bestOptionId || '');

  const selectedAlt = substitution.alternatives.find(a => a.id === selectedAltId) || sortedAlternatives[0];

  const persuasiveMsg = selectedAlt 
    ? `¡Hola! En tu pedido #${substitution.orderNumber} no tenemos disponible: "${substitution.missingProduct}". Te sugerimos cambiarlo por: "${selectedAlt.name}". Esta opción tiene un ${selectedAlt.score}% de afinidad porque tu tiendita ha vendido mucho este tipo de productos anteriormente y es un favorito de tus clientes. ¿Aceptas la propuesta?`
    : '';

  const getScoreColor = (score: number): string => {
    if (score > 85) return '#1DB954'; // Verde
    if (score >= 70) return '#F5A623'; // Amarillo
    return '#888888'; // Gris
  };

  const isApplied = substitution.status === 'applied';
  const isNotified = substitution.status === 'notified';

  return (
    <View style={styles.card}>
      {/* Header of Card */}
      <View style={styles.header}>
        <View style={styles.productInfo}>
          <Text style={styles.missingLabel}>FALTANTE</Text>
          <Text style={styles.productName}>{substitution.missingProduct}</Text>
          <Text style={styles.productCode}>Código: {substitution.missingProductCode}</Text>
        </View>
        <View style={styles.badgeContainer}>
          <View style={styles.faltanteBadge}>
            <Text style={styles.faltanteText}>Sin Stock</Text>
          </View>
        </View>
      </View>

      {/* Order Info */}
      <View style={styles.orderInfo}>
        <Ionicons name="receipt-outline" size={16} color="#666666" />
        <Text style={styles.orderText}>
          Pedido <Text style={styles.boldText}>#{substitution.orderNumber}</Text> · {substitution.clientName}
        </Text>
      </View>

      {/* Alternatives Title */}
      <View style={styles.alternativesSection}>
        <Text style={styles.sectionTitle}>Sugerencias del Modelo para Sustituir:</Text>

        {substitution.alternatives.map((alt) => {
          const isSelected = selectedAltId === alt.id;
          const isBest = alt.id === bestOptionId;
          const scoreColor = getScoreColor(alt.score);

          return (
            <TouchableOpacity
              key={alt.id}
              style={[
                styles.alternativeItem,
                isSelected && styles.alternativeItemSelected,
                isApplied && { opacity: 0.7 },
              ]}
              onPress={() => !isApplied && setSelectedAltId(alt.id)}
              disabled={isApplied}
              activeOpacity={0.7}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              accessibilityLabel={`Alternativa ${alt.name}, puntuación del modelo del ${alt.score}%`}
            >
              <View style={styles.radioContainer}>
                <Ionicons
                  name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={isSelected ? '#E71832' : '#999'}
                />
                <View style={styles.altTextContainer}>
                  <Text style={styles.altName}>{alt.name}</Text>
                  <View style={styles.altBadges}>
                    <Text style={[styles.altScore, { color: scoreColor }]}>
                      Afinidad: {alt.score}%
                    </Text>
                    {isBest && (
                      <View style={styles.bestBadge}>
                        <Text style={styles.bestBadgeText}>Mejor Opción</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Vista Previa de Notificación Persuasiva */}
      {!isApplied && selectedAlt && (
        <View style={styles.previewContainer}>
          <Text style={styles.previewLabel}>Vista Previa de Notificación (WhatsApp/SMS):</Text>
          <View style={styles.chatBubble}>
            <Text style={styles.chatBubbleText}>{persuasiveMsg}</Text>
            <View style={styles.chatBubbleMeta}>
              <Ionicons name="logo-whatsapp" size={12} color="#25D366" style={{ marginRight: 4 }} />
              <Text style={styles.chatBubbleTime}>Tuali Analyst · Vista Previa</Text>
            </View>
          </View>
        </View>
      )}

      {/* Actions */}
      {isApplied ? (
        <View style={styles.appliedBanner}>
          <Ionicons name="checkmark-circle" size={20} color="#1DB954" />
          <Text style={styles.appliedText}>Sustitución Aplicada Exitosamente</Text>
        </View>
      ) : (
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => onApply(substitution.id, selectedAltId)}
            accessibilityRole="button"
            accessibilityLabel="Aplicar sustitución de producto"
          >
            <Ionicons name="checkmark" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
            <Text style={styles.primaryButtonText}>Aplicar Sustitución</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryButton, isNotified && styles.notifiedButton]}
            onPress={() => onNotify(substitution.id)}
            disabled={isNotified}
            accessibilityRole="button"
            accessibilityLabel={isNotified ? "Cliente notificado" : "Notificar sustitución al cliente"}
          >
            <Ionicons
              name={isNotified ? 'mail-open-outline' : 'mail-outline'}
              size={16}
              color={isNotified ? '#1DB954' : '#E71832'}
              style={{ marginRight: 6 }}
            />
            <Text style={[styles.secondaryButtonText, isNotified && styles.notifiedButtonText]}>
              {isNotified ? 'Cliente Notificado' : 'Notificar al Cliente'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  productInfo: {
    flex: 1,
    paddingRight: 8,
  },
  missingLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#E71832',
    letterSpacing: 1,
    marginBottom: 2,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222222',
  },
  productCode: {
    fontSize: 12,
    color: '#666666',
    marginTop: 2,
  },
  badgeContainer: {
    alignItems: 'flex-end',
  },
  faltanteBadge: {
    backgroundColor: '#FDF2F2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(231, 24, 50, 0.2)',
  },
  faltanteText: {
    color: '#E71832',
    fontSize: 11,
    fontWeight: 'bold',
  },
  orderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    padding: 8,
    borderRadius: 8,
    gap: 6,
    marginBottom: 16,
  },
  orderText: {
    fontSize: 13,
    color: '#444444',
  },
  boldText: {
    fontWeight: 'bold',
  },
  alternativesSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#666666',
    marginBottom: 8,
  },
  alternativeItem: {
    borderWidth: 1,
    borderColor: '#EAEAEA',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  alternativeItemSelected: {
    borderColor: '#E71832',
    backgroundColor: '#FFF5F6',
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  altTextContainer: {
    flex: 1,
    marginLeft: 10,
  },
  altName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222222',
  },
  altBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    flexWrap: 'wrap',
    gap: 8,
  },
  altScore: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  bestBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  bestBadgeText: {
    fontSize: 10,
    color: '#1DB954',
    fontWeight: 'bold',
  },
  actionsContainer: {
    gap: 10,
  },
  primaryButton: {
    backgroundColor: '#E71832',
    borderRadius: 12,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E71832',
    flexDirection: 'row',
  },
  secondaryButtonText: {
    color: '#E71832',
    fontWeight: 'bold',
    fontSize: 14,
  },
  notifiedButton: {
    borderColor: '#1DB954',
    backgroundColor: '#F3FBF5',
  },
  notifiedButtonText: {
    color: '#1DB954',
  },
  appliedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3FBF5',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(29, 185, 84, 0.2)',
    gap: 8,
  },
  appliedText: {
    color: '#1DB954',
    fontWeight: 'bold',
    fontSize: 14,
  },
  previewContainer: {
    backgroundColor: '#F9FBF9',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
  },
  previewLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#723926',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chatBubble: {
    backgroundColor: '#DCF8C6',
    borderRadius: 8,
    padding: 8,
    borderWidth: 0.5,
    borderColor: '#C7E5AE',
  },
  chatBubbleText: {
    fontSize: 11,
    color: '#333333',
    lineHeight: 15,
  },
  chatBubbleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  chatBubbleTime: {
    fontSize: 9,
    color: '#666666',
  },
});
