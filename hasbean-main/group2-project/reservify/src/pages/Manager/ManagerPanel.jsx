import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Axios from "axios";
import "../Styles/ManagerPanel.css";
import "../Styles/AdminDashboard.css";
import Header from "../../components/Layout/Header";
import { useTranslation } from "react-i18next";

function ManagerPanel() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [staffCount, setStaffCount] = useState(0);
  const [productCount, setProductCount] = useState(0);
  const [pendingReservations, setPendingReservations] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userName, setUserName] = useState("");

  const handleLogout = () => {
    localStorage.clear();
    navigate('/signin');
  };

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    if (!email) return;

    Axios.get(`http://localhost:8080/api/auth/user/${email}`)
      .then(res => setUserName(res.data.name))
      .catch(console.error);

    Axios.get("http://localhost:8080/api/users/staff/count")
      .then(res => setStaffCount(res.data))
      .catch(console.error);

    Axios.get("http://localhost:8080/api/products/count")
      .then(res => setProductCount(res.data))
      .catch(console.error);

    Axios.get("http://localhost:8080/api/reservations/all")
      .then(res => {
        const pending = res.data.filter(r => r.status === "Pending");
        setPendingCount(pending.length);
      })
      .catch(console.error);
  }, []);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <>
      

          <Header variant="manager" />

        <div className="dashboard-content">
          <div className="section-header">
            <h2>{t("managementQuickAccess")}</h2>
          </div>

          <div className="cards-container">
            <div className="card">
              <i className="fas fa-users card-icon"></i>
              <h3>{t("staffManagement")}</h3>
              <p>{t("staffScheduleDescription")}</p>
              <div className="card-footer">
                <span className="card-stat">{staffCount} {t("staffMembers")}</span>
                <Link to="/manager/users" className="card-button">{t("manageStaff")}</Link>
              </div>
            </div>

            <div className="card">
              <i className="fas fa-utensils card-icon"></i>
              <h3>{t("manageMenu")}</h3>
              <p>{t("updateMenuDescription")}</p>
              <div className="card-footer">
                <span className="card-stat">{productCount} {t("items")}</span>
                <Link to="/manager/products" className="card-button">{t("updateMenu")}</Link>
              </div>
            </div>

            <div className="card">
              <i className="fas fa-calendar-check card-icon"></i>
              <h3>{t("reservations")}</h3>
              <p>{t("viewAndManageReservations")}</p>
              <div className="card-footer">
                <span className="card-stat">{pendingCount} {t("pending")}</span>
                <Link to="/manager/reservations" className="card-button">{t("viewReservations")}</Link>
              </div>
            </div>

            <div className="card">
              <i className="fas fa-chart-line card-icon"></i>
              <h3>{t("mainWebsite")}</h3>
              <p>{t("mainWebsiteDescription")}</p>
              <div className="card-footer">
                <span className="card-stat">{t("active")}</span>
                <Link to="/home" className="card-button">{t("goToWebsite")}</Link>
              </div>
            </div>
          </div>
        </div>
    </>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState("dashboard");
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
      .catch(err => console.error(err))

    Axios.get("http://localhost:8080/api/users/staff/count")
      .then(response => {
        setStaffCount(response.data);
      })
      .catch(error => {
        console.error("Error fetching staff count:", error);
      });

    Axios.get("http://localhost:8080/api/products/count")
      .then(response => {
        setProductCount(response.data);
      })
      .catch(error => {
        console.error("Error fetching product count:", error);
      });

    // Fetch all reservations and count pending ones
    fetch('http://localhost:8080/api/reservations/all', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch reservations');
        }
        return response.json();
      })
      .then(data => {
        const pendingCount = data.filter(reservation => 
          reservation.status.toLowerCase() === 'pending'
        ).length;
        setPendingReservations(pendingCount);
      })
      .catch(error => {
        console.error("Error fetching reservations:", error);
      });
  }, []);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };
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
            <ManagerPanel />
          </div>
        </div>
      );
}

export default AdminDashboard;
