import React, { useState, useEffect } from "react";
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
  const [userName, setUserName] = useState("");
  const [users, setUsers] = useState([]);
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

  // ✅ Backend'den kullanıcıları çek
  useEffect(() => {
    /*
    // İstersen statik veriyi tamamen kaldırabilirsin.
    setUsers([
      { id: 1, name: "Mehmet Yılmaz", email: "mehmet.yilmaz@example.com", phone: "0501-234-5678", role: "Admin" },
      { id: 2, name: "Ayşe Demir", email: "ayse.demir@example.com", phone: "0507-654-3210", role: "User" },
      { id: 3, name: "Ali Can", email: "ali.can@example.com", phone: "0530-123-4567", role: "User" },
      { id: 4, name: "Fatma Şahin", email: "fatma.sahin@example.com", phone: "0543-789-1234", role: "User" },
      { id: 5, name: "Ahmet Özdemir", email: "ahmet.ozdemir@example.com", phone: "0506-456-7890", role: "User" },
      { id: 6, name: "Zeynep Kılıç", email: "zeynep.kilic@example.com", phone: "0532-321-6549", role: "Admin" },
      { id: 7, name: "Mustafa Aslan", email: "mustafa.aslan@example.com", phone: "0505-987-6543", role: "User" },
    ]);
    */
    axios.get("http://localhost:8080/api/users")
      .then(response => {
        setUsers(response.data);
      })
      .catch(error => {
        console.error("Error fetching users:", error);
      });
  }, []);

  useEffect(() => {
    // Get user name from localStorage
    const storedUserName = localStorage.getItem("userName");
    if (storedUserName) {
      setUserName(storedUserName);
    }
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

  // ✅ Backend'e PUT isteği (güncelleme)
  const handleEditSave = () => {
    // Basic validation
    if (!editUserData.name || !editUserData.email || !editUserData.phone) {
      alert("Please fill in all required fields");
      return;
    }
  
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // DÜZELTİLDİ
    if (!emailRegex.test(editUserData.email)) {
      alert("Please enter a valid email address");
      return;
    }
  
    axios.put(`http://localhost:8080/api/users/${selectedUser.id}`, editUserData)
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
      <h1>{t("userManagement")}</h1>
      
      {sortedUsers.length === 0 ? (
        <div className="no-results">
          <p>No users found. Try adjusting your search criteria.</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th onClick={() => requestSort('id')} className="sortable-header">
                    {t("id")} {getSortIndicator('id')}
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
                title={t("firstPage")}
              >
                ««
              </button>
              <button 
                className="page-button" 
                onClick={() => paginate(currentPage - 1)} 
                disabled={currentPage === 1}
                title={t("previousPage")}
              >
                «
              </button>
              <span className="page-info">
                {t("pageIndicator", { current: currentPage, total: totalPages })}
              </span>
              <button 
                className="page-button" 
                onClick={() => paginate(currentPage + 1)} 
                disabled={currentPage === totalPages}
                title={t("nextPage")}
              >
                »
              </button>
              <button 
                className="page-button" 
                onClick={() => paginate(totalPages)} 
                disabled={currentPage === totalPages}
                title={t("lastPage")}
              >
                »»
              </button>
            </div>
          </div>

        </>
      )}
    </div>
  );

  return (
    <>
      <Header variant="admin" /> {/* Bu satır eksikti */}
  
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
            <h2>Cafe Admin</h2>
          </div>
          <div className="admin-profile">
            <div className="admin-avatar">{userName.charAt(0)}</div>
            <div className="admin-info">
              <p className="admin-name">{userName}</p>
              <p className="admin-status">{t("online")}</p>
            </div>
          </div>
          <div className="sidebar-menu">
            <Link to="/admin" className="sidebar-link" onClick={closeSidebar}>
              <div
                className={`sidebar-item ${activeTab === "dashboard" ? "active" : ""}`}
                onClick={() => setActiveTab("dashboard")}
              >
                <i className="fas fa-tachometer-alt"></i>
                <span>{t("dashboard")}</span>
              </div>
            </Link>
  
            <Link to="/admin/users" className="sidebar-link" onClick={closeSidebar}>
              <div
                className={`sidebar-item ${activeTab === "users" ? "active" : ""}`}
                onClick={() => setActiveTab("users")}
              >
                <i className="fas fa-users"></i>
                <span>{t("users")}</span>
              </div>
            </Link>
  
            <Link to="/admin/reservations" className="sidebar-link" onClick={closeSidebar}>
              <div
                className={`sidebar-item ${activeTab === "reservations" ? "active" : ""}`}
                onClick={() => setActiveTab("reservations")}
              >
                <i className="fas fa-calendar-check"></i>
                <span>{t("reservations")}</span>
              </div>
            </Link>
  
            <Link to="/admin/view-menu" className="sidebar-link" onClick={closeSidebar}>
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