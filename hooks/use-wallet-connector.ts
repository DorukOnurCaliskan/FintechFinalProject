"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { walletConnector } from "@/lib/wallet-connector"

export function useWalletConnector() {
  const [availableWallets, setAvailableWallets] = useState(walletConnector.getAvailableWallets())
  const [isConnecting, setIsConnecting] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [connectedWallet, setConnectedWallet] = useState<{
    address: string
    type: "metamask" | "phantom"
    chainId?: string
  } | null>(null)

  const connectionListenerSetup = useRef(false)
  const isConnectingRef = useRef(false)

  // Set up wallet event listeners once
  useEffect(() => {
    if (!connectionListenerSetup.current) {
      connectionListenerSetup.current = true

      // Listen for connection changes
      walletConnector.onConnectionChange((address, type) => {
        console.log("Connection change event:", { address, type })

        if (address && type) {
          // Update connected wallet state immediately
          setConnectedWallet((prev) => {
            const newWallet = {
              address,
              type: type as "metamask" | "phantom",
              chainId: prev?.chainId,
            }
            console.log("Setting connected wallet:", newWallet)
            return newWallet
          })
        } else {
          // Disconnection
          console.log("Wallet disconnected")
          setConnectedWallet(null)
        }
      })

      // Check for wallet installations periodically
      const checkInterval = setInterval(() => {
        const newWallets = walletConnector.getAvailableWallets()
        setAvailableWallets((prev) => {
          if (JSON.stringify(prev) !== JSON.stringify(newWallets)) {
            return newWallets
          }
          return prev
        })
      }, 5000)

      return () => {
        clearInterval(checkInterval)
        connectionListenerSetup.current = false
      }
    }
  }, [])

  const connectWallet = useCallback(async (type: "metamask" | "phantom") => {
    // Prevent multiple simultaneous connections
    if (isConnectingRef.current) {
      console.log("Connection already in progress, ignoring")
      return
    }

    isConnectingRef.current = true
    setIsConnecting(true)
    setConnectionError(null)

    try {
      console.log(`🔌 Connecting to ${type} wallet...`)

      const result = await walletConnector.connectWallet(type)

      console.log(`✅ ${type} wallet connected:`, result)

      // Set connected wallet immediately
      const newWallet = {
        address: result.address,
        type,
        chainId: result.chainId,
      }

      setConnectedWallet(newWallet)
      console.log("Wallet connection successful:", newWallet)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to connect wallet"
      console.error(`❌ ${type} connection failed:`, errorMessage)
      setConnectionError(errorMessage)
    } finally {
      setIsConnecting(false)
      isConnectingRef.current = false
    }
  }, [])

  const disconnectWallet = useCallback(async () => {
    if (!connectedWallet || isConnectingRef.current) {
      return
    }

    try {
      console.log(`🔌 Disconnecting ${connectedWallet.type} wallet...`)
      await walletConnector.disconnectWallet(connectedWallet.type)
      setConnectedWallet(null)
      console.log("✅ Wallet disconnected")
    } catch (error) {
      console.error("Failed to disconnect wallet:", error)
    }
  }, [connectedWallet])

  return {
    availableWallets,
    connectedWallet,
    isConnecting,
    connectionError,
    connectWallet,
    disconnectWallet,
  }
}
