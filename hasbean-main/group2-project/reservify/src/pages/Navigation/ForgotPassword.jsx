import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [codeDigits, setCodeDigits] = useState(["", "", "", "", "", ""]);
  const navigate = useNavigate();

  // For demonstration purposes, we use a static code.
  const demoCode = "123456";

  const handleSendCode = async (e) => {
    e.preventDefault();
    setIsLoading(true);
  
    try {
      const response = await fetch("http://localhost:8080/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
  
      if (response.ok) {
        setCodeSent(true);
      } else {
        const error = await response.text();
        alert("Failed to send code: " + error);
      }
    } catch (err) {
      alert("Error sending code: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };
  

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setIsLoading(true);
  
    try {
      const response = await fetch("http://localhost:8080/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: codeDigits.join("") }),
      });
  
      if (response.ok) {
        // ✅ Navigate to reset password screen
        navigate("/new-password", { state: { email } });
      } else {
        const error = await response.text();
        alert("Verification failed: " + error);
      }
    } catch (err) {
      alert("Error verifying code: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };
  

  const handleCodeChange = (index, value) => {
    // Only allow digits
    if (!/^\d*$/.test(value)) return;
    
    const newCodeDigits = [...codeDigits];
    newCodeDigits[index] = value;
    setCodeDigits(newCodeDigits);
    setVerificationCode(newCodeDigits.join(""));
    
    // Auto-focus next input
    if (value && index < 5) {
      document.getElementById(`code-${index + 1}`).focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace to focus previous input
    if (e.key === "Backspace" && !codeDigits[index] && index > 0) {
      document.getElementById(`code-${index - 1}`).focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    if (!/^\d+$/.test(pastedData)) return;
    
    const digits = pastedData.split("").slice(0, 6);
    const newCodeDigits = [...codeDigits];
    
    digits.forEach((digit, index) => {
      if (index < 6) newCodeDigits[index] = digit;
    });
    
    setCodeDigits(newCodeDigits);
    setVerificationCode(newCodeDigits.join(""));
  };

  return (
    <div className="forgotpassword-container">
      <div className="forgotpassword-card">
        <div className="card-header">
          <h2>Reset Password</h2>
          <p className="subtitle">
            {!codeSent 
              ? "Enter your email to receive a verification code" 
              : `We've sent a 6-digit code to ${email}`
            }
          </p>
        </div>
        
        <form 
          className="forgotpassword-form"
          onSubmit={codeSent ? handleVerifyCode : handleSendCode}
        >
          {!codeSent ? (
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-container">
                <input
                  type="email"
                  id="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <span className="input-icon">✉️</span>
              </div>
            </div>
          ) : (
            <>
              <div className="form-group">
                <label>Verification Code</label>
                <div className="code-inputs" onPaste={handlePaste}>
                  {codeDigits.map((digit, index) => (
                    <input
                      key={index}
                      id={`code-${index}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleCodeChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      required
                    />
                  ))}
                </div>
                <div className="code-help">
                  <button 
                    type="button" 
                    className="resend-button"
                    onClick={() => {
                      setCodeSent(false);
                      setCodeDigits(["", "", "", "", "", ""]);
                    }}
                  >
                    Resend Code
                  </button>
                  <span>Didn't receive the code?</span>
                </div>
              </div>
            </>
          )}
          
          <button 
            type="submit" 
            className={`btn-submit ${isLoading ? 'loading' : ''}`}
            disabled={isLoading || (!codeSent && !email) || (codeSent && codeDigits.join("").length !== 6)}
          >
            {isLoading ? (
              <span className="loading-spinner"></span>
            ) : (
              codeSent ? "Verify & Continue" : "Send Code"
            )}
          </button>
          
          <div className="form-footer">
            <button 
              type="button" 
              className="back-button"
              onClick={() => navigate("/signin")}
            >
              Back to Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;