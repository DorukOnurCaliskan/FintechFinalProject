"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowUpRight, ArrowDownLeft, Repeat, Coins, Zap, Filter } from "lucide-react"
import { useState } from "react"
import type { WalletData } from "@/lib/blockchain-simulator"

interface TransactionHistoryProps {
  walletData: WalletData
}

const getTransactionIcon = (type: string) => {
  switch (type) {
    case "swap":
      return <Repeat className="h-4 w-4" />
    case "transfer_in":
      return <ArrowDownLeft className="h-4 w-4 text-green-600" />
    case "transfer_out":
      return <ArrowUpRight className="h-4 w-4 text-red-600" />
    case "staking":
      return <Zap className="h-4 w-4 text-blue-600" />
    case "liquidity":
      return <Coins className="h-4 w-4 text-purple-600" />
    default:
      return <ArrowUpRight className="h-4 w-4" />
  }
}

const getCategoryColor = (category: string) => {
  switch (category) {
    case "Trading":
      return "default"
    case "Transfer":
      return "secondary"
    case "DeFi":
      return "outline"
    default:
      return "secondary"
  }
}

export function TransactionHistory({ walletData }: TransactionHistoryProps) {
  const [filter, setFilter] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")

  const filteredTransactions = walletData.transactions.filter((tx) => {
    const matchesFilter = filter === "all" || tx.category.toLowerCase() === filter
    const matchesSearch =
      searchTerm === "" ||
      tx.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.to.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.txHash.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesFilter && matchesSearch
  })

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // Calculate transaction statistics
  const totalTransactions = walletData.transactions.length
  const swapCount = walletData.transactions.filter((tx) => tx.type === "swap").length
  const transferCount = walletData.transactions.filter((tx) => tx.type.includes("transfer")).length
  const totalFees = walletData.transactions.reduce((sum, tx) => sum + tx.fee, 0)

  return (
    <div className="space-y-6">
      {/* Transaction Summary */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{totalTransactions}</div>
            <p className="text-xs text-muted-foreground">Total Transactions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{swapCount}</div>
            <p className="text-xs text-muted-foreground">Swaps</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{transferCount}</div>
            <p className="text-xs text-muted-foreground">Transfers</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">${totalFees.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground">Total Fees Paid</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Transaction List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Transaction History
          </CardTitle>
          <CardDescription>Automatically categorized transactions from your wallet</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Input
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="trading">Trading</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
                <SelectItem value="defi">DeFi</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4 max-h-96 overflow-y-auto">
            {filteredTransactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                <div className="flex items-center space-x-4">
                  <div className="p-2 bg-muted rounded-full">{getTransactionIcon(tx.type)}</div>
                  <div>
                    <div className="font-medium">
                      {tx.type === "swap" && `Swap ${tx.from} → ${tx.to}`}
                      {tx.type === "transfer_in" && `Received ${tx.to}`}
                      {tx.type === "transfer_out" && `Sent ${tx.from}`}
                      {tx.type === "staking" && `Stake ${tx.from}`}
                      {tx.type === "liquidity" && `Add Liquidity`}
                    </div>
                    <div className="text-sm text-muted-foreground">{formatDate(tx.timestamp)}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-medium">
                    {tx.type === "swap" &&
                      `${tx.fromAmount.toFixed(4)} ${tx.from} → ${tx.toAmount.toFixed(4)} ${tx.to}`}
                    {tx.type === "transfer_in" && `+${tx.toAmount.toFixed(4)} ${tx.to}`}
                    {tx.type === "transfer_out" && `-${tx.fromAmount.toFixed(4)} ${tx.from}`}
                    {tx.type === "staking" && `${tx.fromAmount.toFixed(4)} ${tx.from}`}
                    {tx.type === "liquidity" && `$${tx.fromAmount.toFixed(2)}`}
                  </div>
                  <div className="text-sm text-muted-foreground">Fee: ${tx.fee.toFixed(2)}</div>
                </div>

                <div className="flex items-center space-x-2">
                  <Badge variant={getCategoryColor(tx.category) as any}>{tx.category}</Badge>
                  <Badge variant={tx.status === "confirmed" ? "default" : "secondary"}>{tx.status}</Badge>
                  <Button variant="ghost" size="sm">
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
