import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import Axios from "axios";

import Home from "./pages/Navigation/Home";
import Menu from "./pages/Navigation/Menu";
import About from "./pages/Navigation/About";
import Reservation from "./pages/Navigation/Reservation";
import Contact from "./pages/Navigation/Contact";
import UserProfile from "./pages/Navigation/UserProfile";
import MyReservations from "./pages/Navigation/MyReservations";
import SignIn from "./pages/Navigation/SignIn";
import SignUp from "./pages/Navigation/SignUp";
import ForgotPassword from "./pages/Navigation/ForgotPassword";
import NewPassword from "./pages/Navigation/NewPassword";
import NotFound from "./pages/Navigation/NotFound";
import AdminPanel from "./pages/Admin/AdminPanel";
import ViewUsers from "./pages/Admin/ViewUsers";
import ViewReservations from "./pages/Admin/ViewReservations";
import ManagerPanel from "./pages/Manager/ManagerPanel";
import AddNewUser from "./pages/Manager/AddNewUser";
import ViewMenu from "./pages/Admin/ViewMenu";
import ManagerViewMenu from "./pages/Manager/ManagerViewMenu";
import ManagerViewUsers from "./pages/Manager/ManagerViewUsers";
import ManagerViewReservations from "./pages/Manager/ManagerViewReservations";

function App() {
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    if (!email) return;

    Axios.get(`http://localhost:8080/api/auth/user/${email}`)
      .then(res => {
        const user = res.data;
        setUserRole(user.role);
      })
      .catch(err => console.error(err));
  }, []);

  // 👇 Eğer email varsa ama role henüz gelmediyse beklet
  if (userRole === null && localStorage.getItem("userEmail")) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/about" element={<About />} />
          <Route path="/reservation" element={<Reservation />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/user-profile" element={<UserProfile />} />
          <Route path="/my-reservations" element={<MyReservations />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/new-password" element={<NewPassword />} />
          <Route path="/404" element={<NotFound />} />

          {/* Admin routes */}
          {userRole === "Admin" ? (
            <>
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="/admin/users" element={<ViewUsers />} />
              <Route path="/admin/reservations" element={<ViewReservations />} />
              <Route path="/admin/view-menu" element={<ViewMenu />} />
            </>
          ) : null}

          {/* Manager routes */}
          {userRole === "Manager" ? (
            <>
              <Route path="/manager" element={<ManagerPanel />} />
              <Route path="/manager/users" element={<ManagerViewUsers />} />
              <Route path="/manager/products" element={<ManagerViewMenu />} />
              <Route path="/manager/reservations" element={<ManagerViewReservations />} />
              <Route path="/manager/add-user" element={<AddNewUser />} />
            </>
          ) : null}

          {/* Redirect unauthorized access to home page */}
          <Route
            path="/admin/*"
            element={userRole !== "Admin" ? <Navigate to="/" /> : <AdminPanel />}
          />
          <Route
            path="/manager/*"
            element={userRole !== "Manager" ? <Navigate to="/" /> : <ManagerPanel />}
          />
          <Route path="*" element={<Navigate to="/404" />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
