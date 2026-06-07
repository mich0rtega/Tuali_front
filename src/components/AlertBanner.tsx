import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AlertBannerProps {
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ title, description, severity }) => {
  let borderColor = '#1DB954'; // default low/green
  let backgroundColor = '#F3FBF5';
  let iconName: keyof typeof Ionicons.glyphMap = 'checkmark-circle-outline';
  let iconColor = '#1DB954';

  if (severity === 'high') {
    borderColor = '#E71832';
    backgroundColor = '#FDF2F2';
    iconName = 'alert-circle-outline';
    iconColor = '#E71832';
  } else if (severity === 'medium') {
    borderColor = '#F5A623';
    backgroundColor = '#FEFAF0';
    iconName = 'warning-outline';
    iconColor = '#F5A623';
  }

  return (
    <View style={[styles.container, { borderLeftColor: borderColor, backgroundColor }]}>
      <Ionicons name={iconName} size={20} color={iconColor} style={styles.icon} />
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    marginBottom: 10,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  icon: {
    marginRight: 8,
    marginTop: 1,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 2,
  },
  description: {
    fontSize: 12,
    color: '#666666',
    lineHeight: 16,
  },
});
