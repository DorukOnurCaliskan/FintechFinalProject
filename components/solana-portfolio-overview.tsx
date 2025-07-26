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
import { TrendingUp, TrendingDown, DollarSign, Coins, Database, Wifi, WifiOff } from "lucide-react"
import type { SolanaWalletData } from "@/lib/solana-service"

interface SolanaPortfolioOverviewProps {
  walletData: SolanaWalletData
  rpcStatus: { working: string[]; failed: string[] } | null
}

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4"]

export function SolanaPortfolioOverview({ walletData, rpcStatus }: SolanaPortfolioOverviewProps) {
  const isPositive = walletData.changePercent24h > 0

  // Calculate allocation percentages
  const tokensWithAllocation = walletData.tokens.map((token) => ({
    ...token,
    value: token.balance * token.price,
    allocation: ((token.balance * token.price) / walletData.totalValue) * 100,
  }))

  const bestPerformer = walletData.tokens.reduce((best, token) => (token.change24h > best.change24h ? token : best))

  // Generate mock performance data
  const performanceData = Array.from({ length: 30 }, (_, i) => ({
    date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    value: walletData.totalValue * (0.8 + Math.random() * 0.4),
  }))

  return (
    <div className="space-y-6">
      {/* RPC Status Alert */}
      {rpcStatus && (
        <Alert variant={rpcStatus.working.length > 0 ? "default" : "destructive"}>
          {rpcStatus.working.length > 0 ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
          <AlertDescription>
            Solana RPC Status: {rpcStatus.working.length} working, {rpcStatus.failed.length} failed endpoints
            {rpcStatus.working.length === 0 && " - Using fallback data"}
          </AlertDescription>
        </Alert>
      )}

      {/* Portfolio Summary */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Portfolio Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${walletData.totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </div>
            <div className={`flex items-center text-sm ${isPositive ? "text-green-600" : "text-red-600"}`}>
              {isPositive ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
              {isPositive ? "+" : ""}${walletData.change24h.toFixed(2)} ({walletData.changePercent24h.toFixed(2)}%)
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SOL Balance</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{walletData.solBalance.toFixed(6)} SOL</div>
            <p className="text-xs text-muted-foreground">
              ≈ ${(walletData.solBalance * (walletData.tokens[0]?.price || 125)).toFixed(2)} USD
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Token Count</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{walletData.tokens.length}</div>
            <p className="text-xs text-muted-foreground">Active token holdings</p>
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
            <CardDescription>Simulated 30-day performance</CardDescription>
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
                <YAxis tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(value) => [`$${Number(value).toLocaleString()}`, "Portfolio Value"]}
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                />
                <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Token Allocation</CardTitle>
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
            <Badge variant="outline">Solana</Badge>
          </CardTitle>
          <CardDescription>Real-time token balances from Solana blockchain</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tokensWithAllocation.map((token, index) => (
              <div key={token.mint} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <div className="flex items-center space-x-3">
                    {token.logoURI && (
                      <img
                        src={token.logoURI || "/placeholder.svg"}
                        alt={token.symbol}
                        className="w-8 h-8 rounded-full"
                      />
                    )}
                    <div>
                      <div className="font-medium">{token.symbol}</div>
                      <div className="text-sm text-muted-foreground">{token.name}</div>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-medium">
                    {token.balance.toLocaleString(undefined, { maximumFractionDigits: 6 })} {token.symbol}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    ${token.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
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
