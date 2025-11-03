import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom'
import {
  TrendingUp,
  Search,
  BarChart3,
  Activity,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Globe,
  Building2,
  Zap,
  Target
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import './App.css'

// API基礎URL
const API_BASE = '/api'

// 主頁組件
function HomePage() {
  const [marketData, setMarketData] = useState({ US: null, HK: null })
  const [potentialStocks, setPotentialStocks] = useState({ US: [], HK: [] })
  const [volumeSurgeStocks, setVolumeSurgeStocks] = useState({ US: [], HK: [] })
  const [loading, setLoading] = useState(true)
  const [activeMarket, setActiveMarket] = useState('US')

  useEffect(() => {
    fetchMarketData()
    fetchPotentialStocks()
    fetchVolumeSurgeStocks()
  }, [])

  const fetchMarketData = async () => {
    try {
      const [usResponse, hkResponse] = await Promise.all([
        fetch(`${API_BASE}/market/overview?market=US`),
        fetch(`${API_BASE}/market/overview?market=HK`)
      ])
      
      const usData = await usResponse.json()
      const hkData = await hkResponse.json()
      
      setMarketData({ US: usData, HK: hkData })
    } catch (error) {
      console.error('獲取市場數據失敗:', error)
    }
  }

  const fetchPotentialStocks = async () => {
    try {
      const [usResponse, hkResponse] = await Promise.all([
        fetch(`${API_BASE}/market/potential?market=US&limit=10`),
        fetch(`${API_BASE}/market/potential?market=HK&limit=10`)
      ])
      
      const usData = await usResponse.json()
      const hkData = await hkResponse.json()
      
      setPotentialStocks({ US: usData.stocks || [], HK: hkData.stocks || [] })
    } catch (error) {
      console.error('獲取潛力股票失敗:', error)
    }
  }

  const fetchVolumeSurgeStocks = async () => {
    try {
      const [usResponse, hkResponse] = await Promise.all([
        fetch(`${API_BASE}/stocks/volume-surge?market=US&threshold=2.0`),
        fetch(`${API_BASE}/stocks/volume-surge?market=HK&threshold=2.0`)
      ])
      
      const usData = await usResponse.json()
      const hkData = await hkResponse.json()
      
      setVolumeSurgeStocks({ US: usData.stocks || [], HK: hkData.stocks || [] })
      setLoading(false)
    } catch (error) {
      console.error('獲取交易量激增股票失敗:', error)
      setLoading(false)
    }
  }

  const refreshData = () => {
    setLoading(true)
    fetchMarketData()
    fetchPotentialStocks()
    fetchVolumeSurgeStocks()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>載入市場數據中...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 頁面標題和刷新按鈕 */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">股票潛力分析系統</h1>
          <p className="text-muted-foreground">基於K線信號和交易量分析的智能股票篩選</p>
        </div>
        <Button onClick={refreshData} variant="outline" className="flex items-center space-x-2">
          <RefreshCw className="h-4 w-4" />
          <span>刷新數據</span>
        </Button>
      </div>

      {/* 市場選擇標籤 */}
      <Tabs value={activeMarket} onValueChange={setActiveMarket} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="US" className="flex items-center space-x-2">
            <Globe className="h-4 w-4" />
            <span>美國市場</span>
          </TabsTrigger>
          <TabsTrigger value="HK" className="flex items-center space-x-2">
            <Globe className="h-4 w-4" />
            <span>香港市場</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="US" className="space-y-6">
          <MarketContent 
            market="US"
            marketData={marketData.US}
            potentialStocks={potentialStocks.US}
            volumeSurgeStocks={volumeSurgeStocks.US}
          />
        </TabsContent>

        <TabsContent value="HK" className="space-y-6">
          <MarketContent 
            market="HK"
            marketData={marketData.HK}
            potentialStocks={potentialStocks.HK}
            volumeSurgeStocks={volumeSurgeStocks.HK}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// 市場內容組件
function MarketContent({ market, marketData, potentialStocks, volumeSurgeStocks }) {
  return (
    <>
      {/* 市場指數概覽 */}
      {marketData && marketData.indices && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {marketData.indices.map((index, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{index.name}</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{index.price?.toFixed(2)}</div>
                <div className={`flex items-center text-xs ${index.change_pct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {index.change_pct >= 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                  {index.change_pct?.toFixed(2)}%
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 潛力股票排行榜 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>潛力股票排行榜</span>
          </CardTitle>
          <CardDescription>
            基於技術指標和交易量分析的高潛力股票
          </CardDescription>
        </CardHeader>
        <CardContent>
          {potentialStocks.length > 0 ? (
            <div className="space-y-3">
              {potentialStocks.slice(0, 8).map((stock, index) => (
                <div key={stock.symbol} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full text-sm font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium">{stock.symbol}</div>
                      <div className="text-sm text-muted-foreground truncate max-w-48">{stock.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">${stock.latest_price?.toFixed(2)}</div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={stock.score >= 70 ? "default" : stock.score >= 50 ? "secondary" : "outline"}>
                        評分: {stock.score}
                      </Badge>
                      <span className={`text-sm ${stock.change_pct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {stock.change_pct >= 0 ? '+' : ''}{stock.change_pct?.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>暫無潛力股票數據</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 交易量激增股票 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-5 w-5" />
            <span>交易量激增股票</span>
          </CardTitle>
          <CardDescription>
            近期交易量出現異常增長的股票
          </CardDescription>
        </CardHeader>
        <CardContent>
          {volumeSurgeStocks.length > 0 ? (
            <div className="space-y-3">
              {volumeSurgeStocks.slice(0, 6).map((stock) => (
                <div key={stock.symbol} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    <div>
                      <div className="font-medium">{stock.symbol}</div>
                      <div className="text-sm text-muted-foreground truncate max-w-48">{stock.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">${stock.latest_price?.toFixed(2)}</div>
                    <div className="text-sm text-orange-600">
                      交易量 {stock.volume_ratio?.toFixed(1)}x
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>暫無交易量激增數據</p>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}

// 股票搜索頁面
function SearchPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [selectedStock, setSelectedStock] = useState(null)
  const [stockAnalysis, setStockAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/stocks/search?q=${encodeURIComponent(searchQuery)}`)
      const data = await response.json()
      setSearchResults(data.results || [])
    } catch (error) {
      console.error('搜索失敗:', error)
    }
    setLoading(false)
  }

  const analyzeStock = async (symbol) => {
    setSelectedStock(symbol)
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/stocks/${symbol}/analysis`)
      const data = await response.json()
      setStockAnalysis(data)
    } catch (error) {
      console.error('分析失敗:', error)
    }
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">股票搜索與分析</h1>
        <p className="text-muted-foreground">搜索並分析特定股票的潛力信號</p>
      </div>

      {/* 搜索框 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex space-x-2">
            <Input
              placeholder="輸入股票代碼 (如: AAPL, 0700.HK)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={loading}>
              <Search className="h-4 w-4 mr-2" />
              搜索
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 搜索結果 */}
      {searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>搜索結果</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {searchResults.map((stock) => (
                <div
                  key={stock.symbol}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => analyzeStock(stock.symbol)}
                >
                  <div>
                    <div className="font-medium">{stock.symbol}</div>
                    <div className="text-sm text-muted-foreground">{stock.name}</div>
                    <div className="text-xs text-muted-foreground">{stock.sector}</div>
                  </div>
                  <Badge variant="outline">{stock.market}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 股票分析結果 */}
      {stockAnalysis && (
        <StockAnalysisCard analysis={stockAnalysis} />
      )}
    </div>
  )
}

// 股票分析卡片組件
function StockAnalysisCard({ analysis }) {
  const chartData = analysis.signals?.slice(-10).map((signal, index) => ({
    name: `信號${index + 1}`,
    strength: signal.strength,
    date: new Date(signal.date).toLocaleDateString()
  })) || []

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{analysis.symbol} 分析報告</span>
          <Badge variant={analysis.score >= 70 ? "default" : analysis.score >= 50 ? "secondary" : "outline"}>
            綜合評分: {analysis.score}
          </Badge>
        </CardTitle>
        {analysis.info && (
          <CardDescription>{analysis.info.name}</CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 最新數據 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold">${analysis.latest_data?.close?.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">最新價格</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${analysis.latest_data?.change_pct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {analysis.latest_data?.change_pct >= 0 ? '+' : ''}{analysis.latest_data?.change_pct?.toFixed(2)}%
            </div>
            <div className="text-sm text-muted-foreground">漲跌幅</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{analysis.technical_indicators?.rsi?.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">RSI</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{analysis.technical_indicators?.volume_ratio?.toFixed(1)}x</div>
            <div className="text-sm text-muted-foreground">交易量比率</div>
          </div>
        </div>

        {/* 信號強度圖表 */}
        {chartData.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold mb-4">近期信號強度</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="strength" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 最近信號 */}
        {analysis.signals && analysis.signals.length > 0 && (
          <div>
            <h4 className="text-lg font-semibold mb-4">最近信號</h4>
            <div className="space-y-2">
              {analysis.signals.slice(-5).map((signal, index) => (
                <div key={index} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <div className="font-medium">{signal.description}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(signal.date).toLocaleDateString()} - ${signal.price?.toFixed(2)}
                    </div>
                  </div>
                  <Badge variant={signal.strength >= 70 ? "default" : signal.strength >= 50 ? "secondary" : "outline"}>
                    {signal.strength?.toFixed(0)}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// 導航組件
function Navigation() {
  const location = useLocation()
  
  return (
    <nav className="border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2">
            <BarChart3 className="h-6 w-6" />
            <span className="font-bold text-xl">股票分析系統</span>
          </Link>
          
          <div className="flex space-x-4">
            <Link to="/">
              <Button variant={location.pathname === '/' ? 'default' : 'ghost'}>
                <DollarSign className="h-4 w-4 mr-2" />
                市場概覽
              </Button>
            </Link>
            <Link to="/search">
              <Button variant={location.pathname === '/search' ? 'default' : 'ghost'}>
                <Search className="h-4 w-4 mr-2" />
                股票搜索
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}

// 主應用組件
function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App

