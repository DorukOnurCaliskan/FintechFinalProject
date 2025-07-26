"use client"

import type { Token, WalletData } from "./blockchain-simulator"

export interface PortfolioMetrics {
  expectedReturn: number
  volatility: number
  sharpeRatio: number
  beta: number
  alpha: number
  maxDrawdown: number
  var95: number // Value at Risk 95%
  correlation: number[][]
  weights: number[]
}

export interface TokenAnalytics {
  symbol: string
  expectedReturn: number
  volatility: number
  sharpeRatio: number
  beta: number
  correlation: number
  momentum: number
  rsi: number
  meanReversion: number
}

export interface RecommendationScore {
  symbol: string
  name: string
  score: number
  reasoning: string[]
  metrics: {
    expectedReturn: number
    volatility: number
    correlation: number
    sharpeRatio: number
    diversificationBenefit: number
    riskAdjustedReturn: number
  }
  allocation: {
    suggested: number
    min: number
    max: number
  }
  price?: number
  change24h?: number
  marketCap?: string
  riskLevel?: string
  category?: string
  confidence?: number
}

class PortfolioAnalyzer {
  private riskFreeRate = 0.02 // 2% risk-free rate
  private marketReturn = 0.1 // 10% market return

  // Generate historical price data for analysis
  generatePriceHistory(token: Token, days = 252): number[] {
    const prices = []
    let currentPrice = token.price

    for (let i = 0; i < days; i++) {
      // Simulate realistic price movements with mean reversion
      const randomShock = (Math.random() - 0.5) * 0.04 // ±2% daily volatility
      const meanReversion = (token.price - currentPrice) * 0.001 // Mean reversion factor
      const trend = 0.0003 // Slight upward trend

      const dailyReturn = randomShock + meanReversion + trend
      currentPrice = currentPrice * (1 + dailyReturn)
      prices.push(currentPrice)
    }

    return prices.reverse() // Most recent first
  }

  // Calculate daily returns from price history
  calculateReturns(prices: number[]): number[] {
    const returns = []
    for (let i = 1; i < prices.length; i++) {
      returns.push((prices[i] - prices[i - 1]) / prices[i - 1])
    }
    return returns
  }

  // Calculate expected return (mean of daily returns annualized)
  calculateExpectedReturn(returns: number[]): number {
    const meanReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length
    return meanReturn * 252 // Annualized
  }

