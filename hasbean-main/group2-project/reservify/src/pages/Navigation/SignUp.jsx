import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import trFlag from "../../assets/images/tr.png";
import gbFlag from "../../assets/images/amerika.png";
import "../Styles/SignUp.css";

function SignUp() {
  const { t, i18n } = useTranslation();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    fullName: "",
    phoneNumber: ""
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    return strength;
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData({
      ...formData,
      [id]: value
    });

    if (id === "password") {
      setPasswordStrength(checkPasswordStrength(value));
      if (formData.confirmPassword) {
        setPasswordMatch(value === formData.confirmPassword);
      }
    }

    if (id === "confirmPassword") {
      setPasswordMatch(formData.password === value);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password || !formData.confirmPassword || !formData.fullName) {
      setError(t("fillRequiredFields"));
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError(t("passwordsDontMatch"));
      setPasswordMatch(false);
      return;
    }

    if (passwordStrength < 2) {
      setError(t("weakPassword"));
      return;
    }

    setError("");
    setIsLoading(true);

    const payload = {
      name: formData.fullName,
      email: formData.email,
      password: formData.password,
      phone: formData.phoneNumber,
      role: "User"
    };

    try {
      const response = await fetch("http://localhost:8080/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message || t("registrationSuccess"));
        window.location.href = "/signin";
      } else {
        setError(data.error || t("registrationFailed"));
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
    <div className="signin-auth-container">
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

      <div className="section-picture">
        <div className="text-picture">
          <p>{t("welcomeToHasBean")}</p>
          <h1>{t("welcomeBack")}</h1>
        </div>
      </div>

      <div className="signup-card">
        <div className="signup-card-content">
          <h2>{t("createAccount")}</h2>
          <div className="signup-subtitle">{t("joinHasbean")}</div>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSignUp}>
            <div className="form-group">
              <label htmlFor="fullName">{t("fullName")}</label>
              <input
                type="text"
                id="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder={t("fullNamePlaceholder")}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">{t("email")}</label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={handleChange}
                placeholder={t("emailPlaceholder")}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phoneNumber">{t("phoneNumber")}</label>
              <input
                type="tel"
                id="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                placeholder={t("phonePlaceholder")}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">{t("password")}</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={t("passwordPlaceholder")}
                  className={passwordStrength === 0 && formData.password ? "input-error" : ""}
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? t("hide") : t("show")}
                </button>
              </div>

              {formData.password && (
                <div className="password-strength">
                  <div className="strength-text">
                    {t("strength")}:
                    {t(`strengthLevel.${passwordStrength}`)}
                  </div>
                  <div className="strength-meter">
                    <div
                      className={`strength-bar strength-${
                        passwordStrength === 0 ? "weak" :
                        passwordStrength === 1 ? "fair" :
                        passwordStrength === 2 ? "good" :
                        passwordStrength === 3 ? "strong" : "very-strong"
                      }`}
                      style={{ width: `${(passwordStrength / 4) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {formData.password && (
                <div className="password-tips">
                  <p>{t("passwordTips")}</p>
                  <ul>
                    <li className={formData.password.length >= 8 ? "requirement-met" : ""}>
                      {t("min8Chars")}
                    </li>
                    <li className={/[A-Z]/.test(formData.password) ? "requirement-met" : ""}>
                      {t("uppercaseRequired")}
                    </li>
                    <li className={/[0-9]/.test(formData.password) ? "requirement-met" : ""}>
                      {t("numberRequired")}
                    </li>
                    <li className={/[^A-Za-z0-9]/.test(formData.password) ? "requirement-met" : ""}>
                      {t("specialCharRequired")}
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">{t("confirmPassword")}</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder={t("confirmPasswordPlaceholder")}
                  className={!passwordMatch && formData.confirmPassword ? "input-error" : ""}
                  required
                />
              </div>
              {!passwordMatch && formData.confirmPassword && (
                <div className="password-error">{t("passwordsDontMatch")}</div>
              )}
            </div>

            <button
              type="submit"
              className={`signup-button ${isLoading ? 'loading' : ''}`}
              disabled={isLoading || !passwordMatch || (formData.password && passwordStrength < 2)}
            >
              {isLoading ? t("processing") : t("register")}
            </button>
          </form>

          <div className="login-link">
            {t("alreadyHaveAccount")} <a href="/signin">{t("loginHere")}</a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignUp;
