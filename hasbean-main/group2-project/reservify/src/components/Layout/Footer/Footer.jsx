import React from "react";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "../../Styles/Footer.css";


function Footer() {
  const { t } = useTranslation();

  return (
    <section className="footer-img">
      <div className="footer-info">
        <div className="nav-part">
          <ul>
            <li>
              <NavLink to="/" className="nav-footer">
                {t("home")}
              </NavLink>
            </li>
            <li>
              <NavLink to="/menu" className="nav-footer">
                {t("menu")}
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className="nav-footer">
                {t("aboutUs")}
              </NavLink>
            </li>
            <li>
              <NavLink to="/reservation" className="nav-footer">
                {t("reservation")}
              </NavLink>
            </li>
            <li>
              <NavLink to="/contact" className="nav-footer">
                {t("contactUs")}
              </NavLink>
            </li>
          </ul>
        </div>

        <div className="working-hours">
          <h1>{t("workingHours")}</h1>
          <div className="hours">
            <p>{t("address")}</p>
            <p>{t("weekdays")}</p>
            <p>{t("sunday")}</p>
          </div>
        </div>

        <div className="map-section">
          <h1>{t("findUs")}</h1>
          <div className="map-container">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d96320.48879880836!2d28.87657306319976!3d41.024921758216635!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cab9f12ab56e17%3A0x9485bbf687d7cbfd!2sKadir%20Has%20University!5e0!3m2!1sen!2str!4v1740828082658!5m2!1sen!2str"
              title="Kadir Has University Location"
              width="100%"
              height="100"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Footer;
