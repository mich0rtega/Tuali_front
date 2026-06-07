import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore, Product } from '../store/useAppStore';
import { AppHeader } from '../components/AppHeader';
import { SemaforoIndicator, getSemaforoColor } from '../components/SemaforoIndicator';

// Categorías con íconos específicos
const CATEGORY_CONFIG: Record<string, { icon: string; label: string }> = {
  Refrescos: { icon: 'wine-outline', label: 'Refrescos' },
  Agua: { icon: 'water-outline', label: 'Agua' },
  Snacks: { icon: 'nutrition-outline', label: 'Snacks' },
};

const getProductStatus = (stock: number, min: number) => {
  if (stock >= min * 1.5) return 'Normal';
  if (stock >= min) return 'Bajo';
  return 'Crítico';
};

// Modal para CRUD
interface ProductModalProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onSave: (p: Product) => void;
  onDelete: (id: string) => void;
  isNew: boolean;
}

const ProductModal: React.FC<ProductModalProps> = ({ visible, product, onClose, onSave, onDelete, isNew }) => {
  const [name, setName] = useState(product?.name || '');
  const [stock, setStock] = useState(String(product?.stockActual || ''));
  const [min, setMin] = useState(String(product?.stockMinimo || ''));
  const [cat, setCat] = useState(product?.category || 'Refrescos');

  React.useEffect(() => {
    if (product) {
      setName(product.name);
      setStock(String(product.stockActual));
      setMin(String(product.stockMinimo));
      setCat(product.category);
    } else {
      setName(''); setStock(''); setMin(''); setCat('Refrescos');
    }
  }, [product, visible]);

  const handleSave = () => {
    if (!name.trim() || !stock || !min) {
      Alert.alert('Error', 'Completa todos los campos.');
      return;
    }
    onSave({
      id: product?.id || `PRD-${Date.now()}`,
      name: name.trim(),
      category: cat,
      stockActual: Number(stock),
      stockMinimo: Number(min),
      categoryIcon: CATEGORY_CONFIG[cat]?.icon || 'cube',
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={mStyles.overlay}>
        <View style={mStyles.sheet}>
          <View style={mStyles.handle} />
          <View style={mStyles.sheetHeader}>
            <Text style={mStyles.sheetTitle}>{isNew ? 'Agregar Producto' : 'Editar Producto'}</Text>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Cerrar modal">
              <Ionicons name="close" size={22} color="#666" />
            </TouchableOpacity>
          </View>

          <Text style={mStyles.label}>Nombre del Producto</Text>
          <View style={mStyles.inputBox}>
            <Ionicons name="cube-outline" size={18} color="#888" style={{ marginRight: 8 }} />
            <TextInput style={mStyles.input} value={name} onChangeText={setName} placeholder="Ej. Coca-Cola 500ml" placeholderTextColor="#BBB" />
          </View>

          <Text style={mStyles.label}>Categoría</Text>
          <View style={mStyles.catRow}>
            {Object.keys(CATEGORY_CONFIG).map((c) => (
              <TouchableOpacity key={c} onPress={() => setCat(c)} style={[mStyles.catChip, cat === c && mStyles.catChipActive]}>
                <Ionicons name={CATEGORY_CONFIG[c].icon as any} size={14} color={cat === c ? '#FFF' : '#666'} />
                <Text style={[mStyles.catChipText, cat === c && { color: '#FFF' }]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={mStyles.twoCol}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={mStyles.label}>Stock Actual</Text>
              <View style={mStyles.inputBox}>
                <Ionicons name="layers-outline" size={18} color="#888" style={{ marginRight: 8 }} />
                <TextInput style={mStyles.input} value={stock} onChangeText={setStock} keyboardType="numeric" placeholder="0" placeholderTextColor="#BBB" />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={mStyles.label}>Stock Mínimo</Text>
              <View style={mStyles.inputBox}>
                <Ionicons name="alert-outline" size={18} color="#888" style={{ marginRight: 8 }} />
                <TextInput style={mStyles.input} value={min} onChangeText={setMin} keyboardType="numeric" placeholder="0" placeholderTextColor="#BBB" />
              </View>
            </View>
          </View>

          <TouchableOpacity style={mStyles.saveBtn} onPress={handleSave} accessibilityLabel="Guardar producto">
            <Ionicons name="checkmark-circle-outline" size={20} color="#FFF" style={{ marginRight: 6 }} />
            <Text style={mStyles.saveBtnText}>{isNew ? 'Agregar Producto' : 'Guardar Cambios'}</Text>
          </TouchableOpacity>

          {!isNew && (
            <TouchableOpacity style={mStyles.deleteBtn} onPress={() => { onDelete(product!.id); onClose(); }} accessibilityLabel="Eliminar producto">
              <Ionicons name="trash-outline" size={18} color="#E71832" style={{ marginRight: 6 }} />
              <Text style={mStyles.deleteBtnText}>Eliminar Producto</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
};

const mStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36 },
  handle: { width: 36, height: 4, backgroundColor: '#E0E0E0', borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  sheetTitle: { fontSize: 17, fontWeight: 'bold', color: '#222' },
  label: { fontSize: 12, fontWeight: 'bold', color: '#555', marginBottom: 6, marginTop: 14 },
  inputBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F8F8', borderWidth: 1, borderColor: '#E8E8E8', borderRadius: 10, height: 46, paddingHorizontal: 12 },
  input: { flex: 1, color: '#222', fontSize: 14 },
  catRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, backgroundColor: '#F1F1F1', borderWidth: 1, borderColor: '#E0E0E0' },
  catChipActive: { backgroundColor: '#E71832', borderColor: '#E71832' },
  catChipText: { fontSize: 12, fontWeight: '600', color: '#555' },
  twoCol: { flexDirection: 'row', marginTop: 4 },
  saveBtn: { flexDirection: 'row', backgroundColor: '#E71832', borderRadius: 12, height: 50, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  saveBtnText: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, marginTop: 8 },
  deleteBtnText: { color: '#E71832', fontSize: 14, fontWeight: '600' },
});

export const InventoryScreen: React.FC = () => {
  const { inventory, addProduct, updateProduct, deleteProduct } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'Todos' | 'Críticos' | 'Normales'>('Todos');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    Refrescos: true, Agua: true, Snacks: true,
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);

  const normalCount = inventory.filter((p) => getProductStatus(p.stockActual, p.stockMinimo) === 'Normal').length;
  const bajoCount = inventory.filter((p) => getProductStatus(p.stockActual, p.stockMinimo) === 'Bajo').length;
  const criticoCount = inventory.filter((p) => getProductStatus(p.stockActual, p.stockMinimo) === 'Crítico').length;

  const filteredProducts = inventory.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.id.toLowerCase().includes(searchQuery.toLowerCase());
    const status = getProductStatus(p.stockActual, p.stockMinimo);
    if (!matchSearch) return false;
    if (activeTab === 'Normales') return status === 'Normal';
    if (activeTab === 'Críticos') return status === 'Crítico' || status === 'Bajo';
    return true;
  });

  const categories = Array.from(new Set(filteredProducts.map((p) => p.category)));

  const toggleCategory = (cat: string) => {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const openAdd = () => { setSelectedProduct(null); setIsNew(true); setModalVisible(true); };
  const openEdit = (p: Product) => { setSelectedProduct(p); setIsNew(false); setModalVisible(true); };

  const handleSave = (p: Product) => {
    if (isNew) addProduct?.(p);
    else updateProduct?.(p);
    setModalVisible(false);
  };

  const handleDelete = (id: string) => {
    deleteProduct?.(id);
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Inventario del Camión" rightIcon="add-circle-outline" onRightPress={openAdd} />

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#888" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar producto o código..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            accessibilityLabel="Buscar productos"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} accessibilityLabel="Limpiar búsqueda">
              <Ionicons name="close-circle" size={18} color="#888" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={styles.tabsContainer}>
        {(['Todos', 'Críticos', 'Normales'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tabPill, activeTab === tab && styles.tabPillActive]}
            onPress={() => setActiveTab(tab)}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === tab }}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.summaryContainer}>
        <View style={[styles.summaryChip, styles.chipNormal]}>
          <View style={[styles.chipDot, { backgroundColor: '#1DB954' }]} />
          <Text style={styles.chipText}>Normales: {normalCount}</Text>
        </View>
        <View style={[styles.summaryChip, styles.chipBajo]}>
          <View style={[styles.chipDot, { backgroundColor: '#F5A623' }]} />
          <Text style={styles.chipText}>Bajos: {bajoCount}</Text>
        </View>
        <View style={[styles.summaryChip, styles.chipCritico]}>
          <View style={[styles.chipDot, { backgroundColor: '#E71832' }]} />
          <Text style={styles.chipText}>Críticos: {criticoCount}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollList} showsVerticalScrollIndicator={false}>
        {categories.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={48} color="#CCC" />
            <Text style={styles.emptyText}>No se encontraron productos</Text>
          </View>
        ) : (
          categories.map((category) => {
            const catProducts = filteredProducts.filter((p) => p.category === category);
            const isExpanded = expandedCategories[category] !== false;
            const catConfig = CATEGORY_CONFIG[category] || { icon: 'cube-outline' };
            const catCriticos = catProducts.filter((p) => getProductStatus(p.stockActual, p.stockMinimo) !== 'Normal').length;

            return (
              <View key={category} style={styles.categorySection}>
                {/* Acordeón header */}
                <TouchableOpacity style={styles.categoryHeader} onPress={() => toggleCategory(category)} accessibilityRole="button" accessibilityLabel={`${isExpanded ? 'Colapsar' : 'Expandir'} categoría ${category}`}>
                  <View style={styles.catHeaderLeft}>
                    <View style={styles.catIconBg}>
                      <Ionicons name={catConfig.icon as any} size={16} color="#E71832" />
                    </View>
                    <Text style={styles.categoryTitle}>{category}</Text>
                    {catCriticos > 0 && (
                      <View style={styles.catBadge}>
                        <Text style={styles.catBadgeText}>{catCriticos}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.catHeaderRight}>
                    <Text style={styles.catCount}>{catProducts.length} productos</Text>
                    <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color="#999" />
                  </View>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.categoryCard}>
                    {catProducts.map((item, idx) => {
                      const isLast = idx === catProducts.length - 1;
                      const sColor = getSemaforoColor(item.stockActual, item.stockMinimo);
                      return (
                        <View key={item.id}>
                          <TouchableOpacity style={styles.productRow} onPress={() => openEdit(item)} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={`Editar ${item.name}`}>
                            <View style={[styles.iconContainer, { backgroundColor: sColor + '18' }]}>
                              <Ionicons name={catConfig.icon as any} size={18} color={sColor} />
                            </View>
                            <View style={styles.infoContainer}>
                              <Text style={styles.productName}>{item.name}</Text>
                              <Text style={styles.productId}>ID: {item.id}</Text>
                            </View>
                            <View style={styles.stockContainer}>
                              <View style={styles.stockTextRow}>
                                <Text style={[styles.stockActual, { color: sColor }]}>{item.stockActual}</Text>
                                <Text style={styles.stockLabel}>/{item.stockMinimo}</Text>
                              </View>
                              <SemaforoIndicator stockActual={item.stockActual} stockMinimo={item.stockMinimo} showText={false} />
                            </View>
                            <Ionicons name="chevron-forward" size={14} color="#CCC" style={{ marginLeft: 6 }} />
                          </TouchableOpacity>
                          {!isLast && <View style={styles.separator} />}
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
        onDelete={handleDelete}
        isNew={isNew}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  searchContainer: { paddingHorizontal: 16, paddingTop: 12 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAEAEA', borderRadius: 12, height: 44, paddingHorizontal: 12 },
  searchInput: { flex: 1, height: '100%', color: '#222222', fontSize: 14 },
  tabsContainer: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 12, gap: 8 },
  tabPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#EAEAEA' },
  tabPillActive: { backgroundColor: '#E71832' },
  tabText: { fontSize: 13, color: '#666666', fontWeight: 'bold' },
  tabTextActive: { color: '#FFFFFF' },
  summaryContainer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4, gap: 8 },
  summaryChip: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 6, borderRadius: 8, borderWidth: 1, gap: 5 },
  chipDot: { width: 6, height: 6, borderRadius: 3 },
  chipText: { fontSize: 10, fontWeight: 'bold', color: '#444444' },
  chipNormal: { backgroundColor: '#E8F5E9', borderColor: 'rgba(29,185,84,0.2)' },
  chipBajo: { backgroundColor: '#FEFAF0', borderColor: 'rgba(245,166,35,0.2)' },
  chipCritico: { backgroundColor: '#FDF2F2', borderColor: 'rgba(231,24,50,0.2)' },
  scrollList: { padding: 16, paddingBottom: 24 },
  categorySection: { marginBottom: 14 },
  categoryHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, paddingHorizontal: 4, marginBottom: 6 },
  catHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  catIconBg: { width: 28, height: 28, borderRadius: 8, backgroundColor: '#FDF2F2', alignItems: 'center', justifyContent: 'center' },
  categoryTitle: { fontSize: 13, fontWeight: 'bold', color: '#222222', textTransform: 'uppercase', letterSpacing: 0.8 },
  catBadge: { backgroundColor: '#E71832', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 1 },
  catBadgeText: { fontSize: 10, fontWeight: 'bold', color: '#FFF' },
  catHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  catCount: { fontSize: 11, color: '#999', fontWeight: '500' },
  categoryCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#EAEAEA' },
  productRow: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  iconContainer: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  infoContainer: { flex: 1 },
  productName: { fontSize: 13, fontWeight: 'bold', color: '#222222' },
  productId: { fontSize: 11, color: '#888888', marginTop: 2 },
  stockContainer: { alignItems: 'flex-end' },
  stockTextRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 },
  stockActual: { fontSize: 15, fontWeight: 'bold' },
  stockLabel: { fontSize: 11, color: '#888', marginLeft: 1 },
  separator: { height: 0.5, backgroundColor: '#F2F2F2', marginLeft: 60 },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, gap: 10 },
  emptyText: { fontSize: 14, color: '#888888', fontWeight: '500' },
});
