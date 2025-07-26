"use client"

import { useState, useEffect } from "react"
import { portfolioAnalyzer, type PortfolioMetrics, type RecommendationScore } from "@/lib/portfolio-analytics"
import type { WalletData } from "@/lib/blockchain-simulator"

export function usePortfolioAnalytics(walletData: WalletData | null) {
  const [portfolioMetrics, setPortfolioMetrics] = useState<PortfolioMetrics | null>(null)
  const [recommendations, setRecommendations] = useState<RecommendationScore[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisProgress, setAnalysisProgress] = useState(0)

  useEffect(() => {
    if (walletData) {
      analyzePortfolio()
    }
  }, [walletData])

  const analyzePortfolio = async () => {
    if (!walletData) return

    setIsAnalyzing(true)
    setAnalysisProgress(0)

    try {
      // Step 1: Analyze portfolio (30% progress)
      setAnalysisProgress(10)
      const metrics = await portfolioAnalyzer.analyzePortfolioAsync(walletData)
      setPortfolioMetrics(metrics)
      setAnalysisProgress(30)

      // Step 2: Generate available tokens (40% progress)
      const availableTokens = generateAvailableTokens(walletData)
      setAnalysisProgress(40)

      // Step 3: Generate recommendations in parallel (100% progress)
      const recs = await portfolioAnalyzer.generateRecommendationsAsync(walletData, availableTokens, metrics)
      setRecommendations(recs)
      setAnalysisProgress(100)
    } catch (error) {
      console.error("Portfolio analysis failed:", error)
    } finally {
      setIsAnalyzing(false)
      setAnalysisProgress(0)
    }
  }

  return {
    portfolioMetrics,
    recommendations,
    isAnalyzing,
    analysisProgress,
    refreshAnalysis: analyzePortfolio,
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
