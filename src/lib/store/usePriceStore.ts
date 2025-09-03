import { create } from 'zustand'
import { coingeckoService, TokenPrice, OHLCData } from '@/lib/api/coingecko'
import { COINGECKO_IDS } from '@/lib/api/coingecko'

interface PriceStore {
  prices: Record<string, TokenPrice>
  ohlcData: Record<string, OHLCData[]>
  exchangeRates: Record<string, number>
  isLoading: boolean
  error: string | null
  updateInterval: NodeJS.Timeout | null

  // Actions
  fetchPrices: (symbols: string[]) => Promise<void>
  fetchOHLCData: (symbol: string, days?: number) => Promise<void>
  fetchExchangeRate: (from: string, to: string) => Promise<number>
  startPriceUpdates: (symbols: string[], interval?: number) => void
  stopPriceUpdates: () => void
  calculateSwapOutput: (fromAmount: number, fromSymbol: string, toSymbol: string) => number
}

export const usePriceStore = create<PriceStore>((set, get) => ({
  prices: {},
  ohlcData: {},
  exchangeRates: {},
  isLoading: false,
  error: null,
  updateInterval: null,

  fetchPrices: async (symbols: string[]) => {
    set({ isLoading: true, error: null })
    try {
      const coinIds = symbols.map(s => COINGECKO_IDS[s] || s.toLowerCase())
      const priceData = await coingeckoService.getTokenPrices(coinIds)

      const pricesMap = priceData.reduce((acc, token) => {
        const symbol = Object.keys(COINGECKO_IDS).find(
          key => COINGECKO_IDS[key] === token.id
        ) || token.symbol.toUpperCase()
        acc[symbol] = token
        return acc
      }, {} as Record<string, TokenPrice>)

      set({ prices: pricesMap, isLoading: false })
    } catch (error) {
      set({ error: 'Failed to fetch prices', isLoading: false })
      console.error('Price fetch error:', error)
    }
  },

  fetchOHLCData: async (symbol: string, days = 7) => {
    try {
      const coinId = COINGECKO_IDS[symbol] || symbol.toLowerCase()
      const data = await coingeckoService.getOHLCData(coinId, days)

      set((state) => ({
        ohlcData: {
          ...state.ohlcData,
          [symbol]: data,
        },
      }))
    } catch (error) {
      console.error('OHLC fetch error:', error)
    }
  },

  fetchExchangeRate: async (from: string, to: string) => {
    try {
      const rate = await coingeckoService.getExchangeRate(from, to)
      const key = `${from}/${to}`

      set((state) => ({
        exchangeRates: {
          ...state.exchangeRates,
          [key]: rate,
        },
      }))

      return rate
    } catch (error) {
      console.error('Exchange rate fetch error:', error)
      return 0
    }
  },

  startPriceUpdates: (symbols: string[], interval = 5000) => {
    const { fetchPrices, stopPriceUpdates } = get()

    // Clear any existing interval
    stopPriceUpdates()

    // Initial fetch
    fetchPrices(symbols)

    // Set up interval for updates
    const updateInterval = setInterval(() => {
      fetchPrices(symbols)
    }, interval)

    set({ updateInterval })
  },

  stopPriceUpdates: () => {
    const { updateInterval } = get()
    if (updateInterval) {
      clearInterval(updateInterval)
      set({ updateInterval: null })
    }
  },

  calculateSwapOutput: (fromAmount: number, fromSymbol: string, toSymbol: string) => {
    const { prices } = get()

    const fromPrice = prices[fromSymbol]?.current_price || 0
    const toPrice = prices[toSymbol]?.current_price || 0

    if (!fromPrice || !toPrice) return 0

    // Calculate output amount (before fees and slippage)
    const outputAmount = (fromAmount * fromPrice) / toPrice

    // Apply a simulated 0.3% fee
    const feeAmount = outputAmount * 0.003
    const finalOutput = outputAmount - feeAmount

    return finalOutput
  },
}))
