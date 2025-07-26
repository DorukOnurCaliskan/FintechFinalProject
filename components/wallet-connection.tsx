"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Wallet, Zap, LogOut, AlertCircle, CheckCircle, Loader2, ExternalLink, Network } from "lucide-react"
import { useWalletConnector } from "@/hooks/use-wallet-connector"
import { useState, useEffect } from "react"

interface WalletConnectionProps {
  onConnect: (address: string, type: "metamask" | "phantom", chainId?: string) => void
  onDisconnect: () => void
  connectedWallet: string | null
  walletType: "metamask" | "phantom" | null
}

export function WalletConnection({ onConnect, onDisconnect, connectedWallet, walletType }: WalletConnectionProps) {
  const {
    availableWallets,
    connectedWallet: realConnectedWallet,
    isConnecting,
    connectionError,
    connectWallet,
    disconnectWallet,
  } = useWalletConnector()

  const [networkInfo, setNetworkInfo] = useState<{
    isCorrect: boolean
    currentChain?: string
    expectedChain: string
  } | null>(null)

  // Automatically call onConnect when wallet connects
  useEffect(() => {
    if (realConnectedWallet && !connectedWallet) {
      console.log("Auto-triggering onConnect for:", realConnectedWallet)
      onConnect(realConnectedWallet.address, realConnectedWallet.type, realConnectedWallet.chainId)
    }
  }, [realConnectedWallet, connectedWallet, onConnect])

  // Check network when MetaMask is connected
  useEffect(() => {
    if (realConnectedWallet && realConnectedWallet.type === "metamask") {
      checkNetwork()
    }
  }, [realConnectedWallet])

  const checkNetwork = async () => {
    try {
      const { walletConnector } = await import("@/lib/wallet-connector")
      const info = await walletConnector.checkNetwork()
      setNetworkInfo(info)
    } catch (error) {
      console.error("Failed to check network:", error)
    }
  }

  const handleConnect = async (type: "metamask" | "phantom") => {
    try {
      console.log(`🔌 Initiating ${type} connection...`)
      await connectWallet(type)
      // onConnect will be called automatically via useEffect
    } catch (error) {
      console.error(`❌ ${type} connection failed:`, error)
    }
  }

  const handleDisconnect = async () => {
    try {
      await disconnectWallet()
      onDisconnect()
      setNetworkInfo(null)
    } catch (error) {
      console.error("Failed to disconnect:", error)
    }
  }

  const handleSwitchNetwork = async () => {
    try {
      const { walletConnector } = await import("@/lib/wallet-connector")
      await walletConnector.switchToMainnet()
      await checkNetwork()
    } catch (error) {
      console.error("Failed to switch network:", error)
    }
  }

  const getChainName = (chainId: string) => {
    const chains: { [key: string]: string } = {
      "0x1": "Ethereum Mainnet",
      "0xaa36a7": "Sepolia Testnet",
      "0x89": "Polygon",
      "0xa4b1": "Arbitrum",
      "0x38": "BSC",
    }
    return chains[chainId] || `Chain ${chainId}`
  }

  // Show connected state
  if (connectedWallet && realConnectedWallet) {
    return (
      <div className="space-y-4">
        {/* Network Warning for MetaMask */}
        {networkInfo && !networkInfo.isCorrect && walletType === "metamask" && (
          <Alert variant="destructive">
            <Network className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>
                You're connected to {getChainName(networkInfo.currentChain || "")}. Please switch to Ethereum Mainnet
                for optimal functionality.
              </span>
              <Button size="sm" variant="outline" onClick={handleSwitchNetwork}>
                Switch Network
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {walletType === "metamask" ? <Wallet className="h-5 w-5" /> : <Zap className="h-5 w-5" />}
              Connected Wallet
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardTitle>
            <CardDescription>
              Your {walletType === "metamask" ? "MetaMask" : "Phantom"} wallet is connected and ready
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="font-mono">
                    {connectedWallet.slice(0, 6)}...{connectedWallet.slice(-4)}
                  </Badge>
                  <Badge variant="outline">{walletType === "metamask" ? "Ethereum" : "Solana"}</Badge>
                  {realConnectedWallet.chainId && (
                    <Badge variant={networkInfo?.isCorrect ? "default" : "destructive"} className="text-xs">
                      {getChainName(realConnectedWallet.chainId)}
                    </Badge>
                  )}
                </div>
                <Button variant="outline" onClick={handleDisconnect}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Disconnect
                </Button>
              </div>

              <div className="p-3 bg-muted rounded-lg">
                <div className="text-sm text-muted-foreground">Wallet Address</div>
                <div className="text-sm font-mono break-all">{connectedWallet}</div>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                Connected to {walletType === "metamask" ? "MetaMask" : "Phantom"}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Show connection interface
  return (
    <div className="space-y-4">
      {connectionError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{connectionError}</AlertDescription>
        </Alert>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <Card
          className={`cursor-pointer hover:shadow-lg transition-all ${!availableWallets.metamask.installed ? "opacity-60" : ""}`}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              MetaMask
              {availableWallets.metamask.installed ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <AlertCircle className="h-4 w-4 text-orange-600" />
              )}
            </CardTitle>
            <CardDescription>
              {availableWallets.metamask.installed
                ? "Connect your MetaMask wallet to analyze Ethereum"
                : "MetaMask not detected - click to install"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1">
                {availableWallets.metamask.chains.map((chain) => (
                  <Badge key={chain} variant="outline" className="text-xs">
                    {chain}
                  </Badge>
                ))}
              </div>
              {availableWallets.metamask.installed ? (
                <Button className="w-full" onClick={() => handleConnect("metamask")} disabled={isConnecting}>
                  {isConnecting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    "Connect MetaMask"
                  )}
                </Button>
              ) : (
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => window.open(availableWallets.metamask.downloadUrl, "_blank")}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Install MetaMask
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer hover:shadow-lg transition-all ${!availableWallets.phantom.installed ? "opacity-60" : ""}`}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Phantom
              {availableWallets.phantom.installed ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <AlertCircle className="h-4 w-4 text-orange-600" />
              )}
            </CardTitle>
            <CardDescription>
              {availableWallets.phantom.installed
                ? "Connect your Phantom wallet to analyze Solana"
                : "Phantom not detected - click to install"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1">
                {availableWallets.phantom.chains.map((chain) => (
                  <Badge key={chain} variant="outline" className="text-xs">
                    {chain}
                  </Badge>
                ))}
              </div>
              {availableWallets.phantom.installed ? (
                <Button className="w-full" onClick={() => handleConnect("phantom")} disabled={isConnecting}>
                  {isConnecting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    "Connect Phantom"
                  )}
                </Button>
              ) : (
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => window.open(availableWallets.phantom.downloadUrl, "_blank")}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Install Phantom
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="text-center text-sm text-muted-foreground space-y-2">
        <p>🔒 Your wallet connection is secure and read-only</p>
        <p>We never request private keys or signing permissions</p>
        <p className="text-xs">Fixed: Single-click connection with automatic data loading</p>
      </div>
    </div>
  )
}
