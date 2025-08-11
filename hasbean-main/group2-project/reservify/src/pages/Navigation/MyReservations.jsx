import React, { useState, useEffect } from "react"
import "../Styles/MyReservations.css"
import Footer from "../../components/Layout/Footer/Footer"
import Header from "../../components/Layout/Header"
import axios from "axios"
import { useTranslation } from "react-i18next"

function MyReservations() {
  const { t } = useTranslation()

  const [reservations, setReservations] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [reservationsPerPage] = useState(3)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editedReservation, setEditedReservation] = useState(null)
  const [availableSlots, setAvailableSlots] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  

  useEffect(() => {
    const userEmail = localStorage.getItem("userEmail")

    if (userEmail) {
      axios
        .get(`http://localhost:8080/api/reservations/user/${userEmail}`)
        .then((response) => setReservations(response.data))
        .catch((error) => console.error("Failed to fetch reservations:", error))
    }
  }, [])

  // Load available time slots when date or person count changes
  useEffect(() => {
    if (editedReservation?.date) {
      loadAvailableSlots(editedReservation.date)
    }
  }, [editedReservation?.date, editedReservation?.personCount])

  const loadAvailableSlots = (date) => {
    if (!date) return;

    setIsLoading(true);
    setError(null);

    axios.get(`http://localhost:8080/api/timeslots/${date}`)
      .then(response => {
        setAvailableSlots(response.data);
        setIsLoading(false);
        
        // Check if current time can still accommodate the party size
        const timeWithoutSeconds = editedReservation.time?.split(":").slice(0, 2).join(":");
        
        const guestCount = parseInt(editedReservation.personCount || 1);
        if (timeWithoutSeconds && 
            (response.data[timeWithoutSeconds] === undefined || 
             response.data[timeWithoutSeconds] < guestCount)) {
          // Current time is no longer available for this party size
          // But we shouldn't clear the time when editing existing reservation
          // as it already has an allocated slot
          if (!editedReservation.id) {
            setEditedReservation(prev => ({ ...prev, time: "" }));
          }
        }
      })
      .catch(error => {
        console.error("Failed to load available times:", error);
        setIsLoading(false);
        setError(t("failedToLoad"));
      });
  };

  const sortedReservations = [...reservations].sort((a, b) => a.id - b.id)

  const totalPages = Math.ceil(sortedReservations.length / reservationsPerPage)

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages)
    }
  }, [totalPages, currentPage])

  const indexOfLastReservation = currentPage * reservationsPerPage
  const indexOfFirstReservation = indexOfLastReservation - reservationsPerPage
  const currentReservations = sortedReservations.slice(indexOfFirstReservation, indexOfLastReservation)

  const paginate = (pageNumber) => setCurrentPage(pageNumber)

  const handleDialogToggle = (reservation) => {
    if (reservation.status !== "Confirmed" && reservation.status !== "Cancelled") {
      // Format time to HH:MM format for the time picker
      const formattedReservation = {
        ...reservation,
        time: reservation.time.substring(0, 5) // Extract only HH:MM part
      };
      setEditedReservation(formattedReservation)
      setIsDialogOpen(!isDialogOpen)
    }
  }

  const handleReservationChange = (e) => {
    setEditedReservation({
      ...editedReservation,
      [e.target.name]: e.target.value
    })
  }

  const handleTimeSelect = (time) => {
    setEditedReservation({ ...editedReservation, time });
  };

  const handleSave = async () => {
    try {
      // First check if selected time is still available
      const timeValue = editedReservation.time;
      const timeWithSeconds = timeValue.includes(":") && timeValue.length === 5
        ? `${timeValue}:00`
        : timeValue;

      const checkResponse = await axios.get(`http://localhost:8080/api/timeslots/check`, {
        params: {
          date: editedReservation.date,
          time: timeWithSeconds,
          guests: parseInt(editedReservation.personCount || 1),
          excludeReservationId: editedReservation.id // Exclude current reservation from availability check
        }
      });

      if (!checkResponse.data) {
        setError(t("notAvailable"));
        loadAvailableSlots(editedReservation.date);
        return;
      }

      const dateValue = editedReservation.date;

      const formattedReservation = {
        ...editedReservation,
        date:
          dateValue.length === 10
            ? dateValue
            : new Date(dateValue).toISOString().split("T")[0],
        time:
          timeWithSeconds.length === 5
            ? timeWithSeconds + ":00"
            : timeWithSeconds
      };

      console.log("Sending date:", formattedReservation.date);
      console.log("Sending time:", formattedReservation.time);

      axios
        .put(
          `http://localhost:8080/api/reservations/${editedReservation.id}`,
          formattedReservation
        )
        .then((response) => {
          setReservations((prevReservations) =>
            prevReservations.map((res) =>
              res.id === editedReservation.id ? response.data : res
            )
          );
          setIsDialogOpen(false);
          setError(null);
          console.log("✅ Reservation updated:", response.data);
        })
        .catch((error) => {
          console.error("❌ Failed to update reservation:", error);
          setError(error.response?.data?.message || t("updateFailed"));
        });
    } catch (err) {
      setError(err.response?.data?.message || t("updateFailed"));
    }
  };

  // Helper to get time without seconds for comparison
  const getTimeWithoutSeconds = (timeStr) => {
    if (!timeStr) return "";
    return timeStr.split(":").slice(0, 2).join(":");
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <>
      <Header />

      <section className="section-reservation">
        <div className="text-reservation">
          <h1>{t("myReservationsTitle")}</h1>
          <p>{t("myReservationsSubtitle")}</p>
        </div>
      </section>

      <section className="reservations-section">
        <div className="reservations-container">
          <h2>{t("yourReservations")}</h2>
          <div className="reservations-list">
            {currentReservations.map((reservation) => (
              <div className="reservation-item" key={reservation.id}>
                <div className="reservation-status">
                  <span className={`status-badge status-${reservation.status.toLowerCase()}`}>
                    {t(reservation.status.toLowerCase())}
                  </span>
                </div>

                <div className="reservation-name">{reservation.name}</div>

                <div className="reservation-details">
                  <div className="reservation-date-time">
                    <i className="fas fa-calendar"></i>
                    <span>
                      {reservation.date} {t("at")} {reservation.time}
                    </span>
                  </div>

                  <div className="reservation-people">
                    <i className="fas fa-user-friends"></i>
                    <span>
                      {reservation.personCount}{" "}
                      {reservation.personCount === 1 ? t("person") : t("people")}
                    </span>
                  </div>

                  <div className="reservation-info-grid">
                    <div className="reservation-info-item">
                      <span className="reservation-info-label">{t("reservationId")}</span>
                      <span className="reservation-info-value">#{reservation.id}</span>
                    </div>
                    <div className="reservation-info-item">
                      <span className="reservation-info-label">{t("table")}</span>
                      <span className="reservation-info-value">{reservation.tableNumber}</span>
                    </div>
                  </div>
                </div>

                <div className="reservation-actions">
                  <button
                    className="reservation-edit-button"
                    onClick={() => handleDialogToggle(reservation)}
                    disabled={reservation.status === "Confirmed" || reservation.status === "Canceled"}
                  >
                    {reservation.status === "Confirmed" || reservation.status === "Canceled"
                      ? t("cannotEdit")
                      : t("editReservation")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pagination">
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className="pagination-button"
          >
            {t("previous")}
          </button>
          <span className="pagination-text">{t("page")} {currentPage}</span>
          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={indexOfLastReservation >= reservations.length}
            className="pagination-button"
          >
            {t("next")}
          </button>
        </div>
      </section>

      {isDialogOpen && editedReservation && (
        <div className="reservation-edit-dialog-overlay">
          <div className="reservation-edit-dialog">
            <h3>{t("editReservationTitle")}</h3>
            <button
              className="reservation-close-button"
              onClick={() => setIsDialogOpen(false)}
              aria-label="Close dialog"
            >
              <i className="fas fa-times"></i>
            </button>

            {error && <div className="error-message">{error}</div>}

            <div className="reservation-dialog-content">
              <label htmlFor="edit-name">{t("guestName")}</label>
              <div className="input-with-icon">
                <i className="fas fa-user"></i>
                <input
                  id="edit-name"
                  type="text"
                  name="name"
                  value={editedReservation.name}
                  onChange={handleReservationChange}
                  placeholder={t("enterName")}
                  required
                />
              </div>
            </div>

            <div className="reservation-dialog-grid">
              <div className="dialog-content">
                <label htmlFor="edit-date">{t("date")}</label>
                <div className="input-with-icon">
                  <i className="fas fa-calendar"></i>
                  <input
                    id="edit-date"
                    type="date"
                    name="date"
                    value={editedReservation.date}
                    onChange={handleReservationChange}
                    min={today}
                    required
                  />
                </div>
              </div>

              <div className="reservation-dialog-content">
                <label htmlFor="edit-personCount">{t("numberOfPeople")}</label>
                <div className="person-count-container">
                  <button
                    className="person-count-button"
                    onClick={() => {
                      const newCount = Math.max(1, (editedReservation.personCount || 1) - 1)
                      setEditedReservation({ ...editedReservation, personCount: newCount })
                    }}
                    type="button"
                  >
                    <span style={{ fontSize: "20px" }}>-</span>
                  </button>

                  <input
                    id="edit-personCount"
                    type="number"
                    name="personCount"
                    min="1"
                    max="10"
                    value={editedReservation.personCount || 1}
                    onChange={handleReservationChange}
                    className="person-count-input"
                  />

                  <button
                    className="person-count-button"
                    onClick={() => {
                      const newCount = Math.min(10, (editedReservation.personCount || 1) + 1)
                      setEditedReservation({ ...editedReservation, personCount: newCount })
                    }}
                    type="button"
                  >
                    <span style={{ fontSize: "20px" }}>+</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="reservation-dialog-content">
              <label>{t("selectTime")}</label>
              {editedReservation.date ? (
                isLoading ? (
                  <div className="loading-times">{t("checkAvailability")}</div>
                ) : (
                  <div className="time-buttons">
                    {Object.keys(availableSlots).length > 0 ? (
                      Object.entries(availableSlots)
                        .sort(([a], [b]) => a.localeCompare(b))
                        .map(([time, slots]) => {
                          const guestCount = parseInt(editedReservation.personCount || 1);
                          const currentTime = getTimeWithoutSeconds(editedReservation.time);
                          const isSelected = currentTime === time;
                          
                          // For edit view, we need to include the current reservation's slot too
                          const adjustedSlots = isSelected && editedReservation.id ? 
                            slots + guestCount : slots;
                            
                          const canFitParty = adjustedSlots >= guestCount;
                          
                          return (
                            <button
                              type="button"
                              key={time}
                              className={`time-btn ${isSelected ? "selected" : ""} ${adjustedSlots < 2 ? "limited" : ""} ${!canFitParty ? "insufficient" : ""}`}
                              onClick={() => handleTimeSelect(time)}
                              disabled={adjustedSlots === 0 || !canFitParty}
                            >
                              {time}
                              {adjustedSlots === 0 && <span className="slot-notice">{t("full")}</span>}
                              {adjustedSlots > 0 && adjustedSlots < 3 && <span className="slot-notice">{t("limited")}</span>}
                            </button>
                          );
                        })
                    ) : (
                      <p className="select-date-message">{t("noTimes")}</p>
                    )}
                    {Object.keys(availableSlots).length > 0 &&
                      Object.entries(availableSlots).every(([time, slots]) => {
                        const guestCount = parseInt(editedReservation.personCount || 1);
                        // If this is currently selected time, we need to consider the current reservation's slots too
                        const currentTime = getTimeWithoutSeconds(editedReservation.time);
                        const isSelected = currentTime === time;
                        const adjustedSlots = isSelected && editedReservation.id ? 
                          slots + guestCount : slots;
                        
                        return adjustedSlots === 0 || adjustedSlots < guestCount;
                      }) && (
                        <p className="select-date-message">{t("noTimesPartySize")}</p>
                    )}
                  </div>
                )
              ) : (
                <p className="select-date-message">{t("selectDatePrompt")}</p>
              )}
            </div>

            <div className="reservation-dialog-content">
              <label htmlFor="edit-status">{t("status")}</label>
              <div className="input-with-icon">
                <i className="fas fa-tag"></i>
                <select
                  id="edit-status"
                  name="status"
                  value={editedReservation.status}
                  onChange={handleReservationChange}
                  disabled
                >
                  <option value="Confirmed">{t("confirmed")}</option>
                  <option value="Pending">{t("pending")}</option>
                  <option value="Cancelled">{t("cancelled")}</option>
                </select>
              </div>
            </div>

            <div className="reservation-dialog-content">
              <label htmlFor="edit-notes">{t("specialRequests")}</label>
              <textarea
                id="edit-notes"
                name="specialRequests"
                rows="3"
                value={editedReservation.specialRequests || ""}
                onChange={handleReservationChange}
                placeholder={t("specialRequestsPlaceholder")}
                style={{
                  width: "100%",
                  padding: "12px 15px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  resize: "vertical"
                }}
              ></textarea>
            </div>

            <div className="reservation-dialog-actions">
              <button className="reservation-cancel-button" onClick={() => setIsDialogOpen(false)}>
                {t("cancel")}
              </button>
              <button 
                className="reservation-save-button" 
                onClick={handleSave}
                disabled={!editedReservation.date || !editedReservation.time || !editedReservation.name}
              >
                {t("saveChanges")}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  )
}

export default MyReservations