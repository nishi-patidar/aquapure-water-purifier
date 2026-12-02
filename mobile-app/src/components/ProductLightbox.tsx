import React from 'react';
import {
  Modal,
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Text,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ProductLightboxProps {
  visible: boolean;
  imageUrl: string;
  productName?: string;
  onClose: () => void;
}

const { width, height } = Dimensions.get('window');

export const ProductLightbox: React.FC<ProductLightboxProps> = ({
  visible,
  imageUrl,
  productName,
  onClose,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>
              {productName || 'Product Preview'}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#0A192F" />
            </TouchableOpacity>
          </View>

          <View style={styles.imageContainer}>
            <View style={styles.imageCard}>
              <Image
                source={{ uri: imageUrl }}
                style={styles.image}
                resizeMode="contain"
              />
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.tipText}>Tap × or back to return to product details</Text>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
      } as any,
      default: {
        backgroundColor: 'rgba(246, 244, 239, 0.94)',
      },
    }),
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  title: {
    color: '#0A192F',
    fontSize: 16,
    fontWeight: '800',
    flex: 1,
    marginRight: 16,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E6E2DA',
    shadowColor: '#0A192F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  imageCard: {
    width: width - 32,
    maxWidth: 640,
    height: height * 0.65,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E6E2DA',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0A192F',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 24,
  },
  tipText: {
    color: '#475569',
    fontSize: 13,
    fontWeight: '600',
  },
});
