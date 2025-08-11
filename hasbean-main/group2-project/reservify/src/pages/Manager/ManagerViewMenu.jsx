import React, { useState, useEffect } from "react";
import Axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import Header from "../../components/Layout/Header";
import { useTranslation } from "react-i18next";
import "../Styles/ViewMenu.css";
import "../Styles/AdminPanel.css";
import "../Styles/AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState("menu");
  const [userName, setUserName] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    // Clear any stored authentication data
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userPhone");
    
    // Redirect to login page
    navigate('/signin');
  };

  useEffect(() => {
    // Get user info from localStorage
    const email = localStorage.getItem("userEmail");
      if (!email) return;
  
    Axios.get(`http://localhost:8080/api/auth/user/${email}`)
      .then(res => {
        const user = res.data;
        setUserName(user.name);
      })
      .catch(err => console.error(err))});
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const closeSidebar = () => {
    setSidebarOpen(false);
  };
  
  return (
        <div className="admin-dashboard">
                {/* Burger Menu Button */}
                <div className="burger-menu" onClick={toggleSidebar}>
                  <div className="burger-menu-icon">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
                
                {/* Overlay for mobile */}
                <div 
                  className={`overlay ${sidebarOpen ? 'active' : ''}`} 
                  onClick={closeSidebar}
                ></div>
        
                {/* Sidebar */}
                <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                  <div className="sidebar-header">
                    <h2>Cafe Manager</h2>
                  </div>
                  <div className="admin-profile">
                    <div className="admin-avatar">{userName.charAt(0)}</div>
                    <div className="admin-info">
                      <p className="admin-name">{userName}</p>
                      <p className="admin-status"> {t("online")}</p>
                    </div>
                  </div>
                  <div className="sidebar-menu">
                    <Link to="/manager" className="sidebar-link" onClick={closeSidebar}>
                      <div
                        className={`sidebar-item ${activeTab === "dashboard" ? "active" : ""}`}
                        onClick={() => setActiveTab("dashboard")}
                      >
                        <i className="fas fa-tachometer-alt"></i>
                        <span>{t("dashboard")}</span>
                      </div>
                    </Link>
          
                    <Link to="/manager/users" className="sidebar-link" onClick={closeSidebar}>
                      <div
                        className={`sidebar-item ${activeTab === "users" ? "active" : ""}`}
                        onClick={() => setActiveTab("users")}
                      >
                        <i className="fas fa-users"></i>
                        <span>{t("users")}</span>
                      </div>
                    </Link>
          
                    <Link to="/manager/reservations" className="sidebar-link" onClick={closeSidebar}>
                      <div
                        className={`sidebar-item ${activeTab === "reservations" ? "active" : ""}`}
                        onClick={() => setActiveTab("reservations")}
                      >
                        <i className="fas fa-calendar-check"></i>
                        <span>{t("reservations")}</span>
                      </div>
                    </Link>
          
                    <Link to="/manager/products" className="sidebar-link" onClick={closeSidebar}>
                      <div
                        className={`sidebar-item ${activeTab === "menu" ? "active" : ""}`}
                        onClick={() => setActiveTab("menu")}
                      >
                        <i className="fas fa-utensils"></i>
                        <span>{t("menu")}</span>
                      </div>
                    </Link>
                  </div>
                  <div className="sidebar-footer">
                    <div className="sidebar-item" onClick={handleLogout} style={{ cursor: 'pointer' }}>
                      <i className="fas fa-sign-out-alt"></i>
                      <span>{t("logout")}</span>
                    </div>
                  </div>
                </div>
    
          <div className="main-content">
            <ViewMenu />
          </div>
        </div>
      );
}

