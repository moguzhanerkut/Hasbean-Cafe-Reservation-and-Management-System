import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "../Styles/UserProfile.css";
import Footer from "../../components/Layout/Footer/Footer";
import Header from "../../components/Layout/Header";
import axios from "axios";
import { useTranslation } from "react-i18next";

function UserProfile() {
  const { t } = useTranslation();

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    phone: "",
    joined: ""
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editedValues, setEditedValues] = useState({ ...userData });
  const [activeTab, setActiveTab] = useState("information");

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    if (!email) return;

    axios.get(`http://localhost:8080/api/auth/user/${email}`)
      .then(res => {
        const user = res.data;
        setUserData({
          name: user.name,
          email: user.email,
          phone: user.phone,
          joined: new Date(user.createdAt).toLocaleDateString()
        });
        setEditedValues({
          name: user.name,
          email: user.email,
          phone: user.phone,
          joined: new Date(user.createdAt).toLocaleDateString()
        });
      })
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  const handleDialogToggle = () => {
    setIsDialogOpen(!isDialogOpen);
    if (!isDialogOpen) {
      setEditedValues({ ...userData });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedValues(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    axios.put("http://localhost:8080/api/auth/user/update", {
      email: editedValues.email,
      name: editedValues.name,
      phone: editedValues.phone
    })
      .then(() => {
        setUserData({ ...editedValues });
        localStorage.setItem("userName", editedValues.name);
        localStorage.setItem("userEmail", editedValues.email);
        setIsDialogOpen(false);
        const notification = document.getElementById("success-notification");
        notification.classList.add("show");
        setTimeout(() => {
          notification.classList.remove("show");
        }, 3000);
      })
      .catch(err => {
        console.error("Failed to update user:", err);
      });
  };

  useEffect(() => {
    if (isLoading) return;
    const counters = document.querySelectorAll(".user-counter-up");

    const updateCount = (counter) => {
      const count = parseInt(counter.getAttribute("data-count"));
      const duration = parseInt(counter.getAttribute("data-duration"));
      let start = 0;

      const increment = count / (duration / 50);
      const interval = setInterval(() => {
        start += increment;
        if (start >= count) {
          start = count;
          clearInterval(interval);
        }
        counter.innerText = Math.ceil(start);
      }, 50);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            updateCount(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((counter) => observer.observe(counter));
    return () => {
      counters.forEach(counter => observer.unobserve(counter));
    };
  }, [isLoading]);

  return (
    <>
      <Header />
      <section className="user-hero-section">
        <div className="user-hero-content">
          <div className="user-avatar-wrapper">
            <div className="user-avatar">
              {userData.name.charAt(0)}
            </div>
          </div>
          <h1>{t("welcomeUser", { name: userData.name })}</h1>
          <p>{t("memberSince", { date: userData.joined })}</p>
        </div>
      </section>

      <section className="user-main-section">
        <div className="user-container">
          {isLoading ? (
            <div className="user-loading">
              <div className="loading-spinner"></div>
              <p>{t("loadingProfile")}</p>
            </div>
          ) : (
            <>
              <div className="user-tabs">
                <button 
                  className={`user-tab ${activeTab === "information" ? "active" : ""}`}
                  onClick={() => setActiveTab("information")}
                >
                  {t("personalInformation")}
                </button>
              </div>
              <div className="user-content-wrapper">
                {activeTab === "information" && (
                  <div className="user-card">
                    <div className="user-header">
                      <h2>{t("personalInformation")}</h2>
                      <button className="user-edit-button" onClick={handleDialogToggle}>
                        {t("editProfile")}
                      </button>
                    </div>
                    <div className="user-content">
                      <div className="user-info-item">
                        <div className="info-content">
                          <span className="user-label">{t("fullName")}</span>
                          <span className="user-value">{userData.name}</span>
                        </div>
                      </div>
                      <div className="user-info-item">
                        <div className="info-content">
                          <span className="user-label">{t("phone")}</span>
                          <span className="user-value">{userData.phone}</span>
                        </div>
                      </div>
                      <div className="user-info-item">
                        <div className="info-content">
                          <span className="user-label">{t("email")}</span>
                          <span className="user-value">{userData.email}</span>
                        </div>
                      </div>
                      <div className="user-info-item">
                        <div className="info-content">
                          <span className="user-label">{t("memberSince")}</span>
                          <span className="user-value">{userData.joined}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {isDialogOpen && (
        <div className="user-dialog-overlay" onClick={(e) => {
          if (e.target.className === "user-dialog-overlay") {
            handleDialogToggle();
          }
        }}>
          <div className="user-dialog">
            <div className="dialog-header">
              <h3>{t("editProfile")}</h3>
              <button className="dialog-close" onClick={handleDialogToggle}>✕</button>
            </div>
            <div className="dialog-content">
              <div className="dialog-field">
                <label htmlFor="name">{t("fullName")}</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={editedValues.name}
                  onChange={(e) => {
                    const lettersOnly = e.target.value.replace(/[^a-zA-ZğüşöçıİĞÜŞÖÇ\s]/g, "");
                    setEditedValues(prev => ({ ...prev, name: lettersOnly }));
                  }}
                />
              </div>
              <div className="dialog-field">
                <label htmlFor="phone">{t("phone")}</label>
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  value={editedValues.phone}
                  onChange={(e) => {
                    const numbersOnly = e.target.value.replace(/\D/g, "");
                    setEditedValues(prev => ({ ...prev, phone: numbersOnly }));
                  }}
                  maxLength={15}
                />
              </div>
              <div className="dialog-field">
                <label htmlFor="email">{t("email")}</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={editedValues.email}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            <div className="dialog-actions">
              <button className="user-cancel-button" onClick={handleDialogToggle}>
                {t("cancel")}
              </button>
              <button className="user-save-button" onClick={handleSave}>
                {t("saveChanges")}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="notification" id="success-notification">
        <div className="notification-content">
          <div className="notification-icon">✓</div>
          <div className="notification-message">{t("profileUpdated")}</div>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default UserProfile;
