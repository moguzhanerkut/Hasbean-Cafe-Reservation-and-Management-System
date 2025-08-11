import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Axios from "axios";
import "../Styles/SignIn.css";
import { useTranslation } from "react-i18next";
import trFlag from "../../assets/images/tr.png";
import gbFlag from "../../assets/images/amerika.png";

function SignIn() {
  const { t, i18n } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (isLoggedIn) {
      navigate("/");
      navigate("/home");
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        Axios.get(`http://localhost:8080/api/auth/user/${email}`)
          .then(res => {
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("userEmail", res.data.email);
            localStorage.setItem("userName", res.data.name);
            localStorage.setItem("userPhone", res.data.phone);
            localStorage.setItem("userRole", res.data.role);

            window.location.href = "/home";
          })
          .catch(err => console.error(err));

        setSuccess(true);
        setTimeout(() => {
          navigate("/");
          navigate("/home");
        }, 1500);
      } else {
        setError(data.error || t("loginFailed"));
      }
    } catch (err) {
      console.error(err);
      setError(t("networkError"));
    } finally {
      setIsLoading(false);
    }
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <>
      {/* Dil Seçme Butonları */}
      <div style={{ position: "absolute", top: 15, right: 20, zIndex: 999 }}>
        <img
          src={gbFlag}
          alt="English"
          onClick={() => changeLanguage("en")}
          style={{ width: "30px", height: "20px", cursor: "pointer", marginRight: "10px" }}
        />
        <img
          src={trFlag}
          alt="Türkçe"
          onClick={() => changeLanguage("tr")}
          style={{ width: "30px", height: "20px", cursor: "pointer" }}
        />
      </div>

      <div className="signin-auth-container">
        <div className="section-picture">
          <div className="text-picture">
            <p>{t("welcomeToHasBean")}</p>
            <h1>{t("welcomeBack")}</h1>
          </div>
        </div>

        <section className="signin-auth-section">
          <div className="signin-auth-form">
            <h2>{t("welcomeBack")}</h2>
            <p className="subtitle">{t("loginSubtitle")}</p>

            {success ? (
              <div className="success-message">
                {t("loginSuccess")}
              </div>
            ) : (
              <form onSubmit={handleLogin}>
                {error && <div className="error-message">{error}</div>}

                <div className="input-group">
                  <label htmlFor="email">{t("email")}</label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="password">{t("password")}</label>
                  <input
                    type="password"
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <a href="/forgot-password" className="forgot-password-link">
                  {t("forgotPassword")}
                </a>

                <button
                  type="submit"
                  className="btn-submit"
                  disabled={isLoading}
                >
                  {isLoading ? t("processing") : t("login")}
                </button>
              </form>
            )}

            <div className="signup-link">
              {t("noAccount")} <a href="/signup">{t("registerHere")}</a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

export default SignIn;
