import React from 'react';
import { ScrollView, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { ProductCategory } from '../types';
import { PRODUCT_CATEGORIES } from '../utils/constants';

interface CategoryFilterProps {
  selected: ProductCategory | 'All';
  onSelect: (category: ProductCategory | 'All') => void;
}

const LUXE_FONT = Platform.select({
  web: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  default: undefined,
});

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  selected,
  onSelect,
}) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {PRODUCT_CATEGORIES.map((cat) => {
        const isSelected = selected === cat;

        return (
          <TouchableOpacity
            key={cat}
            onPress={() => onSelect(cat)}
            style={[styles.pill, isSelected && styles.pillSelected]}
            activeOpacity={0.78}
          >
            <Text style={[styles.text, isSelected && styles.textSelected]}>
              {cat}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    gap: 8,
    alignItems: 'center',
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2DDD3',
  },
  pillSelected: {
    backgroundColor: '#0A192F',
    borderColor: '#0A192F',
  },
  text: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#0A192F',
    letterSpacing: 0.1,
    fontFamily: LUXE_FONT,
  },
  textSelected: {
    color: '#FAF9F6',
    fontWeight: '700',
  },
});
