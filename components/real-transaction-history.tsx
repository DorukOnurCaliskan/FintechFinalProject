"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowUpRight, Repeat, Zap, ExternalLink, Filter, TrendingUp, Activity } from "lucide-react"
import { useState } from "react"
import type { RealSolanaWalletData } from "@/lib/real-solana-service"
import type { RealEthereumWalletData } from "@/lib/real-ethereum-service"

interface RealTransactionHistoryProps {
  walletData: RealSolanaWalletData | RealEthereumWalletData
  walletType: "solana" | "ethereum"
}

const getTransactionIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case "swap":
    case "sol transfer":
      return <Repeat className="h-4 w-4 text-blue-600" />
    case "transfer":
    case "token transfer":
      return <ArrowUpRight className="h-4 w-4 text-green-600" />
    case "stake":
      return <Zap className="h-4 w-4 text-purple-600" />
    default:
      return <Activity className="h-4 w-4 text-gray-600" />
  }
}

const getStatusColor = (status: string) => {
  return status === "success" ? "default" : "destructive"
}

const getTypeColor = (type: string) => {
  switch (type.toLowerCase()) {
    case "swap":
      return "bg-blue-100 text-blue-800"
    case "transfer":
      return "bg-green-100 text-green-800"
    case "stake":
      return "bg-purple-100 text-purple-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

export function RealTransactionHistory({ walletData, walletType }: RealTransactionHistoryProps) {
  const [filter, setFilter] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")

  const transactions = "transactions" in walletData ? walletData.transactions : []

  const filteredTransactions = transactions.filter((tx) => {
    const matchesFilter = filter === "all" || tx.type.toLowerCase().includes(filter.toLowerCase())
    const matchesSearch =
      searchTerm === "" ||
      tx.signature.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.type.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesFilter && matchesSearch
  })

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // Calculate transaction statistics
  const totalTransactions = transactions.length
  const successfulTxs = transactions.filter((tx) => tx.status === "success").length
  const totalFees = transactions.reduce((sum, tx) => sum + tx.fee, 0)
  const avgFee = totalTransactions > 0 ? totalFees / totalTransactions : 0

  // Group transactions by type
  const transactionsByType = transactions.reduce(
    (acc, tx) => {
      const type = tx.type
      acc[type] = (acc[type] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  return (
    <div className="space-y-8">
      {/* Transaction Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-blue-900">{totalTransactions}</div>
                <p className="text-sm text-blue-700 font-medium">Total Transactions</p>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-green-900">{successfulTxs}</div>
                <p className="text-sm text-green-700 font-medium">Successful</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-purple-900">
                  {totalFees.toFixed(4)} {walletType === "solana" ? "SOL" : "ETH"}
                </div>
                <p className="text-sm text-purple-700 font-medium">Total Fees</p>
              </div>
              <Zap className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-orange-900">
                  {totalTransactions > 0 ? ((successfulTxs / totalTransactions) * 100).toFixed(1) : 0}%
                </div>
                <p className="text-sm text-orange-700 font-medium">Success Rate</p>
              </div>
              <ArrowUpRight className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transaction Type Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction Breakdown</CardTitle>
          <CardDescription>Distribution of transaction types</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(transactionsByType).map(([type, count]) => (
              <div key={type} className="text-center p-4 border rounded-lg bg-gradient-to-br from-gray-50 to-white">
                <div className="text-2xl font-bold text-gray-900">{count}</div>
                <div className="text-sm text-gray-600 capitalize">{type}</div>
                <div className="text-xs text-gray-500 mt-1">{((count / totalTransactions) * 100).toFixed(1)}%</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters and Transaction List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Real Transaction History
            <Badge variant="default" className="bg-green-600">
              Live Blockchain Data
            </Badge>
          </CardTitle>
          <CardDescription>
            Actual transactions from your {walletType === "solana" ? "Solana" : "Ethereum"} wallet
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <Input
              placeholder="Search by signature or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="md:max-w-sm"
            />
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="md:w-[200px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="swap">Swaps</SelectItem>
                <SelectItem value="transfer">Transfers</SelectItem>
                <SelectItem value="stake">Staking</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <div className="text-lg font-medium text-gray-600 mb-2">
                {transactions.length === 0 ? "No transactions found" : "No matching transactions"}
              </div>
              <div className="text-sm text-gray-500">
                {transactions.length === 0
                  ? "Your transaction history will appear here once you make some transactions"
                  : "Try adjusting your search or filter criteria"}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTransactions.map((tx) => (
                <div
                  key={tx.signature}
                  className="flex items-center justify-between p-6 border rounded-xl hover:shadow-md transition-all bg-gradient-to-r from-gray-50 to-white"
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-white rounded-full shadow-sm border">{getTransactionIcon(tx.type)}</div>
                    <div>
                      <div className="font-semibold text-lg capitalize">{tx.type}</div>
                      <div className="text-sm text-gray-600">{formatDate(tx.blockTime)}</div>
                      <div className="text-xs text-gray-500 font-mono">
                        {tx.signature.slice(0, 8)}...{tx.signature.slice(-8)}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-semibold text-lg">
                      {tx.amount.toFixed(4)} {walletType === "solana" ? "SOL" : "ETH"}
                    </div>
                    <div className="text-sm text-gray-600">
                      Fee: {tx.fee.toFixed(6)} {walletType === "solana" ? "SOL" : "ETH"}
                    </div>
                    {walletType === "solana" && "slot" in tx && (
                      <div className="text-xs text-gray-500">Slot: {tx.slot}</div>
                    )}
                  </div>

                  <div className="flex items-center space-x-3">
                    <Badge variant={getStatusColor(tx.status) as any} className="font-medium">
                      {tx.status}
                    </Badge>
                    <Badge variant="outline" className={getTypeColor(tx.type)}>
                      {tx.type}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const url =
                          walletType === "solana"
                            ? `https://solscan.io/tx/${tx.signature}`
                            : `https://etherscan.io/tx/${tx.signature}`
                        window.open(url, "_blank")
                      }}
                      className="hover:bg-blue-50"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Load More Button */}
          {filteredTransactions.length > 0 && filteredTransactions.length >= 10 && (
            <div className="text-center mt-6">
              <Button variant="outline" className="px-8">
                Load More Transactions
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Fee Analysis</CardTitle>
            <CardDescription>Transaction fee breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Average Fee</span>
                <span className="font-bold">
                  {avgFee.toFixed(6)} {walletType === "solana" ? "SOL" : "ETH"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Fees Paid</span>
                <span className="font-bold">
                  {totalFees.toFixed(4)} {walletType === "solana" ? "SOL" : "ETH"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Fee Efficiency</span>
                <Badge variant={avgFee < 0.01 ? "default" : "secondary"}>{avgFee < 0.01 ? "Excellent" : "Good"}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activity Summary</CardTitle>
            <CardDescription>Your transaction patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Most Common Type</span>
                <span className="font-bold capitalize">
                  {Object.entries(transactionsByType).sort(([, a], [, b]) => b - a)[0]?.[0] || "N/A"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Success Rate</span>
                <Badge variant={successfulTxs / totalTransactions > 0.95 ? "default" : "secondary"}>
                  {totalTransactions > 0 ? ((successfulTxs / totalTransactions) * 100).toFixed(1) : 0}%
                </Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Activity Level</span>
                <Badge variant={totalTransactions > 20 ? "default" : "secondary"}>
                  {totalTransactions > 50
                    ? "Very Active"
                    : totalTransactions > 20
                      ? "Active"
                      : totalTransactions > 5
                        ? "Moderate"
                        : "Light"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
