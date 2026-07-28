"use client";

import { useState } from "react";

export function LogoutButton() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogout() {
    setIsSubmitting(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  return (
    <button className="logout-button" disabled={isSubmitting} onClick={handleLogout} type="button">
      {isSubmitting ? "Saindo..." : "Sair"}
    </button>
  );
}
