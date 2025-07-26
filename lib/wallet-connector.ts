"use client"

import { solanaService } from "./solana-service"

// Simplified wallet connector focused on connection only
export interface WalletProvider {
  isInstalled: boolean
  connect: () => Promise<string>
  disconnect: () => Promise<void>
  onAccountsChanged: (callback: (accounts: string[]) => void) => void
  onChainChanged: (callback: (chainId: string) => void) => void
}

// MetaMask Web3 Integration
class MetaMaskConnector implements WalletProvider {
  private ethereum: any

  constructor() {
    this.ethereum = typeof window !== "undefined" ? (window as any).ethereum : null
  }

  get isInstalled(): boolean {
    return !!(this.ethereum && this.ethereum.isMetaMask)
  }

  async connect(): Promise<string> {
    if (!this.isInstalled) {
      throw new Error("MetaMask is not installed. Please install MetaMask extension.")
    }

    try {
      const accounts = await this.ethereum.request({
        method: "eth_requestAccounts",
      })

      if (accounts.length === 0) {
        throw new Error("No accounts found. Please unlock MetaMask.")
      }

      return accounts[0]
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error("User rejected the connection request")
      } else if (error.code === -32002) {
        throw new Error("Connection request already pending. Please check MetaMask.")
      }
      throw new Error(`Failed to connect: ${error.message}`)
    }
  }

  async disconnect(): Promise<void> {
    console.log("To disconnect, please use MetaMask extension directly")
  }

  onAccountsChanged(callback: (accounts: string[]) => void): void {
    if (this.ethereum) {
      this.ethereum.on("accountsChanged", callback)
    }
  }

  onChainChanged(callback: (chainId: string) => void): void {
    if (this.ethereum) {
      this.ethereum.on("chainChanged", callback)
    }
  }

  async getChainId(): Promise<string> {
    if (!this.ethereum) throw new Error("MetaMask not available")
    return await this.ethereum.request({ method: "eth_chainId" })
  }

  async getBalance(address: string): Promise<number> {
    if (!this.ethereum) throw new Error("MetaMask not available")

    try {
      const balance = await this.ethereum.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      })
      return Number.parseInt(balance, 16) / Math.pow(10, 18)
    } catch (error) {
      console.error("Failed to get ETH balance:", error)
      return 0
    }
  }
}

// Phantom Solana Integration - Simplified
class PhantomConnector implements WalletProvider {
  private solana: any

  constructor() {
    this.solana = typeof window !== "undefined" ? (window as any).solana : null
  }

  get isInstalled(): boolean {
    return !!(this.solana && this.solana.isPhantom)
  }

  async connect(): Promise<string> {
    if (!this.isInstalled) {
      throw new Error("Phantom wallet is not installed. Please install Phantom extension.")
    }

    try {
      const response = await this.solana.connect()

      if (!response.publicKey) {
        throw new Error("Failed to get public key from Phantom")
      }

      return response.publicKey.toString()
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error("User rejected the connection request")
      }
      throw new Error(`Failed to connect: ${error.message}`)
    }
  }

  async disconnect(): Promise<void> {
    if (this.solana) {
      try {
        await this.solana.disconnect()
      } catch (error) {
        console.error("Failed to disconnect:", error)
      }
    }
  }

  onAccountsChanged(callback: (accounts: string[]) => void): void {
    if (this.solana) {
      this.solana.on("accountChanged", (publicKey: any) => {
        if (publicKey) {
          callback([publicKey.toString()])
        } else {
          callback([])
        }
      })
    }
  }

  onChainChanged(callback: (chainId: string) => void): void {
    // Solana doesn't have multiple chains
  }
}

export class WalletConnectorService {
  private metaMask = new MetaMaskConnector()
  private phantom = new PhantomConnector()
  private connectionListeners: ((address: string | null, type: string | null) => void)[] = []

  getAvailableWallets() {
    return {
      metamask: {
        name: "MetaMask",
        installed: this.metaMask.isInstalled,
        icon: "🦊",
        chains: ["Ethereum", "Polygon", "Arbitrum", "BSC"],
        downloadUrl: "https://metamask.io/download/",
      },
      phantom: {
        name: "Phantom",
        installed: this.phantom.isInstalled,
        icon: "👻",
        chains: ["Solana"],
        downloadUrl: "https://phantom.app/download",
      },
    }
  }

  async connectWallet(type: "metamask" | "phantom"): Promise<{
    address: string
    chainId?: string
  }> {
    const connector = type === "metamask" ? this.metaMask : this.phantom

    try {
      console.log(`Connecting to ${type} wallet...`)
      const address = await connector.connect()
      console.log(`Successfully connected to ${type}: ${address}`)

      // Set up event listeners
      connector.onAccountsChanged((accounts) => {
        if (accounts.length === 0) {
          this.notifyConnectionChange(null, null)
        } else {
          this.notifyConnectionChange(accounts[0], type)
        }
      })

      if (type === "metamask") {
        connector.onChainChanged((chainId) => {
          console.log("Chain changed to:", chainId)
        })
      }

      this.notifyConnectionChange(address, type)

      // Get chain ID for MetaMask
      let chainId: string | undefined
      if (type === "metamask") {
        try {
          chainId = await (this.metaMask as any).getChainId()
        } catch (error) {
          console.warn("Failed to get chain ID:", error)
        }
      }

      return { address, chainId }
    } catch (error) {
      console.error(`Failed to connect ${type} wallet:`, error)
      throw error
    }
  }

  async disconnectWallet(type: "metamask" | "phantom"): Promise<void> {
    const connector = type === "metamask" ? this.metaMask : this.phantom
    await connector.disconnect()
    this.notifyConnectionChange(null, null)
  }

  onConnectionChange(callback: (address: string | null, type: string | null) => void) {
    this.connectionListeners.push(callback)
  }

  private notifyConnectionChange(address: string | null, type: string | null) {
    this.connectionListeners.forEach((callback) => callback(address, type))
  }

  // Get ETH balance for MetaMask
  async getEthBalance(address: string): Promise<number> {
    return await (this.metaMask as any).getBalance(address)
  }

  // Get SOL balance using our service
  async getSolBalance(address: string): Promise<number> {
    return await solanaService.getSolBalance(address)
  }

  // Test Solana connectivity
  async testSolanaRPC() {
    return await solanaService.testRPCConnectivity()
  }

  // Network utilities for MetaMask
  async checkNetwork(): Promise<{ isCorrect: boolean; currentChain?: string; expectedChain: string }> {
    if (this.metaMask.isInstalled && (window as any).ethereum) {
      try {
        const chainId = await (this.metaMask as any).getChainId()
        return {
          isCorrect: chainId === "0x1",
          currentChain: chainId,
          expectedChain: "0x1",
        }
      } catch (error) {
        console.error("Failed to check network:", error)
      }
    }

    return {
      isCorrect: true,
      expectedChain: "0x1",
    }
  }

  async switchToMainnet(): Promise<void> {
    if (this.metaMask.isInstalled && (window as any).ethereum) {
      try {
        await (window as any).ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: "0x1" }],
        })
      } catch (error: any) {
        if (error.code === 4902) {
          throw new Error("Ethereum Mainnet not added to MetaMask")
        }
        throw error
      }
    }
  }
}

export const walletConnector = new WalletConnectorService()
