import React from "react";
import { Link } from "react-router-dom";
import "../Styles/ManagerSidebar.css";

function ManagerSidebar({ isCollapsed, toggleSidebar, isMobileOpen }) {
  return (
    <div className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-header">
        <h2>{!isCollapsed && "Manager Panel"}</h2>
        <button className="sidebar-toggle" onClick={toggleSidebar}>
          <i className={`fas ${isCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i>
        </button>
      </div>
      <div className="manager-profile-mini">
        <div className="manager-profile-avatar">M</div>
        {!isCollapsed && (
          <div className="manager-profile-info">
            <span className="manager-profile-name">Başar Çelebi</span>
            <span className="manager-profile-role">Cafe Manager</span>
          </div>
        )}
      </div>
      <div className="sidebar-menu">
        <Link to="/manager/dashboard" className="sidebar-link active">
          <div className="sidebar-item">
            <i className="fas fa-tachometer-alt"></i>
            {!isCollapsed && <span>Dashboard</span>}
          </div>
        </Link>
        <Link to="/manager/users" className="sidebar-link">
          <div className="sidebar-item">
            <i className="fas fa-users"></i>
            {!isCollapsed && <span>Staff & Users</span>}
          </div>
        </Link>
        <Link to="/manager/products" className="sidebar-link">
          <div className="sidebar-item">
            <i className="fas fa-cogs"></i>
            {!isCollapsed && <span>Manage Products</span>}
          </div>
        </Link>
        <Link to="/manager/reservations" className="sidebar-link">
          <div className="sidebar-item">
            <i className="fas fa-calendar-check"></i>
            {!isCollapsed && <span>Reservations</span>}
          </div>
        </Link>
        <Link to="/manager/reports" className="sidebar-link">
          <div className="sidebar-item">
            <i className="fas fa-chart-line"></i>
            {!isCollapsed && <span>Reports & Analytics</span>}
          </div>
        </Link>
      </div>
      <div className="sidebar-footer">
        <Link to="/" className="sidebar-link">
          <div className="sidebar-item">
            <i className="fas fa-sign-out-alt"></i>
            {!isCollapsed && <span>Logout</span>}
          </div>
        </Link>
      </div>
    </div>
  );
}

export default ManagerSidebar;