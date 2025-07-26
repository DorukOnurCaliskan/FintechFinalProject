"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { realSolanaService, type RealSolanaWalletData } from "@/lib/real-solana-service"

export function useRealSolanaData(address: string | null) {
  const [walletData, setWalletData] = useState<RealSolanaWalletData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rpcStatus, setRpcStatus] = useState<{ working: string[]; failed: string[] } | null>(null)

  const currentAddressRef = useRef<string | null>(null)
  const isLoadingRef = useRef(false)

  const loadRealWalletData = useCallback(
    async (forceRefresh = false) => {
      if (!address) {
        setWalletData(null)
        setError(null)
        setRpcStatus(null)
        return
      }

      // Prevent multiple simultaneous loads
      if (isLoadingRef.current && !forceRefresh && currentAddressRef.current === address) {
        console.log("Real data loading already in progress, skipping")
        return
      }

      const needsReload = forceRefresh || currentAddressRef.current !== address

      if (!needsReload && walletData) {
        console.log("Real data already loaded for this address, skipping")
        return
      }

      currentAddressRef.current = address
      isLoadingRef.current = true
      setIsLoading(true)
      setError(null)

      try {
        console.log(`🚀 Loading REAL Solana data for: ${address}`)

        // Load real wallet data
        const data = await realSolanaService.getRealWalletData(address)

        // Get connection status
        const status = realSolanaService.getConnectionStatus()
        setRpcStatus(status)

        setWalletData(data)
        setError(null)

        console.log("✅ REAL Solana data loaded successfully:", data)
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load real Solana data"
        console.error("❌ Real Solana data loading failed:", err)
        setError(errorMessage)

        // Set RPC status even on error
        const status = realSolanaService.getConnectionStatus()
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
    loadRealWalletData()
  }, [address])

  const refreshData = useCallback(() => {
    console.log("🔄 Refreshing REAL Solana data...")
    loadRealWalletData(true)
  }, [loadRealWalletData])

  return {
    walletData,
    isLoading,
    error,
    rpcStatus,
    refreshData,
  }
}
