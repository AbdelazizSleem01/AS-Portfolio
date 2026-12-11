"use client";
import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, PlayCircle } from "lucide-react";

export default function PromoVideoModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Platform Promo Video"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-2xl sm:rounded-3xl bg-base-200 border border-primary/30 shadow-2xl overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 bg-base-300/60 border-b border-base-content/10">
              <div className="flex items-center gap-2.5">
                <PlayCircle className="w-5 h-5 text-primary" aria-hidden="true" />
                <h2 className="text-sm sm:text-base font-bold text-base-content">
                  AS Platform Promo
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full bg-base-100/80 hover:bg-primary hover:text-white text-base-content transition-colors"
                aria-label="Close promo video"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Video Player (mounted only while modal is open -> 0 bytes on initial load) */}
            <div className="relative aspect-video w-full bg-black">
              <video
                src="/promo.mp4"
                className="w-full h-full object-contain"
                controls
                autoPlay
                playsInline
                preload="metadata"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
