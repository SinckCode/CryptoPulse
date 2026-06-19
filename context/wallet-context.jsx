import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'cryptopulse_wallet';

const WalletContext = createContext({
  holdings: {},
  buy: () => {},
  sell: () => false,
  getBalance: () => 0,
});

export function WalletProvider({ children }) {
  const [holdings, setHoldings] = useState({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored) {
          setHoldings(JSON.parse(stored));
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(holdings)).catch(() => {});
  }, [holdings, loaded]);

  function buy(id, meta, quantity) {
    setHoldings((prev) => {
      const current = prev[id]?.amount ?? 0;
      return {
        ...prev,
        [id]: {
          id,
          symbol: meta.symbol,
          name: meta.name,
          image: meta.image,
          amount: current + quantity,
        },
      };
    });
  }

  function sell(id, quantity) {
    let success = false;

    setHoldings((prev) => {
      const current = prev[id]?.amount ?? 0;
      if (quantity <= 0 || quantity > current) return prev;

      success = true;
      const entry = prev[id];
      const newAmount = entry.amount - quantity;

      if (newAmount < 1e-8) {
        const next = { ...prev };
        delete next[id];
        return next;
      }

      return { ...prev, [id]: { ...entry, amount: newAmount } };
    });

    return success;
  }

  function getBalance(id) {
    return holdings[id]?.amount ?? 0;
  }

  return (
    <WalletContext.Provider value={{ holdings, buy, sell, getBalance }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  return useContext(WalletContext);
}
