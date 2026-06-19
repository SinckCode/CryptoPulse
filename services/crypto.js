const BASE_URL = 'https://api.coingecko.com/api/v3';
const CACHE_TTL_MS = 90_000;

const cache = new Map();
const inflight = new Map();

function getErrorMessage(status, data) {
  if (status === 429) {
    return 'Demasiadas solicitudes a CoinGecko. Espera unos segundos e inténtalo de nuevo.';
  }
  return data?.status?.error_message ?? data?.error ?? `Error ${status}`;
}

async function fetchCoinGecko(path, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(`${BASE_URL}${path}`);
    const data = await res.json();

    if (res.status === 429 && attempt < retries) {
      await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt + 1)));
      continue;
    }

    if (!res.ok) {
      throw new Error(getErrorMessage(res.status, data));
    }

    return data;
  }

  throw new Error(getErrorMessage(429, null));
}

async function fetchWithCache(key, fetcher, { force = false } = {}) {
  if (!force) {
    const cached = cache.get(key);
    if (cached && Date.now() - cached.time < CACHE_TTL_MS) {
      return cached.data;
    }
    if (inflight.has(key)) {
      return inflight.get(key);
    }
  }

  const promise = fetcher()
    .then((data) => {
      cache.set(key, { data, time: Date.now() });
      return data;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, promise);
  return promise;
}

export async function getGlobalData({ force = false } = {}) {
  return fetchWithCache(
    'global',
    async () => {
      const data = await fetchCoinGecko('/global');
      return data.data;
    },
    { force },
  );
}

export async function getCryptoMarkets(perPage = 50, { force = false } = {}) {
  const params = new URLSearchParams({
    vs_currency: 'usd',
    order: 'market_cap_desc',
    per_page: String(perPage),
    page: '1',
    sparkline: 'false',
  });

  return fetchWithCache(
    `markets-${perPage}`,
    () => fetchCoinGecko(`/coins/markets?${params.toString()}`),
    { force },
  );
}

export async function getCryptoDetail(id, { force = false } = {}) {
  const params = new URLSearchParams({
    localization: 'false',
    tickers: 'false',
    community_data: 'false',
    developer_data: 'false',
  });

  return fetchWithCache(
    `detail-${id}`,
    () => fetchCoinGecko(`/coins/${id}?${params.toString()}`),
    { force },
  );
}
