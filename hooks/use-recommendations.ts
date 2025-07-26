"use client"

import { useState, useEffect } from "react"
import { blockchainSimulator, type WalletData } from "@/lib/blockchain-simulator"

export function useRecommendations(walletData: WalletData | null, walletType: "metamask" | "phantom" | null) {
  const [recommendations, setRecommendations] = useState<
    Array<{
      symbol: string
      name: string
      price: number
      change24h: number
      marketCap: string
      reason: string
      confidence: number
      riskLevel: string
      category: string
      metrics: {
        volatility: number
        liquidity: number
        correlation: number
      }
    }>
  >([])

  useEffect(() => {
    if (walletData && walletType) {
      const recs = blockchainSimulator.generateRecommendations(walletData, walletType)
      setRecommendations(recs)
    }
  }, [walletData, walletType])

  return recommendations
}