  // Calculate volatility (standard deviation of returns annualized)
  calculateVolatility(returns: number[]): number {
    const mean = returns.reduce((sum, r) => sum + r, 0) / returns.length
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) / (returns.length - 1)
    return Math.sqrt(variance * 252) // Annualized
  }

  // Calculate Sharpe ratio
  calculateSharpeRatio(expectedReturn: number, volatility: number): number {
    return (expectedReturn - this.riskFreeRate) / volatility
  }

  // Calculate beta (correlation with market)
  calculateBeta(returns: number[], marketReturns: number[]): number {
    const n = Math.min(returns.length, marketReturns.length)
    const assetReturns = returns.slice(0, n)
    const mktReturns = marketReturns.slice(0, n)

    const assetMean = assetReturns.reduce((sum, r) => sum + r, 0) / n
    const marketMean = mktReturns.reduce((sum, r) => sum + r, 0) / n

    let covariance = 0
    let marketVariance = 0

    for (let i = 0; i < n; i++) {
      covariance += (assetReturns[i] - assetMean) * (mktReturns[i] - marketMean)
      marketVariance += Math.pow(mktReturns[i] - marketMean, 2)
    }

    return covariance / marketVariance
  }

  // Calculate correlation between two return series
  calculateCorrelation(returns1: number[], returns2: number[]): number {
    const n = Math.min(returns1.length, returns2.length)
    const r1 = returns1.slice(0, n)
    const r2 = returns2.slice(0, n)

    const mean1 = r1.reduce((sum, r) => sum + r, 0) / n
    const mean2 = r2.reduce((sum, r) => sum + r, 0) / n

    let numerator = 0
    let sum1Sq = 0
    let sum2Sq = 0

    for (let i = 0; i < n; i++) {
      const diff1 = r1[i] - mean1
      const diff2 = r2[i] - mean2
      numerator += diff1 * diff2
      sum1Sq += diff1 * diff1
      sum2Sq += diff2 * diff2
    }

    return numerator / Math.sqrt(sum1Sq * sum2Sq)
  }

  // Calculate RSI (Relative Strength Index)
  calculateRSI(prices: number[], period = 14): number {
    if (prices.length < period + 1) return 50 // Neutral RSI

    const gains = []
    const losses = []

    for (let i = 1; i <= period; i++) {
      const change = prices[i] - prices[i - 1]
      gains.push(change > 0 ? change : 0)
      losses.push(change < 0 ? -change : 0)
    }

    const avgGain = gains.reduce((sum, g) => sum + g, 0) / period
    const avgLoss = losses.reduce((sum, l) => sum + l, 0) / period

    if (avgLoss === 0) return 100

    const rs = avgGain / avgLoss
    return 100 - 100 / (1 + rs)
  }

  // Analyze individual token (async for parallel processing)
  async analyzeTokenAsync(token: Token, marketReturns: number[]): Promise<TokenAnalytics> {
    return new Promise((resolve) => {
      // Use setTimeout to make this async and allow parallel processing
      setTimeout(() => {
        try {
          const prices = this.generatePriceHistory(token)
          const returns = this.calculateReturns(prices)

          const expectedReturn = this.calculateExpectedReturn(returns)
          const volatility = this.calculateVolatility(returns)
          const sharpeRatio = this.calculateSharpeRatio(expectedReturn, volatility)
          const beta = this.calculateBeta(returns, marketReturns)
          const rsi = this.calculateRSI(prices)

          // Calculate momentum (12-month return)
          const momentum =
            (prices[0] - prices[Math.min(252, prices.length - 1)]) / prices[Math.min(252, prices.length - 1)]

          // Mean reversion indicator
          const currentPrice = prices[0]
          const avgPrice = prices.slice(0, 50).reduce((sum, p) => sum + p, 0) / 50
          const meanReversion = (avgPrice - currentPrice) / currentPrice

          resolve({
            symbol: token.symbol,
            expectedReturn,
            volatility,
            sharpeRatio,
            beta,
            correlation: 0, // Will be calculated relative to portfolio
            momentum,
            rsi,
            meanReversion,
          })
        } catch (error) {
          console.error(`Error analyzing token ${token.symbol}:`, error)
          // Return default analytics on error
          resolve({
            symbol: token.symbol,
            expectedReturn: 0.05,
            volatility: 0.3,
            sharpeRatio: 0.1,
            beta: 1,
            correlation: 0,
            momentum: 0,
            rsi: 50,
            meanReversion: 0,
          })
        }
      }, Math.random() * 100) // Random delay to simulate real API calls
    })
  }

  // Analyze entire portfolio with parallel processing
  async analyzePortfolioAsync(walletData: WalletData): Promise<PortfolioMetrics> {
    const marketReturns = this.generateMarketReturns()

    // Analyze all tokens in parallel
    const tokenAnalyticsPromises = walletData.tokens.map((token) => this.analyzeTokenAsync(token, marketReturns))
    const tokenAnalytics = await Promise.all(tokenAnalyticsPromises)

    // Calculate portfolio weights
    const totalValue = walletData.totalValue
    const weights = walletData.tokens.map((token) => (token.balance * token.price) / totalValue)

    // Portfolio expected return (weighted average)
    const expectedReturn = tokenAnalytics.reduce((sum, analytics, i) => sum + analytics.expectedReturn * weights[i], 0)

    // Portfolio volatility (considering correlations)
    const correlationMatrix = await this.buildCorrelationMatrixAsync(walletData.tokens, marketReturns)
    const portfolioVariance = this.calculatePortfolioVariance(weights, tokenAnalytics, correlationMatrix)
    const volatility = Math.sqrt(portfolioVariance)

    const sharpeRatio = this.calculateSharpeRatio(expectedReturn, volatility)

    // Portfolio beta (weighted average of individual betas)
    const beta = tokenAnalytics.reduce((sum, analytics, i) => sum + analytics.beta * weights[i], 0)

    // Alpha calculation
    const alpha = expectedReturn - (this.riskFreeRate + beta * (this.marketReturn - this.riskFreeRate))

    // Value at Risk (95% confidence)
    const var95 = (totalValue * (expectedReturn - 1.645 * volatility)) / 252 // Daily VaR

    return {
      expectedReturn,
      volatility,
      sharpeRatio,
      beta,
      alpha,
      maxDrawdown: this.calculateMaxDrawdown(walletData),
      var95,
      correlation: correlationMatrix,
      weights,
    }
  }

  private generateMarketReturns(): number[] {
    const returns = []
    for (let i = 0; i < 252; i++) {
      // Simulate market returns with realistic characteristics
      const randomShock = (Math.random() - 0.5) * 0.03
      const trend = 0.0004
      returns.push(randomShock + trend)
    }
    return returns
  }

  private async buildCorrelationMatrixAsync(tokens: Token[], marketReturns: number[]): Promise<number[][]> {
    const n = tokens.length
    const matrix = Array(n)
      .fill(null)
      .map(() => Array(n).fill(0))

    // Generate all price histories in parallel
    const allPricesPromises = tokens.map(
      (token) =>
        new Promise<number[]>((resolve) => {
          setTimeout(() => {
            resolve(this.generatePriceHistory(token))
          }, Math.random() * 50)
        }),
    )

    const allPrices = await Promise.all(allPricesPromises)
    const allReturns = allPrices.map((prices) => this.calculateReturns(prices))

    // Calculate correlations
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) {
          matrix[i][j] = 1
        } else {
          matrix[i][j] = this.calculateCorrelation(allReturns[i], allReturns[j])
        }
      }
    }

    return matrix
  }

  private calculatePortfolioVariance(weights: number[], analytics: TokenAnalytics[], correlations: number[][]): number {
    let variance = 0
    const n = weights.length

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        variance += weights[i] * weights[j] * analytics[i].volatility * analytics[j].volatility * correlations[i][j]
      }
    }

    return variance
  }

  private calculateMaxDrawdown(walletData: WalletData): number {
    // Simulate portfolio value over time
    const values = []
    let currentValue = walletData.totalValue

    for (let i = 0; i < 252; i++) {
      const dailyReturn = (Math.random() - 0.5) * 0.04 + 0.0003
      currentValue *= 1 + dailyReturn
      values.push(currentValue)
    }

    let maxDrawdown = 0
    let peak = values[0]

    for (const value of values) {
      if (value > peak) {
        peak = value
      }
      const drawdown = (peak - value) / peak
      maxDrawdown = Math.max(maxDrawdown, drawdown)
    }

    return maxDrawdown
  }

  // Generate sophisticated recommendations with parallel processing
  async generateRecommendationsAsync(
    walletData: WalletData,
    availableTokens: Token[],
    portfolioMetrics: PortfolioMetrics,
  ): Promise<RecommendationScore[]> {
    const marketReturns = this.generateMarketReturns()

    // Analyze all available tokens in parallel
    const analysisPromises = availableTokens.map(async (token) => {
      try {
        const analytics = await this.analyzeTokenAsync(token, marketReturns)

        // Calculate correlation with existing portfolio in parallel
        const portfolioCorrelationPromise = this.calculatePortfolioCorrelationAsync(
          token,
          walletData.tokens,
          marketReturns,
        )

        const portfolioCorrelation = await portfolioCorrelationPromise

        // Diversification benefit (lower correlation = higher benefit)
        const diversificationBenefit = Math.max(0, 1 - Math.abs(portfolioCorrelation))

        // Risk-adjusted return improvement
        const riskAdjustedReturn =
          analytics.sharpeRatio > portfolioMetrics.sharpeRatio
            ? (analytics.sharpeRatio - portfolioMetrics.sharpeRatio) * 10
            : 0

        // Calculate overall score
        const score = this.calculateRecommendationScore(analytics, portfolioMetrics, diversificationBenefit)

        const reasoning = this.generateReasoning(analytics, portfolioMetrics, diversificationBenefit, token)

        // Determine risk level and category
        const riskLevel = this.calculateRiskLevel(token.symbol)
        const category = this.getTokenCategory(token.symbol)

        return {
          symbol: token.symbol,
          name: token.name,
          price: token.price || 0,
          change24h: token.change24h || 0,
          marketCap: token.marketCap || "N/A",
          riskLevel,
          category,
          score,
          reasoning,
          confidence: Math.round(Math.min(95, Math.max(50, score))),
          metrics: {
            expectedReturn: analytics.expectedReturn,
            volatility: analytics.volatility,
            correlation: portfolioCorrelation,
            sharpeRatio: analytics.sharpeRatio,
            diversificationBenefit,
            riskAdjustedReturn,
          },
          allocation: {
            suggested: this.calculateOptimalAllocation(analytics, portfolioMetrics),
            min: 0.02,
            max: 0.25,
          },
        }
      } catch (error) {
        console.error(`Error analyzing token ${token.symbol}:`, error)
        return null
      }
    })

    // Wait for all analyses to complete
    const results = await Promise.all(analysisPromises)

    // Filter out failed analyses and sort by score
    const validRecommendations = results
      .filter((rec): rec is RecommendationScore => rec !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)

    return validRecommendations
  }

  private async calculatePortfolioCorrelationAsync(
    newToken: Token,
    existingTokens: Token[],
    marketReturns: number[],
  ): Promise<number> {
    const newTokenPricesPromise = new Promise<number[]>((resolve) => {
      setTimeout(() => {
        resolve(this.generatePriceHistory(newToken))
      }, Math.random() * 50)
    })

    const existingTokenPricesPromises = existingTokens.map(
      (token) =>
        new Promise<number[]>((resolve) => {
          setTimeout(() => {
            resolve(this.generatePriceHistory(token))
          }, Math.random() * 50)
        }),
    )

    const [newTokenPrices, ...existingTokenPrices] = await Promise.all([
      newTokenPricesPromise,
      ...existingTokenPricesPromises,
    ])

    const newTokenReturns = this.calculateReturns(newTokenPrices)
    const existingTokenReturns = existingTokenPrices.map((prices) => this.calculateReturns(prices))

    let totalCorrelation = 0
    let count = 0

    for (const tokenReturns of existingTokenReturns) {
      const correlation = this.calculateCorrelation(newTokenReturns, tokenReturns)
      totalCorrelation += correlation
      count++
    }

    return count > 0 ? totalCorrelation / count : 0
  }

  private calculateRecommendationScore(
    tokenAnalytics: TokenAnalytics,
    portfolioMetrics: PortfolioMetrics,
    diversificationBenefit: number,
  ): number {
    let score = 0

    // Sharpe ratio improvement (30% weight)
    if (tokenAnalytics.sharpeRatio > portfolioMetrics.sharpeRatio) {
      score += (tokenAnalytics.sharpeRatio - portfolioMetrics.sharpeRatio) * 30
    }

    // Diversification benefit (25% weight)
    score += diversificationBenefit * 25

    // Expected return (20% weight)
    if (tokenAnalytics.expectedReturn > portfolioMetrics.expectedReturn) {
      score += (tokenAnalytics.expectedReturn - portfolioMetrics.expectedReturn) * 20
    }

    // Volatility consideration (15% weight) - prefer moderate volatility
    const optimalVolatility = 0.3 // 30% annual volatility
    const volatilityScore = Math.max(0, 1 - Math.abs(tokenAnalytics.volatility - optimalVolatility) / optimalVolatility)
    score += volatilityScore * 15

    // Momentum (10% weight)
    score += Math.max(0, tokenAnalytics.momentum) * 10

    return Math.min(100, Math.max(0, score))
  }

  private generateReasoning(
    analytics: TokenAnalytics,
    portfolioMetrics: PortfolioMetrics,
    diversificationBenefit: number,
    token: Token,
  ): string[] {
    const reasons = []

    if (analytics.sharpeRatio > portfolioMetrics.sharpeRatio) {
      reasons.push(
        `Superior risk-adjusted returns (Sharpe: ${analytics.sharpeRatio.toFixed(2)} vs portfolio: ${portfolioMetrics.sharpeRatio.toFixed(2)})`,
      )
    }

    if (diversificationBenefit > 0.3) {
      reasons.push(`Low correlation with existing holdings provides diversification benefits`)
    }

    if (analytics.expectedReturn > portfolioMetrics.expectedReturn) {
      reasons.push(
        `Higher expected return (${(analytics.expectedReturn * 100).toFixed(1)}% vs ${(portfolioMetrics.expectedReturn * 100).toFixed(1)}%)`,
      )
    }

    if (analytics.volatility < portfolioMetrics.volatility) {
      reasons.push(`Lower volatility could reduce portfolio risk`)
    }

    if (analytics.momentum > 0.1) {
      reasons.push(`Strong momentum indicates positive price trend`)
    }

    if (analytics.rsi < 30) {
      reasons.push(`Oversold conditions suggest potential upside`)
    } else if (analytics.rsi > 70) {
      reasons.push(`Overbought conditions - consider timing entry`)
    }

    return reasons.length > 0
      ? reasons
      : [`Complements your ${token.symbol.includes("USD") ? "stablecoin" : "crypto"} allocation strategy`]
  }

  private calculateOptimalAllocation(analytics: TokenAnalytics, portfolioMetrics: PortfolioMetrics): number {
    // Simple optimization based on Sharpe ratio improvement
    const sharpeImprovement = Math.max(0, analytics.sharpeRatio - portfolioMetrics.sharpeRatio)
    const baseAllocation = 0.05 // 5% base
    const maxAdditional = 0.15 // Up to 15% additional

    return Math.min(0.25, baseAllocation + sharpeImprovement * maxAdditional)
  }

  calculateRiskLevel(symbol: string): string {
    const lowRisk = ["USDC", "USDT", "ETH", "BTC", "WBTC", "SOL"]
    const mediumRisk = ["UNI", "LINK", "AAVE", "MATIC", "RAY", "ORCA"]
    const highRisk = ["DOGE", "SHIB", "WIF", "BONK", "JUP", "PYTH"]

    if (lowRisk.includes(symbol)) return "Low"
    if (mediumRisk.includes(symbol)) return "Medium"
    if (highRisk.includes(symbol)) return "High"
    return "Medium"
  }

  getTokenCategory(symbol: string): string {
    const layer1 = ["BTC", "ETH", "SOL"]
    const defi = ["UNI", "AAVE", "CRV", "MKR", "RAY", "ORCA", "JUP"]
    const infrastructure = ["LINK", "MATIC", "PYTH", "JTO"]
    const stablecoin = ["USDC", "USDT"]
    const memecoin = ["DOGE", "SHIB", "WIF", "BONK"]

    if (layer1.includes(symbol)) return "Layer 1"
    if (defi.includes(symbol)) return "DeFi"
    if (infrastructure.includes(symbol)) return "Infrastructure"
    if (stablecoin.includes(symbol)) return "Stablecoin"
    if (memecoin.includes(symbol)) return "Memecoin"
    return "Other"
  }
}

