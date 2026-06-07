import React from 'react';
import { View, StyleSheet, Text } from 'react-native';

interface SemaforoIndicatorProps {
  stockActual: number;
  stockMinimo: number;
  showText?: boolean;
}

export function getSemaforoColor(stockActual: number, stockMinimo: number): string {
  const minLimit = stockMinimo;
  const targetLimit = stockMinimo * 1.5;

  if (stockActual >= targetLimit) {
    return '#1DB954'; // Verde
  } else if (stockActual >= minLimit) {
    return '#F5A623'; // Amarillo
  } else {
    return '#E71832'; // Rojo
  }
}

export function getSemaforoLabel(stockActual: number, stockMinimo: number): string {
  const minLimit = stockMinimo;
  const targetLimit = stockMinimo * 1.5;

  if (stockActual >= targetLimit) {
    return 'Normal';
  } else if (stockActual >= minLimit) {
    return 'Bajo';
  } else {
    return 'Crítico';
  }
}

export const SemaforoIndicator: React.FC<SemaforoIndicatorProps> = ({
  stockActual,
  stockMinimo,
  showText = false,
}) => {
  const color = getSemaforoColor(stockActual, stockMinimo);
  const label = getSemaforoLabel(stockActual, stockMinimo);

  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      {showText && <Text style={[styles.text, { color }]}>{label}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
