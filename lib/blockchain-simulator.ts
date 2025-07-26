"use client"

// Simulate real blockchain data with dynamic updates
export interface Token {
  symbol: string
  name: string
  address: string
  balance: number
  price: number
  change24h: number
  marketCap: string
  decimals: number
}

export interface Transaction {
  id: string
  type: "swap" | "transfer_in" | "transfer_out" | "staking" | "liquidity" | "nft"
  from: string
  to: string
  fromAmount: number
  toAmount: number
  timestamp: string
  txHash: string
  category: string
  fee: number
  gasUsed?: number
  status: "confirmed" | "pending" | "failed"
}

export interface WalletData {
  address: string
  tokens: Token[]
  transactions: Transaction[]
  totalValue: number
  change24h: number
  changePercent24h: number
  createdAt: string
}

class BlockchainSimulator {
  private priceUpdateInterval: NodeJS.Timeout | null = null
  private subscribers: ((data: WalletData) => void)[] = []

  // Base token data for different chains
  private ethereumTokens = [
    {
      symbol: "ETH",
      name: "Ethereum",
      address: "0x0000000000000000000000000000000000000000",
      basePrice: 2100,
      decimals: 18,
    },
    {
      symbol: "USDC",
      name: "USD Coin",
      address: "0xa0b86a33e6776e681c6c5b8b8b8b8b8b8b8b8b8b",
      basePrice: 1,
      decimals: 6,
    },
    {
      symbol: "USDT",
      name: "Tether",
      address: "0xdac17f958d2ee523a2206206994597c13d831ec7",
      basePrice: 1,
      decimals: 6,
    },
    {
      symbol: "WBTC",
      name: "Wrapped Bitcoin",
      address: "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599",
      basePrice: 43000,
      decimals: 8,
    },
    {
      symbol: "UNI",
      name: "Uniswap",
      address: "0x1f9840a85d5af5bf1d1762f925bdaddc4201f984",
      basePrice: 8.5,
      decimals: 18,
    },
    {
      symbol: "LINK",
      name: "Chainlink",
      address: "0x514910771af9ca656af840dff83e8264ecf986ca",
      basePrice: 14.2,
      decimals: 18,
    },
    {
      symbol: "AAVE",
      name: "Aave",
      address: "0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9",
      basePrice: 89,
      decimals: 18,
    },
  ]

  private solanaTokens = [
    {
      symbol: "SOL",
      name: "Solana",
      address: "So11111111111111111111111111111111111111112",
      basePrice: 125,
      decimals: 9,
    },
    {
      symbol: "USDC",
      name: "USD Coin",
      address: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
      basePrice: 1,
      decimals: 6,
    },
    {
      symbol: "RAY",
      name: "Raydium",
      address: "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R",
      basePrice: 3.2,
      decimals: 6,
    },
    {
      symbol: "ORCA",
      name: "Orca",
      address: "orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE",
      basePrice: 2.8,
      decimals: 6,
    },
    {
      symbol: "JUP",
      name: "Jupiter",
      address: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
      basePrice: 0.85,
      decimals: 6,
    },
    {
      symbol: "PYTH",
      name: "Pyth Network",
      address: "HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3",
      basePrice: 0.42,
      decimals: 6,
    },
  ]

  generateWalletData(address: string, walletType: "metamask" | "phantom"): WalletData {
    const tokens = this.generateTokenBalances(walletType)
    const transactions = this.generateTransactions(address, tokens, walletType)
    const { totalValue, change24h, changePercent24h } = this.calculatePortfolioMetrics(tokens)

    return {
      address,
      tokens,
      transactions,
      totalValue,
      change24h,
      changePercent24h,
      createdAt: this.generateWalletAge(),
    }
  }

  private generateTokenBalances(walletType: "metamask" | "phantom"): Token[] {
    const baseTokens = walletType === "phantom" ? this.solanaTokens : this.ethereumTokens
    const numTokens = Math.floor(Math.random() * 4) + 3 // 3-6 tokens

    return baseTokens
      .sort(() => Math.random() - 0.5)
      .slice(0, numTokens)
      .map((token) => ({
        ...token,
        balance: this.generateRealisticBalance(token.symbol, token.basePrice),
        price: this.addPriceVolatility(token.basePrice),
        change24h: (Math.random() - 0.5) * 20, // -10% to +10%
        marketCap: this.generateMarketCap(token.basePrice),
      }))
  }

  private generateRealisticBalance(symbol: string, price: number): number {
    // Generate realistic balances based on token price
    if (symbol === "BTC" || symbol === "WBTC") return Math.random() * 2 + 0.1
    if (symbol === "ETH") return Math.random() * 20 + 1
    if (symbol === "SOL") return Math.random() * 200 + 10
    if (symbol === "USDC" || symbol === "USDT") return Math.random() * 10000 + 1000

    // For other tokens, balance inversely related to price
    const maxBalance = Math.max(1000 / price, 10)
    return Math.random() * maxBalance + 1
  }

  private addPriceVolatility(basePrice: number): number {
    // Add realistic price volatility (-5% to +5%)
    const volatility = (Math.random() - 0.5) * 0.1
    return basePrice * (1 + volatility)
  }

