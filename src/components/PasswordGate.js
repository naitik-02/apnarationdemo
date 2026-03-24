"use client";
import { useEffect, useState } from "react";

export default function PasswordGate({ children }) {
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("site_access") === "ok") {
      setGranted(true);
      return;
    }

    const pass = prompt("Enter site password:");
    if (pass === "admin@786@") {
      sessionStorage.setItem("site_access", "ok");
      setGranted(true);
    } else {
      alert("Wrong password");
      document.body.innerHTML = "<h1>Access Denied</h1>";
    }
  }, []);

  if (!granted) return null;

  return children;
}
