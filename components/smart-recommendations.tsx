"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TrendingUp, Star, Target, Zap, ExternalLink, Info, Loader2 } from "lucide-react"
import type { WalletData } from "@/lib/blockchain-simulator"
import { usePortfolioAnalytics } from "@/hooks/use-portfolio-analytics"

interface SmartRecommendationsProps {
  walletData: WalletData
  walletType: "metamask" | "phantom" | null
}

const getRiskColor = (risk: string) => {
  switch (risk) {
    case "Low":
      return "bg-green-100 text-green-800"
    case "Medium":
      return "bg-yellow-100 text-yellow-800"
    case "Medium-High":
      return "bg-orange-100 text-orange-800"
    case "High":
      return "bg-red-100 text-red-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

export function SmartRecommendations({ walletData, walletType }: SmartRecommendationsProps) {
  const { recommendations, portfolioMetrics, isAnalyzing, analysisProgress } = usePortfolioAnalytics(walletData)

  if (isAnalyzing) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <Loader2 className="h-8 w-8 animate-spin" />
        <div className="text-center">
          <div className="text-lg font-medium">Analyzing portfolio with advanced metrics...</div>
          <div className="text-sm text-muted-foreground mt-1">
            Processing {walletData.tokens.length} holdings in parallel
          </div>
        </div>
        <div className="w-64">
          <Progress value={analysisProgress} className="h-2" />
          <div className="text-xs text-muted-foreground mt-1 text-center">
            {analysisProgress < 30 && "Analyzing portfolio metrics..."}
            {analysisProgress >= 30 && analysisProgress < 40 && "Generating token candidates..."}
            {analysisProgress >= 40 && "Computing recommendations in parallel..."}
          </div>
        </div>
      </div>
    )
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="text-muted-foreground">No recommendations available at this time.</div>
          <div className="text-sm text-muted-foreground mt-2">Please try refreshing or check back later.</div>
        </CardContent>
      </Card>
    )
  }

  const avgConfidence = Math.round(
    recommendations.reduce((acc, rec) => acc + (rec.confidence || 0), 0) / recommendations.length,
  )

  return (
    <div className="space-y-6">
      {/* Recommendation Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Smart Recommendations
            <Badge variant="outline" className="ml-2">
              Parallel Analysis
            </Badge>
          </CardTitle>
          <CardDescription>
            AI-powered suggestions based on your ${walletData.totalValue.toLocaleString()} portfolio and{" "}
            {walletData.transactions.length} transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <Star className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
              <div className="font-medium">{recommendations.length} Recommendations</div>
              <div className="text-xs text-muted-foreground">Analyzed in parallel</div>
            </div>

            <div className="text-center p-4 border rounded-lg">
              <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="font-medium">{avgConfidence}% Avg Confidence</div>
              <div className="text-xs text-muted-foreground">AI confidence score</div>
            </div>

            <div className="text-center p-4 border rounded-lg">
              <Zap className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="font-medium">Real-time Analysis</div>
              <div className="text-xs text-muted-foreground">Parallel processing</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendation Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="defi">DeFi</TabsTrigger>
          <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="space-y-4">
            {recommendations.map((token, index) => (
              <Card key={token.symbol} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                        {token.symbol.slice(0, 2)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{token.name}</h3>
                          <Badge variant="outline">{token.symbol}</Badge>
                          <Badge className={getRiskColor(token.riskLevel || "Medium")}>
                            {token.riskLevel || "Medium"} Risk
                          </Badge>
                        </div>
                        <p className="text-muted-foreground text-sm mb-3">
                          {token.reasoning && token.reasoning.length > 0
                            ? token.reasoning.slice(0, 2).join(" • ")
                            : "Recommended based on portfolio analysis"}
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <div className="text-muted-foreground">Price</div>
                            <div className="font-medium">${(token.price || 0).toFixed(2)}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">24h Change</div>
                            <div
                              className={`font-medium ${(token.change24h || 0) > 0 ? "text-green-600" : "text-red-600"}`}
                            >
                              {(token.change24h || 0) > 0 ? "+" : ""}
                              {(token.change24h || 0).toFixed(1)}%
                            </div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Market Cap</div>
                            <div className="font-medium">${token.marketCap || "N/A"}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Category</div>
                            <div className="font-medium">{token.category || "Other"}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="mb-2">
                        <div className="text-sm text-muted-foreground">Confidence</div>
                        <div className="text-2xl font-bold text-green-600">{token.confidence || 0}%</div>
                      </div>
                      <Button size="sm" className="mb-2">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Volatility</span>
                          <span>{((token.metrics?.volatility || 0) * 100).toFixed(0)}%</span>
                        </div>
                        <Progress value={(token.metrics?.volatility || 0) * 100} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Diversification</span>
                          <span>{((token.metrics?.diversificationBenefit || 0) * 100).toFixed(0)}%</span>
                        </div>
                        <Progress value={(token.metrics?.diversificationBenefit || 0) * 100} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Correlation</span>
                          <span>{(token.metrics?.correlation || 0).toFixed(1)}</span>
                        </div>
                        <Progress value={Math.abs(token.metrics?.correlation || 0) * 100} className="h-2" />
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">Expected Return:</span>
                        <span className="font-medium ml-1">
                          {((token.metrics?.expectedReturn || 0) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Suggested Allocation:</span>
                        <span className="font-medium ml-1">
                          {((token.allocation?.suggested || 0) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="defi" className="mt-6">
          <div className="space-y-4">
            {recommendations
              .filter((token) => token.category === "DeFi")
              .map((token, index) => (
                <Card key={token.symbol}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {token.symbol.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-medium">{token.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {token.reasoning && token.reasoning.length > 0
                              ? token.reasoning[0]
                              : "DeFi protocol recommendation"}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getRiskColor(token.riskLevel || "Medium")}>
                          {token.riskLevel || "Medium"} Risk
                        </Badge>
                        <div className="text-sm font-medium text-green-600">{token.confidence || 0}%</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="infrastructure" className="mt-6">
          <div className="space-y-4">
            {recommendations
              .filter((token) => token.category === "Infrastructure")
              .map((token, index) => (
                <Card key={token.symbol}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                          {token.symbol.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-medium">{token.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {token.reasoning && token.reasoning.length > 0
                              ? token.reasoning[0]
                              : "Infrastructure token recommendation"}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getRiskColor(token.riskLevel || "Medium")}>
                          {token.riskLevel || "Medium"} Risk
                        </Badge>
                        <div className="text-sm font-medium text-green-600">{token.confidence || 0}%</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="analysis" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5" />
                Parallel Analysis Methodology
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">How We Generate Your Recommendations</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>
                    • <strong>Parallel Processing:</strong> All {recommendations.length} tokens analyzed simultaneously
                    for faster results
                  </li>
                  <li>
                    • <strong>Portfolio Analysis:</strong> Analyzed your ${walletData.totalValue.toLocaleString()}{" "}
                    portfolio across {walletData.tokens.length} tokens
                  </li>
                  <li>
                    • <strong>Transaction Patterns:</strong> Reviewed {walletData.transactions.length} transactions to
                    understand your trading behavior
                  </li>
                  <li>
                    • <strong>Risk Assessment:</strong> Calculated portfolio volatility based on your current holdings'
                    performance
                  </li>
                  <li>
                    • <strong>Market Correlation:</strong> Identified tokens with optimal correlation to your existing
                    assets
                  </li>
                  <li>
                    • <strong>Real-time Updates:</strong> Recommendations refresh with parallel analysis for speed
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">Performance Improvements</h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-medium">Analysis Speed</div>
                    <div className="text-muted-foreground">Parallel processing reduces analysis time by ~70%</div>
                  </div>
                  <div>
                    <div className="font-medium">Real-time Updates</div>
                    <div className="text-muted-foreground">Concurrent calculations for faster recommendations</div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">Confidence Score Factors</h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-medium">High Confidence (80%+)</div>
                    <div className="text-muted-foreground">
                      Strong alignment with your trading patterns and portfolio composition
                    </div>
                  </div>
                  <div>
                    <div className="font-medium">Medium Confidence (60-79%)</div>
                    <div className="text-muted-foreground">Partial alignment with moderate risk-reward potential</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
