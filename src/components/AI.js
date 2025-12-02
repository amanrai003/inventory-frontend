import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const ITEM_API_URL = 'http://127.0.0.1:5000/api/items';
const AI_API_URL = 'http://127.0.0.1:5000/api/ai';

export default function AI() {
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Forecast state
  const [forecastData, setForecastData] = useState(null);
  const [loadingForecast, setLoadingForecast] = useState(false);

  // Reorder state
  const [reorderData, setReorderData] = useState(null);
  const [loadingReorder, setLoadingReorder] = useState(false);

  // Insights state
  const [insightsData, setInsightsData] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  // Charts state
  const [dailySalesData, setDailySalesData] = useState(null);
  const [loadingDailySales, setLoadingDailySales] = useState(false);

  const [categorySalesData, setCategorySalesData] = useState(null);
  const [loadingCategorySales, setLoadingCategorySales] = useState(false);

  const [topProductsData, setTopProductsData] = useState(null);
  const [loadingTopProducts, setLoadingTopProducts] = useState(false);

  const [stockLevelsData, setStockLevelsData] = useState(null);
  const [loadingStockLevels, setLoadingStockLevels] = useState(false);

  const authHeaders = useMemo(() => {
    const token = localStorage.getItem('accessToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const response = await axios.get(ITEM_API_URL, {
        headers: { ...authHeaders },
      });
      if (response.status === 200 || response.status === 201) {
        setProducts(response.data);
      }
    } catch (error) {
      console.error('Unable to fetch products', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  const getNumericProductId = () => {
    const numericId = Number(selectedProductId);
    return Number.isFinite(numericId) ? numericId : null;
  };

  const handleForecast = async () => {
    if (!selectedProductId) {
      alert('Please select a product first');
      return;
    }
    const numericId = getNumericProductId();
    if (numericId === null) {
      alert('Selected product ID is invalid.');
      return;
    }
    setLoadingForecast(true);
    setForecastData(null);
    try {
      const response = await axios.get(`${AI_API_URL}/forecast/${numericId}`, {
        headers: { ...authHeaders },
      });
      if (response.status === 200) {
        setForecastData(response.data);
      }
    } catch (error) {
      console.error('Forecast error:', error);
      alert(error.response?.data?.error || 'Failed to fetch forecast');
    } finally {
      setLoadingForecast(false);
    }
  };

  const handleReorder = async () => {
    if (!selectedProductId) {
      alert('Please select a product first');
      return;
    }
    const numericId = getNumericProductId();
    if (numericId === null) {
      alert('Selected product ID is invalid.');
      return;
    }
    setLoadingReorder(true);
    setReorderData(null);
    try {
      const response = await axios.get(`${AI_API_URL}/reorder/${numericId}`, {
        headers: { ...authHeaders },
      });
      if (response.status === 200) {
        setReorderData(response.data);
      }
    } catch (error) {
      console.error('Reorder error:', error);
      alert(
        error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          'Failed to fetch reorder suggestion'
      );
    } finally {
      setLoadingReorder(false);
    }
  };

  const handleInsights = async () => {
    if (!selectedProductId) {
      alert('Please select a product first');
      return;
    }
    const numericId = getNumericProductId();
    if (numericId === null) {
      alert('Selected product ID is invalid.');
      return;
    }
    setLoadingInsights(true);
    setInsightsData(null);
    try {
      const response = await axios.get(`${AI_API_URL}/insights/${numericId}`, {
        headers: { ...authHeaders },
      });
      if (response.status === 200) {
        setInsightsData(response.data);
      }
    } catch (error) {
      console.error('Insights error:', error);
      alert(error.response?.data?.error || 'Failed to fetch insights');
    } finally {
      setLoadingInsights(false);
    }
  };

  const handleDailySalesChart = async () => {
    if (!selectedProductId) {
      alert('Please select a product first');
      return;
    }
    const numericId = getNumericProductId();
    if (numericId === null) {
      alert('Selected product ID is invalid.');
      return;
    }
    setLoadingDailySales(true);
    setDailySalesData(null);
    try {
      const response = await axios.get(`${AI_API_URL}/charts/daily_sales/${numericId}`, {
        headers: { ...authHeaders },
      });
      if (response.status === 200) {
        setDailySalesData(response.data);
      }
    } catch (error) {
      console.error('Daily sales chart error:', error);
      alert(error.response?.data?.error || 'Failed to fetch daily sales data');
    } finally {
      setLoadingDailySales(false);
    }
  };

  const handleCategorySalesChart = async () => {
    setLoadingCategorySales(true);
    setCategorySalesData(null);
    try {
      const response = await axios.get(`${AI_API_URL}/charts/category_sales`, {
        headers: { ...authHeaders },
      });
      if (response.status === 200) {
        setCategorySalesData(response.data);
      }
    } catch (error) {
      console.error('Category sales chart error:', error);
      alert(error.response?.data?.error || 'Failed to fetch category sales data');
    } finally {
      setLoadingCategorySales(false);
    }
  };

  const handleTopProductsChart = async () => {
    setLoadingTopProducts(true);
    setTopProductsData(null);
    try {
      const response = await axios.get(`${AI_API_URL}/charts/top_products`, {
        headers: { ...authHeaders },
      });
      if (response.status === 200) {
        setTopProductsData(response.data);
      }
    } catch (error) {
      console.error('Top products chart error:', error);
      alert(error.response?.data?.error || 'Failed to fetch top products data');
    } finally {
      setLoadingTopProducts(false);
    }
  };

  const handleStockLevelsChart = async () => {
    setLoadingStockLevels(true);
    setStockLevelsData(null);
    try {
      const response = await axios.get(`${AI_API_URL}/charts/stock_levels`, {
        headers: { ...authHeaders },
      });
      if (response.status === 200) {
        setStockLevelsData(response.data);
      }
    } catch (error) {
      console.error('Stock levels chart error:', error);
      alert(error.response?.data?.error || 'Failed to fetch stock levels data');
    } finally {
      setLoadingStockLevels(false);
    }
  };

  return (
    <div className="ai-wrapper container-fluid py-4">
      <div className="mb-4">
        <h1 className="ai-title">🤖 AI-Powered Inventory Analytics</h1>
        <p className="ai-subtitle">Leverage AI to forecast demand, optimize reordering, and gain actionable insights</p>
      </div>

      <div className="row g-4">
        {/* Product Selection */}
        <div className="col-12">
          <div className="ai-card">
            <h3 className="ai-card-title">Select Product</h3>
            <div className="d-flex gap-3 align-items-end">
              <div className="flex-grow-1">
                <label className="form-label">Choose a product for analysis</label>
                <select
                  className="form-select form-select-lg"
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  disabled={loadingProducts}
                >
                  <option value="">-- Select Product --</option>
                  {products.map((product) => (
                    <option key={product.id || product._id} value={product.id || product._id}>
                      {product.name} (ID: {product.id || product._id})
                    </option>
                  ))}
                </select>
              </div>
              <button className="btn btn-outline-secondary" onClick={fetchProducts} disabled={loadingProducts}>
                {loadingProducts ? 'Loading...' : 'Refresh'}
              </button>
            </div>
          </div>
        </div>

        {/* Forecast Section */}
        <div className="col-12 col-md-6">
          <div className="ai-card">
            <h3 className="ai-card-title">📈 Demand Forecast</h3>
            <p className="ai-card-desc">Predict sales for the next 30 days based on historical data</p>
            <button className="btn btn-primary w-100 mb-3" onClick={handleForecast} disabled={loadingForecast || !selectedProductId}>
              {loadingForecast ? 'Forecasting...' : 'Get Forecast'}
            </button>
            {forecastData && (
              <div className="ai-result">
                <h5>Predicted Sales (Next 30 Days)</h5>
                <div className="forecast-list">
                  {(Array.isArray(forecastData.predicted_next_30_days)
                    ? forecastData.predicted_next_30_days
                    : Object.values(forecastData.predicted_next_30_days || {})
                  ).map((pred, idx) => (
                    <div key={idx} className="forecast-item">
                      <span>Day {idx + 1}:</span>
                      <strong>{Number(pred).toFixed(2)} units</strong>
                    </div>
                  ))}
                </div>
                {(
                  Array.isArray(forecastData.predicted_next_30_days) &&
                  forecastData.predicted_next_30_days.length > 0
                ) || Object.keys(forecastData.predicted_next_30_days || {}).length > 0 ? (
                  <div className="mt-3">
                    <strong>Average Daily Forecast:</strong>{' '}
                    {(() => {
                      const values = Array.isArray(forecastData.predicted_next_30_days)
                        ? forecastData.predicted_next_30_days
                        : Object.values(forecastData.predicted_next_30_days || {});
                      const total = values.reduce((sum, val) => sum + Number(val || 0), 0);
                      return (total / values.length).toFixed(2);
                    })()}{' '}
                    units
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>

        {/* Reorder Section */}
        <div className="col-12 col-md-6">
          <div className="ai-card">
            <h3 className="ai-card-title">🛒 Reorder Suggestion</h3>
            <p className="ai-card-desc">AI-recommended reorder quantity based on forecast</p>
            <button className="btn btn-success w-100 mb-3" onClick={handleReorder} disabled={loadingReorder || !selectedProductId}>
              {loadingReorder ? 'Analyzing...' : 'Get Reorder Suggestion'}
            </button>
            {reorderData && (
              <div className="ai-result">
                <div className="reorder-info">
                  <div className="reorder-item">
                    <span>Suggested Quantity:</span>
                    <strong className="text-success">{reorderData.suggested_qty} units</strong>
                  </div>
                  <div className="reorder-item">
                    <span>Current Stock:</span>
                    <strong>{reorderData.current_stock} units</strong>
                  </div>
                  <div className="reorder-item">
                    <span>Reason:</span>
                    <em>{reorderData.reason || 'Based on demand forecast'}</em>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Insights Section */}
        <div className="col-12 col-md-6">
          <div className="ai-card">
            <h3 className="ai-card-title">💡 Inventory Insights</h3>
            <p className="ai-card-desc">Velocity classification and anomaly detection</p>
            <button className="btn btn-info w-100 mb-3" onClick={handleInsights} disabled={loadingInsights || !selectedProductId}>
              {loadingInsights ? 'Analyzing...' : 'Get Insights'}
            </button>
            {insightsData && (
              <div className="ai-result">
                <div className="insight-item">
                  <span>Sales Velocity:</span>
                  <strong className={`velocity-${insightsData.velocity?.toLowerCase()}`}>
                    {insightsData.velocity}
                  </strong>
                </div>
                <div className="insight-item">
                  <span>Anomaly Detected:</span>
                  <strong className={insightsData.anomaly ? 'text-danger' : 'text-success'}>
                    {insightsData.anomaly ? 'Yes ⚠️' : 'No ✓'}
                  </strong>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Daily Sales Chart */}
        <div className="col-12 col-md-6">
          <div className="ai-card">
            <h3 className="ai-card-title">📊 Daily Sales Chart Data</h3>
            <p className="ai-card-desc">Last 30 days sales data for visualization</p>
            <button className="btn btn-warning w-100 mb-3" onClick={handleDailySalesChart} disabled={loadingDailySales || !selectedProductId}>
              {loadingDailySales ? 'Loading...' : 'Get Daily Sales Data'}
            </button>
            {dailySalesData && (
              <div className="ai-result">
                <p><strong>Total Days:</strong> {dailySalesData.dates?.length || 0}</p>
                <p><strong>Total Quantity Sold:</strong> {dailySalesData.quantities?.reduce((a, b) => a + b, 0) || 0} units</p>
                <div className="chart-data-preview">
                  <small>Dates: {dailySalesData.dates?.slice(0, 5).join(', ')}...</small>
                  <br />
                  <small>Quantities: {dailySalesData.quantities?.slice(0, 5).join(', ')}...</small>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Category Sales Chart */}
        <div className="col-12 col-md-6">
          <div className="ai-card">
            <h3 className="ai-card-title">🥧 Category Sales Chart</h3>
            <p className="ai-card-desc">Category-wise sales distribution</p>
            <button className="btn btn-secondary w-100 mb-3" onClick={handleCategorySalesChart} disabled={loadingCategorySales}>
              {loadingCategorySales ? 'Loading...' : 'Get Category Sales'}
            </button>
            {categorySalesData && (
              <div className="ai-result">
                {Array.isArray(categorySalesData) ? (
                  <div>
                    {categorySalesData.map((item, idx) => (
                      <div key={idx} className="chart-item">
                        <strong>{item.category || 'Unknown'}:</strong> {item.total_sales || 0} units
                      </div>
                    ))}
                  </div>
                ) : (
                  <pre>{JSON.stringify(categorySalesData, null, 2)}</pre>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Top Products Chart */}
        <div className="col-12 col-md-6">
          <div className="ai-card">
            <h3 className="ai-card-title">🏆 Top 5 Products</h3>
            <p className="ai-card-desc">Best selling products bar chart data</p>
            <button className="btn btn-danger w-100 mb-3" onClick={handleTopProductsChart} disabled={loadingTopProducts}>
              {loadingTopProducts ? 'Loading...' : 'Get Top Products'}
            </button>
            {topProductsData && (
              <div className="ai-result">
                <div className="top-products-list">
                  {topProductsData.product_names?.map((name, idx) => (
                    <div key={idx} className="top-product-item">
                      <span>{idx + 1}. {name}</span>
                      <strong>{topProductsData.quantities?.[idx] || 0} units</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stock Levels Chart */}
        <div className="col-12">
          <div className="ai-card">
            <h3 className="ai-card-title">📦 Stock Levels Chart</h3>
            <p className="ai-card-desc">Current stock levels for all products</p>
            <button className="btn btn-dark w-100 mb-3" onClick={handleStockLevelsChart} disabled={loadingStockLevels}>
              {loadingStockLevels ? 'Loading...' : 'Get Stock Levels'}
            </button>
            {stockLevelsData && (
              <div className="ai-result">
                <div className="stock-levels-grid">
                  {stockLevelsData.product_names?.map((name, idx) => (
                    <div key={idx} className="stock-item">
                      <span>{name}</span>
                      <strong className={stockLevelsData.stock?.[idx] < 10 ? 'text-danger' : 'text-success'}>
                        {stockLevelsData.stock?.[idx] || 0} units
                      </strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

