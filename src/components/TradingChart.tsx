'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TrendingUpIcon, TrendingDownIcon, Activity, BarChart3, LineChart } from 'lucide-react'
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ReferenceLine
} from 'recharts'
import { usePriceStore } from '@/lib/store/usePriceStore'
import { format } from 'date-fns'

interface TradingChartProps {
  fromToken?: string
  toToken?: string
}

export function TradingChart({ fromToken = 'SOL', toToken = 'USDC' }: TradingChartProps) {
  const [timeframe, setTimeframe] = useState('1D')
  const [chartType, setChartType] = useState<'candle' | 'line'>('candle')
  const { prices, ohlcData, fetchOHLCData, startPriceUpdates } = usePriceStore()

  const timeframes = ['15m', '1H', '4H', '1D', '1W']
  const getDaysFromTimeframe = (tf: string) => {
    switch(tf) {
      case '15m': return 0.25
      case '1H': return 1
      case '4H': return 1
      case '1D': return 7
      case '1W': return 30
      default: return 7
    }
  }

  useEffect(() => {
    // Start real-time price updates
    startPriceUpdates([fromToken, toToken])

    // Fetch OHLC data for the chart
    fetchOHLCData(fromToken, getDaysFromTimeframe(timeframe))

    return () => {
      usePriceStore.getState().stopPriceUpdates()
    }
  }, [fromToken, toToken, timeframe])

  const currentPrice = prices[fromToken]
  const chartData = ohlcData[fromToken] || []

  // Transform OHLC data for Recharts
  const formattedData = chartData.map(candle => ({
    time: candle.time,
    date: format(new Date(candle.time), 'MMM dd HH:mm'),
    open: candle.open,
    high: candle.high,
    low: candle.low,
    close: candle.close,
    volume: candle.volume,
    color: candle.close >= candle.open ? '#10b981' : '#ef4444'
  }))

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload[0]) {
      const data = payload[0].payload
      return (
        <div className="bg-[#1c253d] border border-[#2f4f53] rounded-lg p-3 text-sm">
          <p className="text-[#828da4]">{data.date}</p>
          <p className="text-white">Open: ${data.open?.toFixed(2)}</p>
          <p className="text-white">High: ${data.high?.toFixed(2)}</p>
          <p className="text-white">Low: ${data.low?.toFixed(2)}</p>
          <p className="text-white">Close: ${data.close?.toFixed(2)}</p>
          <p className="text-[#828da4]">Volume: ${(data.volume / 1000000).toFixed(2)}M</p>
        </div>
      )
    }
    return null
  }

  const priceChange = currentPrice?.price_change_percentage_24h || 0
  const isPositive = priceChange >= 0

  return (
    <Card className="bg-[#1c253d] border-[#2f4f53] h-full flex flex-col">
      <CardHeader className="pb-2">
        {/* Price and Trading Pair Info */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-3">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-white font-semibold text-lg">{fromToken}/{toToken}</span>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-left">
                <div className="text-white text-2xl font-semibold">
                  ${currentPrice?.current_price?.toFixed(4) || '0.0000'}
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[#828da4] text-sm">
                    24h: ${currentPrice?.price_change_24h?.toFixed(4) || '0.00'}
                  </span>
                  <Badge className={`${isPositive ? 'bg-green-600' : 'bg-red-600'} text-white text-xs`}>
                    {isPositive ? <TrendingUpIcon className="w-3 h-3 mr-1" /> : <TrendingDownIcon className="w-3 h-3 mr-1" />}
                    {Math.abs(priceChange).toFixed(2)}%
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Chart Controls */}
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 bg-[#080b18] rounded-lg p-1">
              <Button
                variant={chartType === 'candle' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setChartType('candle')}
                className={chartType === 'candle' ? 'bg-[#307c97]' : ''}
              >
                <BarChart3 className="w-4 h-4" />
              </Button>
              <Button
                variant={chartType === 'line' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setChartType('line')}
                className={chartType === 'line' ? 'bg-[#307c97]' : ''}
              >
                <LineChart className="w-4 h-4" />
              </Button>
            </div>

            {timeframes.map((tf) => (
              <Button
                key={tf}
                variant={timeframe === tf ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setTimeframe(tf)}
                className={
                  timeframe === tf
                    ? 'bg-[#307c97] text-white'
                    : 'text-[#828da4] hover:text-white hover:bg-[#2f4f53]'
                }
              >
                {tf}
              </Button>
            ))}
          </div>
        </div>

        {/* 24h Stats Bar */}
        <div className="bg-[#080b18] rounded-lg p-3 grid grid-cols-2 md:grid-cols-4 gap-4 border border-[#2f4f53]">
          <div className="flex flex-col">
            <span className="text-[#828da4] text-xs uppercase">24h High</span>
            <span className="text-white font-medium">${currentPrice?.high_24h?.toFixed(4) || '0.00'}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[#828da4] text-xs uppercase">24h Low</span>
            <span className="text-white font-medium">${currentPrice?.low_24h?.toFixed(4) || '0.00'}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[#828da4] text-xs uppercase">24h Volume</span>
            <span className="text-white font-medium">
              ${currentPrice?.total_volume ?
                (currentPrice.total_volume >= 1000000000 ?
                  `${(currentPrice.total_volume / 1000000000).toFixed(2)}B` :
                  `${(currentPrice.total_volume / 1000000).toFixed(2)}M`)
                : '0'}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[#828da4] text-xs uppercase">Market Cap</span>
            <span className="text-white font-medium">
              ${currentPrice?.market_cap ?
                (currentPrice.market_cap >= 1000000000 ?
                  `${(currentPrice.market_cap / 1000000000).toFixed(2)}B` :
                  `${(currentPrice.market_cap / 1000000).toFixed(2)}M`)
                : '0'}
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 min-h-0 pt-4">
        <div className="w-full h-full bg-[#080b18] rounded-lg p-4">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={formattedData} margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2f4f53" opacity={0.3} />
              <XAxis
                dataKey="date"
                stroke="#828da4"
                fontSize={12}
                tickFormatter={(value) => value.split(' ')[1]} // Show only time
              />
              <YAxis
                stroke="#828da4"
                fontSize={12}
                domain={['dataMin - 1', 'dataMax + 1']}
                tickFormatter={(value) => `$${value.toFixed(2)}`}
              />
              <Tooltip content={<CustomTooltip />} />

              {chartType === 'line' ? (
                <>
                  <Area
                    type="monotone"
                    dataKey="close"
                    stroke="#307c97"
                    fill="#307c97"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="close"
                    stroke="#307c97"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 6, fill: '#307c97' }}
                  />
                </>
              ) : (
                <>
                  {/* Candlestick bodies */}
                  <Bar
                    dataKey="high"
                    fill="#10b981"
                    opacity={0}
                    isAnimationActive={false}
                  />
                  {formattedData.map((entry, index) => (
                    <ReferenceLine
                      key={`candle-${index}`}
                      segment={[
                        { x: entry.date, y: entry.low },
                        { x: entry.date, y: entry.high }
                      ]}
                      stroke={entry.color}
                      strokeWidth={1}
                    />
                  ))}
                </>
              )}

              {/* Volume bars */}
              <Bar
                dataKey="volume"
                fill="#307c97"
                opacity={0.3}
                yAxisId="volume"
              />
              <YAxis
                yAxisId="volume"
                orientation="right"
                stroke="#828da4"
                fontSize={10}
                tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
                hide
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
