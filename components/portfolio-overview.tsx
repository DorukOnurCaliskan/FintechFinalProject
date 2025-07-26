"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, TrendingDown, DollarSign, Percent, Database } from "lucide-react"
import type { WalletData } from "@/lib/blockchain-simulator"
import { usePerformanceHistory } from "@/hooks/use-performance-history"

interface PortfolioOverviewProps {
  walletData: WalletData
  isRealData?: boolean
}

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4"]

export function PortfolioOverview({ walletData, isRealData = false }: PortfolioOverviewProps) {
  const performanceData = usePerformanceHistory(walletData)
  const isPositive = walletData.changePercent24h > 0

  // Calculate allocation percentages
  const tokensWithAllocation = walletData.tokens.map((token) => ({
    ...token,
    value: token.balance * token.price,
    allocation: ((token.balance * token.price) / walletData.totalValue) * 100,
  }))

  const bestPerformer = walletData.tokens.reduce((best, token) => (token.change24h > best.change24h ? token : best))

  // Check if wallet has very low value (like testnet)
  const isTestnetOrLowValue = walletData.totalValue < 1

  return (
    <div className="space-y-6">
      {/* Real Data Indicator */}
      {isRealData && (
        <Alert>
          <Database className="h-4 w-4" />
          <AlertDescription>
            Displaying real blockchain data from your connected wallet.{" "}
            {isTestnetOrLowValue && "Note: This appears to be a testnet wallet or has very low value."}
          </AlertDescription>
        </Alert>
      )}

      {/* Portfolio Summary */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Portfolio Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isTestnetOrLowValue ? (
                <>
                  {walletData.totalValue.toFixed(6)} {walletData.tokens[0]?.symbol || "ETH"}
                  <div className="text-sm text-muted-foreground mt-1">
                    ≈ ${(walletData.totalValue * (walletData.tokens[0]?.price || 1)).toFixed(2)} USD
                  </div>
                </>
              ) : (
                `$${walletData.totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
              )}
            </div>
            <div className={`flex items-center text-sm ${isPositive ? "text-green-600" : "text-red-600"}`}>
              {isPositive ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
              {isPositive ? "+" : ""}
              {isTestnetOrLowValue
                ? `${walletData.change24h.toFixed(6)} ${walletData.tokens[0]?.symbol || "ETH"}`
                : `$${walletData.change24h.toFixed(2)}`}{" "}
              ({walletData.changePercent24h.toFixed(2)}%)
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Number of Tokens</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{walletData.tokens.length}</div>
            <p className="text-xs text-muted-foreground">{isRealData ? "Real holdings detected" : "Active holdings"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Performer</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bestPerformer.symbol}</div>
            <p className="text-xs text-green-600">+{bestPerformer.change24h.toFixed(1)}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Portfolio Performance</CardTitle>
            <CardDescription>
              {isRealData ? "Based on real wallet data" : "Simulated performance"} (Last 30 days)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) =>
                    new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                  }
                />
                <YAxis
                  tickFormatter={(value) =>
                    isTestnetOrLowValue
                      ? `${(value / 1000).toFixed(3)}k ${walletData.tokens[0]?.symbol || "ETH"}`
                      : `$${(value / 1000).toFixed(0)}k`
                  }
                />
                <Tooltip
                  formatter={(value) => [
                    isTestnetOrLowValue
                      ? `${Number(value).toFixed(6)} ${walletData.tokens[0]?.symbol || "ETH"}`
                      : `$${Number(value).toLocaleString()}`,
                    "Portfolio Value",
                  ]}
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Asset Allocation</CardTitle>
            <CardDescription>Portfolio distribution by value</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={tokensWithAllocation}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ symbol, allocation }) => `${symbol} ${allocation.toFixed(1)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="allocation"
                >
                  {tokensWithAllocation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}%`, "Allocation"]} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Token Holdings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Token Holdings
            {isRealData && <Badge variant="outline">Live Data</Badge>}
          </CardTitle>
          <CardDescription>
            {isRealData ? "Real-time breakdown from blockchain" : "Simulated portfolio breakdown"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tokensWithAllocation.map((token, index) => (
              <div key={token.symbol} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <div>
                    <div className="font-medium">{token.symbol}</div>
                    <div className="text-sm text-muted-foreground">{token.name}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">
                    {token.balance.toLocaleString(undefined, { maximumFractionDigits: 6 })} {token.symbol}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {isTestnetOrLowValue && token.symbol === "ETH"
                      ? `${token.value.toFixed(6)} ${token.symbol}`
                      : `$${token.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={token.change24h > 0 ? "default" : "destructive"}>
                    {token.change24h > 0 ? "+" : ""}
                    {token.change24h.toFixed(1)}%
                  </Badge>
                  <div className="text-sm text-muted-foreground mt-1">{token.allocation.toFixed(1)}% allocation</div>
                </div>
                <Progress value={token.allocation} className="w-20" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
