import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store/useAppStore';

export const LoginScreen: React.FC = () => {
  const login = useAppStore((state) => state.login);
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [employeeIdError, setEmployeeIdError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async () => {
    let isValid = true;
    if (!employeeId.trim()) {
      setEmployeeIdError('El ID de Empleado es obligatorio.');
      isValid = false;
    } else {
      setEmployeeIdError('');
    }
    if (!password.trim()) {
      setPasswordError('La contraseña es obligatoria.');
      isValid = false;
    } else {
      setPasswordError('');
    }
    if (isValid) {
      setLoginError('');
      setIsSubmitting(true);
      const result = await login(employeeId, password);
      setIsSubmitting(false);
      if (!result.ok) {
        setLoginError(result.error || 'No se pudo iniciar sesión.');
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#E71832" />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Header Visual con logo */}
        <View style={styles.headerBlock}>
          {/* Decorative circles */}
          <View style={styles.decorCircle1} />
          <View style={styles.decorCircle2} />

          <Text style={styles.brandSubtitle}>ARCA CONTINENTAL</Text>

          {/* Logo tuali — usa la imagen si está en assets, si no, texto estilizado */}
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>tuali</Text>
          </View>

          <View style={styles.logoDivider} />
          <Text style={styles.logoSubText}>Gestión de Reparto</Text>
        </View>

        {/* Form */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Ingresa a tu cuenta</Text>

          {loginError ? (
            <View style={[styles.errorRow, { marginBottom: 16, justifyContent: 'center' }]}>
              <Ionicons name="alert-circle-outline" size={14} color="#E71832" />
              <Text style={styles.errorText}>{loginError}</Text>
            </View>
          ) : null}

          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>ID de Empleado</Text>
            <View style={[styles.inputContainer, employeeIdError ? styles.inputContainerError : null]}>
              <Ionicons name="card-outline" size={20} color="#888888" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="ARC-12345"
                placeholderTextColor="#BBBBBB"
                value={employeeId}
                onChangeText={(text) => { setEmployeeId(text); if (text.trim()) setEmployeeIdError(''); }}
                autoCapitalize="characters"
                autoCorrect={false}
                accessibilityLabel="Entrada ID de Empleado"
              />
            </View>
            {employeeIdError ? (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle-outline" size={13} color="#E71832" />
                <Text style={styles.errorText}>{employeeIdError}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.inputLabel}>Contraseña</Text>
            <View style={[styles.inputContainer, passwordError ? styles.inputContainerError : null]}>
              <Ionicons name="lock-closed-outline" size={20} color="#888888" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#BBBBBB"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(text) => { setPassword(text); if (text.trim()) setPasswordError(''); }}
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Entrada Contraseña"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.visibilityToggle}
                accessibilityRole="button"
                accessibilityLabel="Alternar visibilidad de contraseña"
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#888888"
                />
              </TouchableOpacity>
            </View>
            {passwordError ? (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle-outline" size={13} color="#E71832" />
                <Text style={styles.errorText}>{passwordError}</Text>
              </View>
            ) : null}
          </View>

          <TouchableOpacity
            style={[styles.loginButton, isSubmitting && { opacity: 0.7 }]}
            onPress={handleLogin}
            activeOpacity={0.88}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel="Iniciar Sesión"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" style={{ marginRight: 8 }} />
            ) : (
              <Ionicons name="log-in-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
            )}
            <Text style={styles.loginButtonText}>{isSubmitting ? 'Ingresando…' : 'Iniciar Sesión'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>© 2025 Tuali · Arca Continental</Text>
          <View style={styles.footerLinks}>
            <Text style={styles.footerLink}>Términos y Condiciones</Text>
            <Text style={styles.footerDot}>·</Text>
            <Text style={styles.footerLink}>Políticas de Privacidad</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  scrollContent: { flexGrow: 1, justifyContent: 'space-between' },
  headerBlock: {
    backgroundColor: '#E71832',
    height: Platform.OS === 'ios' ? 290 : 260,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingTop: 50,
    overflow: 'hidden',
  },
  decorCircle1: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.07)',
    top: -80,
    right: -60,
  },
  decorCircle2: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.07)',
    bottom: -30,
    left: -40,
  },
  brandSubtitle: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2.5,
    marginBottom: 16,
  },
  logoContainer: {
    paddingHorizontal: 24,
    paddingVertical: 4,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 58,
    fontWeight: '900',
    letterSpacing: -3,
    textAlign: 'center',
  },
  logoDivider: {
    width: 40,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 2,
    marginTop: 12,
    marginBottom: 10,
  },
  logoSubText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginHorizontal: 20,
    marginTop: -44,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 4,
  },
  formTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 22,
    textAlign: 'center',
  },
  inputWrapper: { marginBottom: 16 },
  inputLabel: { fontSize: 12, fontWeight: 'bold', color: '#555555', marginBottom: 7, letterSpacing: 0.2 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F8F8',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 14,
  },
  inputContainerError: { borderColor: '#E71832', backgroundColor: '#FFF5F6' },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: '100%', color: '#222222', fontSize: 15 },
  visibilityToggle: { padding: 4 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  errorText: { color: '#E71832', fontSize: 12, fontWeight: '500' },
  loginButton: {
    backgroundColor: '#E71832',
    borderRadius: 13,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  loginButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  footerContainer: { paddingVertical: 28, alignItems: 'center', gap: 6 },
  footerText: { color: '#BBBBBB', fontSize: 12, fontWeight: '500' },
  footerLinks: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerLink: { color: '#CCCCCC', fontSize: 11 },
  footerDot: { color: '#CCCCCC', fontSize: 11 },
});
