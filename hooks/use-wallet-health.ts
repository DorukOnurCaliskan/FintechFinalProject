"use client"

import { useState, useEffect } from "react"
import { blockchainSimulator, type WalletData } from "@/lib/blockchain-simulator"

export function useWalletHealth(walletData: WalletData | null) {
  const [healthData, setHealthData] = useState<{
    overallScore: number
    walletAge: number
    activityFrequency: number
    diversification: number
    riskExposure: number
    assetQuality: number
  } | null>(null)

  useEffect(() => {
    if (walletData) {
      const health = blockchainSimulator.calculateWalletHealth(walletData)
      setHealthData(health)
    }
  }, [walletData])

  return healthData
}
