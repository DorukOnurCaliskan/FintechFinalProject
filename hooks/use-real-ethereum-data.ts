"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { realEthereumService, type RealEthereumWalletData } from "@/lib/real-ethereum-service"

export function useRealEthereumData(address: string | null, chainId?: string) {
  const [walletData, setWalletData] = useState<RealEthereumWalletData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const currentAddressRef = useRef<string | null>(null)
  const isLoadingRef = useRef(false)

  const loadRealWalletData = useCallback(
    async (forceRefresh = false) => {
      if (!address) {
        setWalletData(null)
        setError(null)
        return
      }

      // Prevent multiple simultaneous loads
      if (isLoadingRef.current && !forceRefresh && currentAddressRef.current === address) {
        console.log("Real Ethereum data loading already in progress, skipping")
        return
      }

      const needsReload = forceRefresh || currentAddressRef.current !== address

      if (!needsReload && walletData) {
        console.log("Real Ethereum data already loaded for this address, skipping")
        return
      }

      currentAddressRef.current = address
      isLoadingRef.current = true
      setIsLoading(true)
      setError(null)

      try {
        console.log(`🚀 Loading REAL Ethereum data for: ${address}`)

        // Load real wallet data
        const data = await realEthereumService.getRealWalletData(address, chainId)

        setWalletData(data)
        setError(null)

        console.log("✅ REAL Ethereum data loaded successfully:", data)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load real Ethereum data"
        console.error("❌ Real Ethereum data loading failed:", err)
        setError(errorMessage)
      } finally {
        setIsLoading(false)
        isLoadingRef.current = false
      }
    },
    [address, chainId, walletData],
  )

  // Load data when address changes
  useEffect(() => {
    loadRealWalletData()
  }, [address, chainId])

  const refreshData = useCallback(() => {
    console.log("🔄 Refreshing REAL Ethereum data...")
    loadRealWalletData(true)
  }, [loadRealWalletData])

  return {
    walletData,
    isLoading,
    error,
    refreshData,
  }
}
