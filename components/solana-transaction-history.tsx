"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, ArrowDownLeft, Repeat, Zap, ExternalLink } from "lucide-react"
import type { SolanaWalletData } from "@/lib/solana-service"

interface SolanaTransactionHistoryProps {
  walletData: SolanaWalletData
}

const getTransactionIcon = (type: string) => {
  switch (type) {
    case "swap":
      return <Repeat className="h-4 w-4 text-blue-600" />
    case "transfer":
      return <ArrowUpRight className="h-4 w-4 text-green-600" />
    case "stake":
      return <Zap className="h-4 w-4 text-purple-600" />
    default:
      return <ArrowDownLeft className="h-4 w-4 text-gray-600" />
  }
}

const getStatusColor = (status: string) => {
  return status === "success" ? "default" : "destructive"
}

export function SolanaTransactionHistory({ walletData }: SolanaTransactionHistoryProps) {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const totalTransactions = walletData.transactions.length
  const successfulTxs = walletData.transactions.filter((tx) => tx.status === "success").length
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
            <div className="text-2xl font-bold">{successfulTxs}</div>
            <p className="text-xs text-muted-foreground">Successful</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{totalFees.toFixed(4)} SOL</div>
            <p className="text-xs text-muted-foreground">Total Fees Paid</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">
              {totalTransactions > 0 ? ((successfulTxs / totalTransactions) * 100).toFixed(1) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">Success Rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>Latest transactions from your Solana wallet</CardDescription>
        </CardHeader>
        <CardContent>
          {walletData.transactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No recent transactions found</div>
          ) : (
            <div className="space-y-4">
              {walletData.transactions.map((tx) => (
                <div
                  key={tx.signature}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-muted rounded-full">{getTransactionIcon(tx.type)}</div>
                    <div>
                      <div className="font-medium capitalize">{tx.type}</div>
                      <div className="text-sm text-muted-foreground">{formatDate(tx.blockTime)}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-medium">{tx.amount.toFixed(4)} SOL</div>
                    <div className="text-sm text-muted-foreground">Fee: {tx.fee.toFixed(4)} SOL</div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Badge variant={getStatusColor(tx.status) as any}>{tx.status}</Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(`https://solscan.io/tx/${tx.signature}`, "_blank")}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
