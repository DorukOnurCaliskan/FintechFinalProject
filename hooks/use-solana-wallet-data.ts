"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { solanaService, type SolanaWalletData } from "@/lib/solana-service"

export function useSolanaWalletData(address: string | null) {
  const [walletData, setWalletData] = useState<SolanaWalletData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rpcStatus, setRpcStatus] = useState<{ working: string[]; failed: string[] } | null>(null)

  const currentAddressRef = useRef<string | null>(null)
  const isLoadingRef = useRef(false)

  const loadWalletData = useCallback(
    async (forceRefresh = false) => {
      if (!address) {
        setWalletData(null)
        setError(null)
        setRpcStatus(null)
        return
      }

      // Prevent multiple simultaneous loads for the same address
      if (isLoadingRef.current && !forceRefresh && currentAddressRef.current === address) {
        console.log("Data loading already in progress, skipping")
        return
      }

      // Check if we need to reload
      const needsReload = forceRefresh || currentAddressRef.current !== address

      if (!needsReload && walletData) {
        console.log("Data already loaded for this address, skipping")
        return
      }

      currentAddressRef.current = address
      isLoadingRef.current = true
      setIsLoading(true)
      setError(null)

      try {
        console.log(`🚀 Loading Solana wallet data for: ${address}`)

        // Load wallet data with timeout
        const data = await Promise.race([
          solanaService.getWalletData(address),
          new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error("Wallet data loading timeout after 30 seconds")), 30000),
          ),
        ])

        // Get RPC status
        const status = solanaService.getRPCStatus()
        setRpcStatus(status)

        setWalletData(data)
        setError(null)

        console.log("✅ Solana wallet data loaded successfully")
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load Solana wallet data"
        console.error("❌ Solana wallet data loading failed:", err)
        setError(errorMessage)

        // Set RPC status even on error
        const status = solanaService.getRPCStatus()
        setRpcStatus(status)
      } finally {
        setIsLoading(false)
        isLoadingRef.current = false
      }
    },
    [address, walletData],
  )

  // Load data when address changes
  useEffect(() => {
    loadWalletData()
  }, [address]) // Only depend on address

  const refreshData = useCallback(() => {
    console.log("🔄 Refreshing Solana wallet data...")
    solanaService.resetRPCCache() // Reset RPC cache for fresh test
    loadWalletData(true) // Force refresh
  }, [loadWalletData])

  return {
    walletData,
    isLoading,
    error,
    rpcStatus,
    refreshData,
  }
}
