import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

interface PaymentOptionProps {
  title: string;
  selected: boolean;
  onPress: () => void;
}

export function PaymentOption({ title, selected, onPress }: PaymentOptionProps) {
  return (
    <TouchableOpacity
      style={[styles.option, selected && styles.selectedOption]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.optionText, selected && styles.selectedOptionText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  option: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 24,
    backgroundColor: '#E5E7EB',
    marginRight: 12,
  },
  selectedOption: {
    backgroundColor: '#1D4ED8',
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  selectedOptionText: {
    color: '#FFFFFF',
  },
});
