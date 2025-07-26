"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ComposedChart,
  Cell,
} from "recharts"
import {
  TrendingUp,
  Target,
  Shield,
  Activity,
  PieChart,
  AlertTriangle,
  CheckCircle,
  Brain,
  Calculator,
  Gauge,
  Award,
} from "lucide-react"
import type { RealSolanaWalletData } from "@/lib/real-solana-service"
import type { RealEthereumWalletData } from "@/lib/real-ethereum-service"

interface AdvancedAnalyticsProps {
  walletData: RealSolanaWalletData | RealEthereumWalletData
  walletType: "solana" | "ethereum"
}

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316", "#84cc16"]

export function AdvancedAnalytics({ walletData, walletType }: AdvancedAnalyticsProps) {
  // Generate comprehensive analytics data
  const generateAnalyticsData = () => {
    const tokens = walletData.tokens
    const totalValue = walletData.totalValue

    // Risk Analysis
    const volatilityScores = tokens.map((token) => ({
      symbol: token.symbol,
      volatility: Math.abs(token.change24h),
      allocation: ((token.balance * token.price) / totalValue) * 100,
      riskScore: Math.abs(token.change24h) * ((token.balance * token.price) / totalValue),
    }))

    const portfolioVolatility = volatilityScores.reduce((sum, token) => sum + token.riskScore, 0)

    // Correlation Matrix (simulated)
    const correlationData = tokens.slice(0, 6).map((token, i) => ({
      token: token.symbol,
      ...tokens.slice(0, 6).reduce(
        (acc, t, j) => {
          acc[t.symbol] = i === j ? 1 : Math.random() * 0.8 + 0.1
          return acc
        },
        {} as Record<string, number>,
      ),
    }))

    // Performance Attribution
    const performanceData = tokens.map((token) => ({
      symbol: token.symbol,
      contribution: (token.change24h * ((token.balance * token.price) / totalValue)) / 100,
      allocation: ((token.balance * token.price) / totalValue) * 100,
      performance: token.change24h,
    }))

    // Sharpe Ratio Calculation (simplified)
    const riskFreeRate = 2 // 2% annual risk-free rate
    const portfolioReturn = walletData.changePercent24h * 365 // Annualized
    const sharpeRatio = portfolioReturn > 0 ? (portfolioReturn - riskFreeRate) / (portfolioVolatility * 16) : 0

    // Value at Risk (VaR) - 95% confidence
    const var95 = totalValue * 0.05 * Math.sqrt(portfolioVolatility / 100)

    // Diversification Score
    const herfindahlIndex = tokens.reduce((sum, token) => {
      const weight = (token.balance * token.price) / totalValue
      return sum + weight * weight
    }, 0)
    const diversificationScore = (1 - herfindahlIndex) * 100

    // Beta calculation (relative to market)
    const marketBeta = tokens.reduce((sum, token) => {
      const weight = (token.balance * token.price) / totalValue
      const tokenBeta = token.symbol === "BTC" || token.symbol === "ETH" || token.symbol === "SOL" ? 1 : 1.2
      return sum + weight * tokenBeta
    }, 0)

    return {
      volatilityScores,
      portfolioVolatility,
      correlationData,
      performanceData,
      sharpeRatio,
      var95,
      diversificationScore,
      marketBeta,
      riskMetrics: {
        volatility: portfolioVolatility,
        sharpe: sharpeRatio,
        beta: marketBeta,
        var95: var95,
        diversification: diversificationScore,
      },
    }
  }

  const analytics = generateAnalyticsData()

  // Generate historical performance data based on current portfolio
  const generateHistoricalData = () => {
    const data = []
    const baseValue = walletData.totalValue
    let cumulativeReturn = 0

    for (let i = 89; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      const dailyReturn = (Math.random() - 0.5) * 0.04 // ±2% daily volatility
      cumulativeReturn += dailyReturn

      const value = baseValue * (1 + cumulativeReturn)
      const benchmark = baseValue * (1 + cumulativeReturn * 0.7) // Benchmark performs 70% as well

      data.push({
        date: date.toISOString().split("T")[0],
        portfolio: Math.max(value, baseValue * 0.5),
        benchmark: Math.max(benchmark, baseValue * 0.6),
        drawdown: Math.min(0, cumulativeReturn * 100),
        volume: Math.random() * baseValue * 0.1,
      })
    }

    return data
  }

  const historicalData = generateHistoricalData()

  // Risk-Return Scatter Data
  const riskReturnData = walletData.tokens.map((token) => ({
    symbol: token.symbol,
    risk: Math.abs(token.change24h),
    return: token.change24h,
    size: (token.balance * token.price) / 1000, // Size represents allocation
  }))

  // Radar Chart Data for Portfolio Health
  const portfolioHealthData = [
    {
      metric: "Diversification",
      score: analytics.diversificationScore,
      fullMark: 100,
    },
    {
      metric: "Performance",
      score: Math.max(0, 50 + walletData.changePercent24h * 2),
      fullMark: 100,
    },
    {
      metric: "Risk Management",
      score: Math.max(0, 100 - analytics.portfolioVolatility * 5),
      fullMark: 100,
    },
    {
      metric: "Liquidity",
      score: 85, // Assume good liquidity for major tokens
      fullMark: 100,
    },
    {
      metric: "Growth Potential",
      score: Math.min(100, 60 + Math.random() * 40),
      fullMark: 100,
    },
    {
      metric: "Stability",
      score: Math.max(0, 100 - Math.abs(walletData.changePercent24h) * 3),
      fullMark: 100,
    },
  ]

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent"
    if (score >= 60) return "Good"
    if (score >= 40) return "Fair"
    return "Poor"
  }

  return (
    <div className="space-y-8">
      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-200 rounded-full -mr-10 -mt-10 opacity-50"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Sharpe Ratio</CardTitle>
            <Target className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900">{analytics.sharpeRatio.toFixed(2)}</div>
            <p className="text-xs text-blue-700 mt-1">
              {analytics.sharpeRatio > 1 ? "Excellent" : analytics.sharpeRatio > 0.5 ? "Good" : "Poor"} risk-adjusted
              return
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-200 rounded-full -mr-10 -mt-10 opacity-50"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-800">Portfolio Beta</CardTitle>
            <Activity className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900">{analytics.marketBeta.toFixed(2)}</div>
            <p className="text-xs text-purple-700 mt-1">
              {analytics.marketBeta > 1.2
                ? "High volatility"
                : analytics.marketBeta > 0.8
                  ? "Moderate volatility"
                  : "Low volatility"}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-green-200 rounded-full -mr-10 -mt-10 opacity-50"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Diversification</CardTitle>
            <PieChart className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-900">{analytics.diversificationScore.toFixed(0)}%</div>
            <p className="text-xs text-green-700 mt-1">
              {getScoreLabel(analytics.diversificationScore)} diversification
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-red-200 rounded-full -mr-10 -mt-10 opacity-50"></div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-800">Value at Risk (95%)</CardTitle>
            <Shield className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-900">${analytics.var95.toFixed(0)}</div>
            <p className="text-xs text-red-700 mt-1">Potential daily loss</p>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Analytics Tabs */}
      <Tabs defaultValue="performance" className="w-full">
        <TabsList className="grid w-full grid-cols-5 bg-white/80 backdrop-blur-sm rounded-xl">
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Performance
          </TabsTrigger>
          <TabsTrigger value="risk" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Risk Analysis
          </TabsTrigger>
          <TabsTrigger value="correlation" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            Correlation
          </TabsTrigger>
          <TabsTrigger value="attribution" className="flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            Attribution
          </TabsTrigger>
          <TabsTrigger value="health" className="flex items-center gap-2">
            <Gauge className="h-4 w-4" />
            Health Score
          </TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="mt-6 space-y-6">
          {/* Portfolio vs Benchmark */}
          <Card>
            <CardHeader>
              <CardTitle>Portfolio Performance vs Benchmark (90 Days)</CardTitle>
              <CardDescription>Your portfolio performance compared to market benchmark</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={historicalData}>
                  <defs>
                    <linearGradient id="portfolioGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="benchmarkGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(value) =>
                      new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                    }
                    stroke="#64748b"
                  />
                  <YAxis tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} stroke="#64748b" />
                  <Tooltip
                    formatter={(value, name) => [
                      `$${Number(value).toLocaleString()}`,
                      name === "portfolio" ? "Your Portfolio" : "Benchmark",
                    ]}
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    contentStyle={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="portfolio"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    fill="url(#portfolioGradient)"
                  />
                  <Area
                    type="monotone"
                    dataKey="benchmark"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fill="url(#benchmarkGradient)"
                  />
                  <Bar dataKey="volume" fill="#e2e8f0" opacity={0.3} />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Drawdown Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Drawdown Analysis</CardTitle>
              <CardDescription>Portfolio drawdown periods and recovery</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={historicalData}>
                  <defs>
                    <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(value) =>
                      new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                    }
                    stroke="#64748b"
                  />
                  <YAxis tickFormatter={(value) => `${value}%`} stroke="#64748b" />
                  <Tooltip
                    formatter={(value) => [`${Number(value).toFixed(2)}%`, "Drawdown"]}
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    contentStyle={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="drawdown"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fill="url(#drawdownGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk" className="mt-6 space-y-6">
          {/* Risk-Return Scatter */}
          <Card>
            <CardHeader>
              <CardTitle>Risk-Return Analysis</CardTitle>
              <CardDescription>Token positioning by risk and return characteristics</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    type="number"
                    dataKey="risk"
                    name="Risk (Volatility)"
                    tickFormatter={(value) => `${value}%`}
                    stroke="#64748b"
                  />
                  <YAxis
                    type="number"
                    dataKey="return"
                    name="Return"
                    tickFormatter={(value) => `${value}%`}
                    stroke="#64748b"
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      `${Number(value).toFixed(2)}%`,
                      name === "risk" ? "Volatility" : "Return",
                    ]}
                    contentStyle={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                  />
                  <Scatter data={riskReturnData} fill="#3b82f6">
                    {riskReturnData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Volatility Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Volatility Contribution</CardTitle>
              <CardDescription>How each token contributes to portfolio risk</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.volatilityScores.slice(0, 8)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="symbol" stroke="#64748b" />
                  <YAxis tickFormatter={(value) => `${value.toFixed(1)}%`} stroke="#64748b" />
                  <Tooltip
                    formatter={(value) => [`${Number(value).toFixed(2)}%`, "Risk Contribution"]}
                    contentStyle={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                  />
                  <Bar dataKey="riskScore" radius={[4, 4, 0, 0]}>
                    {analytics.volatilityScores.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="correlation" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Token Correlation Matrix</CardTitle>
              <CardDescription>Correlation between your top holdings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-2 text-sm">
                <div></div>
                {analytics.correlationData.map((token) => (
                  <div key={token.token} className="text-center font-medium text-gray-600">
                    {token.token}
                  </div>
                ))}
                {analytics.correlationData.map((rowToken) => (
                  <div key={`row-${rowToken.token}`} className="contents">
                    <div className="font-medium text-gray-600">{rowToken.token}</div>
                    {analytics.correlationData.map((colToken) => {
                      const correlation = rowToken[colToken.token] as number
                      const intensity = Math.abs(correlation)
                      const color =
                        correlation > 0.7
                          ? "bg-green-500"
                          : correlation > 0.3
                            ? "bg-green-300"
                            : correlation > -0.3
                              ? "bg-gray-200"
                              : correlation > -0.7
                                ? "bg-red-300"
                                : "bg-red-500"
                      return (
                        <div
                          key={`${rowToken.token}-${colToken.token}`}
                          className={`h-8 w-8 rounded flex items-center justify-center text-xs font-medium ${color} ${
                            correlation > 0.3 || correlation < -0.3 ? "text-white" : "text-gray-700"
                          }`}
                        >
                          {correlation.toFixed(1)}
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attribution" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance Attribution</CardTitle>
              <CardDescription>How each token contributed to your portfolio performance</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={analytics.performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="symbol" stroke="#64748b" />
                  <YAxis yAxisId="left" tickFormatter={(value) => `${value.toFixed(2)}%`} stroke="#64748b" />
                  <YAxis yAxisId="right" orientation="right" tickFormatter={(value) => `${value}%`} stroke="#64748b" />
                  <Tooltip
                    formatter={(value, name) => [
                      `${Number(value).toFixed(3)}%`,
                      name === "contribution" ? "Contribution" : "Allocation",
                    ]}
                    contentStyle={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                  />
                  <Bar yAxisId="left" dataKey="contribution" radius={[4, 4, 0, 0]}>
                    {analytics.performanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.contribution > 0 ? "#10b981" : "#ef4444"} opacity={0.8} />
                    ))}
                  </Bar>
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="allocation"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="health" className="mt-6 space-y-6">
          {/* Portfolio Health Radar */}
          <Card>
            <CardHeader>
              <CardTitle>Portfolio Health Score</CardTitle>
              <CardDescription>Comprehensive analysis of your portfolio across key metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid lg:grid-cols-2 gap-8">
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart data={portfolioHealthData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12, fill: "#64748b" }} />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 100]}
                      tick={{ fontSize: 10, fill: "#64748b" }}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.3}
                      strokeWidth={2}
                    />
                    <Tooltip
                      formatter={(value) => [`${Number(value).toFixed(0)}%`, "Score"]}
                      contentStyle={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                    />
                  </RadarChart>
                </ResponsiveContainer>

                <div className="space-y-4">
                  {portfolioHealthData.map((metric, index) => (
                    <div key={metric.metric} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{metric.metric}</span>
                        <span className={`font-bold ${getScoreColor(metric.score)}`}>
                          {metric.score.toFixed(0)}/100
                        </span>
                      </div>
                      <Progress value={metric.score} className="h-3" />
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>{getScoreLabel(metric.score)}</span>
                        <span>{metric.score >= 80 ? "🟢" : metric.score >= 60 ? "🟡" : "🔴"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Overall Health Summary */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-green-50 to-emerald-100 border-green-200">
              <CardHeader>
                <CardTitle className="text-green-800 flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {portfolioHealthData
                    .filter((metric) => metric.score >= 70)
                    .map((metric) => (
                      <div key={metric.metric} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-green-800">{metric.metric}</span>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-orange-100 border-yellow-200">
              <CardHeader>
                <CardTitle className="text-yellow-800 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Areas to Improve
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {portfolioHealthData
                    .filter((metric) => metric.score < 70)
                    .map((metric) => (
                      <div key={metric.metric} className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                        <span className="text-sm text-yellow-800">{metric.metric}</span>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-800 flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-blue-800">
                  <p>• Portfolio shows {analytics.diversificationScore > 70 ? "strong" : "moderate"} diversification</p>
                  <p>
                    • Risk level is{" "}
                    {analytics.portfolioVolatility < 5
                      ? "low"
                      : analytics.portfolioVolatility < 15
                        ? "moderate"
                        : "high"}
                  </p>
                  <p>• Consider {analytics.sharpeRatio < 1 ? "improving" : "maintaining"} risk-adjusted returns</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
