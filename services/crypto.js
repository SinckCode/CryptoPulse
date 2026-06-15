const BASE_URL = 'https://api.coingecko.com/api/v3';

// Obtiene datos globales del mercado (market cap total, volumen 24h)
export async function getGlobalData() {
  const res = await fetch(`${BASE_URL}/global`);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(`CoinGecko ${res.status}: ${data.error ?? 'Error desconocido'}`);
  }

  return data.data;
}

// Obtiene la lista de criptomonedas ordenadas por market cap
export async function getCryptoMarkets(perPage = 50) {
  const params = new URLSearchParams({
    vs_currency: 'usd',
    order: 'market_cap_desc',
    per_page: String(perPage),
    page: '1',
    sparkline: 'false',
  });

  const res = await fetch(`${BASE_URL}/coins/markets?${params.toString()}`);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(`CoinGecko ${res.status}: ${data.error ?? 'Error desconocido'}`);
  }

  return data;
}

// Obtiene el detalle completo de una criptomoneda
export async function getCryptoDetail(id) {
  const params = new URLSearchParams({
    localization: 'false',
    tickers: 'false',
    community_data: 'false',
    developer_data: 'false',
  });

  const res = await fetch(`${BASE_URL}/coins/${id}?${params.toString()}`);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(`CoinGecko ${res.status}: ${data.error ?? 'Error desconocido'}`);
  }

  return data;
}
