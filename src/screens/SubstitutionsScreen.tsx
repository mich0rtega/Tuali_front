import React from 'react';
import { View, StyleSheet, Text, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';
import { AppHeader } from '../components/AppHeader';
import { SubstitutionCard } from '../components/SubstitutionCard';

export const SubstitutionsScreen: React.FC = () => {
  const { substitutions, applySubstitution, notifyClient } = useAppStore();

  const pendingSubstitutions = substitutions.filter((sub) => sub.status === 'pending');
  const pendingCount = pendingSubstitutions.length;

  return (
    <View style={styles.container}>
      <AppHeader title="Sugerencias de Sustitución" />

      {/* Banner de Análisis al tope */}
      <View style={styles.aiBanner}>
        <View style={styles.robotContainer}>
          <Ionicons name="bar-chart-outline" size={24} color="#FFFFFF" />
        </View>
        <View style={styles.aiBannerTextContainer}>
          <Text style={styles.aiBannerTitle}>Asistente de Sustitución Tuali</Text>
          <Text style={styles.aiBannerDesc}>
            {pendingCount > 0
              ? `El análisis de stock detectó ${pendingCount} sustituci${
                  pendingCount === 1 ? 'ón recomendada' : 'ones recomendadas'
                } por falta de stock.`
              : 'No hay sustituciones recomendadas. ¡Todo el inventario está al día!'}
          </Text>
        </View>
      </View>

      {/* List of Substitutions */}
      <ScrollView contentContainerStyle={styles.scrollList} showsVerticalScrollIndicator={false}>
        {substitutions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="bar-chart-outline" size={50} color="#D4D4D4" />
            <Text style={styles.emptyText}>No hay registros de sustituciones</Text>
          </View>
        ) : (
          substitutions.map((sub) => (
            <SubstitutionCard
              key={sub.id}
              substitution={sub}
              onApply={applySubstitution}
              onNotify={notifyClient}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  aiBanner: {
    flexDirection: 'row',
    backgroundColor: '#723926', // Café oscuro corporativo de Arca Continental
    margin: 16,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
  },
  robotContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  aiBannerTextContainer: {
    flex: 1,
  },
  aiBannerTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  aiBannerDesc: {
    color: '#ECECEC',
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  scrollList: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#888888',
    fontWeight: '500',
  },
});
