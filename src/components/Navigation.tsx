'use client'

import { Button } from '@/components/ui/button'

export function Navigation() {
  return (
    <nav className="bg-[#080b18] border-b border-[#1c253d] px-4 py-3">
      <div className="container mx-auto flex items-center justify-between">
        {/* Logo and Main Navigation */}
        <div className="flex items-center space-x-8">
          {/* DoubleDigit Logo */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-[#307c97] to-[#3d6576] rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">D</span>
            </div>
            <span className="text-white font-semibold text-lg">DoubleDigit</span>
          </div>

          {/* Navigation Menu */}
          <div className="hidden md:flex items-center space-x-6">
            <Button variant="ghost" className="text-[#828da4] hover:text-white hover:bg-[#1c253d]">
              Swap
            </Button>
            <Button variant="ghost" className="text-[#828da4] hover:text-white hover:bg-[#1c253d]">
              Liquidity
            </Button>
            <Button variant="ghost" className="text-[#828da4] hover:text-white hover:bg-[#1c253d]">
              Portfolio
            </Button>
            <Button variant="ghost" className="text-[#828da4] hover:text-white hover:bg-[#1c253d]">
              More
            </Button>
          </div>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center space-x-4">
          <Button variant="ghost" className="text-[#828da4] hover:text-white hover:bg-[#1c253d]">
            Rewards
          </Button>
          <Button className="bg-gradient-to-r from-[#307c97] to-[#3d6576] hover:from-[#3d6576] hover:to-[#307c97] text-white">
            Connect Wallet
          </Button>
        </div>
      </div>
    </nav>
  )
}
