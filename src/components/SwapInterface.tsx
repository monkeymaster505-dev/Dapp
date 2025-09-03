'use client'

import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ArrowDownIcon, ArrowUpDownIcon, SettingsIcon, SearchIcon, InfoIcon, CheckCircleIcon } from 'lucide-react'
import { usePriceStore } from '@/lib/store/usePriceStore'
import { SOLANA_TOKENS, getTokenBySymbol, searchTokens } from '@/lib/tokens'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export function SwapInterface() {
  const [fromAmount, setFromAmount] = useState('')
  const [toAmount, setToAmount] = useState('')
  const [fromToken, setFromToken] = useState('SOL')
  const [toToken, setToToken] = useState('USDC')
  const [slippage, setSlippage] = useState(0.5)
  const [showTokenSelect, setShowTokenSelect] = useState<'from' | 'to' | null>(null)
  const [tokenSearch, setTokenSearch] = useState('')
  const [showSettings, setShowSettings] = useState(false)
  const [isSwapping, setIsSwapping] = useState(false)
  const [swapSuccess, setSwapSuccess] = useState(false)

  const { prices, startPriceUpdates, calculateSwapOutput } = usePriceStore()

  useEffect(() => {
    // Start real-time price updates for selected tokens
    startPriceUpdates([fromToken, toToken])

    return () => {
      usePriceStore.getState().stopPriceUpdates()
    }
  }, [fromToken, toToken])

  // Calculate output amount in real-time
  useEffect(() => {
    if (fromAmount && parseFloat(fromAmount) > 0) {
      const output = calculateSwapOutput(parseFloat(fromAmount), fromToken, toToken)
      setToAmount(output.toFixed(6))
    } else {
      setToAmount('')
    }
  }, [fromAmount, fromToken, toToken, prices])

  const fromTokenData = getTokenBySymbol(fromToken)
  const toTokenData = getTokenBySymbol(toToken)
  const fromPrice = prices[fromToken]?.current_price || 0
  const toPrice = prices[toToken]?.current_price || 0

  const filteredTokens = useMemo(() => {
    return tokenSearch ? searchTokens(tokenSearch) : SOLANA_TOKENS
  }, [tokenSearch])

  const handleSwapTokens = () => {
    setFromToken(toToken)
    setToToken(fromToken)
    setFromAmount(toAmount)
    setToAmount(fromAmount)
  }

  const handlePercentageClick = (percentage: number) => {
    // Mock balance - in real app, this would come from wallet
    const mockBalance = 10
    const amount = (mockBalance * percentage / 100).toFixed(6)
    setFromAmount(amount)
  }

  const handleSelectToken = (symbol: string) => {
    if (showTokenSelect === 'from') {
      if (symbol === toToken) {
        // If selecting the same token as output, swap them
        setToToken(fromToken)
      }
      setFromToken(symbol)
    } else {
      if (symbol === fromToken) {
        // If selecting the same token as input, swap them
        setFromToken(toToken)
      }
      setToToken(symbol)
    }
    setShowTokenSelect(null)
    setTokenSearch('')
  }

  const simulateSwap = async () => {
    setIsSwapping(true)
    setSwapSuccess(false)

    // Simulate transaction delay
    await new Promise(resolve => setTimeout(resolve, 2000))

    setIsSwapping(false)
    setSwapSuccess(true)

    // Reset success message after 3 seconds
    setTimeout(() => {
      setSwapSuccess(false)
      setFromAmount('')
      setToAmount('')
    }, 3000)
  }

  const swapRate = fromPrice && toPrice ? (fromPrice / toPrice).toFixed(6) : '0'
  const priceImpact = 0.3 // Mock price impact
  const minimumReceived = toAmount ? (parseFloat(toAmount) * (1 - slippage / 100)).toFixed(6) : '0'
  const fee = fromAmount ? (parseFloat(fromAmount) * 0.003).toFixed(6) : '0'

  return (
    <>
      <Card className="bg-[#1c253d] border-[#2f4f53] h-fit">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Swap</h2>
            <div className="flex items-center space-x-2">
              <Badge className="bg-[#307c97] text-white">
                {slippage}%
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                className="text-[#828da4] hover:text-white"
                onClick={() => setShowSettings(true)}
              >
                <SettingsIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* From Token */}
          <div className="bg-[#080b18] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[#828da4] text-sm">From</span>
              <span className="text-[#828da4] text-sm">Balance: 10.00</span>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                onClick={() => setShowTokenSelect('from')}
                className="flex items-center space-x-2 bg-[#1c253d] hover:bg-[#2f4f53] rounded-lg px-3 py-2 h-auto"
              >
                <img
                  src={fromTokenData?.logoURI}
                  alt={fromToken}
                  className="w-6 h-6 rounded-full"
                />
                <span className="text-white font-medium">{fromToken}</span>
                <ArrowDownIcon className="w-4 h-4 text-[#828da4]" />
              </Button>
              <Input
                value={fromAmount}
                onChange={(e) => setFromAmount(e.target.value)}
                placeholder="0.0"
                type="number"
                className="bg-transparent border-none text-right text-white text-lg font-medium focus:ring-0 flex-1"
              />
            </div>

            <div className="flex justify-between text-sm text-[#828da4]">
              <span>≈ ${fromAmount && fromPrice ? (parseFloat(fromAmount) * fromPrice).toFixed(2) : '0.00'}</span>
              <div className="space-x-2">
                {[25, 50, 75, 100].map(percent => (
                  <Button
                    key={percent}
                    variant="ghost"
                    size="sm"
                    className="h-6 px-2 text-xs"
                    onClick={() => handlePercentageClick(percent)}
                  >
                    {percent === 100 ? 'Max' : `${percent}%`}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Swap Direction Button */}
          <div className="flex justify-center">
            <Button
              variant="outline"
              size="sm"
              className="bg-[#1c253d] border-[#2f4f53] hover:bg-[#2f4f53]"
              onClick={handleSwapTokens}
            >
              <ArrowUpDownIcon className="w-4 h-4 text-[#828da4]" />
            </Button>
          </div>

          {/* To Token */}
          <div className="bg-[#080b18] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[#828da4] text-sm">To</span>
              <span className="text-[#828da4] text-sm">Balance: 0.00</span>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                onClick={() => setShowTokenSelect('to')}
                className="flex items-center space-x-2 bg-[#1c253d] hover:bg-[#2f4f53] rounded-lg px-3 py-2 h-auto"
              >
                <img
                  src={toTokenData?.logoURI}
                  alt={toToken}
                  className="w-6 h-6 rounded-full"
                />
                <span className="text-white font-medium">{toToken}</span>
                <ArrowDownIcon className="w-4 h-4 text-[#828da4]" />
              </Button>
              <Input
                value={toAmount}
                placeholder="0.0"
                className="bg-transparent border-none text-right text-white text-lg font-medium focus:ring-0 flex-1"
                readOnly
              />
            </div>

            <div className="text-sm text-[#828da4] text-right">
              <span>≈ ${toAmount && toPrice ? (parseFloat(toAmount) * toPrice).toFixed(2) : '0.00'}</span>
            </div>
          </div>

          {/* Swap Details */}
          {fromAmount && toAmount && (
            <div className="bg-[#080b18] rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[#828da4]">Rate</span>
                <span className="text-white">
                  1 {fromToken} ≈ {swapRate} {toToken}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#828da4] flex items-center gap-1">
                  Price Impact
                  <InfoIcon className="w-3 h-3" />
                </span>
                <span className={priceImpact > 5 ? 'text-red-500' : 'text-white'}>
                  {priceImpact}%
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#828da4]">Minimum Received</span>
                <span className="text-white">{minimumReceived} {toToken}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#828da4]">Fee</span>
                <span className="text-white">≈ {fee} {fromToken}</span>
              </div>
            </div>
          )}

          {/* Success Message */}
          {swapSuccess && (
            <div className="bg-green-600/20 border border-green-600/50 rounded-lg p-3 flex items-center gap-2">
              <CheckCircleIcon className="w-5 h-5 text-green-600" />
              <span className="text-green-600 text-sm">Swap completed successfully!</span>
            </div>
          )}

          {/* Swap Button */}
          <Button
            onClick={simulateSwap}
            className="w-full bg-gradient-to-r from-[#307c97] to-[#3d6576] hover:from-[#3d6576] hover:to-[#307c97] text-white font-medium py-3"
            disabled={!fromAmount || !toAmount || isSwapping}
          >
            {isSwapping ? 'Swapping...' : 'Swap'}
          </Button>
        </CardContent>
      </Card>

      {/* Token Selection Modal */}
      <Dialog open={showTokenSelect !== null} onOpenChange={() => setShowTokenSelect(null)}>
        <DialogContent className="bg-[#1c253d] border-[#2f4f53] text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-white">
              Select a Token
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Search Input */}
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#828da4]" />
              <Input
                value={tokenSearch}
                onChange={(e) => setTokenSearch(e.target.value)}
                placeholder="Search by name or symbol"
                className="pl-10 bg-[#080b18] border-[#2f4f53] text-white"
              />
            </div>

            {/* Token List */}
            <div className="max-h-96 overflow-y-auto space-y-2">
              {filteredTokens.map(token => (
                <Button
                  key={token.address}
                  onClick={() => handleSelectToken(token.symbol)}
                  className="w-full justify-start bg-[#080b18] hover:bg-[#2f4f53] text-white p-3"
                >
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                      <img
                        src={token.logoURI}
                        alt={token.symbol}
                        className="w-8 h-8 rounded-full"
                      />
                      <div className="text-left">
                        <div className="font-medium">{token.symbol}</div>
                        <div className="text-xs text-[#828da4]">{token.name}</div>
                      </div>
                    </div>
                    {prices[token.symbol] && (
                      <div className="text-right">
                        <div className="text-sm">${prices[token.symbol]?.current_price?.toFixed(4)}</div>
                        <div className={`text-xs ${prices[token.symbol]?.price_change_percentage_24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {prices[token.symbol]?.price_change_percentage_24h?.toFixed(2)}%
                        </div>
                      </div>
                    )}
                  </div>
                </Button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Settings Modal */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="bg-[#1c253d] border-[#2f4f53] text-white max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-white">
              Transaction Settings
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm text-[#828da4] mb-2 block">
                Slippage Tolerance
              </label>
              <div className="flex gap-2">
                {[0.1, 0.5, 1.0].map(value => (
                  <Button
                    key={value}
                    onClick={() => setSlippage(value)}
                    variant={slippage === value ? 'default' : 'outline'}
                    className={slippage === value ? 'bg-[#307c97]' : ''}
                  >
                    {value}%
                  </Button>
                ))}
                <Input
                  type="number"
                  value={slippage}
                  onChange={(e) => setSlippage(parseFloat(e.target.value))}
                  className="w-20 bg-[#080b18] border-[#2f4f53]"
                />
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
