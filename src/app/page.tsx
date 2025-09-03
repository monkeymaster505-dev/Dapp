'use client'

import { useState } from 'react'
import { DisclaimerModal } from '@/components/DisclaimerModal'
import { Navigation } from '@/components/Navigation'
import { SwapInterface } from '@/components/SwapInterface'
import { TradingChart } from '@/components/TradingChart'

export default function Home() {
  const [selectedTokens, setSelectedTokens] = useState({ from: 'SOL', to: 'USDC' })

  return (
    <div className="min-h-screen bg-[#080b18] text-white">
      <Navigation />
      <main className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[calc(100vh-120px)]">
          {/* Trading Chart - Left Side */}
          <div className="lg:col-span-2 h-[500px] lg:h-auto">
            <TradingChart
              fromToken={selectedTokens.from}
              toToken={selectedTokens.to}
            />
          </div>

          {/* Swap Interface - Right Side */}
          <div className="lg:col-span-1">
            <SwapInterface />
          </div>
        </div>
      </main>

      <DisclaimerModal />
    </div>
  )
}
