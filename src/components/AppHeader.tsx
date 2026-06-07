import React from 'react';
import { View, StyleSheet, Text, TouchableOpacity, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface AppHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightIcon?: string;
  onRightPress?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  showBack = false,
  onBack,
  rightIcon,
  onRightPress,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
      <StatusBar barStyle="light-content" backgroundColor="#E71832" />
      <View style={styles.headerRow}>
        {showBack ? (
          <TouchableOpacity onPress={onBack} style={styles.sideBtn} accessibilityRole="button" accessibilityLabel="Volver">
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <View style={styles.sideBtn} />
        )}
        <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
        {rightIcon ? (
          <TouchableOpacity onPress={onRightPress} style={styles.sideBtn} accessibilityRole="button" accessibilityLabel="Acción secundaria">
            <Ionicons name={rightIcon as any} size={22} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <View style={styles.sideBtn} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: { backgroundColor: '#E71832', paddingHorizontal: 16, paddingBottom: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { flex: 1, color: '#FFFFFF', fontSize: 17, fontWeight: 'bold', textAlign: 'center' },
  sideBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
});
