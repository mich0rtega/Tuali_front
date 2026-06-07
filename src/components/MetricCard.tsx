import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';

interface MetricCardProps {
  value: string | number;
  label: string;
  valueColor?: string;
  onPress?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  value,
  label,
  valueColor = '#222222',
  onPress,
}) => {
  const CardComponent = onPress ? TouchableOpacity : View;

  return (
    // @ts-ignore
    <CardComponent
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole={onPress ? 'button' : 'none'}
      accessibilityLabel={`Tarjeta de métrica ${label}: ${value}`}
    >
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </CardComponent>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAEAEA',
    flex: 1,
    minWidth: '45%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 6,
  },
  value: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  label: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    fontWeight: '500',
  },
});
