import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '../components/AppHeader';
import { useAppStore } from '../store/useAppStore';

const API_BASE = 'http://localhost:3000/api';

interface Prediction {
  id: number;
  id_pedido: number;
  probabilidad_sustitucion: number;
  producto_recomendado: string;
  probabilidad_aceptacion: number;
  motivo: string;
  fecha: string;
}

interface Recommendation {
  producto: string;
  score: number;
}

const getRiskColor = (prob: number) => {
  if (prob >= 0.75) return '#E71832';
  if (prob >= 0.5) return '#F5A623';
  return '#1DB954';
};

const getRiskLabel = (prob: number) => {
  if (prob >= 0.75) return 'Alto';
  if (prob >= 0.5) return 'Medio';
  return 'Bajo';
};

export const PredictionsScreen: React.FC = () => {
  const { substitutions } = useAppStore();
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [recommendations, setRecommendations] = useState<Record<string, Recommendation[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Pedidos únicos desde sustituciones
  const pedidoIds = Array.from(new Set(substitutions.map((s) => s.orderNumber)));

  const fetchPredictions = async () => {
    if (pedidoIds.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const results: Prediction[] = [];
      const recs: Record<string, Recommendation[]> = {};

      for (const pedidoId of pedidoIds) {
        try {
          const res = await fetch(`${API_BASE}/ai/predict/${pedidoId}`);
          if (res.ok) {
            const data = await res.json();
            results.push(...(data.predicciones || []));
            recs[pedidoId] = data.recomendaciones || [];
          }
        } catch {}
      }

      // También obtener recomendaciones por SKU
      for (const sub of substitutions) {
        if (sub.missingProductCode && !recs[sub.missingProductCode]) {
          try {
            const res = await fetch(`${API_BASE}/ai/recommendations/${sub.missingProductCode}`);
            if (res.ok) {
              recs[sub.missingProductCode] = await res.json();
            }
          } catch {}
        }
      }

      setPredictions(results);
      setRecommendations(recs);
    } catch (e) {
      setError('No se pudo conectar al servidor. Mostrando datos de ejemplo.');
      // Fallback mock
      setPredictions([
        { id: 1, id_pedido: 98234, probabilidad_sustitucion: 0.875, producto_recomendado: 'Fanta Naranja 500ml', probabilidad_aceptacion: 0.82, motivo: 'Frecuencia histórica: 87.5% de sustituciones de PRD-105 fueron a Fanta Naranja.', fecha: new Date().toISOString().split('T')[0] },
        { id: 2, id_pedido: 98234, probabilidad_sustitucion: 0.625, producto_recomendado: 'Sprite Limón 500ml', probabilidad_aceptacion: 0.71, motivo: 'Frecuencia histórica: 62.5%. Tasa de aceptación: 71%', fecha: new Date().toISOString().split('T')[0] },
        { id: 3, id_pedido: 98235, probabilidad_sustitucion: 0.55, producto_recomendado: 'Ciel Purificada 1L', probabilidad_aceptacion: 0.60, motivo: 'Sustitución frecuente por disponibilidad estacional.', fecha: new Date().toISOString().split('T')[0] },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPredictions(); }, []);

  const groupedByPedido = predictions.reduce<Record<number, Prediction[]>>((acc, p) => {
    if (!acc[p.id_pedido]) acc[p.id_pedido] = [];
    acc[p.id_pedido].push(p);
    return acc;
  }, {});

  return (
    <View style={styles.container}>
      <AppHeader title="Predicciones IA" rightIcon="refresh-outline" onRightPress={fetchPredictions} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner modelo */}
        <View style={styles.modelBanner}>
          <View style={styles.modelIconWrap}>
            <Ionicons name="hardware-chip-outline" size={22} color="#FFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.modelTitle}>Motor Predictivo Tuali</Text>
            <Text style={styles.modelSub}>Basado en frecuencia histórica de sustituciones</Text>
          </View>
          <TouchableOpacity onPress={fetchPredictions} style={styles.refreshBtn} accessibilityLabel="Actualizar predicciones">
            <Ionicons name="refresh-outline" size={18} color="#E71832" />
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.loadingBox}>
            <ActivityIndicator color="#E71832" size="large" />
            <Text style={styles.loadingText}>Calculando predicciones...</Text>
          </View>
        )}

        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="wifi-outline" size={16} color="#F5A623" style={{ marginRight: 8 }} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {!loading && predictions.length === 0 && !error && (
          <View style={styles.emptyBox}>
            <Ionicons name="analytics-outline" size={48} color="#DDD" />
            <Text style={styles.emptyText}>No hay predicciones disponibles</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={fetchPredictions}>
              <Text style={styles.emptyBtnText}>Generar predicciones</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Predicciones agrupadas por pedido */}
        {Object.entries(groupedByPedido).map(([pedidoId, preds]) => {
          const avgProb = preds.reduce((s, p) => s + p.probabilidad_sustitucion, 0) / preds.length;
          const isExpanded = expandedId === Number(pedidoId);
          const color = getRiskColor(avgProb);

          return (
            <View key={pedidoId} style={styles.pedidoCard}>
              <TouchableOpacity style={styles.pedidoHeader} onPress={() => setExpandedId(isExpanded ? null : Number(pedidoId))} accessibilityRole="button" accessibilityLabel={`Pedido ${pedidoId}`}>
                <View style={[styles.riskDot, { backgroundColor: color }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.pedidoTitle}>Pedido #{pedidoId}</Text>
                  <Text style={styles.pedidoSub}>{preds.length} predicci{preds.length === 1 ? 'ón' : 'ones'} · Riesgo {getRiskLabel(avgProb)}</Text>
                </View>
                <View style={[styles.riskBadge, { backgroundColor: color + '18' }]}>
                  <Text style={[styles.riskBadgeText, { color }]}>{Math.round(avgProb * 100)}%</Text>
                </View>
                <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={16} color="#999" style={{ marginLeft: 8 }} />
              </TouchableOpacity>

              {isExpanded && preds.map((pred) => {
                const pColor = getRiskColor(pred.probabilidad_sustitucion);
                const aColor = getRiskColor(1 - pred.probabilidad_aceptacion);
                return (
                  <View key={pred.id} style={styles.predItem}>
                    <View style={styles.predRow}>
                      <View style={[styles.predIconBg, { backgroundColor: pColor + '15' }]}>
                        <Ionicons name="swap-horizontal-outline" size={16} color={pColor} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.predProducto}>{pred.producto_recomendado}</Text>
                        <Text style={styles.predDate}>{pred.fecha}</Text>
                      </View>
                    </View>

                    <View style={styles.probRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.probLabel}>Prob. Sustitución</Text>
                        <View style={styles.probBar}>
                          <View style={[styles.probFill, { width: `${pred.probabilidad_sustitucion * 100}%` as any, backgroundColor: pColor }]} />
                        </View>
                        <Text style={[styles.probValue, { color: pColor }]}>{Math.round(pred.probabilidad_sustitucion * 100)}%</Text>
                      </View>
                      <View style={{ width: 16 }} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.probLabel}>Prob. Aceptación</Text>
                        <View style={styles.probBar}>
                          <View style={[styles.probFill, { width: `${pred.probabilidad_aceptacion * 100}%` as any, backgroundColor: '#1DB954' }]} />
                        </View>
                        <Text style={[styles.probValue, { color: '#1DB954' }]}>{Math.round(pred.probabilidad_aceptacion * 100)}%</Text>
                      </View>
                    </View>

                    {pred.motivo ? (
                      <View style={styles.motivoBox}>
                        <Ionicons name="information-circle-outline" size={14} color="#888" style={{ marginRight: 6, marginTop: 1 }} />
                        <Text style={styles.motivoText}>{pred.motivo}</Text>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  scrollContent: { padding: 16, paddingBottom: 32 },
  modelBanner: { backgroundColor: '#723926', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 10 },
  modelIconWrap: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  modelTitle: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  modelSub: { color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 2 },
  refreshBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
  loadingBox: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  loadingText: { color: '#888', fontSize: 13 },
  errorBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF8EC', borderWidth: 1, borderColor: 'rgba(245,166,35,0.3)', borderRadius: 10, padding: 12, marginBottom: 14 },
  errorText: { flex: 1, fontSize: 12, color: '#7a4e00', lineHeight: 16 },
  emptyBox: { alignItems: 'center', paddingVertical: 48, gap: 10 },
  emptyText: { fontSize: 14, color: '#888' },
  emptyBtn: { backgroundColor: '#E71832', borderRadius: 10, paddingHorizontal: 20, paddingVertical: 10, marginTop: 6 },
  emptyBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  pedidoCard: { backgroundColor: '#FFF', borderRadius: 14, borderWidth: 1, borderColor: '#EAEAEA', marginBottom: 10, overflow: 'hidden' },
  pedidoHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  riskDot: { width: 10, height: 10, borderRadius: 5 },
  pedidoTitle: { fontSize: 14, fontWeight: 'bold', color: '#222' },
  pedidoSub: { fontSize: 11, color: '#888', marginTop: 2 },
  riskBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  riskBadgeText: { fontSize: 12, fontWeight: 'bold' },
  predItem: { padding: 14, borderTopWidth: 0.5, borderTopColor: '#F0F0F0', gap: 10 },
  predRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  predIconBg: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  predProducto: { fontSize: 13, fontWeight: 'bold', color: '#222' },
  predDate: { fontSize: 11, color: '#999', marginTop: 1 },
  probRow: { flexDirection: 'row' },
  probLabel: { fontSize: 10, color: '#888', fontWeight: '600', marginBottom: 5 },
  probBar: { height: 6, backgroundColor: '#F0F0F0', borderRadius: 3, overflow: 'hidden' },
  probFill: { height: '100%', borderRadius: 3 },
  probValue: { fontSize: 11, fontWeight: 'bold', marginTop: 4 },
  motivoBox: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#F8F8F8', borderRadius: 8, padding: 8 },
  motivoText: { flex: 1, fontSize: 11, color: '#666', lineHeight: 15 },
});
