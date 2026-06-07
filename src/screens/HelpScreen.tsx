import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '../components/AppHeader';

interface FAQ {
  id: string;
  question: string;
  answer: string;
}

const FAQS: FAQ[] = [
  { id: 'f1', question: '¿Cómo registro una sustitución de producto?', answer: 'Ve a la pestaña "Sustituciones", selecciona el pedido con faltante y toca "Aplicar Sustitución". El cliente es notificado automáticamente.' },
  { id: 'f2', question: '¿Qué hago si el cliente está cerrado?', answer: 'Abre el módulo "Más" y selecciona "Reportar Incidente". Elige la opción "Cliente Cerrado", adjunta una foto del local y confirma el reporte.' },
  { id: 'f3', question: '¿Cómo actualizo el inventario del camión?', answer: 'Ve a "Inventario", toca cualquier producto para editar el stock actual. También puedes agregar nuevos productos con el botón "+" en la esquina superior.' },
  { id: 'f4', question: '¿Qué significa el semáforo de colores?', answer: 'Verde: stock normal (mayor al mínimo x1.5). Amarillo: stock bajo (entre el mínimo y el mínimo x1.5). Rojo: stock crítico (por debajo del mínimo).' },
  { id: 'f5', question: '¿Cómo veo las predicciones de la IA?', answer: 'En el menú "Más", accede a "Predicciones IA". El sistema calcula automáticamente qué productos tienen mayor probabilidad de necesitar sustitución en los pedidos activos.' },
  { id: 'f6', question: '¿Cómo reporto un producto dañado?', answer: 'En "Más" > "Reportar Incidente", selecciona "Producto Dañado". Toma foto de evidencia, indica el pedido afectado y envía el reporte.' },
];

const POLICIES = [
  { id: 'p1', title: 'Política de Privacidad', icon: 'shield-checkmark-outline', desc: 'Última actualización: 14 de julio de 2025.' },
  { id: 'p2', title: 'Términos de Uso', icon: 'document-text-outline', desc: 'Condiciones de uso de la plataforma Tuali.' },
  { id: 'p3', title: 'Guía del Repartidor', icon: 'book-outline', desc: 'Manual completo de operaciones en campo.' },
];

