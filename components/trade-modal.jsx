import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AppColors } from '@/constants/theme';
import { useWallet } from '@/context/wallet-context';

function formatPrice(price) {
  if (!price) return '$0.00';
  return '$' + price.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function TradeModal({ visible, mode, coinId, symbol, name, image, price, onClose }) {
  const { buy, sell, getBalance } = useWallet();
  const [side, setSide] = useState(mode);
  const [amount, setAmount] = useState('');

  const balance = getBalance(coinId);

  useEffect(() => {
    if (visible) {
      setSide(mode);
      setAmount('');
    }
  }, [visible, mode]);

  const quantity = parseFloat(amount) || 0;
  const total = quantity * price;
  const isBuy = side === 'buy';

  function handleConfirm() {
    if (quantity <= 0) {
      Alert.alert('Cantidad inválida', 'Ingresa una cantidad mayor a 0.');
      return;
    }

    if (!isBuy && quantity > balance) {
      Alert.alert(
        'Saldo insuficiente',
        `Solo tienes ${balance.toFixed(6)} ${symbol?.toUpperCase()} en tu wallet.`,
      );
      return;
    }

    if (isBuy) {
      buy(coinId, { symbol, name, image }, quantity);
    } else {
      sell(coinId, quantity);
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      isBuy ? 'Compra simulada' : 'Venta simulada',
      `${isBuy ? 'Compraste' : 'Vendiste'} ${quantity} ${symbol?.toUpperCase()} a ${formatPrice(price)}.\n\nTotal: ${formatPrice(total)}\n\nVer en My Wallet.`,
      [{ text: 'OK' }],
    );
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />

          <Text style={styles.title}>
            {isBuy ? 'Comprar' : 'Vender'} {symbol?.toUpperCase()}
          </Text>
          <Text style={styles.priceLabel}>
            Precio actual: <Text style={styles.priceValue}>{formatPrice(price)}</Text>
          </Text>

          <View style={styles.toggleRow}>
            <Pressable
              style={[styles.toggleBtn, isBuy && styles.toggleBtnActiveBuy]}
              onPress={() => setSide('buy')}
            >
              <Text style={[styles.toggleText, isBuy && styles.toggleTextActiveBuy]}>Comprar</Text>
            </Pressable>
            <Pressable
              style={[styles.toggleBtn, !isBuy && styles.toggleBtnActiveSell]}
              onPress={() => setSide('sell')}
            >
              <Text style={[styles.toggleText, !isBuy && styles.toggleTextActiveSell]}>Vender</Text>
            </Pressable>
          </View>

          <Text style={styles.inputLabel}>Cantidad ({symbol?.toUpperCase()})</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={AppColors.textMuted}
            keyboardType="decimal-pad"
          />

          {!isBuy && balance > 0 && (
            <Text style={styles.balanceHint}>
              Disponible: {balance.toFixed(6)} {symbol?.toUpperCase()}
            </Text>
          )}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total estimado</Text>
            <Text style={styles.totalValue}>{formatPrice(total)}</Text>
          </View>

          <Text style={styles.disclaimer}>
            Operación simulada con el precio en vivo de CoinGecko.
          </Text>

          <Pressable
            style={[styles.confirmBtn, isBuy ? styles.confirmBuy : styles.confirmSell]}
            onPress={handleConfirm}
          >
            <Text style={[styles.confirmText, isBuy ? styles.confirmTextBuy : styles.confirmTextSell]}>
              Confirmar {isBuy ? 'compra' : 'venta'}
            </Text>
          </Pressable>

          <Pressable style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: AppColors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    paddingBottom: 32,
    gap: 12,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: AppColors.surfaceBright,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  priceLabel: {
    fontSize: 14,
    color: AppColors.textMuted,
  },
  priceValue: {
    color: AppColors.textPrimary,
    fontWeight: '600',
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: AppColors.surfaceHigh,
  },
  toggleBtnActiveBuy: {
    backgroundColor: 'rgba(240,185,11,0.15)',
  },
  toggleBtnActiveSell: {
    backgroundColor: 'rgba(246,70,93,0.15)',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.textMuted,
  },
  toggleTextActiveBuy: {
    color: AppColors.primary,
  },
  toggleTextActiveSell: {
    color: AppColors.negative,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: AppColors.textMuted,
    marginTop: 4,
  },
  input: {
    backgroundColor: AppColors.surfaceHigh,
    borderRadius: 8,
    padding: 14,
    fontSize: 18,
    fontWeight: '600',
    color: AppColors.textPrimary,
  },
  balanceHint: {
    fontSize: 12,
    color: AppColors.primary,
    fontWeight: '500',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  totalLabel: {
    fontSize: 14,
    color: AppColors.textMuted,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: AppColors.textPrimary,
  },
  disclaimer: {
    fontSize: 11,
    color: AppColors.textMuted,
    textAlign: 'center',
  },
  confirmBtn: {
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  confirmBuy: {
    backgroundColor: AppColors.primary,
  },
  confirmSell: {
    backgroundColor: AppColors.negative,
  },
  confirmText: {
    fontSize: 16,
    fontWeight: '700',
  },
  confirmTextBuy: {
    color: AppColors.background,
  },
  confirmTextSell: {
    color: '#fff',
  },
  cancelBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 15,
    color: AppColors.textMuted,
    fontWeight: '500',
  },
});