function ViewMenu() {
  const { t } = useTranslation();
  const [menuItems, setMenuItems] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "id", direction: "ascending" });
  const [filterCategory, setFilterCategory] = useState("all");
  const [categories, setCategories] = useState(["Coffee", "Tea", "Pastry", "Snack"]);
  const [viewMode, setViewMode] = useState("table");
  
  const [selectedItem, setSelectedItem] = useState(null);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const [isDetailViewOpen, setDetailViewOpen] = useState(false);

  useEffect(() => {
    Axios.get("http://localhost:8080/api/products")
      .then(response => setMenuItems(response.data))
      .catch(error => console.error("Error fetching products:", error));
  }, []);

  // Sorting function
  const requestSort = (key) => {
    let direction = "ascending";
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });
  };

  const getSortedAndFilteredItems = () => {
    let filteredItems = [...menuItems];
    
    if (filterCategory !== "all") {
      filteredItems = filteredItems.filter(item => item.category === filterCategory);
    }
    
    if (searchTerm) {
      const lowercasedSearch = searchTerm.toLowerCase();
      filteredItems = filteredItems.filter(item => 
        item.name.toLowerCase().includes(lowercasedSearch) || 
        item.description.toLowerCase().includes(lowercasedSearch)
      );
    }
    
    if (sortConfig.key) {
      filteredItems.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? 1 : -1;
        }
        return 0;
      });
    }
    
    return filteredItems;
  };

  const sortedAndFilteredItems = getSortedAndFilteredItems();
  
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentMenuItems = sortedAndFilteredItems.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const openEditDialog = (item) => {
    setSelectedItem(item);
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (item) => {
    setSelectedItem(item);
    setDeleteDialogOpen(true);
  };

  const openAddProductDialog = () => {
    setSelectedItem({ 
      id: null, 
      name: "", 
      description: "", 
      price: "", 
      image: "", 
      category: categories[0],
      featured: false 
    });
    setAddDialogOpen(true);
  };

  const openDetailView = (item) => {
    setSelectedItem(item);
    setDetailViewOpen(true);
  };

  const handleAddOrEditProduct = () => {
    const formData = new FormData();
    
    // Product JSON data
    const productData = {
      id: selectedItem.id,
      name: selectedItem.name,
      description: selectedItem.description,
      price: selectedItem.price,
      category: selectedItem.category,
      featured: selectedItem.featured,
      image: selectedItem.image || "" // Include image URL in JSON data
    };
    
    // Add product data as JSON blob
    const productBlob = new Blob([JSON.stringify(productData)], {
      type: "application/json"
    });
    formData.append("product", productBlob);
    
    // Add image URL as separate field if it exists
    if (selectedItem.image && selectedItem.image.trim() !== "") {
      formData.append("imageUrl", selectedItem.image);
    }
    
    const url = selectedItem.id
      ? `http://localhost:8080/api/products/${selectedItem.id}`
      : `http://localhost:8080/api/products`;
    
    const method = selectedItem.id ? "put" : "post";
    
    // Log for debugging
    console.log("Sending product with image URL:", selectedItem.image);
    
    Axios({
      method: method,
      url: url,
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data"
      }
    })
      .then(response => {
        console.log("Response from server:", response.data);
        if (selectedItem.id) {
          setMenuItems(menuItems.map(item =>
            item.id === selectedItem.id ? response.data : item
          ));
        } else {
          setMenuItems([...menuItems, response.data]);
        }
        setEditDialogOpen(false);
        setAddDialogOpen(false);
      })
      .catch(error => {
        console.error("Error saving product:", error);
        alert("Error saving product. Please check console for details.");
      });
  };
  
  
  
  
  

  const handleDeleteProduct = () => {
    Axios.delete(`http://localhost:8080/api/products/${selectedItem.id}`)
      .then(() => {
        setMenuItems(menuItems.filter((item) => item.id !== selectedItem.id));
        setDeleteDialogOpen(false);
      })
      .catch(error => {
        console.error("Error deleting product:", error);
        alert("Product could not be deleted.");
      });
  };
  

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
  
    reader.onloadend = () => {
      setSelectedItem((prev) => ({
        ...prev,
        image: reader.result,     // Görsel önizleme için base64
        imageFile: file           // Backend'e göndermek için dosya
      }));
    };
  
    if (file) {
      reader.readAsDataURL(file);
    }
  };

  
  

  const handleBulkDelete = () => {
    const selectedIds = document.querySelectorAll('input[name="selectItem"]:checked');
    const idsToDelete = Array.from(selectedIds).map(checkbox => parseInt(checkbox.value));
  
    // Her ürün için DELETE isteği gönder
    Promise.all(
      idsToDelete.map(id =>
        Axios.delete(`http://localhost:8080/api/products/${id}`)
      )
    )
      .then(() => {
        setMenuItems(menuItems.filter(item => !idsToDelete.includes(item.id)));
      })
      .catch(error => {
        console.error("Error deleting products:", error);
        alert("Some products could not be deleted.");
      });
  };
  

  const handleSelectAllItems = (e) => {
    const checkboxes = document.querySelectorAll('input[name="selectItem"]');
    checkboxes.forEach(checkbox => {
      checkbox.checked = e.target.checked;
    });
  };

  const isAnyItemSelected = () => {
    const checkboxes = document.querySelectorAll('input[name="selectItem"]:checked');
    return checkboxes.length > 0;
  };

  const resetFilters = () => {
    setSearchTerm("");
    setFilterCategory("all");
    setSortConfig({ key: "id", direction: "ascending" });
    setCurrentPage(1);
  };

  const handleAddCategory = () => {
    const newCategory = prompt("Enter a new category name:");
    if (newCategory && !categories.includes(newCategory)) {
      setCategories([...categories, newCategory]);
    }
  };

  return (
    <>
    <Header variant="manager" />
    <div className="view-menu">
      <h1>{t("menumanagement")}</h1>
      
      <div className="view-controls">
        <div className="view-mode-toggle">
          <button 
            className={`view-mode-button ${viewMode === "table" ? "active" : ""}`} 
            onClick={() => setViewMode("table")}
          >
            <span className="icon">📋</span> {t("tableView")}
          </button>
          <button 
            className={`view-mode-button ${viewMode === "grid" ? "active" : ""}`} 
            onClick={() => setViewMode("grid")}
          >
            <span className="icon">🧩</span> {t("gridView")}
          </button>
        </div>
        
        <div className="add-product-button-container">
          <button className="add-product-button" onClick={openAddProductDialog}>
            <span className="icon">➕</span> {t("addProduct")}
          </button>
        </div>
      </div>
      
      <div className="filters-container">
        <div className="search-container">
          <input
            type="text"
            placeholder={t("searchProducts")}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="search-input"
          />
        </div>
        
        <div className="category-filter">
          <select 
            value={filterCategory} 
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="category-select"
          >
            <option value="all">{t("allCategories")}</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          <button className="add-category-button" onClick={handleAddCategory}>
            <span className="icon">+</span>
          </button>
        </div>
        
        <div className="items-per-page">
          <label>{t("itemsPerPage")}: </label>
          <select 
            value={itemsPerPage} 
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>
        
        <button className="reset-filters-button" onClick={resetFilters}>
          {t("resetFilters")}
        </button>
      </div>
      
      {isAnyItemSelected() && (
        <div className="bulk-actions">
          <button className="bulk-delete-button" onClick={handleBulkDelete}>
            {t("delete")}
          </button>
        </div>
      )}

      {viewMode === "table" ? (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th className="sortable-header" onClick={() => requestSort("id")}>
                  {t("id")} {sortConfig.key === "id" && (sortConfig.direction === "ascending" ? "↑" : "↓")}
                </th>
                <th className="sortable-header" onClick={() => requestSort("name")}>
                  {t("name")} {sortConfig.key === "name" && (sortConfig.direction === "ascending" ? "↑" : "↓")}
                </th>
                <th>{t("description")}</th>
                <th className="sortable-header" onClick={() => requestSort("price")}>
                  {t("price")} {sortConfig.key === "price" && (sortConfig.direction === "ascending" ? "↑" : "↓")}
                </th>
                <th className="sortable-header" onClick={() => requestSort("category")}>
                  {t("category")} {sortConfig.key === "category" && (sortConfig.direction === "ascending" ? "↑" : "↓")}
                </th>
                <th>{t("action")}</th>
              </tr>
            </thead>
            <tbody>
              {currentMenuItems.map((item) => (
                <tr key={item.id} className={item.featured ? "featured-row" : ""}>
                  <td>{item.id}</td>
                  <td>
                    <div className="item-name-cell" onClick={() => openDetailView(item)}>
                      {item.image && (
                        <div className="item-thumbnail">
                          <img src={item.image} alt={item.name} />
                        </div>
                      )}
                      <span>{item.name}</span>
                    </div>
                  </td>
                  <td className="description-cell">{item.description}</td>
                  <td>₺{item.price}</td>
                  <td>{item.category}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="view-button" onClick={() => openDetailView(item)}>
                        {t("view")}
                      </button>
                      <button className="edit-button" onClick={() => openEditDialog(item)}>
                        {t("edit")}
                      </button>
                      <button className="delete-button" onClick={() => openDeleteDialog(item)}>
                        {t("delete")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid-container">
          {currentMenuItems.map(item => (
            <div key={item.id} className={`grid-item ${item.featured ? "featured-grid-item" : ""}`}>
              
              <div className="grid-item-image" onClick={() => openDetailView(item)}>
                {item.image ? (
                  <img src={item.image} alt={item.name} />
                ) : (
                  <div className="placeholder-image">No Image</div>
                )}
              </div>
              
              <div className="grid-item-info">
                <h3>{item.name}</h3>
                <div className="grid-item-category">{item.category}</div>
                <div className="grid-item-price">₺{item.price}</div>
                <p className="grid-item-description">{item.description}</p>
              </div>
              
              <div className="grid-item-actions">
                <button className="view-button" onClick={() => openDetailView(item)}>
                  {t("view")}
                </button>
                <button className="edit-button" onClick={() => openEditDialog(item)}>
                  {t("edit")}
                </button>
                <button className="delete-button" onClick={() => openDeleteDialog(item)}>
                  {t("delete")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="pagination">
        <button onClick={() => paginate(currentPage - 1)} disabled={currentPage === 1}>
          {t("previous")}
        </button>
        <div className="page-numbers">
          {Array.from({ length: Math.ceil(sortedAndFilteredItems.length / itemsPerPage) }).map((_, index) => (
            <button 
              key={index} 
              onClick={() => paginate(index + 1)}
              className={currentPage === index + 1 ? "active" : ""}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <button
          onClick={() => paginate(currentPage + 1)}
          disabled={indexOfLastItem >= sortedAndFilteredItems.length}
        >
          {t("next")}
        </button>
      </div>
      
      <div className="menu-stats">
        <p>{t("showingItems", { current: currentMenuItems.length, filtered: sortedAndFilteredItems.length, total: menuItems.length })}</p>
      </div>

      {(isEditDialogOpen || isAddDialogOpen) && (
        <div className="dialog-overlay">
          <div className="dialog product-form-dialog">
            <div className="dialog-header">
              <h2>{selectedItem?.id ? t("edit") : t("addProduct")}</h2>
              <button 
                className="close-button"
                onClick={() => { setEditDialogOpen(false); setAddDialogOpen(false); }}
              >
                &times;
              </button>
            </div>
            
            <div className="form-grid">
              <div className="form-group">
                <label>{t("productName")}</label>
                <input
                  type="text"
                  className="form-control"
                  value={selectedItem?.name || ""}
                  onChange={(e) =>
                    setSelectedItem((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder={t("enterProductName")}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>{t("price")}</label>
                <input
                  type="number"
                  className="form-control"
                  step="0.01"
                  min="0"
                  value={selectedItem?.price || ""}
                  onChange={(e) =>
                    setSelectedItem((prev) => ({ ...prev, price: e.target.value }))
                  }
                  placeholder="0.00"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>{t("category")}</label>
                <select
                  className="form-control"
                  value={selectedItem?.category || ""}
                  onChange={(e) =>
                    setSelectedItem((prev) => ({ ...prev, category: e.target.value }))
                  }
                >
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group featured-checkbox">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    checked={selectedItem?.featured || false}
                    onChange={(e) =>
                      setSelectedItem((prev) => ({ ...prev, featured: e.target.checked }))
                    }
                  />
                  <span className="checkbox-label">{t("featuredProduct")}</span>
                </label>
              </div>
            </div>
            
            <div className="form-group">
              <label>{t("description")}</label>
              <textarea
                className="form-control"
                value={selectedItem?.description || ""}
                onChange={(e) =>
                  setSelectedItem((prev) => ({ ...prev, description: e.target.value }))
                }
                rows="4"
                placeholder={t("enterProductDescription")}
              />
            </div>
            
            <div className="image-section">
              <div className="form-group">
                <label>Product Image URL</label>
                <input 
                type="url" 
                className="form-control"
                placeholder="https://example.com/image.jpg" 
                value={selectedItem?.image || ""}
                onChange={(e) => {
                  const imageUrl = e.target.value;
                  console.log("Image URL changed to:", imageUrl);
                  setSelectedItem((prev) => ({ ...prev, image: imageUrl }));
                }}
              />
              </div>
              
              <div className="image-preview-container">
                {selectedItem?.image ? (
                  <div className="image-preview">
                    <img src={selectedItem.image} alt="Product Preview" onError={(e) => e.target.src = 'placeholder-image.jpg'} />
                    <button 
                      className="remove-image-btn"
                      onClick={() => setSelectedItem(prev => ({ ...prev, image: "" }))}
                    >
                      <span className="icon">&#128465;</span>
                      Remove Image
                    </button>
                  </div>
                ) : (
                  <div className="no-image-placeholder">
                    <span className="placeholder-icon">&#128247;</span>
                    <p>No image URL provided</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="dialog-actions">
              <button 
                className="btn-cancel"
                onClick={() => { setEditDialogOpen(false); setAddDialogOpen(false); }}
              >
                {t("cancel")}
              </button>
              <button 
                className={`btn btn-primary ${(!selectedItem?.name || !selectedItem?.price) ? 'disabled' : ''}`}
                onClick={handleAddOrEditProduct}
                disabled={!selectedItem?.name || !selectedItem?.price}
              >
                {selectedItem?.id ? t("updateProduct") : t("addProduct")}
              </button>
            </div>
          </div>
        </div>
      )}

      {isDeleteDialogOpen && (
        <div className="dialog-overlay">
          <div className="dialog delete-dialog">
            <h2>{t("deleteProduct")}</h2>
            <p>{t("deleteConfirmation")} <strong>{selectedItem?.name}</strong>?</p>
            <p className="warning-text">{t("irreversibleAction")}</p>
            <div className="dialog-actions">
              <button onClick={handleDeleteProduct} className="delete-confirm-button">{t("delete")}</button>
              <button onClick={() => setDeleteDialogOpen(false)}>{t("cancel")}</button>
            </div>
          </div>
        </div>
      )}
      
      {isDetailViewOpen && (
        <div className="dialog-overlay">
          <div className="dialog detail-view-dialog">
            <button className="close-button" onClick={() => setDetailViewOpen(false)}>×</button>
            
            <div className="detail-view-content">
              <div className="detail-view-image">
                {selectedItem?.image ? (
                  <img src={selectedItem.image} alt={selectedItem.name} />
                ) : (
                  <div className="no-image-placeholder">No image available</div>
                )}
                {selectedItem?.featured && <div className="featured-badge">★ {t("featuredProduct")}</div>}
              </div>
              
              <div className="detail-view-info">
                <h2>{selectedItem?.name}</h2>
                <div className="detail-category-price">
                  <span className="detail-category">{selectedItem?.category}</span>
                  <span className="detail-price">₺{selectedItem?.price}</span>
                </div>
                <p className="detail-description">{selectedItem?.description}</p>
                
                <div className="product-id">{t("product_id")}: {selectedItem?.id}</div>
              </div>
            </div>
            
            <div className="dialog-actions">
              <button className="edit-button" onClick={() => {
                setDetailViewOpen(false);
                openEditDialog(selectedItem);
              }}>
                {t("edit")}
              </button>
              <button className="delete-button" onClick={() => {
                setDetailViewOpen(false);
                openDeleteDialog(selectedItem);
              }}>
                {t("delete")}
              </button>
              <button className="btn-cancel" onClick={() => setDetailViewOpen(false)}>
              {t("cancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
}

export default AdminDashboard;