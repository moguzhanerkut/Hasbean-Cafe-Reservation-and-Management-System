import React, { useState, useEffect } from "react";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer/Footer";
import "../Styles/Reservation.css";
import axios from "axios";
import { useTranslation } from "react-i18next";

function Reservation() {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    date: "",
    guests: "1",
    time: "",
    specialRequests: ""
  });

  const [formStatus, setFormStatus] = useState({
    submitted: false,
    loading: false,
    error: null,
    confirmationNumber: null
  });

  const [availableSlots, setAvailableSlots] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    if (name === "date") {
      loadAvailableSlots(value);
    }

    if (name === "guests" && formData.time && availableSlots[formData.time] < parseInt(value)) {
      setFormData(prev => ({ ...prev, time: "" }));
    }
  };

  const loadAvailableSlots = (date) => {
    if (!date) return;

    setFormStatus({ ...formStatus, loading: true });

    axios.get(`http://localhost:8080/api/timeslots/${date}`)
      .then(response => {
        setAvailableSlots(response.data);
        setFormStatus({ ...formStatus, loading: false });

        const guestCount = parseInt(formData.guests);
        if (formData.time && response.data[formData.time] < guestCount) {
          setFormData(prev => ({ ...prev, time: "" }));
        }
      })
      .catch(error => {
        console.error("Failed to load available times:", error);
        setFormStatus({
          ...formStatus,
          loading: false,
          error: t("failedToLoad")
        });
      });
  };

  const handleTimeSelect = (time) => {
    setFormData({ ...formData, time });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const userEmail = localStorage.getItem("userEmail");
    if (!userEmail) {
      alert(t("loginToReserve"));
      return;
    }

    setFormStatus({ ...formStatus, loading: true });

    try {
      const checkResponse = await axios.get(`http://localhost:8080/api/timeslots/check`, {
        params: {
          date: formData.date,
          time: `${formData.time}:00`,
          guests: parseInt(formData.guests)
        }
      });

      if (!checkResponse.data) {
        setFormStatus({
          loading: false,
          submitted: false,
          error: t("notAvailable"),
          confirmationNumber: null
        });
        loadAvailableSlots(formData.date);
        return;
      }

      const response = await axios.post(`http://localhost:8080/api/reservations/book?email=${userEmail}`, {
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        date: formData.date,
        time: formData.time + ":00",
        personCount: parseInt(formData.guests),
        specialRequests: formData.specialRequests
      });

      setFormStatus({
        loading: false,
        submitted: true,
        error: null,
        confirmationNumber: `RES-${response.data.id.toString().padStart(4, "0")}`
      });
    } catch (err) {
      setFormStatus({
        loading: false,
        submitted: false,
        error: err.response?.data?.message || t("reservationFailed"),
        confirmationNumber: null
      });
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: "",
      email: "",
      phone: "",
      date: "",
      guests: "1",
      time: "",
      specialRequests: ""
    });
    setFormStatus({
      submitted: false,
      loading: false,
      error: null,
      confirmationNumber: null
    });
    setAvailableSlots({});
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <>
      <Header />

      <section className="section-reservation">
        <div className="text-reservation">
          <h1>{t("welcomeBack")}</h1>
          <p>{t("bookYourTable")}</p>
        </div>
      </section>

      <section className="auth-section">
        <div className="container">
          {formStatus.submitted ? (
            <div className="confirmation-card">
              <div className="confirmation-icon">✓</div>
              <h2>{t("reservationConfirmed")}</h2>
              <p className="confirmation-number">
                {t("confirmationNumber")}: {formStatus.confirmationNumber}
              </p>
              <div className="reservation-details">
                <p><strong>{t("name")}</strong> {formData.fullName}</p>
                <p><strong>{t("date")}</strong> {new Date(formData.date).toLocaleDateString()}</p>
                <p><strong>{t("time")}</strong> {formData.time}</p>
                <p><strong>{t("guests")}</strong> {formData.guests}</p>
                {formData.specialRequests && (
                  <p><strong>{t("specialRequests")}</strong> {formData.specialRequests}</p>
                )}
              </div>
              <p className="confirmation-message">
                {t("confirmationMessage")} <strong>{formData.email}</strong>. {t("confirmationNote")}
              </p>
              <button onClick={resetForm} className="btn-submit">
                {t("makeAnotherReservation")}
              </button>
            </div>
          ) : (
            <div className="auth-form">
              <h2>{t("makeAReservation")}</h2>
              {formStatus.error && <div className="error-message">{formStatus.error}</div>}
              <form onSubmit={handleSubmit}>
                <div className="input-group">
                  <label htmlFor="fullName">{t("fullName")}</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    placeholder={t("fullNamePlaceholder")}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="email">{t("email")}</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder={t("emailPlaceholder")}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="phone">{t("phone")}</label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="(555) 123-4567"
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="date">{t("selectDate")}</label>
                  <input
                    type="date"
                    id="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    min={today}
                    required
                    onKeyDown={(e) => { e.preventDefault(); return false; }}
                    onClick={(e) => { e.target.showPicker(); }}
                    style={{ cursor: "pointer" }}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="guests">{t("numberOfGuests")}</label>
                  <select
                    id="guests"
                    name="guests"
                    value={formData.guests}
                    onChange={handleChange}
                    required
                  >
                    {[1, 2, 3, 4, 5, 6].map(num => (
                      <option key={num} value={num}>{`${num} ${t("guest")}`}</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <label>{t("selectTime")}</label>
                  {formData.date ? (
                    formStatus.loading ? (
                      <div className="loading-times">{t("checkAvailability")}</div>
                    ) : (
                      <div className="time-buttons">
                        {Object.keys(availableSlots).length > 0 ? (
                          Object.entries(availableSlots)
                            .sort(([a], [b]) => a.localeCompare(b))
                            .map(([time, slots]) => {

                            const guestCount = parseInt(formData.guests);
                            const canFitParty = slots >= guestCount;
                            return (
                              <button
                                type="button"
                                key={time}
                                className={`time-btn ${formData.time === time ? "selected" : ""} ${slots < 2 ? "limited" : ""} ${!canFitParty ? "insufficient" : ""}`}
                                onClick={() => handleTimeSelect(time)}
                                disabled={slots === 0 || !canFitParty}
                              >
                                {time}
                                {slots === 0 && <span className="slot-notice">{t("full")}</span>}
                                {slots > 0 && slots < 3 && <span className="slot-notice">{t("limited")}</span>}
                              </button>
                            );
                          })
                        ) : (
                          <p className="select-date-message">{t("noTimes")}</p>
                        )}
                        {Object.keys(availableSlots).length > 0 &&
                          Object.entries(availableSlots).every(([time, slots]) => slots === 0 || slots < parseInt(formData.guests)) && (
                            <p className="select-date-message">{t("noTimesPartySize")}</p>
                        )}
                      </div>
                    )
                  ) : (
                    <p className="select-date-message">{t("selectDatePrompt")}</p>
                  )}
                </div>
                <div className="input-group">
                  <label htmlFor="specialRequests">{t("specialRequestsOptional")}</label>
                  <textarea
                    id="specialRequests"
                    name="specialRequests"
                    value={formData.specialRequests}
                    onChange={handleChange}
                    placeholder={t("specialRequestPlaceholder")}
                    rows="3"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className={`btn-submit ${formStatus.loading ? "loading" : ""}`}
                  disabled={formStatus.loading || !formData.time}
                >
                  {formStatus.loading ? t("processing") : t("bookNow")}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Reservation;
