"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { blockchainSimulator, type WalletData } from "@/lib/blockchain-simulator"
import { realBlockchainFetcher } from "@/lib/real-blockchain-fetcher"

export function useWalletData(address: string | null, walletType: "metamask" | "phantom" | null, chainId?: string) {
  const [walletData, setWalletData] = useState<WalletData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isRealData, setIsRealData] = useState(false)
  const [fetchAttempts, setFetchAttempts] = useState(0)

  // Use refs to track current values and prevent infinite loops
  const currentAddressRef = useRef<string | null>(null)
  const currentWalletTypeRef = useRef<"metamask" | "phantom" | null>(null)
  const currentChainIdRef = useRef<string | undefined>(undefined)
  const isLoadingRef = useRef(false)

  const loadWalletData = useCallback(async (forceRefresh = false) => {
    if (!address || !walletType) return

    // Prevent multiple simultaneous loads
    if (isLoadingRef.current && !forceRefresh) return

    // Check if we need to reload (parameters changed)
    const needsReload =
      forceRefresh ||
      currentAddressRef.current !== address ||
      currentWalletTypeRef.current !== walletType ||
      currentChainIdRef.current !== chainId

    if (!needsReload) return

    // Update refs to current values
    currentAddressRef.current = address
    currentWalletTypeRef.current = walletType
    currentChainIdRef.current = chainId
    isLoadingRef.current = true

    setIsLoading(true)
    setError(null)

    try {
      let data: WalletData

      // Try to fetch real blockchain data first
      try {
        console.log(`Fetching real data for ${walletType} wallet: ${address}`)

        if (walletType === "metamask") {
          data = await realBlockchainFetcher.getEthereumWalletData(address, chainId || "0x1")
        } else {
          data = await realBlockchainFetcher.getSolanaWalletData(address)
        }

        setIsRealData(true)
        console.log("Successfully fetched real blockchain data!")
      } catch (realDataError) {
        console.warn("Failed to fetch real data, falling back to simulation:", realDataError)

        // Show the error to user but continue with simulation
        setError(
          `Unable to fetch live data: ${realDataError instanceof Error ? realDataError.message : "Network error"}. Showing simulated data instead.`,
        )

        // Fallback to simulated data
        await new Promise((resolve) => setTimeout(resolve, 1000))
        data = blockchainSimulator.generateWalletData(address, walletType)
        setIsRealData(false)
      }

      setWalletData(data)

      // Start real-time updates only for simulated data
      if (!isRealData) {
        blockchainSimulator.startPriceUpdates(setWalletData, data)
      }

      // Clear error if we successfully got data
      if (data) {
        setError(null)
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred"
      setError(`Failed to load wallet data: ${errorMessage}`)
      console.error("Wallet data loading failed:", err)
    } finally {
      setIsLoading(false)
      isLoadingRef.current = false
    }
  }, []) // Empty dependency array - we manage dependencies manually with refs

  // Effect to load data when parameters change
  useEffect(() => {
    loadWalletData()

    // Cleanup function
    return () => {
      blockchainSimulator.stopPriceUpdates()
    }
  }, [address, walletType, chainId]) // Only depend on the actual parameters

  // Refresh function that forces a reload
  const refreshData = useCallback(() => {
    setFetchAttempts((prev) => prev + 1)
    loadWalletData(true) // Force refresh
  }, [loadWalletData])

  return {
    walletData,
    isLoading,
    error,
    isRealData,
    fetchAttempts,
    refreshData,
  }
}
