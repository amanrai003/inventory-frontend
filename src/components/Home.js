import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ITEM_API_URL = 'http://127.0.0.1:5000/api/items';

const initialProductState = {
  name: '',
  sku: '',
  category: '',
  quantity: '',
  unit_price: '',
  supplier_id: '',
};

export default function Home() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [formValues, setFormValues] = useState(initialProductState);
  const [formStatus, setFormStatus] = useState({ type: '', message: '' });
  const [isSaving, setIsSaving] = useState(false);

  const [editingProduct, setEditingProduct] = useState(null);
  const [editValues, setEditValues] = useState(initialProductState);
  const [editStatus, setEditStatus] = useState({ type: '', message: '' });
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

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
      } else {
        console.error('Unexpected status while fetching products.');
      }
    } catch (error) {
      console.error('Unable to fetch products', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleFieldChange = (setter) => (event) => {
    const { name, value } = event.target;
    setter((prev) => ({ ...prev, [name]: value }));
  };

  const validateProduct = (values) => {
    if (!values.name || !values.sku) {
      return 'Name and SKU are required.';
    }
    if (!values.category || !values.quantity || !values.unit_price || !values.supplier_id) {
      return 'Please fill in all the fields.';
    }
    if (Number(values.quantity) <= 0) {
      return 'Quantity should be greater than 0.';
    }
    if (Number(values.unit_price) <= 0) {
      return 'Unit price should be greater than 0.';
    }
    return '';
  };

  const handleAddProduct = async (event) => {
    event.preventDefault();
    setFormStatus({ type: '', message: '' });
    const validationMessage = validateProduct(formValues);
    if (validationMessage) {
      setFormStatus({ type: 'error', message: validationMessage });
      return;
    }

    setIsSaving(true);
    try {
      const response = await axios.post(
        ITEM_API_URL,
        {
          name: formValues.name,
          sku: formValues.sku,
          category: formValues.category,
          quantity: Number(formValues.quantity),
          unit_price: Number(formValues.unit_price),
          supplier_id: formValues.supplier_id,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders,
          },
        }
      );

      if (response.status === 201 && response.data?.message === '✅ Product added successfully!') {
        setFormStatus({ type: 'success', message: 'Product added successfully.' });
        setFormValues(initialProductState);
        fetchProducts();
      } else {
        setFormStatus({
          type: 'error',
          message: response.data?.message || 'Something went wrong. Please try again.',
        });
      }
    } catch (error) {
      const apiMessage = error.response?.data?.message || 'Unable to add product at the moment.';
      setFormStatus({ type: 'error', message: apiMessage });
    } finally {
      setIsSaving(false);
    }
  };

  const startEditing = (product) => {
    setEditingProduct(product);
    setEditValues({
      name: product.name,
      sku: product.sku,
      category: product.category,
      quantity: product.quantity,
      unit_price: product.unit_price,
      supplier_id: product.supplier_id,
    });
    setEditStatus({ type: '', message: '' });
    setIsEditModalOpen(true);
  };

  const cancelEditing = () => {
    setEditingProduct(null);
    setEditValues(initialProductState);
    setEditStatus({ type: '', message: '' });
    setIsEditModalOpen(false);
  };

  const handleUpdateProduct = async (event) => {
    event.preventDefault();
    if (!editingProduct) return;

    setEditStatus({ type: '', message: '' });
    const validationMessage = validateProduct(editValues);
    if (validationMessage) {
      setEditStatus({ type: 'error', message: validationMessage });
      return;
    }

    setIsUpdating(true);
    try {
      const response = await axios.put(
        `${ITEM_API_URL}/${editingProduct.id || editingProduct._id}`,
        {
          name: editValues.name,
          sku: editValues.sku,
          category: editValues.category,
          quantity: Number(editValues.quantity),
          unit_price: Number(editValues.unit_price),
          supplier_id: editValues.supplier_id,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            ...authHeaders,
          },
        }
      );

      if (response.status === 200 && response.data?.message === '✅ Product updated successfully!') {
        setEditStatus({ type: 'success', message: 'Product updated successfully.' });
        fetchProducts();
        setTimeout(() => {
          cancelEditing();
        }, 600);
      } else {
        setEditStatus({
          type: 'error',
          message: response.data?.error || 'Unable to update product. Please try again.',
        });
      }
    } catch (error) {
      const apiMessage = error.response?.data?.error || 'Unable to update product right now.';
      setEditStatus({ type: 'error', message: apiMessage });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Delete this product permanently?')) {
      return;
    }
    try {
      const response = await axios.delete(`${ITEM_API_URL}/${productId}`, {
        headers: { ...authHeaders },
      });
      if (response.status === 200 && response.data?.message === '🗑 Product deleted successfully!') {
        fetchProducts();
        if ((editingProduct?.id || editingProduct?._id) === productId) {
          cancelEditing();
        }
      } else {
        alert(response.data?.error || 'Unable to delete product. Please try again.');
      }
    } catch (error) {
      alert(error.response?.data?.error || 'Something went wrong while deleting the product.');
    }
  };

  return (
    <div className="dashboard-wrapper container-fluid py-4">
      <section className="home-hero mb-4">
        <div className="row align-items-center">
          <div className="col-lg-6 mb-4 mb-lg-0">
            <h1 className="home-hero-title">
              Smart Inventory Dashboard
            </h1>
            <p className="home-hero-subtitle">
              Add and manage products, then unlock AI-powered forecasting, reorder suggestions, and rich sales insights for every item.
            </p>
            <div className="d-flex flex-wrap gap-2 mt-3">
              <button
                type="button"
                className="btn btn-light btn-lg"
                onClick={() => navigate('/ai')}
              >
                Open AI Analytics
              </button>
              <button
                type="button"
                className="btn btn-outline-light btn-lg"
                onClick={() => navigate('/sales')}
              >
                Go to Sales
              </button>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <div className="home-ai-card">
                  <div className="home-ai-icon">📈</div>
                  <h5>Demand Forecast</h5>
                  <p>Predict the next 30 days of demand using historical sales data.</p>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="home-ai-card">
                  <div className="home-ai-icon">🛒</div>
                  <h5>Reorder Suggestions</h5>
                  <p>Get smart reorder quantities based on forecasted demand and stock.</p>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="home-ai-card">
                  <div className="home-ai-icon">💡</div>
                  <h5>Inventory Insights</h5>
                  <p>See velocity and anomaly detection for every tracked product.</p>
                </div>
              </div>
              <div className="col-12 col-md-6">
                <div className="home-ai-card">
                  <div className="home-ai-icon">📊</div>
                  <h5>Visual Charts</h5>
                  <p>Daily sales, category shares, top sellers, and stock level snapshots.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="d-flex flex-column flex-lg-row gap-4">
        <div className="dashboard-panel flex-grow-1">
          <h2 className="dashboard-title">Quick Add Product</h2>
          <p className="dashboard-subtitle">Create a new item and it appears in the inventory instantly.</p>

          <form className="dashboard-form" onSubmit={handleAddProduct}>
            <div className="form-group mb-3">
              <label className="form-label">Product Name</label>
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Enter product name"
                name="name"
                value={formValues.name}
                onChange={handleFieldChange(setFormValues)}
              />
            </div>
            <div className="form-group mb-3">
              <label className="form-label">SKU</label>
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Unique SKU"
                name="sku"
                value={formValues.sku}
                onChange={handleFieldChange(setFormValues)}
              />
            </div>
            <div className="form-group mb-3">
              <label className="form-label">Category</label>
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Category"
                name="category"
                value={formValues.category}
                onChange={handleFieldChange(setFormValues)}
              />
            </div>
            <div className="form-group mb-3">
              <label className="form-label">Quantity</label>
              <input
                type="number"
                className="form-control form-control-lg"
                placeholder="Enter quantity"
                name="quantity"
                value={formValues.quantity}
                onChange={handleFieldChange(setFormValues)}
              />
            </div>
            <div className="form-group mb-3">
              <label className="form-label">Unit Price</label>
              <input
                type="number"
                className="form-control form-control-lg"
                placeholder="Enter unit price"
                name="unit_price"
                value={formValues.unit_price}
                onChange={handleFieldChange(setFormValues)}
              />
            </div>
            <div className="form-group mb-3">
              <label className="form-label">Supplier ID</label>
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Supplier reference"
                name="supplier_id"
                value={formValues.supplier_id}
                onChange={handleFieldChange(setFormValues)}
              />
            </div>

            {formStatus.message && (
              <div className={`dashboard-alert ${formStatus.type === 'error' ? 'error' : 'success'}`}>
                {formStatus.message}
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg w-100" disabled={isSaving}>
              {isSaving ? 'Saving product…' : 'Add product'}
            </button>
          </form>
        </div>

        <div className="dashboard-panel flex-grow-1">
          <div className="d-flex align-items-center justify-content-between">
            <div>
              <h2 className="dashboard-title mb-0">Inventory</h2>
              <p className="dashboard-subtitle mb-0">All products are listed below.</p>
            </div>
            <button className="btn btn-outline-secondary" onClick={fetchProducts} disabled={loadingProducts}>
              {loadingProducts ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>

          <div className="table-responsive mt-3">
            <table className="table table-hover align-middle">
              <thead className="table-dark">
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Supplier</th>
                  <th>Created</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-4">
                      {loadingProducts ? 'Loading products…' : 'No products available yet.'}
                    </td>
                  </tr>
                )}
                {products.map((product, index) => (
                  <tr key={product.id || product._id || index}>
                    <td>{index + 1}</td>
                    <td className="fw-semibold">{product.name}</td>
                    <td>{product.sku}</td>
                    <td>{product.category}</td>
                    <td>{product.quantity}</td>
                    <td>${Number(product.unit_price).toFixed(2)}</td>
                    <td>{product.supplier_id}</td>
                    <td>{product.created_at ? new Date(product.created_at).toLocaleDateString() : '—'}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => startEditing(product)}>
                        Update
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteProduct(product.id || product._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isEditModalOpen && editingProduct && (
        <div className="modal-overlay">
          <div className="modal-panel">
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h2 className="dashboard-title mb-1">Update Product</h2>
                <p className="dashboard-subtitle mb-0">Editing: {editingProduct.name}</p>
              </div>
              <button className="btn btn-sm btn-outline-secondary" onClick={cancelEditing}>
                Close
              </button>
            </div>

            <form className="dashboard-form" onSubmit={handleUpdateProduct}>
              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label className="form-label">Product Name</label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    name="name"
                    value={editValues.name}
                    onChange={handleFieldChange(setEditValues)}
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label">SKU</label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    name="sku"
                    value={editValues.sku}
                    onChange={handleFieldChange(setEditValues)}
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label">Category</label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    name="category"
                    value={editValues.category}
                    onChange={handleFieldChange(setEditValues)}
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label">Quantity</label>
                  <input
                    type="number"
                    className="form-control form-control-lg"
                    name="quantity"
                    value={editValues.quantity}
                    onChange={handleFieldChange(setEditValues)}
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label">Unit Price</label>
                  <input
                    type="number"
                    className="form-control form-control-lg"
                    name="unit_price"
                    value={editValues.unit_price}
                    onChange={handleFieldChange(setEditValues)}
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label">Supplier ID</label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    name="supplier_id"
                    value={editValues.supplier_id}
                    onChange={handleFieldChange(setEditValues)}
                  />
                </div>
              </div>

              {editStatus.message && (
                <div className={`dashboard-alert mt-3 ${editStatus.type === 'error' ? 'error' : 'success'}`}>
                  {editStatus.message}
                </div>
              )}

              <div className="mt-3 d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary btn-lg" onClick={cancelEditing}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-success btn-lg" disabled={isUpdating}>
                  {isUpdating ? 'Updating…' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
