import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useProductStore } from '../../src/store/productStore';
import { SearchBar } from '../../src/components/SearchBar';
import { formatCurrency } from '../../src/utils/formatCurrency';

export default function AdminProductsScreen() {
  const { products } = useProductStore();
  const [query, setQuery] = useState('');

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.brand.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAF9F6" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Catalog & Inventory</Text>
        <Text style={styles.headerSub}>{products.length} active SKUs</Text>
      </View>

      <View style={styles.searchWrap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search SKUs by name or brand..."
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.rowCard}>
            <View style={styles.imgBox}>
              <Image source={{ uri: item.imageUrl }} style={styles.img} resizeMode="contain" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.brand}>{item.brand}</Text>
              <Text style={styles.name} numberOfLines={1}>
                {item.name}
              </Text>
              <View style={styles.priceRow}>
                <Text style={styles.retail}>Retail: {formatCurrency(item.price)}</Text>
                <Text style={styles.dealer}>B2B: {formatCurrency(item.dealerPrice)}</Text>
              </View>
            </View>
            <View style={styles.stockPill}>
              <Text style={styles.stockText}>{item.stock} left</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F4EF' },
  header: {
    backgroundColor: '#FAF9F6',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E2DA',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#0A192F' },
  headerSub: { fontSize: 13, color: '#64748B', marginTop: 2 },
  searchWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E6E2DA',
  },
  imgBox: {
    width: 58,
    height: 58,
    borderRadius: 10,
    backgroundColor: '#FAF8F5',
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: { width: '100%', height: '100%' },
  brand: { fontSize: 11, fontWeight: '800', color: '#64748B', textTransform: 'uppercase' },
  name: { fontSize: 14.5, fontWeight: '700', color: '#0A192F', marginTop: 2 },
  priceRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  retail: { fontSize: 13, fontWeight: '700', color: '#0A192F' },
  dealer: { fontSize: 13, fontWeight: '700', color: '#15803D' },
  stockPill: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 6,
  },
  stockText: { fontSize: 11.5, fontWeight: '700', color: '#15803D' },
});
