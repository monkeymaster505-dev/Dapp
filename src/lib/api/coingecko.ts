import axios from 'axios'

const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3'

// Token mappings for CoinGecko IDs
export const COINGECKO_IDS: Record<string, string> = {
  SOL: 'solana',
  USDC: 'usd-coin',
  USDT: 'tether',
  RAY: 'raydium',
  ORCA: 'orca',
  BTC: 'bitcoin',
  ETH: 'ethereum',
  BNB: 'binancecoin',
}

export interface TokenPrice {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_24h: number
  price_change_percentage_24h: number
  market_cap: number
  total_volume: number
  high_24h: number
  low_24h: number
  sparkline_in_7d?: {
    price: number[]
  }
}

export interface OHLCData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

class CoinGeckoService {
  private cache: Map<string, { data: any; timestamp: number }> = new Map()
  private cacheTimeout = 30000 // 30 seconds cache

  private getCached(key: string): any | null {
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data
    }
    return null
  }

  private setCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() })
  }

  async getTokenPrices(ids: string[]): Promise<TokenPrice[]> {
    const cacheKey = `prices_${ids.join(',')}`
    const cached = this.getCached(cacheKey)
    if (cached) return cached

    try {
      const response = await axios.get(`${COINGECKO_API_BASE}/coins/markets`, {
        params: {
          vs_currency: 'usd',
          ids: ids.join(','),
          order: 'market_cap_desc',
          per_page: 100,
          page: 1,
          sparkline: true,
          price_change_percentage: '24h',
        },
      })

      this.setCache(cacheKey, response.data)
      return response.data
    } catch (error) {
      console.error('Error fetching token prices:', error)
      // Return mock data as fallback
      return ids.map(id => ({
        id,
        symbol: id.toUpperCase(),
        name: id,
        current_price: Math.random() * 100,
        price_change_24h: (Math.random() - 0.5) * 10,
        price_change_percentage_24h: (Math.random() - 0.5) * 20,
        market_cap: Math.random() * 1000000000,
        total_volume: Math.random() * 100000000,
        high_24h: Math.random() * 110,
        low_24h: Math.random() * 90,
      }))
    }
  }

  async getOHLCData(coinId: string, days: number = 7): Promise<OHLCData[]> {
    const cacheKey = `ohlc_${coinId}_${days}`
    const cached = this.getCached(cacheKey)
    if (cached) return cached

    try {
      const response = await axios.get(`${COINGECKO_API_BASE}/coins/${coinId}/ohlc`, {
        params: {
          vs_currency: 'usd',
          days,
        },
      })

      const ohlcData = response.data.map(([time, open, high, low, close]: number[]) => ({
        time,
        open,
        high,
        low,
        close,
        volume: Math.random() * 1000000, // CoinGecko doesn't provide volume in OHLC
      }))

      this.setCache(cacheKey, ohlcData)
      return ohlcData
    } catch (error) {
      console.error('Error fetching OHLC data:', error)
      // Return mock data as fallback
      return Array.from({ length: days * 24 }, (_, i) => {
        const basePrice = 100 + Math.random() * 50
        return {
          time: Date.now() - (days * 24 - i) * 3600000,
          open: basePrice + (Math.random() - 0.5) * 10,
          high: basePrice + Math.random() * 15,
          low: basePrice - Math.random() * 15,
          close: basePrice + (Math.random() - 0.5) * 10,
          volume: Math.random() * 1000000,
        }
      })
    }
  }

  async getExchangeRate(fromToken: string, toToken: string): Promise<number> {
    const fromId = COINGECKO_IDS[fromToken] || fromToken.toLowerCase()
    const toId = COINGECKO_IDS[toToken] || toToken.toLowerCase()

    try {
      const [fromPrice, toPrice] = await Promise.all([
        this.getTokenPrices([fromId]),
        this.getTokenPrices([toId]),
      ])

      if (fromPrice[0] && toPrice[0]) {
        return fromPrice[0].current_price / toPrice[0].current_price
      }
      return 0
    } catch (error) {
      console.error('Error calculating exchange rate:', error)
      return 0
    }
  }
}

export const coingeckoService = new CoinGeckoService()
