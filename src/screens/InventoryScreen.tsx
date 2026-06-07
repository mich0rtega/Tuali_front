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
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore, Product } from '../store/useAppStore';
import { AppHeader } from '../components/AppHeader';
import { SemaforoIndicator, getSemaforoColor } from '../components/SemaforoIndicator';

// Helper de mapeo de imágenes de producto
const getProductImage = (name: string) => {
  const n = name.toLowerCase().replace(/\s*-\s*/g, '-');
  if (n.includes('coca-cola zero') || n.includes('coca-cola light') || n.includes('coca-cola sin')) {
    return 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('coca-cola')) {
    return 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('powerade')) {
    return 'https://images.unsplash.com/photo-1525397053281-a37d8a2ff7ce?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('del valle')) {
    return 'https://images.unsplash.com/photo-1579630942078-100a2f8e9052?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('topo chico') || n.includes('ciel') || n.includes('agua') || n.includes('water')) {
    return 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('fanta')) {
    return 'https://images.unsplash.com/photo-1624517452488-04869289c4ca?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('sprite')) {
    return 'https://images.unsplash.com/photo-1625772291427-59c251d1e4ca?w=120&auto=format&fit=crop&q=60';
  }
  if (n.includes('papas') || n.includes('sabritas') || n.includes('rufles') || n.includes('snack')) {
    return 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=120&auto=format&fit=crop&q=60';
  }
  return 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=120&auto=format&fit=crop&q=60';
};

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

