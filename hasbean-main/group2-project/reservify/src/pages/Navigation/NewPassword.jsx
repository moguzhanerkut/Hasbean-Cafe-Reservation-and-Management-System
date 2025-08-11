import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Check } from "lucide-react";
import "../Styles/NewPassword.css";

function NewPassword() {
  const location = useLocation();
  const email = location.state?.email;
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newPassword: password }),
      });

      if (response.ok) {
        alert("Password reset successful!");
        navigate("/signin");
      } else {
        const error = await response.text();
        alert("Reset failed: " + error);
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  return (
    <div className="new-password-wrapper">
      <div className="new-password-card">
        <h2>Change your password</h2>
        <p>Enter a new password below to change your password</p>

        <form onSubmit={handleSubmit}>
          <label>New password</label>
          <div className="input-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {password && <Check className="check-icon" size={16} color="#f97316" />}
            {showPassword ? (
              <EyeOff
                className="eye-icon"
                size={18}
                onClick={() => setShowPassword(false)}
              />
            ) : (
              <Eye
                className="eye-icon"
                size={18}
                onClick={() => setShowPassword(true)}
              />
            )}
          </div>

          <label>Confirm password</label>
          <div className="input-wrapper">
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            {confirmPassword && <Check className="check-icon" size={16} color="#f97316" />}
            {showConfirmPassword ? (
              <EyeOff
                className="eye-icon"
                size={18}
                onClick={() => setShowConfirmPassword(false)}
              />
            ) : (
              <Eye
                className="eye-icon"
                size={18}
                onClick={() => setShowConfirmPassword(true)}
              />
            )}
          </div>

          <button type="submit" className="change-btn">CHANGE PASSWORD</button>
        </form>
      </div>
    </div>
  );
}

export default NewPassword;