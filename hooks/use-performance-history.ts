"use client"

import { useState, useEffect } from "react"
import { blockchainSimulator, type WalletData } from "@/lib/blockchain-simulator"

export function usePerformanceHistory(walletData: WalletData | null) {
  const [performanceData, setPerformanceData] = useState<Array<{ date: string; value: number }>>([])

  useEffect(() => {
    if (walletData) {
      const history = blockchainSimulator.generatePerformanceHistory(walletData)
      setPerformanceData(history)
    }
  }, [walletData])

  return performanceData
}
