"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, TrendingUp, Activity, AlertTriangle, CheckCircle, Clock } from "lucide-react"
import type { WalletData } from "@/lib/blockchain-simulator"
import { useWalletHealth } from "@/hooks/use-wallet-health"

interface WalletHealthProps {
  walletData: WalletData
}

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

export function WalletHealth({ walletData }: WalletHealthProps) {
  const healthData = useWalletHealth(walletData)

  if (!healthData) {
    return <div>Loading health data...</div>
  }

  // Generate dynamic recommendations based on actual wallet data
  const generateRecommendations = () => {
    const recommendations = []

    if (healthData.riskExposure > 60) {
      recommendations.push({
        type: "warning",
        title: "High Risk Exposure",
        description: `Your portfolio has ${healthData.riskExposure}% risk exposure. Consider adding stablecoins.`,
        priority: "high",
      })
    }

    if (healthData.diversification < 50) {
      recommendations.push({
        type: "warning",
        title: "Low Diversification",
        description: `Only ${walletData.tokens.length} tokens in portfolio. Consider diversifying across more assets.`,
        priority: "medium",
      })
    }

    if (healthData.activityFrequency > 80) {
      recommendations.push({
        type: "success",
        title: "Excellent Activity Pattern",
        description: `${healthData.activityFrequency}% activity frequency shows healthy engagement.`,
        priority: "info",
      })
    }

    if (healthData.assetQuality > 85) {
      recommendations.push({
        type: "success",
        title: "High Quality Assets",
        description: `${healthData.assetQuality}% asset quality score indicates strong fundamentals.`,
        priority: "info",
      })
    }

    return recommendations
  }

  const recommendations = generateRecommendations()

  return (
    <div className="space-y-6">
      {/* Overall Health Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Wallet Health Score
          </CardTitle>
          <CardDescription>Comprehensive analysis of your wallet's financial health</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className={`text-4xl font-bold ${getScoreColor(healthData.overallScore)}`}>
                {healthData.overallScore}/100
              </div>
              <div className="text-lg text-muted-foreground">{getScoreLabel(healthData.overallScore)}</div>
            </div>
            <div className="text-right">
              <Badge variant="outline" className="mb-2">
                {walletData.address.startsWith("0x") ? "Ethereum" : "Solana"} Wallet
              </Badge>
              <div className="text-sm text-muted-foreground">Active for {healthData.walletAge} days</div>
            </div>
          </div>
          <Progress value={healthData.overallScore} className="h-3" />
        </CardContent>
      </Card>

      {/* Detailed Metrics */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Activity Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Activity Frequency</span>
                <span className="text-sm text-muted-foreground">{healthData.activityFrequency}%</span>
              </div>
              <Progress value={healthData.activityFrequency} />
              <p className="text-xs text-muted-foreground mt-1">
                Based on {walletData.transactions.length} total transactions
              </p>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Wallet Age</span>
                <span className="text-sm text-muted-foreground">{healthData.walletAge} days</span>
              </div>
              <Progress value={Math.min((healthData.walletAge / 365) * 100, 100)} />
              <p className="text-xs text-muted-foreground mt-1">
                Created on {new Date(walletData.createdAt).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Portfolio Quality
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Diversification</span>
                <span className="text-sm text-muted-foreground">{healthData.diversification}%</span>
              </div>
              <Progress value={healthData.diversification} />
              <p className="text-xs text-muted-foreground mt-1">
                {walletData.tokens.length} different tokens in portfolio
              </p>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Asset Quality</span>
                <span className="text-sm text-muted-foreground">{healthData.assetQuality}%</span>
              </div>
              <Progress value={healthData.assetQuality} />
              <p className="text-xs text-muted-foreground mt-1">Based on market cap and stability metrics</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Assessment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Risk Assessment
          </CardTitle>
          <CardDescription>Analysis of potential risks in your portfolio</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Risk Exposure</span>
                <span className="text-sm text-muted-foreground">
                  {healthData.riskExposure}% (
                  {healthData.riskExposure > 60 ? "High" : healthData.riskExposure > 30 ? "Moderate" : "Low"})
                </span>
              </div>
              <Progress
                value={healthData.riskExposure}
                className={`[&>div]:${healthData.riskExposure > 60 ? "bg-red-500" : healthData.riskExposure > 30 ? "bg-yellow-500" : "bg-green-500"}`}
              />
              <p className="text-xs text-muted-foreground mt-1">Based on portfolio volatility and asset correlation</p>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mt-6">
              <div className="text-center p-4 border rounded-lg">
                <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <div className="font-medium">
                  {healthData.diversification > 70 ? "Low" : "Medium"} Concentration Risk
                </div>
                <div className="text-xs text-muted-foreground">{walletData.tokens.length} assets spread</div>
              </div>

              <div className="text-center p-4 border rounded-lg">
                <AlertTriangle
                  className={`h-8 w-8 mx-auto mb-2 ${healthData.riskExposure > 60 ? "text-red-600" : "text-yellow-600"}`}
                />
                <div className="font-medium">{healthData.riskExposure > 60 ? "High" : "Medium"} Volatility</div>
                <div className="text-xs text-muted-foreground">
                  Avg 24h change:{" "}
                  {(
                    walletData.tokens.reduce((sum, t) => sum + Math.abs(t.change24h), 0) / walletData.tokens.length
                  ).toFixed(1)}
                  %
                </div>
              </div>

              <div className="text-center p-4 border rounded-lg">
                <Clock className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <div className="font-medium">Good Liquidity</div>
                <div className="text-xs text-muted-foreground">Major tokens held</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dynamic Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Health Recommendations</CardTitle>
          <CardDescription>Personalized insights based on your wallet analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recommendations.map((rec, index) => (
              <Alert
                key={index}
                className={
                  rec.type === "warning"
                    ? "border-yellow-200 bg-yellow-50"
                    : rec.type === "success"
                      ? "border-green-200 bg-green-50"
                      : "border-blue-200 bg-blue-50"
                }
              >
                <div className="flex items-start gap-3">
                  {rec.type === "warning" && <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />}
                  {rec.type === "success" && <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />}
                  {rec.type === "info" && <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5" />}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{rec.title}</h4>
                      <Badge variant="outline" className="text-xs">
                        {rec.priority}
                      </Badge>
                    </div>
                    <AlertDescription className="mt-1">{rec.description}</AlertDescription>
                  </div>
                </div>
              </Alert>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
