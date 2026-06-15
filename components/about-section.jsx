import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppColors } from '@/constants/theme';

// Elimina tags HTML de la descripción
function stripHtml(html) {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').replace(/\n{3,}/g, '\n\n').trim();
}

export function AboutSection({ title, description }) {
  const [expanded, setExpanded] = useState(false);
  const cleanText = stripHtml(description);

  if (!cleanText) return null;

  return (
    <View style={styles.container}>
      <Pressable style={styles.header} onPress={() => setExpanded(!expanded)}>
        <Text style={styles.title}>{title}</Text>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={22}
          color={AppColors.textSecondary}
        />
      </Pressable>
      {expanded && (
        <Text style={styles.content} numberOfLines={15}>
          {cleanText}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: AppColors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  content: {
    fontSize: 14,
    lineHeight: 22,
    color: AppColors.textSecondary,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});