  private generateMarketCap(price: number): string {
    const marketCap = price * (Math.random() * 1000000000 + 100000000) // 100M to 1B+
    if (marketCap > 1000000000) return `${(marketCap / 1000000000).toFixed(1)}B`
    return `${(marketCap / 1000000).toFixed(0)}M`
  }

  private generateTransactions(address: string, tokens: Token[], walletType: "metamask" | "phantom"): Transaction[] {
    const transactions: Transaction[] = []
    const numTransactions = Math.floor(Math.random() * 50) + 20 // 20-70 transactions

    for (let i = 0; i < numTransactions; i++) {
      const transaction = this.generateSingleTransaction(address, tokens, walletType, i)
      transactions.push(transaction)
    }

    return transactions.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }

  private generateSingleTransaction(
    address: string,
    tokens: Token[],
    walletType: "metamask" | "phantom",
    index: number,
  ): Transaction {
    const types: Transaction["type"][] = ["swap", "transfer_in", "transfer_out", "staking", "liquidity"]
    const type = types[Math.floor(Math.random() * types.length)]
    const token = tokens[Math.floor(Math.random() * tokens.length)]

    const timestamp = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
    const txHash = walletType === "phantom" ? this.generateSolanaHash() : this.generateEthereumHash()

    return {
      id: `tx_${index}`,
      type,
      from: type === "transfer_in" ? "External" : token.symbol,
      to: type === "transfer_out" ? "External" : token.symbol,
      fromAmount: type === "transfer_in" ? 0 : Math.random() * token.balance,
      toAmount: type === "transfer_out" ? 0 : Math.random() * token.balance,
      timestamp,
      txHash,
      category: this.categorizeTransaction(type),
      fee: Math.random() * 50 + 1,
      gasUsed: walletType === "metamask" ? Math.floor(Math.random() * 200000 + 21000) : undefined,
      status: Math.random() > 0.05 ? "confirmed" : "pending",
    }
  }

  private categorizeTransaction(type: Transaction["type"]): string {
    switch (type) {
      case "swap":
        return "Trading"
      case "transfer_in":
      case "transfer_out":
        return "Transfer"
      case "staking":
      case "liquidity":
        return "DeFi"
      default:
        return "Other"
    }
  }

  private generateEthereumHash(): string {
    return "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("")
  }

