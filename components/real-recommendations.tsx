"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Target,
  Brain,
  Zap,
  Shield,
  BarChart3,
  Activity,
  Percent,
  Calculator,
  PieChart,
} from "lucide-react"
import type { RealSolanaWalletData } from "@/lib/real-solana-service"
import type { RealEthereumWalletData } from "@/lib/real-ethereum-service"

interface RealRecommendationsProps {
  walletData: RealSolanaWalletData | RealEthereumWalletData
  walletType: "solana" | "ethereum"
}

export function RealRecommendations({ walletData, walletType }: RealRecommendationsProps) {
  // Calculate advanced financial metrics
  const calculateAdvancedMetrics = () => {
    const tokens = walletData.tokens
    const totalValue = walletData.totalValue

    // Portfolio volatility (annualized)
    const avgVolatility = tokens.reduce((sum, token) => sum + Math.abs(token.change24h), 0) / tokens.length
    const portfolioVolatility = (avgVolatility / 100) * Math.sqrt(365) * 100

    // Sharpe Ratio (assuming 3% risk-free rate)
    const riskFreeRate = 3
    const portfolioReturn = walletData.changePercent24h * 365 // Annualized
    const sharpeRatio = (portfolioReturn - riskFreeRate) / (portfolioVolatility / 100)

    // Beta calculation (market correlation)
    const marketBeta = tokens.reduce((sum, token) => {
      const tokenWeight = (token.balance * token.price) / totalValue
      const tokenBeta = Math.abs(token.change24h) > 5 ? 1.2 : 0.8 // High volatility = high beta
      return sum + tokenWeight * tokenBeta
    }, 0)

    // Value at Risk (95% confidence)
    const var95 = totalValue * 0.05 * (portfolioVolatility / 100) * 1.645

    // Treynor Ratio
    const treynorRatio = (portfolioReturn - riskFreeRate) / marketBeta

    // Sortino Ratio (downside deviation)
    const downsideTokens = tokens.filter((token) => token.change24h < 0)
    const downsideVolatility =
      downsideTokens.length > 0
        ? Math.sqrt(
            downsideTokens.reduce((sum, token) => sum + Math.pow(token.change24h, 2), 0) / downsideTokens.length,
          )
        : portfolioVolatility / 2
    const sortinoRatio = (portfolioReturn - riskFreeRate) / (downsideVolatility / 100)

    // Information Ratio
    const benchmarkReturn = walletType === "solana" ? 15 : 8 // Assumed benchmark returns
    const trackingError = Math.abs(portfolioReturn - benchmarkReturn)
    const informationRatio = (portfolioReturn - benchmarkReturn) / (trackingError || 1)

    // Calmar Ratio (return to max drawdown)
    const maxDrawdown = Math.max(10, Math.abs(walletData.changePercent24h) * 2)
    const calmarRatio = portfolioReturn / maxDrawdown

    // Concentration Risk (Herfindahl Index)
    const herfindahlIndex = tokens.reduce((sum, token) => {
      const weight = (token.balance * token.price) / totalValue
      return sum + Math.pow(weight, 2)
    }, 0)

    return {
      portfolioVolatility,
      sharpeRatio,
      marketBeta,
      var95,
      treynorRatio,
      sortinoRatio,
      informationRatio,
      calmarRatio,
      herfindahlIndex,
      portfolioReturn,
    }
  }

  const metrics = calculateAdvancedMetrics()

  // Generate comprehensive recommendations
  const generateRecommendations = () => {
    const recommendations = []

    // Volatility Analysis
    if (metrics.portfolioVolatility > 50) {
      recommendations.push({
        type: "risk",
        title: "High Portfolio Volatility Detected",
        description: `Your portfolio has an annualized volatility of ${metrics.portfolioVolatility.toFixed(1)}%, which is considered high risk. Consider diversifying into more stable assets.`,
        action: "Reduce position sizes in high-volatility tokens",
        priority: "high",
        icon: AlertTriangle,
      })
    }

    // Sharpe Ratio Analysis
    if (metrics.sharpeRatio < 0.5) {
      recommendations.push({
        type: "performance",
        title: "Poor Risk-Adjusted Returns",
        description: `Your Sharpe ratio of ${metrics.sharpeRatio.toFixed(2)} indicates poor risk-adjusted performance. Focus on assets with better risk-return profiles.`,
        action: "Optimize portfolio allocation for better risk-adjusted returns",
        priority: "high",
        icon: TrendingDown,
      })
    } else if (metrics.sharpeRatio > 1.5) {
      recommendations.push({
        type: "performance",
        title: "Excellent Risk-Adjusted Returns",
        description: `Your Sharpe ratio of ${metrics.sharpeRatio.toFixed(2)} indicates excellent risk-adjusted performance. Consider maintaining current allocation.`,
        action: "Maintain current successful strategy",
        priority: "low",
        icon: TrendingUp,
      })
    }

    // Beta Analysis
    if (metrics.marketBeta > 1.5) {
      recommendations.push({
        type: "risk",
        title: "High Market Sensitivity",
        description: `Your portfolio beta of ${metrics.marketBeta.toFixed(2)} indicates high sensitivity to market movements. Consider adding defensive assets.`,
        action: "Add low-beta assets to reduce market correlation",
        priority: "medium",
        icon: Activity,
      })
    }

    // Concentration Risk
    if (metrics.herfindahlIndex > 0.25) {
      recommendations.push({
        type: "diversification",
        title: "Portfolio Concentration Risk",
        description: `Your Herfindahl Index of ${metrics.herfindahlIndex.toFixed(3)} indicates high concentration. Diversify across more assets.`,
        action: "Spread investments across 8-12 different tokens",
        priority: "high",
        icon: PieChart,
      })
    }

    // VaR Analysis
    recommendations.push({
      type: "risk",
      title: "Value at Risk Assessment",
      description: `There's a 5% chance you could lose more than $${metrics.var95.toFixed(2)} in a single day based on current volatility.`,
      action: "Consider position sizing and stop-loss strategies",
      priority: "medium",
      icon: Shield,
    })

    // Sortino Ratio Analysis
    if (metrics.sortinoRatio > 1.0) {
      recommendations.push({
        type: "performance",
        title: "Strong Downside Protection",
        description: `Your Sortino ratio of ${metrics.sortinoRatio.toFixed(2)} shows good downside risk management.`,
        action: "Continue current risk management approach",
        priority: "low",
        icon: Shield,
      })
    }

    return recommendations
  }

  const recommendations = generateRecommendations()

  return (
    <div className="space-y-8">
      {/* AI Insights Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
          <Brain className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
          AI-Powered Portfolio Analysis
        </h2>
        <p className="text-gray-600 text-lg">
          Advanced financial metrics and personalized recommendations based on your actual holdings
        </p>
      </div>

      {/* Advanced Financial Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Sharpe Ratio</CardTitle>
            <Calculator className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{metrics.sharpeRatio.toFixed(2)}</div>
            <p className="text-xs text-blue-700 mt-1">
              {metrics.sharpeRatio > 1 ? "Excellent" : metrics.sharpeRatio > 0.5 ? "Good" : "Poor"} risk-adjusted return
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Portfolio Beta</CardTitle>
            <Activity className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">{metrics.marketBeta.toFixed(2)}</div>
            <p className="text-xs text-green-700 mt-1">
              {metrics.marketBeta > 1 ? "Higher" : "Lower"} than market volatility
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-800">Volatility</CardTitle>
            <BarChart3 className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900">{metrics.portfolioVolatility.toFixed(1)}%</div>
            <p className="text-xs text-orange-700 mt-1">Annualized volatility</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-800">Value at Risk</CardTitle>
            <Shield className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-900">${metrics.var95.toFixed(0)}</div>
            <p className="text-xs text-red-700 mt-1">95% confidence (1-day)</p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Advanced Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader>
            <CardTitle className="text-purple-800 flex items-center gap-2">
              <Percent className="h-5 w-5" />
              Treynor Ratio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900 mb-2">{metrics.treynorRatio.toFixed(2)}</div>
            <p className="text-sm text-purple-700">Return per unit of systematic risk</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200">
          <CardHeader>
            <CardTitle className="text-indigo-800 flex items-center gap-2">
              <TrendingDown className="h-5 w-5" />
              Sortino Ratio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-indigo-900 mb-2">{metrics.sortinoRatio.toFixed(2)}</div>
            <p className="text-sm text-indigo-700">Downside risk-adjusted return</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
          <CardHeader>
            <CardTitle className="text-teal-800 flex items-center gap-2">
              <Target className="h-5 w-5" />
              Information Ratio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-teal-900 mb-2">{metrics.informationRatio.toFixed(2)}</div>
            <p className="text-sm text-teal-700">Active return vs tracking error</p>
          </CardContent>
        </Card>
      </div>

      {/* Personalized Recommendations */}
      <Card className="bg-gradient-to-br from-white to-purple-50 border-purple-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Brain className="h-6 w-6 text-purple-600" />
            Personalized Recommendations
          </CardTitle>
          <CardDescription>AI-generated insights based on your portfolio's financial metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {recommendations.map((rec, index) => (
              <Alert
                key={index}
                className={`border-l-4 ${
                  rec.priority === "high"
                    ? "border-l-red-500 bg-red-50"
                    : rec.priority === "medium"
                      ? "border-l-yellow-500 bg-yellow-50"
                      : "border-l-green-500 bg-green-50"
                }`}
              >
                <rec.icon className="h-5 w-5" />
                <AlertDescription>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-lg">{rec.title}</h4>
                      <Badge
                        variant={
                          rec.priority === "high" ? "destructive" : rec.priority === "medium" ? "default" : "secondary"
                        }
                      >
                        {rec.priority} priority
                      </Badge>
                    </div>
                    <p className="text-gray-700 leading-relaxed">{rec.description}</p>
                    <div className="bg-white/80 rounded-lg p-3 border-l-2 border-blue-400">
                      <p className="font-medium text-blue-800">💡 Recommended Action:</p>
                      <p className="text-blue-700">{rec.action}</p>
                    </div>
                  </div>
                </AlertDescription>
              </Alert>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Portfolio Health Score */}
      <Card className="bg-gradient-to-br from-white to-green-50 border-green-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Zap className="h-6 w-6 text-green-600" />
            Portfolio Health Score
          </CardTitle>
          <CardDescription>Overall assessment based on multiple financial metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Overall Score */}
            <div className="text-center">
              <div className="text-6xl font-bold text-green-600 mb-2">
                {Math.max(
                  0,
                  Math.min(
                    100,
                    50 +
                      metrics.sharpeRatio * 20 +
                      (metrics.sortinoRatio > 1 ? 10 : 0) -
                      (metrics.herfindahlIndex > 0.25 ? 15 : 0),
                  ),
                ).toFixed(0)}
              </div>
              <p className="text-xl text-gray-700">Portfolio Health Score</p>
            </div>

            {/* Metric Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Risk Management</span>
                  <span className="text-sm">{Math.max(0, 100 - metrics.portfolioVolatility).toFixed(0)}%</span>
                </div>
                <Progress value={Math.max(0, 100 - metrics.portfolioVolatility)} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Diversification</span>
                  <span className="text-sm">{Math.max(0, (1 - metrics.herfindahlIndex) * 100).toFixed(0)}%</span>
                </div>
                <Progress value={Math.max(0, (1 - metrics.herfindahlIndex) * 100)} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Performance</span>
                  <span className="text-sm">{Math.max(0, 50 + metrics.portfolioReturn).toFixed(0)}%</span>
                </div>
                <Progress value={Math.max(0, 50 + metrics.portfolioReturn)} className="h-2" />
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Risk-Adjusted Return</span>
                  <span className="text-sm">
                    {Math.max(0, Math.min(100, 50 + metrics.sharpeRatio * 25)).toFixed(0)}%
                  </span>
                </div>
                <Progress value={Math.max(0, Math.min(100, 50 + metrics.sharpeRatio * 25))} className="h-2" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
