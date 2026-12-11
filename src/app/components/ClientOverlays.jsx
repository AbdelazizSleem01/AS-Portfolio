"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import "react-toastify/dist/ReactToastify.css";

const AIChatWidget = dynamic(() => import("./AIChatWidget"), { ssr: false });
const ToastContainer = dynamic(
  () => import("react-toastify").then((mod) => mod.ToastContainer),
  { ssr: false }
);

export default function ClientOverlays() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setReady(true), {
        timeout: 2000,
      });
      return () => window.cancelIdleCallback(id);
    }

    const timer = setTimeout(() => setReady(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (!ready) return null;

  return (
    <>
      <ToastContainer />
      <AIChatWidget />
    </>
  );
}
