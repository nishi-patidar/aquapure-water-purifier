import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface RatingStarsProps {
  rating: number;
  reviewCount?: number;
  size?: number;
  showText?: boolean;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  reviewCount,
  size = 14,
  showText = true,
}) => {
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.5;

  return (
    <View style={styles.container}>
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((i) => {
          if (i <= fullStars) {
            return <Ionicons key={i} name="star" size={size} color="#F59E0B" />;
          }
          if (i === fullStars + 1 && hasHalf) {
            return <Ionicons key={i} name="star-half" size={size} color="#F59E0B" />;
          }
          return <Ionicons key={i} name="star-outline" size={size} color="#CBD5E1" />;
        })}
      </View>
      {showText && (
        <Text style={styles.text}>
          {rating.toFixed(1)} {reviewCount ? `(${reviewCount})` : ''}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 1,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
});
