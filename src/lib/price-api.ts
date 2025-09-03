export interface PriceData {
  current_price: number
  price_change_24h: number
  price_change_percentage_24h: number
  market_cap: number
  total_volume: number
  last_updated: string
}

export interface HistoricalPricePoint {
  timestamp: number
  price: number
  volume?: number
}

export interface ChartData {
  prices: HistoricalPricePoint[]
  market_caps?: HistoricalPricePoint[]
  total_volumes?: HistoricalPricePoint[]
}

export class PriceAPI {
  private static readonly BASE_URL = 'https://api.coingecko.com/api/v3'
  private static cache = new Map<string, { data: any; timestamp: number }>()
  private static readonly CACHE_DURATION = 30000 // 30 seconds

  private static isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.CACHE_DURATION
  }

  static async getCurrentPrices(coinIds: string[]): Promise<Record<string, PriceData>> {
    const cacheKey = `prices_${coinIds.sort().join(',')}`
    const cached = this.cache.get(cacheKey)

    if (cached && this.isCacheValid(cached.timestamp)) {
      return cached.data
    }

    try {
      const response = await fetch(
        `${this.BASE_URL}/simple/price?ids=${coinIds.join(',')}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true&include_last_updated_at=true`
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      // Transform the response to match our PriceData interface
      const transformedData: Record<string, PriceData> = {}
      for (const [coinId, priceInfo] of Object.entries(data)) {
        const info = priceInfo as any
        transformedData[coinId] = {
          current_price: info.usd || 0,
          price_change_24h: info.usd_24h_change || 0,
          price_change_percentage_24h: info.usd_24h_change || 0,
          market_cap: info.usd_market_cap || 0,
          total_volume: info.usd_24h_vol || 0,
          last_updated: new Date().toISOString()
        }
      }

      this.cache.set(cacheKey, { data: transformedData, timestamp: Date.now() })
      return transformedData
    } catch (error) {
      console.error('Error fetching prices:', error)
      // Return mock data for development
      return this.getMockPrices(coinIds)
    }
  }

  static async getHistoricalPrices(
    coinId: string,
    days: number = 7,
    interval: string = 'daily'
  ): Promise<ChartData> {
    const cacheKey = `historical_${coinId}_${days}_${interval}`
    const cached = this.cache.get(cacheKey)

    if (cached && this.isCacheValid(cached.timestamp)) {
      return cached.data
    }

    try {
      const response = await fetch(
        `${this.BASE_URL}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}&interval=${interval}`
      )

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      const chartData: ChartData = {
        prices: data.prices?.map(([timestamp, price]: [number, number]) => ({
          timestamp,
          price
        })) || [],
        market_caps: data.market_caps?.map(([timestamp, cap]: [number, number]) => ({
          timestamp,
          price: cap
        })) || [],
        total_volumes: data.total_volumes?.map(([timestamp, volume]: [number, number]) => ({
          timestamp,
          price: volume
        })) || []
      }

      this.cache.set(cacheKey, { data: chartData, timestamp: Date.now() })
      return chartData
    } catch (error) {
      console.error('Error fetching historical prices:', error)
      return this.getMockHistoricalData(days)
    }
  }

  private static getMockPrices(coinIds: string[]): Record<string, PriceData> {
    const mockPrices: Record<string, number> = {
      'solana': 102.45,
      'raydium': 1.23,
      'usd-coin': 1.0,
      'tether': 1.0,
      'orca': 3.45,
      'marinade-staked-sol': 112.34,
      'bonk': 0.000023,
      'serum': 0.45,
      'jito-staked-sol': 115.67
    }

    const result: Record<string, PriceData> = {}
    coinIds.forEach(coinId => {
      const basePrice = mockPrices[coinId] || Math.random() * 100
      const change = (Math.random() - 0.5) * 10 // -5% to +5%

      result[coinId] = {
        current_price: basePrice,
        price_change_24h: change,
        price_change_percentage_24h: (change / basePrice) * 100,
        market_cap: basePrice * 1000000,
        total_volume: basePrice * 50000,
        last_updated: new Date().toISOString()
      }
    })

    return result
  }

  private static getMockHistoricalData(days: number): ChartData {
    const prices: HistoricalPricePoint[] = []
    const now = Date.now()
    const basePrice = 100

    for (let i = days; i >= 0; i--) {
      const timestamp = now - (i * 24 * 60 * 60 * 1000)
      const price = basePrice + (Math.random() - 0.5) * 20
      prices.push({ timestamp, price })
    }

    return { prices }
  }

  static clearCache(): void {
    this.cache.clear()
  }
}
