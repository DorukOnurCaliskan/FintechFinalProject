"use client"

import { Connection, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js"
import { TOKEN_PROGRAM_ID } from "@solana/spl-token"

export interface RealSolanaToken {
  mint: string
  symbol: string
  name: string
  balance: number
  decimals: number
  price: number
  change24h: number
  marketCap: string
  logoURI?: string
  uiAmount: number
}

export interface RealSolanaTransaction {
  signature: string
  slot: number
  blockTime: number
  type: string
  amount: number
  fee: number
  status: "success" | "failed"
  programId?: string
}

export interface RealSolanaWalletData {
  address: string
  solBalance: number
  tokens: RealSolanaToken[]
  transactions: RealSolanaTransaction[]
  totalValue: number
  change24h: number
  changePercent24h: number
}

class RealSolanaService {
  private connections: Connection[] = []
  private workingConnection: Connection | null = null
  private tokenPrices: Map<string, any> = new Map()
  private tokenMetadata: Map<string, any> = new Map()

  private readonly RPC_ENDPOINTS = [
    "https://api.mainnet-beta.solana.com",
    "https://solana-api.projectserum.com",
    "https://rpc.ankr.com/solana",
    "https://api.metaplex.solana.com",
    "https://solana-mainnet.rpc.extrnode.com",
  ]

  constructor() {
    this.connections = this.RPC_ENDPOINTS.map((endpoint) => new Connection(endpoint, "confirmed"))
  }

  // Test connections and find working one
  async findWorkingConnection(): Promise<Connection> {
    if (this.workingConnection) {
      return this.workingConnection
    }

    console.log("🔍 Testing Solana RPC connections...")

    for (const connection of this.connections) {
      try {
        const version = await Promise.race([
          connection.getVersion(),
          new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 5000)),
        ])

        if (version) {
          console.log(`✅ Working connection found: ${connection.rpcEndpoint}`)
          this.workingConnection = connection
          return connection
        }
      } catch (error) {
        console.warn(`❌ Connection failed: ${connection.rpcEndpoint}`)
      }
    }

    throw new Error("No working Solana RPC connections available")
  }

  // Get real SOL balance
  async getRealSolBalance(address: string): Promise<number> {
    try {
      const connection = await this.findWorkingConnection()
      const publicKey = new PublicKey(address)

      console.log(`📊 Fetching real SOL balance for: ${address}`)

      const balance = await connection.getBalance(publicKey)
      const solBalance = balance / LAMPORTS_PER_SOL

      console.log(`✅ Real SOL balance: ${solBalance} SOL`)
      return solBalance
    } catch (error) {
      console.error("Failed to get real SOL balance:", error)
      throw error
    }
  }

  // Get real token accounts
  async getRealTokenAccounts(address: string): Promise<RealSolanaToken[]> {
    try {
      const connection = await this.findWorkingConnection()
      const publicKey = new PublicKey(address)

      console.log(`🪙 Fetching real token accounts for: ${address}`)

      const tokenAccounts = await connection.getParsedTokenAccountsByOwner(publicKey, {
        programId: TOKEN_PROGRAM_ID,
      })

      console.log(`Found ${tokenAccounts.value.length} token accounts`)

      const tokens: RealSolanaToken[] = []

      for (const tokenAccount of tokenAccounts.value) {
        try {
          const accountData = tokenAccount.account.data.parsed.info
          const mint = accountData.mint
          const balance = accountData.tokenAmount.uiAmount || 0
          const decimals = accountData.tokenAmount.decimals

          if (balance > 0) {
            // Get token metadata
            const metadata = await this.getTokenMetadata(mint)

            // Get token price
            const price = await this.getTokenPrice(metadata.symbol || "UNKNOWN")

            tokens.push({
              mint,
              symbol: metadata.symbol || "UNKNOWN",
              name: metadata.name || "Unknown Token",
              balance,
              decimals,
              price,
              change24h: metadata.change24h || 0,
              marketCap: metadata.marketCap || "Unknown",
              logoURI: metadata.logoURI,
              uiAmount: balance,
            })
          }
        } catch (error) {
          console.warn(`Failed to process token account:`, error)
        }
      }

      console.log(`✅ Processed ${tokens.length} real tokens`)
      return tokens
    } catch (error) {
      console.error("Failed to get real token accounts:", error)
      return []
    }
  }

  // Get real transaction history
  async getRealTransactions(address: string): Promise<RealSolanaTransaction[]> {
    try {
      const connection = await this.findWorkingConnection()
      const publicKey = new PublicKey(address)

      console.log(`📜 Fetching real transactions for: ${address}`)

      const signatures = await connection.getSignaturesForAddress(publicKey, { limit: 20 })

      console.log(`Found ${signatures.length} transaction signatures`)

      const transactions: RealSolanaTransaction[] = []

      // Process first 10 transactions to avoid timeout
      for (const sigInfo of signatures.slice(0, 10)) {
        try {
          const tx = await connection.getParsedTransaction(sigInfo.signature, {
            maxSupportedTransactionVersion: 0,
          })

          if (tx) {
            transactions.push({
              signature: sigInfo.signature,
              slot: sigInfo.slot || 0,
              blockTime: sigInfo.blockTime || 0,
              type: this.determineTransactionType(tx),
              amount: this.extractTransactionAmount(tx),
              fee: (tx.meta?.fee || 0) / LAMPORTS_PER_SOL,
              status: tx.meta?.err ? "failed" : "success",
              programId: this.extractProgramId(tx),
            })
          }
        } catch (error) {
          console.warn(`Failed to fetch transaction ${sigInfo.signature}:`, error)
        }
      }

      console.log(`✅ Processed ${transactions.length} real transactions`)
      return transactions
    } catch (error) {
      console.error("Failed to get real transactions:", error)
      return []
    }
  }

  // Get token metadata from Jupiter API
  async getTokenMetadata(mint: string): Promise<any> {
    if (this.tokenMetadata.has(mint)) {
      return this.tokenMetadata.get(mint)
    }

    try {
      // Try Jupiter token list first
      if (this.tokenMetadata.size === 0) {
        await this.loadJupiterTokenList()
      }

      if (this.tokenMetadata.has(mint)) {
        return this.tokenMetadata.get(mint)
      }

      // Fallback metadata
      return {
        symbol: "UNKNOWN",
        name: "Unknown Token",
        decimals: 9,
        logoURI: null,
      }
    } catch (error) {
      console.warn(`Failed to get metadata for ${mint}:`, error)
      return {
        symbol: "UNKNOWN",
        name: "Unknown Token",
        decimals: 9,
        logoURI: null,
      }
    }
  }

  // Load Jupiter token list
  async loadJupiterTokenList(): Promise<void> {
    try {
      console.log("📋 Loading Jupiter token list...")

      const response = await fetch("https://token.jup.ag/strict")
      const tokens = await response.json()

      for (const token of tokens) {
        this.tokenMetadata.set(token.address, {
          symbol: token.symbol,
          name: token.name,
          decimals: token.decimals,
          logoURI: token.logoURI,
        })
      }

      console.log(`✅ Loaded ${tokens.length} token metadata entries`)
    } catch (error) {
      console.warn("Failed to load Jupiter token list:", error)
    }
  }

  // Get real token prices from CoinGecko
  async getTokenPrice(symbol: string): Promise<number> {
    if (this.tokenPrices.has(symbol)) {
      return this.tokenPrices.get(symbol).price
    }

    try {
      // Map common symbols to CoinGecko IDs
      const symbolMap: { [key: string]: string } = {
        SOL: "solana",
        USDC: "usd-coin",
        USDT: "tether",
        RAY: "raydium",
        ORCA: "orca",
        JUP: "jupiter-exchange-solana",
        PYTH: "pyth-network",
      }

      const coinId = symbolMap[symbol.toUpperCase()]

      if (coinId) {
        const response = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd&include_24hr_change=true`,
        )
        const data = await response.json()

        if (data[coinId]) {
          const priceData = {
            price: data[coinId].usd,
            change24h: data[coinId].usd_24h_change || 0,
          }

          this.tokenPrices.set(symbol, priceData)
          return priceData.price
        }
      }

      // Fallback price
      return 0
    } catch (error) {
      console.warn(`Failed to get price for ${symbol}:`, error)
      return 0
    }
  }

  // Determine transaction type from parsed transaction
  private determineTransactionType(tx: any): string {
    try {
      const instructions = tx.transaction.message.instructions || []

      for (const instruction of instructions) {
        const programId = instruction.programId?.toString()

        if (programId === "11111111111111111111111111111111") {
          return "SOL Transfer"
        } else if (programId === "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA") {
          return "Token Transfer"
        } else if (programId?.includes("Swap") || instruction.parsed?.type === "swap") {
          return "Swap"
        } else if (programId?.includes("Stake")) {
          return "Stake"
        }
      }

      return "Unknown"
    } catch (error) {
      return "Unknown"
    }
  }

  // Extract transaction amount
  private extractTransactionAmount(tx: any): number {
    try {
      const preBalances = tx.meta?.preBalances || []
      const postBalances = tx.meta?.postBalances || []

      if (preBalances.length > 0 && postBalances.length > 0) {
        const balanceChange = Math.abs(postBalances[0] - preBalances[0])
        return balanceChange / LAMPORTS_PER_SOL
      }

      return 0
    } catch (error) {
      return 0
    }
  }

  // Extract program ID
  private extractProgramId(tx: any): string {
    try {
      const instructions = tx.transaction.message.instructions || []
      if (instructions.length > 0) {
        return instructions[0].programId?.toString() || "Unknown"
      }
      return "Unknown"
    } catch (error) {
      return "Unknown"
    }
  }

  // Main method to get real wallet data
  async getRealWalletData(address: string): Promise<RealSolanaWalletData> {
    console.log(`🚀 Fetching REAL Solana data for wallet: ${address}`)

    try {
      // Validate address
      new PublicKey(address)
    } catch (error) {
      throw new Error("Invalid Solana wallet address")
    }

    try {
      // Load token metadata first
      await this.loadJupiterTokenList()

      // Fetch all data in parallel
      const [solBalance, tokens, transactions] = await Promise.allSettled([
        this.getRealSolBalance(address),
        this.getRealTokenAccounts(address),
        this.getRealTransactions(address),
      ])

      // Extract results with fallbacks
      const realSolBalance = solBalance.status === "fulfilled" ? solBalance.value : 0
      const realTokens = tokens.status === "fulfilled" ? tokens.value : []
      const realTransactions = transactions.status === "fulfilled" ? transactions.value : []

      // Get SOL price
      const solPrice = await this.getTokenPrice("SOL")
      const solChange24h = this.tokenPrices.get("SOL")?.change24h || 0

      // Add SOL as first token
      const allTokens: RealSolanaToken[] = [
        {
          mint: "So11111111111111111111111111111111111111112",
          symbol: "SOL",
          name: "Solana",
          balance: realSolBalance,
          decimals: 9,
          price: solPrice,
          change24h: solChange24h,
          marketCap: "58.7B",
          uiAmount: realSolBalance,
        },
        ...realTokens,
      ]

      // Calculate real portfolio value
      const totalValue = allTokens.reduce((sum, token) => {
        return sum + token.balance * token.price
      }, 0)

      // Calculate 24h change (simplified)
      const change24h = allTokens.reduce((sum, token) => {
        const tokenValue = token.balance * token.price
        const change = (tokenValue * token.change24h) / 100
        return sum + change
      }, 0)

      const changePercent24h = totalValue > 0 ? (change24h / (totalValue - change24h)) * 100 : 0

      const result: RealSolanaWalletData = {
        address,
        solBalance: realSolBalance,
        tokens: allTokens,
        transactions: realTransactions,
        totalValue,
        change24h,
        changePercent24h,
      }

      console.log(`✅ REAL Solana wallet data loaded:`, {
        address,
        solBalance: realSolBalance,
        tokenCount: allTokens.length,
        transactionCount: realTransactions.length,
        totalValue: totalValue.toFixed(2),
      })

      return result
    } catch (error) {
      console.error("❌ Failed to fetch real Solana data:", error)
      throw new Error(`Failed to load real wallet data: ${error instanceof Error ? error.message : "Unknown error"}`)
    }
  }

  // Get connection status
  getConnectionStatus(): { working: string[]; failed: string[] } {
    const working = this.workingConnection ? [this.workingConnection.rpcEndpoint] : []
    const failed = this.RPC_ENDPOINTS.filter(
      (endpoint) => !this.workingConnection || endpoint !== this.workingConnection.rpcEndpoint,
    )

    return { working, failed }
  }
}

export const realSolanaService = new RealSolanaService()