export const HelpScreen: React.FC = () => {
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [policyVisible, setPolicyVisible] = useState<string | null>(null);

  const filteredFAQs = FAQS.filter((f) =>
    f.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <AppHeader title="Ayuda y Soporte" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Buscador */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#888" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar en Preguntas Frecuentes..."
            placeholderTextColor="#BBB"
            value={searchQuery}
            onChangeText={setSearchQuery}
            accessibilityLabel="Buscar en preguntas frecuentes"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} accessibilityLabel="Limpiar búsqueda">
              <Ionicons name="close-circle" size={18} color="#BBB" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Accesos rápidos */}
        <View style={styles.quickRow}>
          <TouchableOpacity style={styles.quickCard} onPress={() => Linking.openURL('tel:8001234567')} accessibilityLabel="Guía de usuario">
            <View style={styles.quickIcon}>
              <Ionicons name="book-outline" size={22} color="#E71832" />
            </View>
            <Text style={styles.quickLabel}>Guía de Usuario</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickCard} onPress={() => Linking.openURL('tel:8001234567')} accessibilityLabel="Contactar soporte">
            <View style={styles.quickIcon}>
              <Ionicons name="chatbubble-ellipses-outline" size={22} color="#E71832" />
            </View>
            <Text style={styles.quickLabel}>Contactar Soporte</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickCard} onPress={() => setPolicyVisible('p1')} accessibilityLabel="Ver políticas">
            <View style={styles.quickIcon}>
              <Ionicons name="shield-checkmark-outline" size={22} color="#E71832" />
            </View>
            <Text style={styles.quickLabel}>Políticas</Text>
          </TouchableOpacity>
        </View>

        {/* Contacto soporte */}
        <View style={styles.supportCard}>
          <View style={styles.supportLeft}>
            <Ionicons name="headset-outline" size={20} color="#E71832" />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.supportTitle}>Soporte Técnico Arca Continental</Text>
              <Text style={styles.supportLine}>Línea directa: <Text style={styles.supportPhone}>800-123-4567</Text></Text>
              <Text style={styles.supportLine}>Lun–Vie 8:00 a 18:00</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.callBtn}
            onPress={() => Linking.openURL('tel:8001234567')}
            accessibilityLabel="Llamar a soporte"
          >
            <Ionicons name="call-outline" size={18} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Preguntas Frecuentes */}
        <Text style={styles.sectionTitle}>Preguntas Frecuentes</Text>

        {filteredFAQs.length === 0 ? (
          <View style={styles.noResults}>
            <Ionicons name="search-outline" size={36} color="#CCC" />
            <Text style={styles.noResultsText}>No se encontraron resultados</Text>
          </View>
        ) : (
          filteredFAQs.map((faq) => {
            const isOpen = expandedFAQ === faq.id;
            return (
              <View key={faq.id} style={styles.faqCard}>
                <TouchableOpacity
                  style={styles.faqHeader}
                  onPress={() => setExpandedFAQ(isOpen ? null : faq.id)}
                  accessibilityRole="button"
                  accessibilityLabel={faq.question}
                  accessibilityState={{ expanded: isOpen }}
                >
                  <Text style={styles.faqQuestion}>{faq.question}</Text>
                  <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={isOpen ? '#E71832' : '#CCC'} />
                </TouchableOpacity>
                {isOpen && (
                  <View style={styles.faqAnswer}>
                    <Text style={styles.faqAnswerText}>{faq.answer}</Text>
                  </View>
                )}
              </View>
            );
          })
        )}

        {/* Políticas */}
        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Documentos y Políticas</Text>
        {POLICIES.map((pol) => (
          <TouchableOpacity key={pol.id} style={styles.policyCard} onPress={() => setPolicyVisible(pol.id)} accessibilityRole="button" accessibilityLabel={pol.title}>
            <View style={styles.policyIcon}>
              <Ionicons name={pol.icon as any} size={20} color="#E71832" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.policyTitle}>{pol.title}</Text>
              <Text style={styles.policySub}>{pol.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#CCC" />
          </TouchableOpacity>
        ))}

        {/* Modal de política */}
        {policyVisible && (
          <View style={styles.policyModal}>
            <View style={styles.policyModalCard}>
              <View style={styles.policyModalHeader}>
                <Text style={styles.policyModalTitle}>
                  {POLICIES.find((p) => p.id === policyVisible)?.title}
                </Text>
                <TouchableOpacity onPress={() => setPolicyVisible(null)} accessibilityLabel="Cerrar política">
                  <Ionicons name="close" size={22} color="#666" />
                </TouchableOpacity>
              </View>
              <Text style={styles.policyModalDate}>Última Actualización: 14 de julio de 2025.</Text>
              <Text style={styles.policyModalBody}>
                La presente Política tiene como finalidad informar a los usuarios sobre el tratamiento de sus datos personales al utilizar la aplicación móvil "Tuali", desarrollada por Arca Continental. Su privacidad y la seguridad de su información son de máxima importancia para nosotros.{'\n\n'}
                <Text style={{ fontWeight: 'bold' }}>1. Datos Recopilados{'\n'}</Text>
                Con fines estrictamente operativos y administrativos, la aplicación recopila: ID de empleado, nombre, ruta asignada, historial de entregas, sustituciones e incidentes reportados.{'\n\n'}
                <Text style={{ fontWeight: 'bold' }}>2. Uso de la Información{'\n'}</Text>
                La información se utiliza únicamente para validar la identidad del repartidor, registrar movimientos en el sistema y generar estadísticas operativas internas.
              </Text>
              <TouchableOpacity style={styles.policyModalBtn} onPress={() => setPolicyVisible(null)}>
                <Text style={styles.policyModalBtnText}>Entendido</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <Text style={styles.version}>Tuali Repartidor v2.4.0 · Arca Continental</Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  scrollContent: { padding: 16, paddingBottom: 32 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderWidth: 1, borderColor: '#EAEAEA', borderRadius: 12, height: 44, paddingHorizontal: 12, marginBottom: 14 },
  searchInput: { flex: 1, color: '#222', fontSize: 14 },
  quickRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  quickCard: { flex: 1, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#EAEAEA', alignItems: 'center', paddingVertical: 14, gap: 6 },
  quickIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FDF2F2', alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 11, fontWeight: 'bold', color: '#444', textAlign: 'center' },
  supportCard: { backgroundColor: '#FFF', borderRadius: 14, borderWidth: 1, borderColor: '#EAEAEA', padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  supportLeft: { flexDirection: 'row', alignItems: 'flex-start', flex: 1 },
  supportTitle: { fontSize: 13, fontWeight: 'bold', color: '#222', marginBottom: 4 },
  supportLine: { fontSize: 12, color: '#666', marginBottom: 1 },
  supportPhone: { color: '#E71832', fontWeight: 'bold' },
  callBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E71832', alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#222', marginBottom: 10, letterSpacing: 0.2 },
  faqCard: { backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#EAEAEA', marginBottom: 8, overflow: 'hidden' },
  faqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  faqQuestion: { flex: 1, fontSize: 14, fontWeight: '600', color: '#222', paddingRight: 10, lineHeight: 18 },
  faqAnswer: { paddingHorizontal: 14, paddingBottom: 14, borderTopWidth: 0.5, borderTopColor: '#F0F0F0' },
  faqAnswerText: { fontSize: 13, color: '#555', lineHeight: 19, marginTop: 10 },
  noResults: { alignItems: 'center', paddingVertical: 30, gap: 8 },
  noResultsText: { fontSize: 13, color: '#BBB' },
  policyCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#EAEAEA', padding: 12, marginBottom: 8, gap: 12 },
  policyIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#FDF2F2', alignItems: 'center', justifyContent: 'center' },
  policyTitle: { fontSize: 13, fontWeight: 'bold', color: '#222' },
  policySub: { fontSize: 11, color: '#888', marginTop: 2 },
  policyModal: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', zIndex: 99, top: -16, left: -16, right: -16, bottom: -32 },
  policyModalCard: { backgroundColor: '#FFF', borderRadius: 20, margin: 24, padding: 20, maxHeight: '80%' },
  policyModalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  policyModalTitle: { fontSize: 16, fontWeight: 'bold', color: '#222', flex: 1, paddingRight: 10 },
  policyModalDate: { fontSize: 11, color: '#888', marginBottom: 12 },
  policyModalBody: { fontSize: 13, color: '#444', lineHeight: 19 },
  policyModalBtn: { backgroundColor: '#E71832', borderRadius: 12, height: 46, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  policyModalBtnText: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  version: { textAlign: 'center', color: '#CCC', fontSize: 11, marginTop: 20 },
});
