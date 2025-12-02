import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const ITEM_API_URL = 'http://127.0.0.1:5000/api/items';
const SALES_API_URL = 'http://127.0.0.1:5000/api/sales';

const initialSaleForm = {
  product_id: '',
  qty: '',
  sale_date: '',
};

export default function Sales() {
  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  const [saleForm, setSaleForm] = useState(initialSaleForm);
  const [saleStatus, setSaleStatus] = useState({ type: '', message: '' });
  const [isRecordingSale, setIsRecordingSale] = useState(false);

  const [historyProductId, setHistoryProductId] = useState('');
  const [historyDays, setHistoryDays] = useState('');
  const [historyStatus, setHistoryStatus] = useState({ type: '', message: '' });
  const [historyData, setHistoryData] = useState([]);
  const [isFetchingHistory, setIsFetchingHistory] = useState(false);

  const [totalStatus, setTotalStatus] = useState({ type: '', message: '' });
  const [totalSales, setTotalSales] = useState(null);
  const [isFetchingTotal, setIsFetchingTotal] = useState(false);

  const authHeaders = useMemo(() => {
    const token = localStorage.getItem('accessToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setIsLoadingProducts(true);
    try {
      const response = await axios.get(ITEM_API_URL, {
        headers: { ...authHeaders },
      });
      if (response.status === 200 || response.status === 201) {
        setProducts(response.data);
      } else {
        setSaleStatus({ type: 'error', message: 'Unable to load products list.' });
      }
    } catch (error) {
      setSaleStatus({
        type: 'error',
        message: error.response?.data?.message || 'Unable to load products right now.',
      });
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const handleSaleInputChange = (event) => {
    const { name, value } = event.target;
    setSaleForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRecordSale = async (event) => {
    event.preventDefault();
    setSaleStatus({ type: '', message: '' });

    if (!saleForm.product_id || !saleForm.qty || !saleForm.sale_date) {
      setSaleStatus({ type: 'error', message: 'All fields are required.' });
      return;
    }
    if (Number(saleForm.qty) <= 0) {
      setSaleStatus({ type: 'error', message: 'Quantity must be greater than 0.' });
      return;
    }

    setIsRecordingSale(true);
    try {
      const response = await axios.post(
        SALES_API_URL,
        {
          product_id: Number(saleForm.product_id),
          qty: Number(saleForm.qty),
          sale_date: saleForm.sale_date,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders,
          },
        }
      );

      if (response.status === 201) {
        setSaleStatus({ type: 'success', message: response.data?.message || 'Sale recorded.' });
        setSaleForm(initialSaleForm);
      } else {
        setSaleStatus({
          type: 'error',
          message: response.data?.error || 'Unable to record sale. Please try again.',
        });
      }
    } catch (error) {
      const apiMessage = error.response?.data?.error || error.response?.data?.message || 'Unable to record sale.';
      setSaleStatus({ type: 'error', message: apiMessage });
    } finally {
      setIsRecordingSale(false);
    }
  };

  const handleFetchHistory = async () => {
    setHistoryStatus({ type: '', message: '' });
    setHistoryData([]);

    if (!historyProductId) {
      setHistoryStatus({ type: 'error', message: 'Select a product to view its sales history.' });
      return;
    }

    setIsFetchingHistory(true);
    try {
      const response = await axios.get(`${SALES_API_URL}/${historyProductId}`, {
        headers: { ...authHeaders },
        params: historyDays ? { days: historyDays } : {},
      });

      if (response.status === 200) {
        setHistoryData(response.data?.sales_history || []);
        setHistoryStatus({
          type: 'success',
          message: `Loaded ${response.data?.sales_history?.length || 0} record(s).`,
        });
      } else {
        setHistoryStatus({
          type: 'error',
          message: response.data?.message || 'Unable to load sales history.',
        });
      }
    } catch (error) {
      const status = error.response?.status;
      if (status === 404) {
        setHistoryStatus({ type: 'error', message: 'No sales found for this product.' });
      } else {
        setHistoryStatus({
          type: 'error',
          message: error.response?.data?.error || 'Unable to load sales history right now.',
        });
      }
    } finally {
      setIsFetchingHistory(false);
    }
  };

  const handleFetchTotal = async () => {
    setTotalStatus({ type: '', message: '' });
    setTotalSales(null);

    if (!historyProductId) {
      setTotalStatus({ type: 'error', message: 'Select a product to see total sales.' });
      return;
    }

    setIsFetchingTotal(true);
    try {
      const response = await axios.get(`${SALES_API_URL}/${historyProductId}/total`, {
        headers: { ...authHeaders },
      });
      if (response.status === 200) {
        setTotalSales(response.data?.total_sales ?? 0);
        setTotalStatus({ type: 'success', message: 'Total sales loaded.' });
      } else {
        setTotalStatus({ type: 'error', message: 'Unable to load total sales right now.' });
      }
    } catch (error) {
      setTotalStatus({
        type: 'error',
        message: error.response?.data?.error || 'Unable to load total sales.',
      });
    } finally {
      setIsFetchingTotal(false);
    }
  };

  return (
    <div className="sales-wrapper container-fluid py-4">
      <div className="d-flex flex-column flex-lg-row gap-4">
        <div className="dashboard-panel flex-grow-1">
          <h2 className="dashboard-title">Record a Sale</h2>
          <p className="dashboard-subtitle">Log sales with product, quantity, and date.</p>

          <form className="dashboard-form" onSubmit={handleRecordSale}>
            <div className="mb-3">
              <label className="form-label">Product</label>
              <select
                className="form-select form-select-lg"
                name="product_id"
                value={saleForm.product_id}
                onChange={handleSaleInputChange}
                disabled={isLoadingProducts}
              >
                <option value="">Select product</option>
                {products.map((product) => (
                  <option key={product.id || product._id} value={product.id || product._id}>
                    {product.name} ({product.sku})
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Quantity</label>
              <input
                type="number"
                className="form-control form-control-lg"
                placeholder="Qty sold"
                name="qty"
                value={saleForm.qty}
                onChange={handleSaleInputChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Sale Date</label>
              <input
                type="date"
                className="form-control form-control-lg"
                name="sale_date"
                value={saleForm.sale_date}
                onChange={handleSaleInputChange}
              />
            </div>

            {saleStatus.message && (
              <div className={`dashboard-alert ${saleStatus.type === 'error' ? 'error' : 'success'}`}>
                {saleStatus.message}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg w-100" disabled={isRecordingSale}>
              {isRecordingSale ? 'Recording…' : 'Record Sale'}
            </button>
          </form>
        </div>

        <div className="dashboard-panel flex-grow-1">
          <h2 className="dashboard-title">Sales Insights</h2>
          <p className="dashboard-subtitle">Pull history or totals for any product.</p>

          <div className="mb-3">
            <label className="form-label">Product</label>
            <select
              className="form-select form-select-lg"
              value={historyProductId}
              onChange={(e) => setHistoryProductId(e.target.value)}
              disabled={isLoadingProducts}
            >
              <option value="">Select product</option>
              {products.map((product) => (
                <option key={product.id || product._id} value={product.id || product._id}>
                  {product.name} ({product.sku})
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Past Days (optional)</label>
            <input
              type="number"
              className="form-control form-control-lg"
              placeholder="e.g. 30"
              value={historyDays}
              onChange={(e) => setHistoryDays(e.target.value)}
            />
            <small className="text-muted">Leave blank to load entire history.</small>
          </div>

          <div className="d-flex gap-2 flex-wrap mb-3">
            <button className="btn btn-outline-primary flex-grow-1" onClick={handleFetchHistory} disabled={isFetchingHistory}>
              {isFetchingHistory ? 'Loading history…' : 'Get Sales History'}
            </button>
            <button className="btn btn-outline-success flex-grow-1" onClick={handleFetchTotal} disabled={isFetchingTotal}>
              {isFetchingTotal ? 'Loading total…' : 'Get Total Sales'}
            </button>
          </div>

          {historyStatus.message && (
            <div className={`dashboard-alert ${historyStatus.type === 'error' ? 'error' : 'success'}`}>
              {historyStatus.message}
            </div>
          )}

          {totalStatus.message && (
            <div className={`dashboard-alert mt-2 ${totalStatus.type === 'error' ? 'error' : 'success'}`}>
              {totalStatus.message}
            </div>
          )}

          {totalSales !== null && (
            <div className="total-sales-pill mt-3">
              Total units sold: <span>{totalSales}</span>
            </div>
          )}
        </div>
      </div>

      {historyData.length > 0 && (
        <div className="dashboard-panel mt-4">
          <div className="d-flex justify-content-between align-items-center">
            <h2 className="dashboard-title mb-0">Sales History</h2>
            <span className="badge bg-secondary fs-6">{historyData.length} record(s)</span>
          </div>

          <div className="table-responsive mt-3">
            <table className="table table-striped align-middle">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                {historyData.map((entry, index) => (
                  <tr key={`${entry.sale_date}-${index}`}>
                    <td>{index + 1}</td>
                    <td>{entry.sale_date}</td>
                    <td>{entry.qty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

