import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import logo from "../../assets/images/hasbean-logo.png";
import "../Styles/Header.css";
import axios from "axios";
import { useTranslation } from "react-i18next";
import trFlag from "../../assets/images/tr.png";
import gbFlag from "../../assets/images/amerika.png";

function Header({ variant }) {
  const { t, i18n } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    phone: "",
    joined: ""
  });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 180);
    };
    window.addEventListener("scroll", handleScroll);

    const email = localStorage.getItem("userEmail");
    if (email) {
      axios.get(`http://localhost:8080/api/auth/user/${email}`)
        .then(res => {
          const user = res.data;
          setUserData({
            name: user.name,
            email: user.email,
            phone: user.phone,
            joined: new Date(user.createdAt).toLocaleDateString()
          });
        })
        .catch(err => console.error(err));
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const loginStatus = localStorage.getItem("isLoggedIn") === "true";
    if (isLoggedIn !== loginStatus) {
      setIsLoggedIn(loginStatus);
      const storedName = localStorage.getItem("userName");
      if (storedName) setUserName(storedName);
    }
  });

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const toggleProfile = () => setProfileOpen(!profileOpen);

  useEffect(() => {
    if (profileOpen) {
      const closeDropdown = (e) => {
        if (!e.target.closest('.profile-container')) {
          setProfileOpen(false);
        }
      };
      document.addEventListener('click', closeDropdown);
      return () => document.removeEventListener('click', closeDropdown);
    }
  }, [profileOpen]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <header className={`header ${scrolled ? "headerscrolled" : ""} ${(variant === "admin" || variant === "manager") ? "admin-dashboard-header" : ""}`}>


      <div className="header-container">
        <NavLink to="/" className="logo-link">
          <img src={logo} alt="Hasbean Logo" className="logo" />
        </NavLink>
        <nav className={`navigation ${menuOpen ? "open" : ""}`}>
          <ul>
            <li><NavLink to="/" className="nav-link" onClick={toggleMenu}>{t("home")}</NavLink></li>
            <li><NavLink to="/menu" className="nav-link" onClick={toggleMenu}>{t("menu")}</NavLink></li>
            <li><NavLink to="/about" className="nav-link" onClick={toggleMenu}>{t("aboutUs")}</NavLink></li>
            <li><NavLink to="/reservation" className="nav-link" onClick={toggleMenu}>{t("reservation")}</NavLink></li>
            <li><NavLink to="/contact" className="nav-link" onClick={toggleMenu}>{t("contactUs")}</NavLink></li>

            <li className="language-selector">
              <img
                src={gbFlag}
                alt="English"
                onClick={() => changeLanguage("en")}
                style={{ cursor: "pointer", width: 24, marginRight: 8 }}
              />
              <img
                src={trFlag}
                alt="Türkçe"
                onClick={() => changeLanguage("tr")}
                style={{ cursor: "pointer", width: 24 }}
              />
            </li>

            {!isLoggedIn ? (
              <li>
                <NavLink to="/signin" className="nav-link login-button" onClick={toggleMenu}>
                  {t("login")}
                </NavLink>
              </li>
            ) : (
              <li className="profile-container">
                <button className="profile-button" onClick={(e) => { e.stopPropagation(); toggleProfile(); }}>
                  <span className="profile-avatar">{userName.charAt(0).toUpperCase()}</span>
                  <span className="profile-name">{userData.name}</span>
                  <i className={`profile-arrow ${profileOpen ? "up" : "down"}`} />
                </button>
                {profileOpen && (
                  <div className="profile-dropdown">
                    <NavLink to="/user-profile" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                      {t("myProfile") || "My Profile"}
                    </NavLink>
                    <NavLink to="/my-reservations" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                      {t("myReservations") || "My Reservations"}
                    </NavLink>
                    {localStorage.getItem("userRole") === "Admin" && (
                      <NavLink to="/admin" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                        Admin Panel
                      </NavLink>
                    )}
                    {localStorage.getItem("userRole") === "Manager" && (
                      <NavLink to="/manager" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                        Manager Panel
                      </NavLink>
                    )}
                    <div className="dropdown-divider" />
                    <button className="dropdown-item logout" onClick={handleLogout}>
                      {t("logout")}
                    </button>
                  </div>
                )}
              </li>
            )}
          </ul>
        </nav>
        <div className={`hamburger-menu ${menuOpen ? "open" : ""}`} onClick={toggleMenu}>
          <span></span><span></span><span></span>
        </div>
      </div>
    </header>
  );
}

export default Header;
