import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Axios from "axios";
import { useTranslation } from "react-i18next";
import Header from "../../components/Layout/Header";
import "../Styles/AddNewUser.css";

function AddNewUser() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("User");

  const handleSubmit = (e) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert(t("invalid_email"));
      return;
    }

    if (!/^\d{10,15}$/.test(phone.replace(/\D/g, ""))) {
      alert(t("invalid_phone"));
      return;
    }

    const newUser = { name, email, password, phone, role };

    Axios.post("http://localhost:8080/api/auth/register", newUser)
      .then((response) => {
        console.log("User registered:", response.data);
        navigate("/manager/users");
      })
      .catch((error) => {
        console.error("Registration error:", error);
        if (error.response?.status === 409) {
          alert(t("user_exists"));
        } else {
          alert(t("registration_error"));
        }
      });
  };
return (
  <>
    <Header variant="admin" /> {/* Admin-specific header */}

    <div className="add-new-user">
      <div className="form-container">
        <h1>{t("add_new_user")}</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t("name")}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>{t("email")}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>{t("password")}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>{t("phone_number")}</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>{t("role")}</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="Admin">{t("admin")}</option>
              <option value="User">{t("user")}</option>
            </select>
          </div>
          <button type="submit" className="submit-button">
            {t("add_user")}
          </button>
        </form>
      </div>
    </div>
  </>
);
}

export default AddNewUser;
