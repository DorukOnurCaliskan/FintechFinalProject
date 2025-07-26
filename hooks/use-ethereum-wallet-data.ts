"use client"

import { useState, useEffect, useCallback } from "react"
import { blockchainSimulator, type WalletData } from "@/lib/blockchain-simulator"
import { walletConnector } from "@/lib/wallet-connector"

export function useEthereumWalletData(address: string | null, chainId?: string) {
  const [walletData, setWalletData] = useState<WalletData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ethBalance, setEthBalance] = useState<number>(0)

  const loadWalletData = useCallback(async () => {
    if (!address) return

    setIsLoading(true)
    setError(null)

    try {
      console.log("Loading Ethereum wallet data...")

      // Get ETH balance
      const balance = await walletConnector.getEthBalance(address)
      setEthBalance(balance)

      // Generate wallet data using simulator (enhanced with real balance)
      const data = blockchainSimulator.generateWalletData(address, "metamask")

      // Update ETH token with real balance
      const ethToken = data.tokens.find((t) => t.symbol === "ETH")
      if (ethToken) {
        ethToken.balance = balance
      }

      // Recalculate total value
      data.totalValue = data.tokens.reduce((sum, token) => sum + token.balance * token.price, 0)

      setWalletData(data)
      console.log("Ethereum wallet data loaded successfully")
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load Ethereum wallet data"
      setError(errorMessage)
      console.error("Ethereum wallet data loading failed:", err)
    } finally {
      setIsLoading(false)
    }
  }, [address, chainId])

  useEffect(() => {
    if (address) {
      loadWalletData()
    } else {
      setWalletData(null)
      setError(null)
      setEthBalance(0)
    }
  }, [address, loadWalletData])

  const refreshData = useCallback(() => {
    loadWalletData()
  }, [loadWalletData])

  return {
    walletData,
    isLoading,
    error,
    ethBalance,
    refreshData,
  }
}
