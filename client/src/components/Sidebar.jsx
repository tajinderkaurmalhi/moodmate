// src/components/Sidebar.jsx
import React from "react";
import { NavLink } from "react-router-dom";

const Sidebar = ({ collapsed }) => {
  const links = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Mood History", path: "/history" },
    { name: "Settings", path: "/settings" },
    { name: "Profile", path: "/profile" },
    { name: "Account", path: "/account" },
  ];

  return (
    <div
      className={`bg-white shadow-md h-screen p-6 fixed top-0 left-0 transition-all ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      <h1 className={`text-indigo-600 font-bold text-2xl mb-6`}>
        {collapsed ? "MM" : "MoodMate💜"}
      </h1>
      <nav className="flex flex-col gap-2">
        {links.map((link) => (
          <NavLink
            key={link.name}
            to={link.path}
            className={({ isActive }) =>
              `p-3 rounded-md hover:bg-indigo-100 ${
                isActive ? "bg-indigo-100 font-semibold" : ""
              }`
            }
          >
            {link.name}
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
