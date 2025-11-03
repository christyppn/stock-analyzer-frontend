import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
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
import './App.css'

// API基礎URL
const API_BASE = '/api'

// 主頁組件
function HomePage() {
  const [potentialStocks, setPotentialStocks] = useState({ US: [], HK: [] })
  const [volumeSurgeStocks, setVolumeSurgeStocks] = useState({ US: [], HK: [] })
  const [loading, setLoading] = useState(true)
  const [activeMarket, setActiveMarket] = useState('US')

  useEffect(() => {
    fetchPotentialStocks()
    fetchVolumeSurgeStocks()
  }, [])

  const fetchPotentialStocks = async () => {
    try {
      const [usResponse, hkResponse] = await Promise.all([
        fetch(`${API_BASE}/stocks/potential?market=US&limit=10`),
        fetch(`${API_BASE}/stocks/potential?market=HK&limit=10`)
      ])
      
      const usData = await usResponse.json()
      const hkData = await hkResponse.json()
      
      setPotentialStocks({ 
        US: usData.stocks || [], 
        HK: hkData.stocks || [] 
      })
    } catch (error) {
      console.error('獲取潛力股票失敗:', error)
    }
  }

  const fetchVolumeSurgeStocks = async () => {
    try {
      const [usResponse, hkResponse] = await Promise.all([
        fetch(`${API_BASE}/stocks/volume-surge?market=US`),
        fetch(`${API_BASE}/stocks/volume-surge?market=HK`)
      ])
      
      const usData = await usResponse.json()
      const hkData = await hkResponse.json()
      
      setVolumeSurgeStocks({ 
        US: usData.stocks || [], 
        HK: hkData.stocks || [] 
      })
      setLoading(false)
    } catch (error) {
      console.error('獲取交易量激增股票失敗:', error)
      setLoading(false)
    }
  }

  const refreshData = () => {
    setLoading(true)
    fetchPotentialStocks()
    fetchVolumeSurgeStocks()
  }

  const formatPrice = (price) => {
    return typeof price === 'number' ? `$${price.toFixed(2)}` : 'N/A'
  }

  const formatPercent = (percent) => {
    if (typeof percent !== 'number') return 'N/A'
    const sign = percent >= 0 ? '+' : ''
    return `${sign}${percent.toFixed(2)}%`
  }

  const getPercentClass = (percent) => {
    if (typeof percent !== 'number') return 'neutral'
    return percent >= 0 ? 'positive' : 'negative'
  }

  if (loading) {
    return (
      <div className="loading">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        載入中...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 潛力股票排行榜 */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            潛力股票排行榜
          </h2>
          <button 
            onClick={refreshData} 
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            刷新數據
          </button>
        </div>
        <p className="text-gray-600 mb-4">基於技術指標和交易量分析的高潛力股票</p>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveMarket('US')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeMarket === 'US' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Globe className="h-4 w-4 inline mr-2" />
            美國市場
          </button>
          <button
            onClick={() => setActiveMarket('HK')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeMarket === 'HK' 
                ? 'bg-orange-600 text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Building2 className="h-4 w-4 inline mr-2" />
            香港市場
          </button>
        </div>

        <div className="bg-gray-50 rounded-lg">
          {potentialStocks[activeMarket]?.length > 0 ? (
            potentialStocks[activeMarket].map((stock, index) => (
              <div key={stock.symbol} className="stock-item">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-medium">{stock.symbol}</div>
                    <div className="text-sm text-gray-500">{stock.name}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatPrice(stock.latest_price)}</div>
                  <div className={`text-sm ${getPercentClass(stock.change_pct)}`}>
                    評分: {stock.score} {formatPercent(stock.change_pct)}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-gray-500">
              <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
              暫無潛力股票數據
            </div>
          )}
        </div>
      </div>

      {/* 交易量激增股票 */}
      <div className="card">
        <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
          <Activity className="h-5 w-5" />
          交易量激增股票
        </h2>
        <p className="text-gray-600 mb-4">近期交易量出現異常增長的股票</p>

        <div className="bg-gray-50 rounded-lg">
          {volumeSurgeStocks[activeMarket]?.length > 0 ? (
            volumeSurgeStocks[activeMarket].map((stock) => (
              <div key={stock.symbol} className="stock-item">
                <div>
                  <div className="font-medium">{stock.symbol}</div>
                  <div className="text-sm text-gray-500">{stock.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatPrice(stock.latest_price)}</div>
                  <div className="text-sm text-orange-600">
                    交易量 {stock.volume_ratio?.toFixed(1)}x
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-gray-500">
              <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
              暫無交易量激增數據
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// 搜索頁面組件
function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/stocks/search?q=${encodeURIComponent(query)}`)
      const data = await response.json()
      setResults(data.results || [])
    } catch (error) {
      console.error('搜索失敗:', error)
    }
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <h1 className="text-2xl font-bold mb-2">股票搜索與分析</h1>
        <p className="text-gray-600 mb-6">搜索並分析特定股票的潛力信號</p>

        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="輸入股票代碼 (如: AAPL, 0700.HK)"
            className="input-field flex-1"
          />
          <button type="submit" disabled={loading} className="btn-primary">
            <Search className="h-4 w-4 mr-2" />
            搜索
          </button>
        </form>

        {loading && (
          <div className="loading">
            <RefreshCw className="h-6 w-6 animate-spin mr-2" />
            搜索中...
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-medium mb-3">搜索結果</h3>
            <div className="bg-gray-50 rounded-lg">
              {results.map((stock) => (
                <div key={stock.symbol} className="stock-item cursor-pointer hover:bg-gray-100">
                  <div>
                    <div className="font-medium">{stock.symbol}</div>
                    <div className="text-sm text-gray-500">{stock.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-blue-600">{stock.market}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// 主應用組件
function App() {
  return (
    <Router>
      <div className="app">
        <div className="container mx-auto px-4 py-8">
          {/* 頂部導航 */}
          <header className="mb-8">
            <div className="flex items-center justify-between">
              <Link to="/" className="flex items-center gap-2 text-white">
                <BarChart3 className="h-8 w-8" />
                <span className="text-2xl font-bold">股票分析系統</span>
              </Link>
              <nav className="flex gap-4">
                <Link to="/" className="text-white hover:text-blue-200 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  市場概覽
                </Link>
                <Link to="/search" className="text-white hover:text-blue-200 flex items-center gap-2">
                  <Search className="h-4 w-4" />
                  股票搜索
                </Link>
              </nav>
            </div>
          </header>

          {/* 頁面標題 */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">股票潛力分析系統</h1>
            <p className="text-blue-100">基於K線信號和交易量分析的智能股票篩選</p>
          </div>

          {/* 路由內容 */}
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  )
}

export default App
