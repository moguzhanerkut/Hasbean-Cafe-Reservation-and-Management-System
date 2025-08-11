import React, { useState } from "react";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer/Footer";
import "../Styles/Contact.css";
import axios from "axios";
import { useTranslation } from "react-i18next";

function Contact() {
  const { t } = useTranslation();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post("http://localhost:8080/api/contact", formData);
      console.log("Contact Form Submitted:", response.data);
      setSubmitted(true);
      setFormData({ fullName: "", email: "", message: "" });
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err) {
      console.error("Error submitting contact form:", err);
      setError(t("contactError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <section className="section-contact">
        <div className="text-contact">
          <h1>{t("contactTitle")}</h1>
          <p>{t("contactSubtitle")}</p>
        </div>
      </section>

      <section className="contact-section">
        <div className="container">
          <div className="heading">
            <h2>{t("getInTouch")}</h2>
            <p className="description">{t("getInTouchDesc")}</p>
          </div>

          {error && (
            <div className="error-message">
              <p>{error}</p>
            </div>
          )}

          {submitted ? (
            <div className="success-message">
              <div className="success-icon">✓</div>
              <h3>{t("thankYou")}</h3>
              <p>{t("successMessage")}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="fullName">{t("fullName")}</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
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
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={t("emailPlaceholder")}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="message">{t("message")}</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={t("messagePlaceholder")}
                  rows="6"
                  required
                ></textarea>
              </div>
              <button
                type="submit"
                className={`btn-submit ${loading ? "loading" : ""}`}
                disabled={loading}
              >
                {loading ? t("sending") : t("sendMessage")}
              </button>
            </form>
          )}

          <div className="contact-info">
            <div className="info-item">
              <div className="info-icon">📍</div>
              <div className="info-content">
                <h4>{t("visitUs")}</h4>
                <p>Kadir Has Street, 34083, Fatih/İstanbul</p>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">📞</div>
              <div className="info-content">
                <h4>{t("callUs")}</h4>
                <p>+905336089153</p>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">✉️</div>
              <div className="info-content">
                <h4>{t("emailUs")}</h4>
                <p>info@hasbean.com</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Contact;
