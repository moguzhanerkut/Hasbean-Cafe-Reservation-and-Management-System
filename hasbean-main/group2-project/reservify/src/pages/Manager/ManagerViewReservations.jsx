import React, { useState, useRef ,useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "../Styles/ViewReservations.css";
import "../Styles/AdminPanel.css";
import "../Styles/AdminDashboard.css";
import Header from "../../components/Layout/Header";
import { useTranslation } from "react-i18next";

function ViewReservations() {
  const { t } = useTranslation();
  const navigate = useNavigate();  const [reservations, setReservations] = useState([]);
  const [userName, setUserName] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("reservations");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const reservationsPerPage = 5;

  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const dateInputRef = useRef(null);
  const timeInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const personCountInputRef = useRef(null);
  const tableNumberInputRef = useRef(null);
  const specialRequestsInputRef = useRef(null);
  const statusSelectRef = useRef(null);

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
      .catch(err => console.error(err))});

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8080/api/reservations/all', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch reservations');
      }
      
      const data = await response.json();
      setReservations(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching reservations:', err);
      setError('Failed to load reservations. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  

  const filteredReservations = reservations.filter((reservation) => {
    const matchesStatus = filterStatus === "all" || reservation.status.toLowerCase() === filterStatus;
    const matchesSearch = searchTerm === "" || 
      reservation.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.phone.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesSearch;
  });
  

  const indexOfLastReservation = currentPage * reservationsPerPage;
  const indexOfFirstReservation = indexOfLastReservation - reservationsPerPage;
  const currentReservations = filteredReservations.slice(indexOfFirstReservation, indexOfLastReservation);
  const totalPages = Math.ceil(filteredReservations.length / reservationsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const openEditDialog = (reservation) => {
    // Convert date and time to string format for form inputs
    const formattedReservation = {
      ...reservation,
      date: reservation.date.includes('T') ? reservation.date.split('T')[0] : reservation.date,
      time: typeof reservation.time === 'string' && reservation.time.includes(':') 
        ? reservation.time 
        : new Date(reservation.time).toTimeString().slice(0, 5)
    };
    setSelectedReservation(formattedReservation);
    setEditDialogOpen(true);

    setTimeout(() => {
      if (nameInputRef.current) nameInputRef.current.value = formattedReservation.name;
      if (emailInputRef.current) emailInputRef.current.value = formattedReservation.email;
      if (dateInputRef.current) dateInputRef.current.value = formattedReservation.date;
      if (timeInputRef.current) timeInputRef.current.value = formattedReservation.time;
      if (phoneInputRef.current) phoneInputRef.current.value = formattedReservation.phone;
      if (personCountInputRef.current) personCountInputRef.current.value = formattedReservation.personCount;
      if (tableNumberInputRef.current) tableNumberInputRef.current.value = formattedReservation.tableNumber || "";
      if (specialRequestsInputRef.current) specialRequestsInputRef.current.value = formattedReservation.specialRequests || "";
      if (statusSelectRef.current) statusSelectRef.current.value = formattedReservation.status;
    }, 0);
  };

  const handleDeleteReservation = async () => {
    try {
      const response = await fetch(`http://localhost:8080/api/reservations/${selectedReservation.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete reservation');
      }
      
      setReservations(reservations.filter((res) => res.id !== selectedReservation.id));
      setDeleteDialogOpen(false);
      
      // If we delete the last reservation on a page, go to previous page
      if (currentReservations.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    } catch (err) {
      console.error('Error deleting reservation:', err);
      alert('Failed to delete reservation. Please try again.');
    }
  };

  const handleEditReservation = async () => {
    // Collect data from refs when Save is clicked
    const updatedReservation = {
      ...selectedReservation,
      name: nameInputRef.current.value,
      email: emailInputRef.current.value,
      date: dateInputRef.current.value,
      time: timeInputRef.current.value,
      phone: phoneInputRef.current.value,
      personCount: parseInt(personCountInputRef.current.value),
      tableNumber: tableNumberInputRef.current.value || null,
      specialRequests: specialRequestsInputRef.current.value || null,
      status: statusSelectRef.current.value
    };
    
    // Basic validation
    if (!updatedReservation.name || !updatedReservation.email || 
        !updatedReservation.date || !updatedReservation.time || 
        !updatedReservation.phone || !updatedReservation.personCount) {
      alert("Please fill in all required fields");
      return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(updatedReservation.email)) {
      alert("Please enter a valid email address");
      return;
    }
  
    try {
      const response = await fetch(`http://localhost:8080/api/reservations/${selectedReservation.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(updatedReservation)
      });
      
      if (!response.ok) {
        throw new Error('Failed to update reservation');
      }
      
      const updatedReservationResponse = await response.json();
      
      setReservations(reservations.map((res) => 
        res.id === selectedReservation.id ? updatedReservationResponse : res
      ));
      
      setEditDialogOpen(false);
    } catch (err) {
      console.error('Error updating reservation:', err);
      alert('Failed to update reservation. Please try again.');
      
      // Fallback for development
      setReservations(reservations.map((res) => 
        res.id === selectedReservation.id ? updatedReservation : res
      ));
      setEditDialogOpen(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const reservation = reservations.find(res => res.id === id);
      const updatedReservation = { ...reservation, status: newStatus };
      
      const response = await fetch(`http://localhost:8080/api/confirm/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update reservation status');
      }
      
      setReservations(reservations.map((res) => 
        res.id === id ? { ...res, status: newStatus } : res
      ));
    } catch (err) {
      console.error('Error updating reservation status:', err);
      alert('Failed to update reservation status. Please try again.');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch(status.toLowerCase()) {
      case "confirmed": return "status-badge confirmed";
      case "pending": return "status-badge pending";
      case "canceled": return "status-badge canceled";
      default: return "status-badge";
    }
  };

  const openDeleteDialog = (reservation) => {
    setSelectedReservation(reservation);
    setDeleteDialogOpen(true);
  };

  const ReservationsContent = () => (
    <div className="view-reservations">
      <h1>{t("reservations")}</h1>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="filters-container">
      
        
        <div className="status-filters">
          <button 
            className={filterStatus === "all" ? "filter-button active" : "filter-button"}
            onClick={() => {
              setFilterStatus("all");
              setCurrentPage(1);
            }}
          >
            {t("all")}
          </button>
          <button 
            className={filterStatus === "pending" ? "filter-button active" : "filter-button"}
            onClick={() => {
              setFilterStatus("pending");
              setCurrentPage(1);
            }}
          >
            {t("pending")}
          </button>
          <button 
            className={filterStatus === "confirmed" ? "filter-button active" : "filter-button"}
            onClick={() => {
              setFilterStatus("confirmed");
              setCurrentPage(1);
            }}
          >
            {t("confirmed")}
          </button>
          <button 
            className={filterStatus === "canceled" ? "filter-button active" : "filter-button"}
            onClick={() => {
              setFilterStatus("canceled");
              setCurrentPage(1);
            }}
          >
            {t("canceled")}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-spinner">Loading reservations...</div>
      ) : filteredReservations.length === 0 ? (
        <div className="no-results">
          <h3>{t("noReservations")}</h3>
          <p>{t("changeCriteria")}</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>{t("name")}</th>
                <th>{t("email")}</th>
                <th>{t("date")}</th>
                <th>{t("time")}</th>
                <th>{t("people")}</th>
                <th>{t("masa")}</th>
                <th>{t("phone")}</th>
                <th>{t("status")}</th>
                <th>{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {currentReservations.map((reservation) => (
                <tr key={reservation.id} className={`reservation-row ${reservation.status.toLowerCase()}`}>
                  <td>{reservation.id}</td>
                  <td>{reservation.name}</td>
                  <td>{reservation.email}</td>
                  <td>{reservation.date}</td>
                  <td>{reservation.time}</td>
                  <td>{reservation.personCount}</td>
                  <td>{reservation.tableNumber || "Not assigned"}</td>
                  <td>{reservation.phone}</td>
                  <td>
                    <span className={getStatusBadgeClass(reservation.status)}>
                      {reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1).toLowerCase()}
                    </span>
                  </td>
                  <td className="action-buttons">
                  <div className="action-buttons">
                      {reservation.status.toLowerCase() === "pending" && (
                        <div className="status-actions">
                          <button 
                            className="confirm-button" 
                            onClick={() => handleStatusChange(reservation.id, "Confirmed")}
                            title="Confirm Reservation"
                          >
                            ✓
                          </button>
                          <button 
                            className="cancel-button" 
                            onClick={() => handleStatusChange(reservation.id, "Canceled")}
                            title="Cancel Reservation"
                          >
                            ✗
                          </button>
                        </div>
                      )}
                      <button className="edit-button" onClick={() => openEditDialog(reservation)} title="Edit Reservation">
                        Edit
                      </button>
                      <button className="delete-button" onClick={() => openDeleteDialog(reservation)} title="Delete Reservation">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pagination-container">
        <div className="pagination-info">
          {t("paginationInfo", {
            start: indexOfFirstReservation + 1,
            end: Math.min(indexOfLastReservation, filteredReservations.length),
            total: filteredReservations.length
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
          <span className="page-info">
            {t("pageIndicator", { current: currentPage, total: totalPages })}
          </span>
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

      {editDialogOpen && (
        <div className="dialog-overlay" onClick={() => setEditDialogOpen(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h2>Edit Reservation</h2>
              <button className="close-button" onClick={() => setEditDialogOpen(false)}>✕</button>
            </div>
            <div className="dialog-content">
              <div className="form-group">
                <label>Name: <span className="required">*</span></label>
                <input
                  type="text"
                  defaultValue={selectedReservation.name}
                  ref={nameInputRef}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email: <span className="required">*</span></label>
                <input
                  type="email"
                  defaultValue={selectedReservation.email}
                  ref={emailInputRef}
                  required
                />
              </div>
              <div className="form-group">
                <label>Date: <span className="required">*</span></label>
                <input
                  type="date"
                  defaultValue={selectedReservation.date}
                  ref={dateInputRef}
                  required
                />
              </div>
              <div className="form-group">
                <label>Time: <span className="required">*</span></label>
                <input
                  type="time"
                  defaultValue={selectedReservation.time}
                  ref={timeInputRef}
                  required
                />
              </div>
              <div className="form-group">
                <label>Phone: <span className="required">*</span></label>
                <input
                  type="text"
                  defaultValue={selectedReservation.phone}
                  ref={phoneInputRef}
                  required
                />
              </div>
              <div className="form-group">
                <label>Number of People: <span className="required">*</span></label>
                <input
                  type="number"
                  min="1"
                  defaultValue={selectedReservation.personCount}
                  ref={personCountInputRef}
                  required
                />
              </div>
              <div className="form-group">
                <label>Table Number:</label>
                <input
                  type="text"
                  defaultValue={selectedReservation.tableNumber || ""}
                  ref={tableNumberInputRef}
                />
              </div>
              <div className="form-group">
                <label>Special Requests:</label>
                <textarea
                  defaultValue={selectedReservation.specialRequests || ""}
                  ref={specialRequestsInputRef}
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Status:</label>
                <select 
                  defaultValue={selectedReservation.status}
                  ref={statusSelectRef}
                >
                  <option value="Pending">{t("pending")}</option>
                  <option value="Confirmed">{t("confirmed")}</option>
                  <option value="Canceled">{t("canceled")}</option>
                </select>
              </div>
            </div>
            <div className="dialog-actions">
              <button className="save-button" onClick={handleEditReservation}>{t("saveChanges")}</button>
              <button className="cancel-button" onClick={() => setEditDialogOpen(false)}>{t("cancel")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Dialog */}
      {deleteDialogOpen && (
        <div className="dialog-overlay" onClick={() => setDeleteDialogOpen(false)}>
          <div className="dialog delete-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <h2>Confirm Delete</h2>
              <button className="close-button" onClick={() => setDeleteDialogOpen(false)}>✕</button>
            </div>
            <div className="dialog-content">
              <div className="delete-warning">
                <span className="warning-icon">⚠️</span>
                <p>Are you sure you want to delete this reservation?</p>
              </div>
              <div className="reservation-summary">
                <p><strong>Name:</strong> {selectedReservation?.name}</p>
                <p><strong>Email:</strong> {selectedReservation?.email}</p>
                <p><strong>Date:</strong> {selectedReservation?.date}</p>
                <p><strong>Time:</strong> {selectedReservation?.time}</p>
                <p><strong>People:</strong> {selectedReservation?.personCount}</p>
                <p><strong>Status:</strong> {selectedReservation?.status}</p>
              </div>
              <p className="delete-note">This action cannot be undone.</p>
            </div>
            <div className="dialog-actions">
              <button className="cancel-button" onClick={() => setDeleteDialogOpen(false)}>Cancel</button>
              <button className="delete-confirm-button" onClick={handleDeleteReservation}>Delete Reservation</button>
            </div>
          </div>
        </div>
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
            <ReservationsContent />
          </div>
        </div>
      </>
    );
}

export default ViewReservations;