// Modal para Detalle y Ajuste de Stock
interface ProductModalProps {
  visible: boolean;
  product: Product | null;
  onClose: () => void;
  onSave: (p: Product) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ visible, product, onClose, onSave }) => {
  const [stock, setStock] = useState(0);

  React.useEffect(() => {
    if (product) {
      setStock(product.stockActual);
    }
  }, [product, visible]);

  if (!product) return null;

  const handleIncrement = () => setStock((prev) => prev + 1);
  const handleDecrement = () => setStock((prev) => Math.max(0, prev - 1));

  const handleSave = () => {
    onSave({
      ...product,
      stockActual: stock,
    });
  };

  const sColor = getSemaforoColor(stock, product.stockMinimo);
  const status = getProductStatus(stock, product.stockMinimo);

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={mStyles.overlay}>
        <View style={mStyles.sheet}>
          <View style={mStyles.handle} />
          
          <View style={mStyles.sheetHeader}>
            <Text style={mStyles.sheetTitle}>Detalle de Producto</Text>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Cerrar modal">
              <Ionicons name="close" size={22} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={mStyles.viewContainer}>
            <View style={mStyles.viewImageContainer}>
              <Image source={{ uri: getProductImage(product.name) }} style={mStyles.viewProductImage} />
            </View>
            
            <Text style={mStyles.viewProductName}>{product.name}</Text>
            <Text style={mStyles.viewProductCat}>{product.category} · Código: {product.id}</Text>

            {product.cargaId || product.fecha ? (
              <View style={mStyles.cargaBadge}>
                <Ionicons name="bus-outline" size={12} color="#E71832" />
                <Text style={mStyles.cargaBadgeText}>
                  {product.cargaId || 'Sin Carga'} · {product.fecha || 'Sin Fecha'}
                </Text>
              </View>
            ) : null}

            <View style={mStyles.viewGrid}>
              <View style={mStyles.viewGridCol}>
                <Text style={mStyles.viewGridLabel}>STOCK MÍNIMO</Text>
                <Text style={mStyles.viewGridVal}>{product.stockMinimo} pzas</Text>
              </View>
              <View style={mStyles.viewGridCol}>
                <Text style={mStyles.viewGridLabel}>ESTADO ACTUAL</Text>
                <View style={[mStyles.statusPill, { backgroundColor: sColor + '15' }]}>
                  <Text style={[mStyles.statusPillText, { color: sColor }]}>
                    {status}
                  </Text>
                </View>
              </View>
            </View>

            <Text style={mStyles.stepperTitle}>AJUSTAR STOCK ACTUAL</Text>
            <View style={mStyles.stepperRow}>
              <TouchableOpacity style={mStyles.stepperBtn} onPress={handleDecrement} accessibilityLabel="Disminuir stock">
                <Ionicons name="remove" size={24} color="#555" />
              </TouchableOpacity>
              <View style={mStyles.stepperValueContainer}>
                <Text style={[mStyles.stepperValue, { color: sColor }]}>{stock}</Text>
                <Text style={mStyles.stepperUnit}>pzas</Text>
              </View>
              <TouchableOpacity style={[mStyles.stepperBtn, mStyles.stepperBtnAdd]} onPress={handleIncrement} accessibilityLabel="Incrementar stock">
                <Ionicons name="add" size={24} color="#FFF" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={mStyles.saveBtn} onPress={handleSave} accessibilityLabel="Guardar cambios">
              <Ionicons name="checkmark-circle-outline" size={20} color="#FFF" style={{ marginRight: 6 }} />
              <Text style={mStyles.saveBtnText}>Guardar Cambios</Text>
            </TouchableOpacity>
          </View>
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
  viewContainer: { alignItems: 'center', paddingVertical: 10 },
  viewImageContainer: { width: 90, height: 90, borderRadius: 16, backgroundColor: '#F8F9FA', overflow: 'hidden', borderWidth: 1, borderColor: '#EAEAEA', marginBottom: 16 },
  viewProductImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  viewProductName: { fontSize: 18, fontWeight: 'bold', color: '#222222', textAlign: 'center' },
  viewProductCat: { fontSize: 13, color: '#666666', marginTop: 4, textAlign: 'center', marginBottom: 20 },
  cargaBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FDF2F2', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, marginBottom: 16 },
  cargaBadgeText: { fontSize: 12, color: '#E71832', fontWeight: '600' },
  viewGrid: { flexDirection: 'row', width: '100%', borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#F0F0F0', paddingVertical: 14, marginBottom: 16 },
  viewGridCol: { flex: 1, alignItems: 'center' },
  viewGridLabel: { fontSize: 10, color: '#999999', fontWeight: 'bold', letterSpacing: 0.8, marginBottom: 4 },
  viewGridVal: { fontSize: 16, fontWeight: 'bold', color: '#222222' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusPillText: { fontSize: 12, fontWeight: 'bold' },
  stepperTitle: { fontSize: 11, fontWeight: 'bold', color: '#999', letterSpacing: 1, marginBottom: 10, marginTop: 8 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, marginVertical: 12, width: '100%' },
  stepperBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F0F0F0', alignItems: 'center', justifyContent: 'center' },
  stepperBtnAdd: { backgroundColor: '#1DB954' },
  stepperValueContainer: { alignItems: 'center', minWidth: 80 },
  stepperValue: { fontSize: 32, fontWeight: 'bold' },
  stepperUnit: { fontSize: 11, color: '#888', marginTop: -2, fontWeight: '600' },
  saveBtn: { flexDirection: 'row', backgroundColor: '#E71832', borderRadius: 12, height: 50, width: '100%', alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  saveBtnText: { color: '#FFF', fontSize: 15, fontWeight: 'bold' },
});

export const InventoryScreen: React.FC = () => {
  const { inventory, updateProduct } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'Todos' | 'Críticos' | 'Normales'>('Todos');
  const [viewMode, setViewMode] = useState<'categorias' | 'cargaHoy' | 'cargas'>('categorias');
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({
    Refrescos: true, Agua: true, Snacks: true,
  });
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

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

  // Group products by Category (all catalog)
  const categories = Array.from(new Set(filteredProducts.map((p) => p.category)));

  // Filter products for Today's Load
  const todayProducts = filteredProducts.filter((p) => p.cargaId === 'Carga #101' && p.fecha === '2026-06-07' && p.stockActual > 0);
  const todayCategories = Array.from(new Set(todayProducts.map((p) => p.category)));

  // Group products by Carga and Date
  const grouped: Record<string, Product[]> = {};
  filteredProducts.forEach((p) => {
    const key = `${p.cargaId || 'Sin Carga'}_${p.fecha || 'Sin Fecha'}`;
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(p);
  });

  const groups = Object.keys(grouped).map((key) => {
    const [cargaId, fecha] = key.split('_');
    return {
      key,
      cargaId,
      fecha,
      products: grouped[key],
    };
  });

  // Sort groups by Date descending, then Carga ID
  groups.sort((a, b) => b.fecha.localeCompare(a.fecha) || b.cargaId.localeCompare(a.cargaId));

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const openView = (p: Product) => {
    setSelectedProduct(p);
    setModalVisible(true);
  };

  const handleSave = (p: Product) => {
    updateProduct?.({
      ...p,
      cargaId: 'Carga #101',
      fecha: '2026-06-07'
    });
    setModalVisible(false);
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Inventario del Camión" />

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#888" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar producto..."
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

      <View style={styles.viewToggleContainer}>
        <TouchableOpacity
          style={[styles.viewToggleBtn, viewMode === 'categorias' && styles.viewToggleBtnActive]}
          onPress={() => setViewMode('categorias')}
          accessibilityRole="tab"
          accessibilityState={{ selected: viewMode === 'categorias' }}
        >
          <Ionicons name="grid-outline" size={14} color={viewMode === 'categorias' ? '#FFF' : '#666'} />
          <Text style={[styles.viewToggleText, viewMode === 'categorias' && styles.viewToggleTextActive]}>Catálogo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.viewToggleBtn, viewMode === 'cargaHoy' && styles.viewToggleBtnActive]}
          onPress={() => setViewMode('cargaHoy')}
          accessibilityRole="tab"
          accessibilityState={{ selected: viewMode === 'cargaHoy' }}
        >
          <Ionicons name="cube-outline" size={14} color={viewMode === 'cargaHoy' ? '#FFF' : '#666'} />
          <Text style={[styles.viewToggleText, viewMode === 'cargaHoy' && styles.viewToggleTextActive]}>Carga de Hoy</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.viewToggleBtn, viewMode === 'cargas' && styles.viewToggleBtnActive]}
          onPress={() => setViewMode('cargas')}
          accessibilityRole="tab"
          accessibilityState={{ selected: viewMode === 'cargas' }}
        >
          <Ionicons name="bus-outline" size={14} color={viewMode === 'cargas' ? '#FFF' : '#666'} />
          <Text style={[styles.viewToggleText, viewMode === 'cargas' && styles.viewToggleTextActive]}>Historial</Text>
        </TouchableOpacity>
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

      <ScrollView contentContainerStyle={styles.scrollList} showsVerticalScrollIndicator={false}>
        {viewMode === 'categorias' ? (
          categories.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="cube-outline" size={48} color="#CCC" />
              <Text style={styles.emptyText}>No se encontraron productos</Text>
            </View>
          ) : (
            categories.map((category) => {
              const catProducts = filteredProducts.filter((p) => p.category === category);
              const isExpanded = expandedCats[category] !== false;
              const catConfig = CATEGORY_CONFIG[category] || { icon: 'cube-outline' };
              const catCriticos = catProducts.filter((p) => getProductStatus(p.stockActual, p.stockMinimo) !== 'Normal').length;

              return (
                <View key={category} style={styles.categorySection}>
                  {/* Acordeón header */}
                  <TouchableOpacity
                    style={styles.categoryHeader}
                    onPress={() => setExpandedCats(prev => ({ ...prev, [category]: !isExpanded }))}
                    accessibilityRole="button"
                    accessibilityLabel={`${isExpanded ? 'Colapsar' : 'Expandir'} categoría ${category}`}
                  >
                    <View style={styles.catHeaderLeft}>
                      <View style={styles.catIconBg}>
                        <Ionicons name={catConfig.icon as any} size={16} color="#E71832" />
                      </View>
                      <Text style={styles.categoryTitle}>{category}</Text>
                    </View>
                    <View style={styles.catHeaderRight}>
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
                            <TouchableOpacity
                              style={styles.productRow}
                              onPress={() => openView(item)}
                              activeOpacity={0.7}
                              accessibilityRole="button"
                              accessibilityLabel={`Ver ${item.name}`}
                            >
                              <View style={styles.imageContainer}>
                                <Image source={{ uri: getProductImage(item.name) }} style={styles.productImage} />
                              </View>
                              <View style={styles.infoContainer}>
                                <Text style={styles.productName}>{item.name}</Text>
                                <Text style={styles.productId}>
                                  {item.cargaId || 'Sin Carga'} · {item.fecha || 'Sin Fecha'}
                                </Text>
                              </View>
                              <View style={styles.stockContainer}>
                                <View style={styles.stockTextRow}>
                                  <Text style={[styles.stockActual, { color: sColor }]}>{item.stockActual}</Text>
                                  <Text style={styles.stockLabel}>/{item.stockMinimo}</Text>
                                </View>
                                <SemaforoIndicator stockActual={item.stockActual} stockMinimo={item.stockMinimo} showText={false} />
                              </View>
                              
                              {/* Quick Add Button */}
                              <TouchableOpacity
                                style={styles.quickAddBtn}
                                onPress={(e) => {
                                  e.stopPropagation();
                                  const isAlreadyLoaded = item.cargaId === 'Carga #101' && item.fecha === '2026-06-07';
                                  updateProduct({
                                    ...item,
                                    stockActual: isAlreadyLoaded ? item.stockActual + 1 : item.stockActual,
                                    cargaId: 'Carga #101',
                                    fecha: '2026-06-07'
                                  });
                                }}
                                accessibilityLabel={`Agregar uno de ${item.name} a la carga de hoy`}
                                accessibilityRole="button"
                              >
                                <Ionicons name="add" size={18} color="#FFF" />
                              </TouchableOpacity>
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
          )
        ) : viewMode === 'cargaHoy' ? (
          todayProducts.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="cube-outline" size={48} color="#CCC" />
              <Text style={styles.emptyText}>La carga de hoy está vacía</Text>
              <Text style={{ fontSize: 12, color: '#999', textAlign: 'center', marginTop: 4 }}>Presiona el "+" de algún producto en el Catálogo para cargarlo.</Text>
            </View>
          ) : (
            todayCategories.map((category) => {
              const catProducts = todayProducts.filter((p) => p.category === category);
              const isExpanded = expandedCats[category] !== false;
              const catConfig = CATEGORY_CONFIG[category] || { icon: 'cube-outline' };
              const catCriticos = catProducts.filter((p) => getProductStatus(p.stockActual, p.stockMinimo) !== 'Normal').length;

              return (
                <View key={category} style={styles.categorySection}>
                  {/* Acordeón header */}
                  <TouchableOpacity
                    style={styles.categoryHeader}
                    onPress={() => setExpandedCats(prev => ({ ...prev, [category]: !isExpanded }))}
                    accessibilityRole="button"
                    accessibilityLabel={`${isExpanded ? 'Colapsar' : 'Expandir'} categoría ${category}`}
                  >
                    <View style={styles.catHeaderLeft}>
                      <View style={styles.catIconBg}>
                        <Ionicons name={catConfig.icon as any} size={16} color="#E71832" />
                      </View>
                      <Text style={styles.categoryTitle}>{category}</Text>
                    </View>
                    <View style={styles.catHeaderRight}>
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
                            <TouchableOpacity
                              style={styles.productRow}
                              onPress={() => openView(item)}
                              activeOpacity={0.7}
                              accessibilityRole="button"
                              accessibilityLabel={`Ver ${item.name}`}
                            >
                              <View style={styles.imageContainer}>
                                <Image source={{ uri: getProductImage(item.name) }} style={styles.productImage} />
                              </View>
                              <View style={styles.infoContainer}>
                                <Text style={styles.productName}>{item.name}</Text>
                                <Text style={styles.productId}>
                                  {item.cargaId || 'Sin Carga'} · {item.fecha || 'Sin Fecha'}
                                </Text>
                              </View>
                              <View style={styles.stockContainer}>
                                <View style={styles.stockTextRow}>
                                  <Text style={[styles.stockActual, { color: sColor }]}>{item.stockActual}</Text>
                                  <Text style={styles.stockLabel}>/{item.stockMinimo}</Text>
                                </View>
                                <SemaforoIndicator stockActual={item.stockActual} stockMinimo={item.stockMinimo} showText={false} />
                              </View>
                              
                              {/* Quick Add Button */}
                              <TouchableOpacity
                                style={styles.quickAddBtn}
                                onPress={(e) => {
                                  e.stopPropagation();
                                  updateProduct({
                                    ...item,
                                    stockActual: item.stockActual + 1,
                                    cargaId: 'Carga #101',
                                    fecha: '2026-06-07'
                                  });
                                }}
                                accessibilityLabel={`Agregar uno de ${item.name} a la carga de hoy`}
                                accessibilityRole="button"
                              >
                                <Ionicons name="add" size={18} color="#FFF" />
                              </TouchableOpacity>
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
          )
        ) : (
          groups.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="cube-outline" size={48} color="#CCC" />
              <Text style={styles.emptyText}>No se encontraron productos</Text>
            </View>
          ) : (
            groups.map((group) => {
              const groupProducts = group.products;
              const isExpanded = !!expandedGroups[group.key];
              const groupCriticos = groupProducts.filter((p) => getProductStatus(p.stockActual, p.stockMinimo) !== 'Normal').length;

              return (
                <View key={group.key} style={styles.categorySection}>
                  {/* Acordeón header */}
                  <TouchableOpacity
                    style={styles.categoryHeader}
                    onPress={() => toggleGroup(group.key)}
                    accessibilityRole="button"
                    accessibilityLabel={`${isExpanded ? 'Colapsar' : 'Expandir'} ${group.cargaId}`}
                  >
                    <View style={styles.catHeaderLeft}>
                      <View style={styles.catIconBg}>
                        <Ionicons name="bus-outline" size={16} color="#E71832" />
                      </View>
                      <View>
                        <Text style={styles.categoryTitle}>{group.cargaId}</Text>
                        <Text style={styles.groupSubtitle}>{group.fecha}</Text>
                      </View>
                    </View>
                    <View style={styles.catHeaderRight}>
                      <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color="#999" />
                    </View>
                  </TouchableOpacity>

                  {isExpanded && (
                    <View style={styles.categoryCard}>
                      {groupProducts.map((item, idx) => {
                        const isLast = idx === groupProducts.length - 1;
                        const sColor = getSemaforoColor(item.stockActual, item.stockMinimo);
                        const qtyLoaded = Math.round(item.stockMinimo * 1.8);
                        const qtyRemaining = item.stockActual;
                        const qtySalidas = Math.max(0, qtyLoaded - qtyRemaining);

                        return (
                          <View key={item.id}>
                            <View style={styles.productRowReadOnly}>
                              <View style={styles.imageContainer}>
                                <Image source={{ uri: getProductImage(item.name) }} style={styles.productImage} />
                              </View>
                              <View style={styles.infoContainer}>
                                <Text style={styles.productName}>{item.name}</Text>
                                <Text style={styles.productId}>{item.category} · #{item.id.replace('PRD-', '')}</Text>
                                
                                {/* Entradas y Salidas Info */}
                                <View style={styles.ioRow}>
                                  <View style={styles.ioItem}>
                                    <Text style={styles.ioLabel}>Entradas</Text>
                                    <Text style={styles.ioValLoad}>{qtyLoaded}</Text>
                                  </View>
                                  <View style={styles.ioItem}>
                                    <Text style={styles.ioLabel}>Salidas</Text>
                                    <Text style={styles.ioValSale}>{qtySalidas}</Text>
                                  </View>
                                  <View style={styles.ioItem}>
                                    <Text style={styles.ioLabel}>Stock</Text>
                                    <Text style={[styles.ioValStock, { color: sColor }]}>{qtyRemaining}</Text>
                                  </View>
                                </View>
                              </View>
                              
                              <View style={styles.stockContainer}>
                                <View style={[styles.statusPill, { backgroundColor: sColor + '15', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 }]}>
                                  <Text style={[styles.statusPillText, { color: sColor, fontSize: 8, textTransform: 'uppercase' }]}>
                                    {getProductStatus(qtyRemaining, item.stockMinimo)}
                                  </Text>
                                </View>
                              </View>
                            </View>
                            {!isLast && <View style={styles.separator} />}
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              );
            })
          )
        )}
      </ScrollView>

      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F8F8' },
  searchContainer: { paddingHorizontal: 16, paddingTop: 12 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAEAEA', borderRadius: 12, height: 44, paddingHorizontal: 12 },
  searchInput: { flex: 1, height: '100%', color: '#222222', fontSize: 14 },
  viewToggleContainer: { flexDirection: 'row', paddingHorizontal: 16, paddingTop: 10, gap: 8 },
  viewToggleBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 10, backgroundColor: '#EAEAEA', borderWidth: 1, borderColor: '#EAEAEA' },
  viewToggleBtnActive: { backgroundColor: '#E71832', borderColor: '#E71832' },
  viewToggleText: { fontSize: 13, fontWeight: 'bold', color: '#666' },
  viewToggleTextActive: { color: '#FFF' },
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
  groupSubtitle: { fontSize: 10, color: '#888', marginTop: 2 },
  catBadge: { backgroundColor: '#E71832', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 1 },
  catBadgeText: { fontSize: 10, fontWeight: 'bold', color: '#FFF' },
  catHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  catCount: { fontSize: 11, color: '#999', fontWeight: '500' },
  categoryCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#EAEAEA' },
  productRow: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  imageContainer: { width: 36, height: 36, borderRadius: 8, overflow: 'hidden', marginRight: 12, borderWidth: 1, borderColor: '#EAEAEA' },
  productImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  infoContainer: { flex: 1 },
  productName: { fontSize: 13, fontWeight: 'bold', color: '#222222' },
  productId: { fontSize: 11, color: '#888888', marginTop: 2 },
  stockContainer: { alignItems: 'flex-end' },
  stockTextRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 },
  stockActual: { fontSize: 15, fontWeight: 'bold' },
  stockLabel: { fontSize: 11, color: '#888', marginLeft: 1 },
  quickAddBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#1DB954', alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  separator: { height: 0.5, backgroundColor: '#F2F2F2', marginLeft: 60 },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, gap: 10 },
  emptyText: { fontSize: 14, color: '#888888', fontWeight: '500' },
  productRowReadOnly: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  ioRow: {
    flexDirection: 'row',
    marginTop: 6,
    gap: 8,
  },
  ioItem: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    alignItems: 'center',
    minWidth: 55,
  },
  ioLabel: {
    fontSize: 8,
    color: '#777',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  ioValLoad: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#2b6cb0',
  },
  ioValSale: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#c05621',
  },
  ioValStock: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusPillText: { fontSize: 12, fontWeight: 'bold' },
});
