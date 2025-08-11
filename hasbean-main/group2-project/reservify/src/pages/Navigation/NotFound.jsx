import React from "react";
import { Link } from "react-router-dom";
import "../Styles/NotFound.css";

const NotFound = () => {
  return (
    <div className="notfound-container">
      <h1>404</h1>
      <p>Oops! Page not found.</p>
      <Link to="/" className="home-link">Go back to homepage</Link>
    </div>
  );
};

export default NotFound;