  private generateSolanaHash(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    return Array.from({ length: 88 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
  }

  private generateWalletAge(): string {
    const daysAgo = Math.floor(Math.random() * 1000) + 30 // 30-1030 days ago
    return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString()
  }

  private calculatePortfolioMetrics(tokens: Token[]): {
    totalValue: number
    change24h: number
    changePercent24h: number
  } {
    const totalValue = tokens.reduce((sum, token) => sum + token.balance * token.price, 0)
    const yesterdayValue = tokens.reduce((sum, token) => {
      const yesterdayPrice = token.price / (1 + token.change24h / 100)
      return sum + token.balance * yesterdayPrice
    }, 0)

    const change24h = totalValue - yesterdayValue
    const changePercent24h = (change24h / yesterdayValue) * 100

    return { totalValue, change24h, changePercent24h }
  }

  // Real-time price updates
  startPriceUpdates(callback: (data: WalletData) => void, walletData: WalletData) {
    this.subscribers.push(callback)

    this.priceUpdateInterval = setInterval(() => {
      // Update token prices with realistic movements
      const updatedTokens = walletData.tokens.map((token) => ({
        ...token,
        price: this.updatePrice(token.price),
        change24h: this.updateChange24h(token.change24h),
      }))

      const metrics = this.calculatePortfolioMetrics(updatedTokens)

      const updatedData: WalletData = {
        ...walletData,
        tokens: updatedTokens,
        ...metrics,
      }

      this.subscribers.forEach((sub) => sub(updatedData))
    }, 5000) // Update every 5 seconds
  }

  private updatePrice(currentPrice: number): number {
    // Small random price movements (-0.5% to +0.5%)
    const change = (Math.random() - 0.5) * 0.01
    return currentPrice * (1 + change)
  }

  private updateChange24h(current24h: number): number {
    // Gradually evolve the 24h change
    const drift = (Math.random() - 0.5) * 0.2
    return Math.max(-50, Math.min(50, current24h + drift))
  }

  stopPriceUpdates() {
    if (this.priceUpdateInterval) {
      clearInterval(this.priceUpdateInterval)
      this.priceUpdateInterval = null
    }
    this.subscribers = []
  }

  // Generate performance history
  generatePerformanceHistory(walletData: WalletData): Array<{ date: string; value: number }> {
    const history = []
    const currentValue = walletData.totalValue

    for (let i = 30; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      const volatility = (Math.random() - 0.5) * 0.1 // ±5% daily volatility
      const trendFactor = Math.pow(1.002, 30 - i) // Slight upward trend
      const value = currentValue * trendFactor * (1 + volatility)

      history.push({
        date: date.toISOString().split("T")[0],
        value: Math.round(value),
      })
    }

    return history
  }

  // Calculate dynamic wallet health
  calculateWalletHealth(walletData: WalletData): {
    overallScore: number
    walletAge: number
    activityFrequency: number
    diversification: number
    riskExposure: number
    assetQuality: number
  } {
    const walletAge = Math.floor((Date.now() - new Date(walletData.createdAt).getTime()) / (1000 * 60 * 60 * 24))

    // Calculate diversification (higher is better)
    const diversification = Math.min(100, (walletData.tokens.length / 10) * 100)

    // Calculate activity frequency based on recent transactions
    const recentTransactions = walletData.transactions.filter(
      (tx) => new Date(tx.timestamp).getTime() > Date.now() - 30 * 24 * 60 * 60 * 1000,
    ).length
    const activityFrequency = Math.min(100, (recentTransactions / 30) * 100)

    // Calculate risk exposure (lower is better, so we invert it)
    const volatilitySum = walletData.tokens.reduce((sum, token) => sum + Math.abs(token.change24h), 0)
    const avgVolatility = volatilitySum / walletData.tokens.length
    const riskExposure = Math.min(100, avgVolatility * 5)

    // Asset quality based on market cap and stability
    const stablecoinRatio =
      walletData.tokens
        .filter((t) => t.symbol === "USDC" || t.symbol === "USDT")
        .reduce((sum, token) => sum + token.balance * token.price, 0) / walletData.totalValue
    const assetQuality = Math.min(100, 60 + stablecoinRatio * 40)

    // Overall score calculation
    const overallScore = Math.round(
      (walletAge / 365) * 20 + // Age factor (max 20 points)
        activityFrequency * 0.2 + // Activity factor (max 20 points)
        diversification * 0.25 + // Diversification factor (max 25 points)
        (100 - riskExposure) * 0.15 + // Risk factor (max 15 points)
        assetQuality * 0.2, // Asset quality factor (max 20 points)
    )

    return {
      overallScore: Math.min(100, overallScore),
      walletAge,
      activityFrequency: Math.round(activityFrequency),
      diversification: Math.round(diversification),
      riskExposure: Math.round(riskExposure),
      assetQuality: Math.round(assetQuality),
    }
  }

  // Generate dynamic recommendations
  generateRecommendations(
    walletData: WalletData,
    walletType: "metamask" | "phantom",
  ): Array<{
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
  }> {
    const allTokens = walletType === "phantom" ? this.solanaTokens : this.ethereumTokens
    const ownedSymbols = walletData.tokens.map((t) => t.symbol)
    const availableTokens = allTokens.filter((t) => !ownedSymbols.includes(t.symbol))

    return availableTokens.slice(0, 3).map((token) => {
      const hasDefiActivity = walletData.transactions.some((tx) => tx.category === "DeFi")
      const hasHighVolatility = walletData.tokens.some((t) => Math.abs(t.change24h) > 10)

      let reason = `Complements your ${walletType === "phantom" ? "Solana" : "Ethereum"} portfolio`
      let confidence = 60 + Math.random() * 25

      if (hasDefiActivity && (token.symbol === "AAVE" || token.symbol === "UNI" || token.symbol === "RAY")) {
        reason = `DeFi protocol aligns with your ${walletData.transactions.filter((tx) => tx.category === "DeFi").length} DeFi transactions`
        confidence += 15
      }

      if (!hasHighVolatility && (token.symbol === "USDC" || token.symbol === "USDT")) {
        reason = "Stablecoin recommended to reduce portfolio volatility"
        confidence += 10
      }

      return {
        symbol: token.symbol,
        name: token.name,
        price: this.addPriceVolatility(token.basePrice),
        change24h: (Math.random() - 0.5) * 15,
        marketCap: this.generateMarketCap(token.basePrice),
        reason,
        confidence: Math.round(Math.min(95, confidence)),
        riskLevel: this.calculateRiskLevel(token.symbol),
        category: this.getTokenCategory(token.symbol),
        metrics: {
          volatility: Math.round(Math.random() * 40 + 40),
          liquidity: Math.round(Math.random() * 30 + 70),
          correlation: Math.random() * 0.8 + 0.1,
        },
      }
    })
  }

  private calculateRiskLevel(symbol: string): string {
    const lowRisk = ["USDC", "USDT", "ETH", "BTC", "WBTC", "SOL"]
    const mediumRisk = ["UNI", "LINK", "AAVE", "MATIC"]

    if (lowRisk.includes(symbol)) return "Low"
    if (mediumRisk.includes(symbol)) return "Medium"
    return "High"
  }

  private getTokenCategory(symbol: string): string {
    const defi = ["UNI", "AAVE", "RAY", "ORCA", "JUP"]
    const infrastructure = ["LINK", "MATIC", "PYTH"]
    const stablecoin = ["USDC", "USDT"]

    if (defi.includes(symbol)) return "DeFi"
    if (infrastructure.includes(symbol)) return "Infrastructure"
    if (stablecoin.includes(symbol)) return "Stablecoin"
    return "Layer 1"
  }
}

export const blockchainSimulator = new BlockchainSimulator()
