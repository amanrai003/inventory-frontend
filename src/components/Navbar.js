import React, { useMemo, useState } from 'react'
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Navbar(props) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const navigate = useNavigate();

  const authHeaders = useMemo(() => {
    const token = localStorage.getItem('accessToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    setIsMenuOpen(false);
    window.location.href = '/';
  };

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchTerm(value);
    if (!value || value.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    performSearch(value.trim());
  };

  const performSearch = async (term) => {
    setIsSearching(true);
    try {
      const response = await axios.get('http://127.0.0.1:5000/api/items', {
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
      });

      if (response.status === 200 || response.status === 201) {
        const allItems = Array.isArray(response.data) ? response.data : [];
        const lowered = term.toLowerCase();
        const filtered = allItems.filter(
          (item) =>
            item.name?.toLowerCase().includes(lowered) ||
            item.sku?.toLowerCase().includes(lowered)
        );
        setSearchResults(filtered.slice(0, 8));
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (searchTerm.trim().length >= 2) {
      performSearch(searchTerm.trim());
    } else {
      setSearchResults([]);
    }
  };

  const handleResultClick = (item) => {
    setSearchTerm(item.name || '');
    setSearchResults([]);
    navigate('/home');
  };

  return (
    <div>
      <navBar className="navbar navbar-expand-lg bg-dark">
        <div className="container-fluid">
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarSupportedContent">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <a className="nav-link active text-white fs-4" aria-current="page" href="/home">Home</a>
              </li>
              <li className="nav-item">
                <a className="nav-link active text-white fs-4" aria-current="page" href="/about">About</a>
              </li>
              <li className="nav-item">
                <a className="nav-link active text-white fs-4" aria-current="page" href="/sales">Sales</a>
              </li>
              <li className="nav-item">
                <a className="nav-link active text-white fs-4" aria-current="page" href="/ai">AI</a>
              </li>
            </ul>
            <div className="navbar-search-wrapper">
              <form className="d-flex" role="search" onSubmit={handleSearchSubmit}>
                <input
                  className="form-control me-2"
                  type="search"
                  placeholder="Search products by name or SKU"
                  aria-label="Search"
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
                <button className="btn btn-primary fs-5" type="submit">
                  {isSearching ? '...' : 'Search'}
                </button>
              </form>
              {searchResults.length > 0 && (
                <div className="navbar-search-results">
                  {searchResults.map((item) => (
                    <button
                      key={item.id || item._id}
                      type="button"
                      className="search-result-item"
                      onClick={() => handleResultClick(item)}
                    >
                      <span className="search-result-name">{item.name}</span>
                      {item.sku && (
                        <span className="search-result-sku">SKU: {item.sku}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
              {searchTerm.trim().length >= 2 && !isSearching && searchResults.length === 0 && (
                <div className="navbar-search-results empty">
                  <span className="search-result-empty">No matching products found.</span>
                </div>
              )}
            </div>
            <div className="user-menu-container ms-3">
              <button type="button" className="user-avatar" onClick={toggleMenu}>
                <span>U</span>
              </button>
              {isMenuOpen && (
                <div className="user-dropdown">
                  <button type="button" className="dropdown-item text-start" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

      </navBar>
    </div>
  )
}
