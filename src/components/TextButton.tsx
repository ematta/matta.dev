"use client";

import { useState } from "react";
import styles from "./TextButton.module.css";

export default function TextButton() {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const res = await fetch("/cv/api/resume/text");
      if (!res.ok) throw new Error(`Server error (${res.status})`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Enrique-Matta-Rodriguez-Resume.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Text download failed:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      className={`${styles.button} no-print`}
      onClick={handleDownload}
      disabled={loading}
      aria-label="Download resume as text"
    >
      {loading ? "..." : "TXT"}
    </button>
  );
}