function generateAvailableTokens(walletData: WalletData) {
  const isEthereum = walletData.address.startsWith("0x")
  const ownedSymbols = walletData.tokens.map((t) => t.symbol)

  const ethereumTokens = [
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
    {
      symbol: "MATIC",
      name: "Polygon",
      address: "0x7d1afa7b718fb893db30a3abc0cfc608aacfebb0",
      basePrice: 0.67,
      decimals: 18,
    },
    {
      symbol: "CRV",
      name: "Curve DAO",
      address: "0xd533a949740bb3306d119cc777fa900ba034cd52",
      basePrice: 0.45,
      decimals: 18,
    },
    {
      symbol: "MKR",
      name: "Maker",
      address: "0x9f8f72aa9304c8b593d555f12ef6589cc3a579a2",
      basePrice: 1250,
      decimals: 18,
    },
  ]

  const solanaTokens = [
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
    {
      symbol: "JTO",
      name: "Jito",
      address: "jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL",
      basePrice: 2.34,
      decimals: 9,
    },
    {
      symbol: "WIF",
      name: "dogwifhat",
      address: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
      basePrice: 1.85,
      decimals: 6,
    },
    {
      symbol: "BONK",
      name: "Bonk",
      address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
      basePrice: 0.000025,
      decimals: 5,
    },
  ]

  const availableTokens = isEthereum ? ethereumTokens : solanaTokens

  return availableTokens
    .filter((token) => !ownedSymbols.includes(token.symbol))
    .map((token) => ({
      symbol: token.symbol,
      name: token.name,
      address: token.address,
      price: token.basePrice * (1 + (Math.random() - 0.5) * 0.1), // Add price volatility
      balance: 0,
      change24h: (Math.random() - 0.5) * 20,
      marketCap: `${(Math.random() * 10 + 1).toFixed(1)}B`,
      decimals: token.decimals,
    }))
}

export const portfolioAnalyzer = new PortfolioAnalyzer()
