import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer
} from 'recharts';
import { useTranslation } from "react-i18next";
import Header from "../../components/Layout/Header";
import "../Styles/AdminPanel.css";
import axios from "axios";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [userName, setUserName] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [userCount, setUserCount] = useState(0);
  const [staffCount, setStaffCount] = useState(0);
  const [todayReservations, setTodayReservations] = useState(0);
  const [menuItemsCount, setMenuItemsCount] = useState(0);
  const [weeklyData, setWeeklyData] = useState([]);
  const [popularTimesData, setPopularTimesData] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [weeklyTrend, setWeeklyTrend] = useState(0);
  const [reservationTrend, setReservationTrend] = useState(0);

  const API_BASE_URL = "http://localhost:8080/api";

  useEffect(() => {
    if (activeTab === "dashboard") fetchDashboardData();
  }, [activeTab]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/signin');
  };

  useEffect(() => {
    // Get user name from localStorage
    const storedUserName = localStorage.getItem("userName");
    if (storedUserName) {
      setUserName(storedUserName);
    }
  }, []);

  const fetchDashboardData = async () => {
    try {
      const usersRes = await axios.get(`${API_BASE_URL}/users/count`);
      const staffRes = await axios.get(`${API_BASE_URL}/users/staff/count`);
      const productsRes = await axios.get(`${API_BASE_URL}/products/count`);
      const allReservations = await axios.get(`${API_BASE_URL}/reservations/all`);
      

      setUserCount(usersRes.data);
      setStaffCount(staffRes.data);
      setMenuItemsCount(productsRes.data);

      const today = new Date().toISOString().split('T')[0];
      const todaysCount = allReservations.data.filter(res => res.date?.trim() === today).length;
      setTodayReservations(todaysCount);

      const lastWeekCount = calculateLastWeekReservations(allReservations.data);
      const thisWeekCount = calculateThisWeekReservations(allReservations.data);
      setWeeklyTrend(lastWeekCount > 0 ? Math.round(((thisWeekCount - lastWeekCount) / lastWeekCount) * 100) : 0);

      const yesterdayCount = calculateYesterdayReservations(allReservations.data);
      setReservationTrend(yesterdayCount > 0 ? Math.round(((todaysCount - yesterdayCount) / yesterdayCount) * 100) : 0);

      setWeeklyData(processWeeklyData(allReservations.data));
      setPopularTimesData(processPopularTimesData(allReservations.data));
      setRecentActivity(createRecentActivityFeed(allReservations.data));
    } catch (error) {
      console.error("Dashboard fetch error:", error);
    }
  };

  const calculateLastWeekReservations = (res) => res.filter(r => {
    const d = new Date(r.date);
    const today = new Date();
    const lastWeek = new Date(today);
    lastWeek.setDate(today.getDate() - 7);
    const twoWeeksAgo = new Date(today);
    twoWeeksAgo.setDate(today.getDate() - 14);
    return d >= twoWeeksAgo && d < lastWeek;
  }).length;

  const calculateThisWeekReservations = (res) => res.filter(r => {
    const d = new Date(r.date);
    const today = new Date();
    const lastWeek = new Date(today);
    lastWeek.setDate(today.getDate() - 7);
    return d >= lastWeek && d <= today;
  }).length;

  const calculateYesterdayReservations = (res) => {
    const y = new Date();
    y.setDate(y.getDate() - 1);
    const yStr = y.toISOString().split('T')[0];
    return res.filter(r => r.date?.startsWith(yStr)).length;
  };

  const processWeeklyData = (res) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const dow = today.getDay();
    return days.map((d, i) => {
      const date = new Date();
      date.setDate(today.getDate() + (i - dow));
      const dStr = date.toISOString().split('T')[0];
      return {
        day: t(`day.${d}`),

        reservations: res.filter(r => r.date?.startsWith(dStr)).length
      };
    });
  };

  const processPopularTimesData = (res) => {
    const hourMap = {};
    res.forEach(r => {
      if (!r.time) return;
      const hour = r.time.split(':')[0];
      const label = formatHour(hour);
      hourMap[label] = (hourMap[label] || 0) + 1;
    });
    return Object.keys(hourMap).map(k => ({ time: k, reservations: hourMap[k] }))
      .sort((a, b) => b.reservations - a.reservations)
      .slice(0, 4);
  };

  const formatHour = h => {
    h = parseInt(h);
    if (h === 0) return '12:00 AM';
    if (h === 12) return '12:00 PM';
    return h < 12 ? `${h}:00 AM` : `${h - 12}:00 PM`;

  };

  const createRecentActivityFeed = (res) => {
    return [...res].sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
      .slice(0, 4)
      .map(r => ({
        type: 'reservation',
        icon: 'calendar-plus',
        title: t('newReservation'),
        description: `${r.date} ${t('at')} ${r.time}`,
        timeAgo: getTimeAgo(new Date(r.createdAt || r.date))
        
      }));
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const diff = now - date;
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} ${t('minutesAgo')}`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} ${t('hoursAgo')}`;
    const days = Math.floor(hrs / 24);
    return `${days} ${t('daysAgo')}`;
    
  };

  return (
    <>
      <Header variant="admin" />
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
              <p className="admin-status">{t('online')}</p>
            </div>
          </div>
          <div className="sidebar-menu">
            <Link to="/admin" className="sidebar-link" onClick={() => {setActiveTab("dashboard"); closeSidebar();}}>
              <div className={`sidebar-item ${activeTab === "dashboard" ? "active" : ""}`}>
                <i className="fas fa-tachometer-alt"></i>
                <span>{t('dashboard')}</span>

              </div>
            </Link>
            
            <Link to="/admin/users" className="sidebar-link" onClick={() => {setActiveTab("users"); closeSidebar();}}>
              <div className={`sidebar-item ${activeTab === "users" ? "active" : ""}`}>
                <i className="fas fa-users"></i>
                <span>{t('users')}</span>


              </div>
            </Link>
            
            <Link to="/admin/reservations" className="sidebar-link" onClick={() => {setActiveTab("reservations"); closeSidebar();}}>
              <div className={`sidebar-item ${activeTab === "reservations" ? "active" : ""}`}>
                <i className="fas fa-calendar-check"></i>
                <span>{t('reservations')}</span>
              </div>
            </Link>
            
            <Link to="/admin/view-menu" className="sidebar-link" onClick={() => {setActiveTab("menu"); closeSidebar();}}>
              <div className={`sidebar-item ${activeTab === "menu" ? "active" : ""}`}>
                <i className="fas fa-utensils"></i>
                <span>{t('menu')}</span>
              </div>
            </Link>
          </div>
          <div className="sidebar-footer">
            <div className="sidebar-item" onClick={handleLogout} style={{ cursor: 'pointer' }}>
              <i className="fas fa-sign-out-alt"></i>
              <span>{t('logout')}</span>
            </div>
          </div>
        </div>

        <div className="main-content">
          {activeTab === "dashboard" && (
            <div className="dashboard-content">
              <div className="stats-summary">
                <div className="stat-card">
                  <div className="stat-icon">
                    <i className="fas fa-users"></i>
                  </div>
                  <div className="stat-info">
                    <h3>{userCount}</h3>
                    <h3>{t('totalUsers')}</h3>
                  </div>
                  {weeklyTrend !== 0 && (
                    <div className={`stat-trend ${weeklyTrend >= 0 ? 'positive' : 'negative'}`}>
                      <i className={`fas fa-arrow-${weeklyTrend >= 0 ? 'up' : 'down'}`}></i>
                      <span>{Math.abs(weeklyTrend)}%</span>
                    </div>
                  )}
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon">
                    <i className="fas fa-calendar-check"></i>
                  </div>
                  <div className="stat-info">
                    <h3>{todayReservations}</h3>
                    <p>{t("todaysReservations")}</p>
                  </div>
                  {reservationTrend !== 0 && (
                    <div className={`stat-trend ${reservationTrend >= 0 ? 'positive' : 'negative'}`}>
                      <i className={`fas fa-arrow-${reservationTrend >= 0 ? 'up' : 'down'}`}></i>
                      <span>{Math.abs(reservationTrend)}%</span>
                    </div>
                  )}
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon">
                    <i className="fas fa-utensils"></i>
                  </div>
                  <div className="stat-info">
                    <h3>{menuItemsCount}</h3>
                    <p>{t("menuItems")}</p>
                  </div>
                </div>
              </div>
              
              <div className="dashboard-charts">
                <div className="chart-card">
                  <div className="chart-header">
                  <h3>{t('weeklyReservations')}</h3>

                  </div>
                  <div className="chart-container">
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={weeklyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                        <XAxis dataKey="day" stroke="#666666" />
                        <YAxis stroke="#666666" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#fff', 
                            border: '1px solid #e1e1e1',
                            borderRadius: '5px' 
                          }} 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="reservations" 
                          stroke="#1b18db" 
                          strokeWidth={3}
                          dot={{ fill: '#1b18db', r: 6 }}
                          activeDot={{ fill: '#3432e0', r: 8, stroke: '#fff', strokeWidth: 2 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                
                <div className="chart-card">
                  <div className="chart-header">
                  <h3>{t('popularTimes')}</h3>
                  </div>
                  <div className="chart-container">
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={popularTimesData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                        <XAxis dataKey="time" stroke="#666666" />
                        <YAxis stroke="#666666" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#fff', 
                            border: '1px solid #e1e1e1',
                            borderRadius: '5px' 
                          }} 
                        />
                        <Bar 
                          dataKey="reservations" 
                          fill="#1b18db"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === "menu" && <div className="menu-content">Menu Content Goes Here</div>}
          {activeTab === "users" && <div className="users-content">Users Content Goes Here</div>}
          {activeTab === "reservations" && <div className="reservations-content">Reservations Content Goes Here</div>}
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;