"use client"

import { useState, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Wallet,
  TrendingUp,
  BarChart3,
  Target,
  Brain,
  Sparkles,
  Zap,
  Shield,
  Activity,
  RefreshCw,
  Loader2,
  AlertTriangle,
  ChevronRight,
  Star,
  Lock,
  Globe,
} from "lucide-react"
import { EnhancedPortfolioOverview } from "@/components/enhanced-portfolio-overview"
import { RealRecommendations } from "@/components/real-recommendations"
import { RealTransactionHistory } from "@/components/real-transaction-history"
import { AdvancedAnalytics } from "@/components/advanced-analytics"
import { useRealSolanaData } from "@/hooks/use-real-solana-data"
import { useRealEthereumData } from "@/hooks/use-real-ethereum-data"

export default function CryptoAnalyzer() {
  const [connectedWallet, setConnectedWallet] = useState<string | null>(null)
  const [walletType, setWalletType] = useState<"metamask" | "phantom" | null>(null)
  const [chainId, setChainId] = useState<string | undefined>(undefined)
  const [isConnecting, setIsConnecting] = useState(false)

  // Use REAL data hooks
  const realEthereumData = useRealEthereumData(walletType === "metamask" ? connectedWallet : null, chainId)
  const realSolanaData = useRealSolanaData(walletType === "phantom" ? connectedWallet : null)

  // Select the appropriate data based on wallet type
  const currentData = walletType === "phantom" ? realSolanaData : realEthereumData
  const isLoading = currentData.isLoading
  const error = currentData.error

  const connectMetaMask = async () => {
    setIsConnecting(true)
    try {
      if (typeof window.ethereum !== "undefined") {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" })
        const chainId = await window.ethereum.request({ method: "eth_chainId" })
        if (accounts.length > 0) {
          setConnectedWallet(accounts[0])
          setWalletType("metamask")
          setChainId(chainId)
        }
      } else {
        alert("MetaMask is not installed. Please install MetaMask to continue.")
      }
    } catch (error) {
      console.error("Failed to connect MetaMask:", error)
    } finally {
      setIsConnecting(false)
    }
  }

  const connectPhantom = async () => {
    setIsConnecting(true)
    try {
      if (typeof window.solana !== "undefined" && window.solana.isPhantom) {
        const response = await window.solana.connect()
        if (response.publicKey) {
          setConnectedWallet(response.publicKey.toString())
          setWalletType("phantom")
        }
      } else {
        alert("Phantom wallet is not installed. Please install Phantom to continue.")
      }
    } catch (error) {
      console.error("Failed to connect Phantom:", error)
    } finally {
      setIsConnecting(false)
    }
  }

  const handleDisconnect = useCallback(() => {
    setConnectedWallet(null)
    setWalletType(null)
    setChainId(undefined)
  }, [])

  const handleRefresh = useCallback(() => {
    if ("refreshData" in currentData) {
      currentData.refreshData()
    }
  }, [currentData])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="bg-white/90 backdrop-blur-md border-b border-white/20 sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    CryptoAnalyzer Pro
                  </h1>
                  <p className="text-sm text-gray-600">Professional Portfolio Intelligence</p>
                </div>
              </div>

              {connectedWallet && (
                <div className="flex items-center gap-3">
                  <Badge
                    variant="outline"
                    className={`${
                      walletType === "phantom"
                        ? "bg-purple-50 border-purple-300 text-purple-700"
                        : "bg-blue-50 border-blue-300 text-blue-700"
                    } px-3 py-1.5 text-sm font-medium`}
                  >
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                    {walletType === "phantom" ? "Solana" : "Ethereum"} Connected
                  </Badge>
                  <Button onClick={handleRefresh} variant="outline" size="sm" className="bg-white/80 hover:bg-white">
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Refresh
                  </Button>
                  <Button onClick={handleDisconnect} variant="outline" size="sm">
                    Disconnect
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {!connectedWallet ? (
            /* ENHANCED LANDING PAGE */
            <div className="space-y-16">
              {/* Hero Section */}
              <div className="text-center py-12">
                <div className="mb-8">
                  <div className="w-32 h-32 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl">
                    <Wallet className="h-16 w-16 text-white" />
                  </div>
                  <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
                    Professional Crypto Analytics
                  </h1>
                  <p className="text-xl md:text-2xl text-gray-700 mb-8 max-w-4xl mx-auto leading-relaxed">
                    Connect your wallet to unlock institutional-grade portfolio analysis, advanced risk metrics, and
                    AI-powered investment recommendations with real-time blockchain data.
                  </p>
                </div>

                {/* PROMINENT WALLET CONNECTION - FIXED BUTTONS */}
                <div className="max-w-3xl mx-auto mb-16">
                  <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/30 p-8 md:p-12">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">Connect Your Wallet</h2>
                    <p className="text-gray-600 mb-8 text-lg">
                      Choose your preferred wallet to get started with professional portfolio analysis
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* MetaMask Connection - FIXED BUTTON */}
                      <Card className="group hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 hover:border-blue-400">
                        <CardContent className="p-6 md:p-8 text-center">
                          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg">
                            <Shield className="h-10 w-10 text-white" />
                          </div>
                          <h3 className="text-xl font-bold text-gray-800 mb-3">MetaMask</h3>
                          <p className="text-gray-600 mb-6 text-sm md:text-base">
                            Connect your Ethereum wallet for comprehensive DeFi analysis
                          </p>
                          <Button
                            onClick={connectMetaMask}
                            disabled={isConnecting}
                            size="lg"
                            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 px-4 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300 h-12"
                          >
                            {isConnecting ? (
                              <div className="flex items-center justify-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Connecting...</span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-2">
                                <Shield className="h-4 w-4" />
                                <span>Connect MetaMask</span>
                                <ChevronRight className="h-4 w-4" />
                              </div>
                            )}
                          </Button>
                        </CardContent>
                      </Card>

                      {/* Phantom Connection - FIXED BUTTON */}
                      <Card className="group hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 hover:border-purple-400">
                        <CardContent className="p-6 md:p-8 text-center">
                          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg">
                            <Zap className="h-10 w-10 text-white" />
                          </div>
                          <h3 className="text-xl font-bold text-gray-800 mb-3">Phantom</h3>
                          <p className="text-gray-600 mb-6 text-sm md:text-base">
                            Connect your Solana wallet for lightning-fast analysis
                          </p>
                          <Button
                            onClick={connectPhantom}
                            disabled={isConnecting}
                            size="lg"
                            className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white py-3 px-4 text-base font-semibold shadow-lg hover:shadow-xl transition-all duration-300 h-12"
                          >
                            {isConnecting ? (
                              <div className="flex items-center justify-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Connecting...</span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center gap-2">
                                <Zap className="h-4 w-4" />
                                <span>Connect Phantom</span>
                                <ChevronRight className="h-4 w-4" />
                              </div>
                            )}
                          </Button>
                        </CardContent>
                      </Card>
                    </div>

                    <div className="mt-8 flex items-center justify-center gap-6 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        <span>Secure & Private</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        <span>Read-Only Access</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4" />
                        <span>No Fees</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Feature Highlights */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                  <Card className="bg-white/80 backdrop-blur-sm border-white/30 hover:shadow-2xl transition-all duration-300 group">
                    <CardContent className="p-8 text-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg">
                        <TrendingUp className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Real-Time Analytics</h3>
                      <p className="text-gray-600 leading-relaxed">
                        Live portfolio performance tracking with advanced financial metrics including Sharpe ratio,
                        volatility analysis, and risk-adjusted returns.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-white/80 backdrop-blur-sm border-white/30 hover:shadow-2xl transition-all duration-300 group">
                    <CardContent className="p-8 text-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg">
                        <Brain className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">AI-Powered Insights</h3>
                      <p className="text-gray-600 leading-relaxed">
                        Smart investment recommendations with comprehensive risk analysis, market correlation studies,
                        and portfolio optimization suggestions.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-white/80 backdrop-blur-sm border-white/30 hover:shadow-2xl transition-all duration-300 group">
                    <CardContent className="p-8 text-center">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform shadow-lg">
                        <Target className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-4">Risk Management</h3>
                      <p className="text-gray-600 leading-relaxed">
                        Professional risk metrics including VaR analysis, beta calculations, correlation matrices, and
                        modern portfolio theory implementation.
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Trust Indicators */}
                <div className="mt-16">
                  <div className="flex justify-center gap-4 flex-wrap">
                    <Badge
                      variant="outline"
                      className="bg-white/80 border-green-300 text-green-700 px-4 py-2 text-sm font-medium"
                    >
                      🔴 Live Market Data
                    </Badge>
                    <Badge
                      variant="outline"
                      className="bg-white/80 border-blue-300 text-blue-700 px-4 py-2 text-sm font-medium"
                    >
                      📊 Real Transactions
                    </Badge>
                    <Badge
                      variant="outline"
                      className="bg-white/80 border-purple-300 text-purple-700 px-4 py-2 text-sm font-medium"
                    >
                      🤖 AI Recommendations
                    </Badge>
                    <Badge
                      variant="outline"
                      className="bg-white/80 border-orange-300 text-orange-700 px-4 py-2 text-sm font-medium"
                    >
                      📈 Advanced Analytics
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* CONNECTED STATE - FULL DASHBOARD */
            <div className="space-y-8">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="relative mb-8">
                    <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl">
                      <Loader2 className="h-12 w-12 animate-spin text-white" />
                    </div>
                    <div className="absolute inset-0 w-24 h-24 animate-ping rounded-3xl bg-blue-400 opacity-20"></div>
                  </div>
                  <div className="text-center max-w-md">
                    <h3 className="text-3xl font-bold text-gray-900 mb-4">
                      Loading Real {walletType === "phantom" ? "Solana" : "Ethereum"} Data
                    </h3>
                    <p className="text-gray-600 mb-6 text-lg">
                      Fetching your actual blockchain data and performing advanced analysis...
                    </p>
                    <div className="flex justify-center gap-3 flex-wrap">
                      <Badge variant="outline" className="bg-white/80 animate-pulse">
                        🔗 Connecting to RPC
                      </Badge>
                      <Badge variant="outline" className="bg-white/80 animate-pulse delay-100">
                        💰 Fetching Balances
                      </Badge>
                      <Badge variant="outline" className="bg-white/80 animate-pulse delay-200">
                        📜 Loading Transactions
                      </Badge>
                      <Badge variant="outline" className="bg-white/80 animate-pulse delay-300">
                        🧠 Running AI Analysis
                      </Badge>
                    </div>
                  </div>
                </div>
              ) : error ? (
                <div className="text-center py-20">
                  <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-12 max-w-lg mx-auto border border-white/20">
                    <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                      <AlertTriangle className="h-10 w-10 text-white" />
                    </div>
                    <h3 className="text-3xl font-bold text-gray-900 mb-4">Unable to Load Data</h3>
                    <p className="text-gray-600 mb-8 leading-relaxed">{error}</p>
                    <Button
                      onClick={handleRefresh}
                      size="lg"
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      <RefreshCw className="h-5 w-5 mr-2" />
                      Try Again
                    </Button>
                  </div>
                </div>
              ) : (
                /* MAIN DASHBOARD - FIXED TABS ALIGNMENT */
                <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                  <Tabs defaultValue="portfolio" className="w-full">
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6">
                      <div className="flex justify-center">
                        <TabsList className="grid grid-cols-4 bg-white/90 backdrop-blur-sm rounded-2xl p-2 shadow-lg w-full max-w-4xl">
                          <TabsTrigger
                            value="portfolio"
                            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-blue-700 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 font-medium text-sm"
                          >
                            <BarChart3 className="h-4 w-4" />
                            <span className="hidden sm:inline">Portfolio</span>
                          </TabsTrigger>
                          <TabsTrigger
                            value="recommendations"
                            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-purple-700 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 font-medium text-sm"
                          >
                            <Target className="h-4 w-4" />
                            <span className="hidden sm:inline">AI Insights</span>
                          </TabsTrigger>
                          <TabsTrigger
                            value="analytics"
                            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-orange-700 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 font-medium text-sm"
                          >
                            <Brain className="h-4 w-4" />
                            <span className="hidden sm:inline">Analytics</span>
                          </TabsTrigger>
                          <TabsTrigger
                            value="transactions"
                            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-600 data-[state=active]:to-green-700 data-[state=active]:text-white data-[state=active]:shadow-lg transition-all duration-300 font-medium text-sm"
                          >
                            <Activity className="h-4 w-4" />
                            <span className="hidden sm:inline">History</span>
                          </TabsTrigger>
                        </TabsList>
                      </div>
                    </div>

                    <div className="p-6 md:p-8">
                      <TabsContent value="portfolio" className="mt-0">
                        {walletType === "phantom" && "walletData" in realSolanaData && realSolanaData.walletData ? (
                          <EnhancedPortfolioOverview
                            walletData={realSolanaData.walletData}
                            walletType="solana"
                            rpcStatus={realSolanaData.rpcStatus}
                          />
                        ) : walletType === "metamask" &&
                          "walletData" in realEthereumData &&
                          realEthereumData.walletData ? (
                          <EnhancedPortfolioOverview walletData={realEthereumData.walletData} walletType="ethereum" />
                        ) : (
                          <div className="text-center py-16">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                              <Loader2 className="h-8 w-8 animate-spin text-white" />
                            </div>
                            <p className="text-gray-600 text-lg">Loading portfolio data...</p>
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="recommendations" className="mt-0">
                        {walletType === "phantom" && "walletData" in realSolanaData && realSolanaData.walletData ? (
                          <RealRecommendations walletData={realSolanaData.walletData} walletType="solana" />
                        ) : walletType === "metamask" &&
                          "walletData" in realEthereumData &&
                          realEthereumData.walletData ? (
                          <RealRecommendations walletData={realEthereumData.walletData} walletType="ethereum" />
                        ) : (
                          <div className="text-center py-16">
                            <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                              <Target className="h-8 w-8 text-white" />
                            </div>
                            <p className="text-gray-600 text-lg">Generating AI recommendations...</p>
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="analytics" className="mt-0">
                        {walletType === "phantom" && "walletData" in realSolanaData && realSolanaData.walletData ? (
                          <AdvancedAnalytics walletData={realSolanaData.walletData} walletType="solana" />
                        ) : walletType === "metamask" &&
                          "walletData" in realEthereumData &&
                          realEthereumData.walletData ? (
                          <AdvancedAnalytics walletData={realEthereumData.walletData} walletType="ethereum" />
                        ) : (
                          <div className="text-center py-16">
                            <div className="w-16 h-16 bg-gradient-to-br from-orange-600 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                              <Brain className="h-8 w-8 text-white" />
                            </div>
                            <p className="text-gray-600 text-lg">Running advanced analytics...</p>
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="transactions" className="mt-0">
                        {walletType === "phantom" && "walletData" in realSolanaData && realSolanaData.walletData ? (
                          <RealTransactionHistory walletData={realSolanaData.walletData} walletType="solana" />
                        ) : walletType === "metamask" &&
                          "walletData" in realEthereumData &&
                          realEthereumData.walletData ? (
                          <RealTransactionHistory walletData={realEthereumData.walletData} walletType="ethereum" />
                        ) : (
                          <div className="text-center py-16">
                            <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
                              <Activity className="h-8 w-8 text-white" />
                            </div>
                            <p className="text-gray-600 text-lg">Loading transaction history...</p>
                          </div>
                        )}
                      </TabsContent>
                    </div>
                  </Tabs>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  )
}
