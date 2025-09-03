'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'

export function DisclaimerModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [agreed, setAgreed] = useState(false)

  useEffect(() => {
    // Show disclaimer on first load
    const hasSeenDisclaimer = localStorage.getItem('doubledigit_disclaimer_accepted')
    if (!hasSeenDisclaimer) {
      setIsOpen(true)
    }
  }, [])

  const handleAccept = () => {
    if (agreed) {
      localStorage.setItem('doubledigit_disclaimer_accepted', 'true')
      setIsOpen(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="bg-[#1c253d] border-[#2f4f53] text-white max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-white">
            Disclaimer
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 text-sm text-[#b2b9d2] leading-relaxed">
          <p>
            This website-hosted user interface (this "Interface") is an open source
            frontend software portal to the DoubleDigit protocol, a decentralized
            and community-driven collection of blockchain-enabled smart
            contracts and tools (the "DoubleDigit Protocol"). This Interface and the
            DoubleDigit Protocol are made available for educational and testing purposes only.
          </p>

          <p>
            THIS INTERFACE AND THE DOUBLEDIGIT PROTOCOL ARE PROVIDED "AS IS", AT
            YOUR OWN RISK, AND WITHOUT WARRANTIES OF ANY KIND. DoubleDigit
            does not provide, own, or control any real cryptocurrency
            transactions. This is a demonstration platform with simulated trading
            functionality. By using or accessing this Interface, you agree that no developer or
            entity involved in creating, deploying or maintaining this Interface will be liable for any claims or damages
            whatsoever associated with your use, inability to use, or your
            interaction with other users of this Interface.
          </p>

          <p>
            <strong>IMPORTANT:</strong> This platform uses test data and simulated transactions only.
            No real cryptocurrency transactions are executed. Price data is fetched from public APIs
            for demonstration purposes. Do not attempt to send real funds or connect production wallets
            to this interface.
          </p>

          <p>
            By using or accessing this Interface, you acknowledge that this is a demonstration
            platform for educational purposes and that all transactions are simulated. You also
            acknowledge that cryptocurrency trading involves substantial risk and you should never
            trade with funds you cannot afford to lose.
          </p>
        </div>

        <div className="flex items-center space-x-2 mt-6">
          <Checkbox
            id="agree-terms"
            checked={agreed}
            onCheckedChange={(checked) => setAgreed(checked as boolean)}
            className="border-[#828da4] data-[state=checked]:bg-[#307c97] data-[state=checked]:border-[#307c97]"
          />
          <label
            htmlFor="agree-terms"
            className="text-sm text-[#b2b9d2] cursor-pointer"
          >
            I understand this is a demo platform with simulated transactions
          </label>
        </div>

        <DialogFooter className="mt-6">
          <Button
            onClick={handleAccept}
            disabled={!agreed}
            className="w-full bg-gradient-to-r from-[#307c97] to-[#3d6576] hover:from-[#3d6576] hover:to-[#307c97] text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Enter DoubleDigit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
