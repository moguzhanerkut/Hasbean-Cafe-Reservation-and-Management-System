import React, { useState, useEffect } from "react";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer/Footer";
import "../Styles/Menu.css";
import axios from "axios";
import { useTranslation } from "react-i18next";

function Menu() {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterOption, setFilterOption] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [showQuickView, setShowQuickView] = useState(null);
  const [featuredItems, setFeaturedItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await axios.get("http://localhost:8080/api/products");
        const productsData = response.data;

        const groupedProducts = {};
        const uniqueCategories = new Set();

        productsData.forEach(product => {
          if (!groupedProducts[product.category]) {
            groupedProducts[product.category] = [];
          }
          groupedProducts[product.category].push(product);
          uniqueCategories.add(product.category);
        });

        setProducts(groupedProducts);
        setCategories(Array.from(uniqueCategories));
        const featured = productsData.filter(product => product.featured);
        setFeaturedItems(featured);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching products:", error);
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleCategoryClick = (category) => {
    setIsLoading(true);
    setSelectedCategory(category);
    setTimeout(() => setIsLoading(false), 500);
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleFilterChange = (event) => {
    setFilterOption(event.target.value);
  };

  const openQuickView = (item) => {
    setShowQuickView(item);
  };

  const closeQuickView = () => {
    setShowQuickView(null);
  };

  const getFilteredItems = () => {
    let filtered = [];

    if (selectedCategory === "All") {
      Object.values(products).forEach(categoryProducts => {
        filtered = [...filtered, ...categoryProducts];
      });
    } else {
      filtered = products[selectedCategory] || [];
    }

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterOption === "featured") {
      filtered = filtered.filter(item => item.featured);
    }

    return filtered;
  };

  const getTranslatedCategoryName = (category) => {
    if (category === "All") return t("all");
    return category;
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="loading-container">
          <div className="loading-spinner"></div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <section className="section-menu">
        <div className="text-menu">
          <h1>{t("ourMenu")}</h1>
          <p>{t("menuSubtitle")}</p>
        </div>
      </section>

      <section className="elementor-section">
        <div className="container">
          <div className="ova-heading">
            <h2>{t("ourDeliciousOfferings")}</h2>
            <p className="description">{t("menuDescription")}</p>
            <span className="bg-title">{t("menu")}</span>
          </div>

          {featuredItems.length > 0 && (
            <div className="featured-items-section">
              <h2 className="featured-heading">{t("featuredItems")}</h2>
              <div className="featured-carousel">
                {featuredItems.map((item, index) => (
                  <div className="featured-item" key={index}>
                    <div className="featured-badge">{t("popular")}</div>
                    <img src={item.image} alt={item.name} />
                    <h3>{item.name}</h3>
                    <p className="category-tag">{item.category}</p>
                    <div className="price">${item.price.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="menu-controls">
            <div className="search-container">
              <input
                type="text"
                placeholder={t("searchPlaceholder")}
                value={searchTerm}
                onChange={handleSearch}
                className="search-input"
              />
              <span className="search-icon">🔍</span>
            </div>
            <div className="filter-container">
              <select value={filterOption} onChange={handleFilterChange} className="filter-select">
                <option value="all">{t("allItems")}</option>
                <option value="featured">{t("featuredItems")}</option>
              </select>
            </div>
          </div>

          <div className="category-buttons">
            <button
              key="All"
              onClick={() => handleCategoryClick("All")}
              className={selectedCategory === "All" ? "active" : ""}
            >
              {t("all")}
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleCategoryClick(category)}
                className={selectedCategory === category ? "active" : ""}
              >
                {getTranslatedCategoryName(category)}
              </button>
            ))}
          </div>

          <div className="menu-category">
            <h2>{getTranslatedCategoryName(selectedCategory)}</h2>
            {getFilteredItems().length === 0 ? (
              <div className="no-results">
                <p>{t("noItemsFound")}</p>
              </div>
            ) : (
              <div className="menu-items">
                {getFilteredItems().map((item) => (
                  <div className="menu-item" key={item.id}>
                    {item.featured && <div className="featured-label">{t("featured")}</div>}
                    <img src={item.image} alt={item.name} />
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                    <div className="item-details">
                      <div className="price">${item.price.toFixed(2)}</div>
                    </div>
                    <button className="quick-view-btn" onClick={() => openQuickView(item)}>
                      {t("quickView")}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {showQuickView && (
            <div className="quick-view-overlay" onClick={closeQuickView}>
              <div className="quick-view-modal" onClick={e => e.stopPropagation()}>
                <button className="close-modal" onClick={closeQuickView}>×</button>
                <div className="modal-content">
                  <div className="modal-image">
                    <img src={showQuickView.image} alt={showQuickView.name} />
                  </div>
                  <div className="modal-details">
                    <h2>{showQuickView.name}</h2>
                    <p className="description-large">{showQuickView.description}</p>
                    <div className="price-large">${showQuickView.price.toFixed(2)}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <section className="customer-favorites">
            <div className="container">
              <h2>{t("customerFavorites")}</h2>
              <p>{t("favoritesSubtitle")}</p>
              <div className="favorites-grid">
                {featuredItems.slice(0, 3).map((item, index) => (
                  <div className="favorite-item" key={index}>
                    <div className="favorite-rank">{index + 1}</div>
                    <img src={item.image} alt={item.name} />
                    <div className="favorite-details">
                      <h3>{item.name}</h3>
                      <p>${item.price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Menu;