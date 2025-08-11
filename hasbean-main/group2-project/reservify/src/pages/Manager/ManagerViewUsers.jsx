import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "../Styles/ViewUsers.css";
import "../Styles/AdminPanel.css";
import "../Styles/AdminDashboard.css";
import Header from "../../components/Layout/Header";
import { useTranslation } from "react-i18next";

function ViewUsers() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [userName, setUserName] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'ascending' });
  const [activeTab, setActiveTab] = useState("users");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const itemsPerPage = 5;
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [editUserData, setEditUserData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    password: ""
  });
  

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  // ✅ Backend'den kullanıcıları çek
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
  
    axios.get(`http://localhost:8080/api/auth/user/${email}`)
      .then(res => {
        const user = res.data;
        setUserName(user.name);
      })
      .catch(err => console.error(err))

    axios.get("http://localhost:8080/api/users")
      .then(response => {
        setUsers(response.data);
      })
      .catch(error => {
        console.error("Error fetching users:", error);
      });
  }, []);

  // Sorting function
  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // Get sorted and filtered users
  const getSortedUsers = () => {
    let filteredUsers = [...users];
    
    
    // Apply sorting
    if (sortConfig.key) {
      filteredUsers.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    
    return filteredUsers;
  };

  const sortedUsers = getSortedUsers();
  const totalPages = Math.ceil(sortedUsers.length / itemsPerPage);
  const indexOfLastUser = currentPage * itemsPerPage;
  const indexOfFirstUser = indexOfLastUser - itemsPerPage;
  const currentUsers = sortedUsers.slice(indexOfFirstUser, indexOfLastUser);

  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const roleSelectRef = useRef(null);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleEdit = (user) => {
    setSelectedUser(user);
    setEditUserData(user);
    setShowEditDialog(true);
  };

  const handleDelete = (user) => {
    setSelectedUser(user);
    setShowDeleteDialog(true);
  };

  const editUser = (user) => {
    setSelectedUser(user);
    setEditUserData({...user});
    setShowEditDialog(true);
    
    // Update input values after dialog is shown
    setTimeout(() => {
      if (nameInputRef.current) nameInputRef.current.value = user.name;
      if (emailInputRef.current) emailInputRef.current.value = user.email;
      if (phoneInputRef.current) phoneInputRef.current.value = user.phone;
      if (roleSelectRef.current) roleSelectRef.current.value = user.role;
    }, 0);
  };

  // ✅ Backend'e PUT isteği (güncelleme)
  const handleEditSave = () => {
    // Collect data from refs when Save is clicked
    const updatedUserData = {
      ...editUserData,
      name: nameInputRef.current.value,
      email: emailInputRef.current.value,
      phone: phoneInputRef.current.value,
      role: roleSelectRef.current.value
    };
    
    // Basic validation
    if (!updatedUserData.name || !updatedUserData.email || !updatedUserData.phone) {
      alert("Please fill in all required fields");
      return;
    }
  
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(updatedUserData.email)) {
      alert("Please enter a valid email address");
      return;
    }
  
    axios.put(`http://localhost:8080/api/users/${selectedUser.id}`, updatedUserData)
      .then(res => {
        const updatedUser = res.data;
        const updatedUsers = users.map(u =>
          u.id === updatedUser.id ? updatedUser : u
        );
        setUsers(updatedUsers);
        setShowEditDialog(false);
      })
      .catch(err => {
        console.error("Error updating user:", err);
        alert("An error occurred while updating the user.");
      });
  };
  

  // ✅ Backend'e DELETE isteği
  const handleDeleteConfirm = () => {
    if (!selectedUser) return;
    axios.delete(`http://localhost:8080/api/users/${selectedUser.id}`)
      .then(() => {
        const updatedUsers = users.filter((user) => user.id !== selectedUser.id);
        setUsers(updatedUsers);
        setShowDeleteDialog(false);

        // If we delete the last user on a page, go to previous page
        if (currentUsers.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        }
      })
      .catch(err => {
        console.error("Error deleting user:", err);
      });
  };

  // Get sort direction indicator
  const getSortIndicator = (key) => {
    if (sortConfig.key !== key) return '↕️';
    return sortConfig.direction === 'ascending' ? '↑' : '↓';
  };

  const UsersContent = () => (
    <div className="view-users">
      <h1> {t("userManagement")}</h1>
      
      <div className="top-controls">
        
        <Link to="/manager/add-user" className="add-user-button">
          <span className="button-icon">+</span> {t("add_new_user")}
        </Link>
      </div>
      
      {sortedUsers.length === 0 ? (
        <div className="no-results">
          <p>{t("noUsersFound")}</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th onClick={() => requestSort('id')} className="sortable-header">
                    ID {getSortIndicator('id')}
                  </th>
                  <th onClick={() => requestSort('name')} className="sortable-header">
                    {t("name")} {getSortIndicator('name')}
                  </th>
                  <th onClick={() => requestSort('email')} className="sortable-header">
                    {t("email")} {getSortIndicator('email')}
                  </th>
                  <th onClick={() => requestSort('phone')} className="sortable-header">
                    {t("phone")} {getSortIndicator('phone')}
                  </th>
                  <th onClick={() => requestSort('role')} className="sortable-header">
                    {t("role")} {getSortIndicator('role')}
                  </th>
                  <th>{t("action")}</th>
                </tr>
              </thead>
              <tbody>
                {currentUsers.map((user) => (
                  <tr key={user.id} className="user-row">
                    <td>{user.id}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>
                    <td>
                      <span className={`role-badge ${user.role.toLowerCase()}`}>
                        {t(user.role.toLowerCase())}
                      </span>
                    </td>
                    <td className="action-buttons">
                      <button className="edit-button" onClick={() => handleEdit(user)} title="Edit user">
                        <span className="button-text">{t("edit")}</span>
                      </button>
                      <button className="delete-button" onClick={() => handleDelete(user)} title="Delete user">
                        <span className="button-text">{t("delete")}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination-container">
            <div className="pagination-info">
              {t("paginationInfo", {
                start: indexOfFirstUser + 1,
                end: Math.min(indexOfLastUser, sortedUsers.length),
                total: sortedUsers.length
              })}
            </div>
            <div className="pagination">
              <button 
                className="page-button" 
                onClick={() => paginate(1)} 
                disabled={currentPage === 1}
                title="First page"
              >
                ««
              </button>
              <button 
                className="page-button" 
                onClick={() => paginate(currentPage - 1)} 
                disabled={currentPage === 1}
                title="Previous page"
              >
                «
              </button>
                {t("pageIndicator", { current: currentPage, total: totalPages })}
              <button 
                className="page-button" 
                onClick={() => paginate(currentPage + 1)} 
                disabled={currentPage === totalPages}
                title="Next page"
              >
                »
              </button>
              <button 
                className="page-button" 
                onClick={() => paginate(totalPages)} 
                disabled={currentPage === totalPages}
                title="Last page"
              >
                »»
              </button>
            </div>
          </div>
        </>
      )}

      {/* Edit Dialog */}
      {showEditDialog && (
        <div className="dialog-overlay" onClick={() => setShowEditDialog(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h2>Edit User</h2>
              <button className="close-button" onClick={() => setShowEditDialog(false)}>✕</button>
            </div>
            <div className="dialog-content">
              <div className="form-group">
                <label>Name: <span className="required">*</span></label>
                <input
                  type="text"
                  ref={nameInputRef}
                  defaultValue={editUserData.name}
                  required
                />
              </div>
              <div className="form-group">
                <label> Email: <span className="required">*</span></label>
                <input
                  type="email"
                  ref={emailInputRef}
                  defaultValue={editUserData.email}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone: <span className="required">*</span></label>
                <input
                  type="text"
                  ref={phoneInputRef}
                  defaultValue={editUserData.phone}
                  required
                />
              </div>
              <div className="form-group">
                <label>Role:</label>
                <select
                  ref={roleSelectRef}
                  defaultValue={editUserData.role}
                >
                  <option value="User">User</option>
                  <option value="Admin">Admin</option>
                  <option value="Manager">Manager</option>
                </select>
              </div>
            </div>
            <div className="dialog-actions">
              <button type="button" className="cancel-button" onClick={() => setShowEditDialog(false)}>Cancel</button>
              <button type="button" className="save-button" onClick={handleEditSave}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Dialog */}
      {showDeleteDialog && (
        <div className="dialog-overlay" onClick={() => setShowDeleteDialog(false)}>
          <div className="dialog delete-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h2>Confirm Delete</h2>
              <button className="close-button" onClick={() => setShowDeleteDialog(false)}>✕</button>
            </div>
            <div className="dialog-content">
              <div className="delete-warning">
                <span className="warning-icon">⚠️</span>
                <p>Are you sure you want to delete this user?</p>
              </div>
              <div className="user-summary">
                <p><strong> {t("name")}:</strong> {selectedUser?.name}</p>
                <p><strong> {t("email")}:</strong> {selectedUser?.email}</p>
                <p><strong> {t("role")}:</strong> {selectedUser?.role}</p>
              </div>
              <p className="delete-note">This action cannot be undone.</p>
            </div>
            <div className="dialog-actions">
              <button className="cancel-button" onClick={() => setShowDeleteDialog(false)}>Cancel</button>
              <button className="delete-confirm-button" onClick={handleDeleteConfirm}>Delete User</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <Header variant="manager" /> {/* Bu satır eksikti */}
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
          <UsersContent />
        </div>
      </div>
    </>
  );
}

export default ViewUsers;