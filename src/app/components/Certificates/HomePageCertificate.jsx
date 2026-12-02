"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import Image from "next/image";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Award,
  ExternalLink,
  Download,
  Maximize2,
  X,
} from "lucide-react";

const SWIPE_THRESHOLD = 50;

export default function HomePageCertificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [imageErrors, setImageErrors] = useState({});
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const thumbRefs = useRef([]);

  const handleImageError = (id) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const response = await fetch(`/api/Certificates`);
        if (!response.ok) throw new Error("Failed to fetch certificates");
        const data = await response.json();
        setCertificates(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, []);

  const goToSlide = useCallback(
    (newIndex) => {
      if (certificates.length === 0) return;
      const wrapped =
        ((newIndex % certificates.length) + certificates.length) %
        certificates.length;
      setDirection(newIndex >= currentIndex ? 1 : -1);
      setCurrentIndex(wrapped);
    },
    [certificates.length, currentIndex]
  );

  const nextSlide = useCallback(() => {
    if (certificates.length <= 1) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev === certificates.length - 1 ? 0 : prev + 1));
  }, [certificates.length]);

  const prevSlide = useCallback(() => {
    if (certificates.length <= 1) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev === 0 ? certificates.length - 1 : prev - 1));
  }, [certificates.length]);

  // Keyboard navigation + Escape to close lightbox
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && lightboxOpen) {
        setLightboxOpen(false);
      } else if (lightboxOpen && e.key === "ArrowRight") {
        nextSlide();
      } else if (lightboxOpen && e.key === "ArrowLeft") {
        prevSlide();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, nextSlide, prevSlide]);

  // Keep active thumbnail visible in horizontal strip on mobile
  useEffect(() => {
    const activeThumb = thumbRefs.current[currentIndex];
    if (activeThumb) {
      activeThumb.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [currentIndex]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const delta = touchStartX.current - touchEndX.current;
    if (Math.abs(delta) > SWIPE_THRESHOLD) {
      if (delta > 0) nextSlide();
      else prevSlide();
    }
  };

  const handleDownload = (cert) => {
    const link = document.createElement("a");
    link.href = cert.imageUrl;
    link.download = `${cert.title || "certificate"}.jpg`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.click();
  };

  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 48 : -48,
      opacity: 0,
      scale: 0.98,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir) => ({
      x: dir > 0 ? -48 : 48,
      opacity: 0,
      scale: 0.98,
    }),
  };

  if (loading) {
    return (
      <section className="bg-base-100 py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10 space-y-3">
            <div className="h-9 w-56 mx-auto bg-base-300 animate-pulse rounded-xl" />
            <div className="h-4 w-72 mx-auto bg-base-300 animate-pulse rounded-lg" />
          </div>
          <div className="rounded-3xl bg-base-200/70 border border-base-300 p-3 sm:p-5">
            <div className="aspect-[4/3] sm:aspect-[16/10] w-full rounded-2xl bg-base-300 animate-pulse" />
            <div className="flex items-center justify-between mt-4 px-1">
              <div className="space-y-2">
                <div className="h-5 w-44 bg-base-300 animate-pulse rounded" />
                <div className="h-3 w-24 bg-base-300 animate-pulse rounded" />
              </div>
              <div className="flex gap-2">
                <div className="h-9 w-9 bg-base-300 animate-pulse rounded-xl" />
                <div className="h-9 w-9 bg-base-300 animate-pulse rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-base-100 py-16 px-4">
        <div className="max-w-md mx-auto text-center p-8 bg-error/10 rounded-3xl border border-error/20">
          <div className="text-error text-5xl mb-3">⚠️</div>
          <h3 className="text-xl font-semibold text-error mb-2">
            Error Loading Certificates
          </h3>
          <p className="text-base-content/70 mb-5 text-sm">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn btn-primary btn-sm text-white rounded-xl px-6"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  const currentCert = certificates[currentIndex];

  return (
    <section className="bg-base-100 py-12 sm:py-16 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8 sm:mb-12"
        >
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs sm:text-sm font-semibold mb-3">
            <Award className="w-4 h-4" />
            <span>Verified Achievements</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            My Certificates
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-base-content/65 max-w-xl mx-auto mt-2.5">
            Showcasing my professional achievements and learning milestones
          </p>
        </motion.div>

        {certificates.length > 0 && currentCert ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            {/* Main Showcase Card */}
            <div className="relative rounded-2xl sm:rounded-3xl bg-base-200/80 backdrop-blur-md border border-base-content/10 shadow-2xl overflow-hidden">
              {/* Unobstructed Certificate Image Stage (Swipeable on Mobile) */}
              <div
                className="relative aspect-[4/3] sm:aspect-[16/10] w-full bg-gradient-to-br from-base-300/90 via-base-200 to-base-300/90 select-none touch-pan-y cursor-zoom-in group"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onClick={() => setLightboxOpen(true)}
              >
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={currentCert._id || currentIndex}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className="absolute inset-0 p-3 sm:p-6 lg:p-8 flex items-center justify-center"
                  >
                    <div className="relative w-full h-full rounded-xl overflow-hidden shadow-lg bg-white/5">
                      <Image
                        src={
                          imageErrors[currentCert._id]
                            ? "/imgs/not-found.png"
                            : currentCert.imageUrl
                        }
                        alt={currentCert.title || "Certificate"}
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 85vw, 960px"
                        className="object-contain"
                        onError={() => handleImageError(currentCert._id)}
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Top-right Counter & Zoom hint */}
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-base-100/85 backdrop-blur-md border border-base-content/10 text-xs font-semibold text-base-content shadow-sm">
                    {String(currentIndex + 1).padStart(2, "0")} /{" "}
                    {String(certificates.length).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxOpen(true);
                    }}
                    className="p-2 rounded-full bg-base-100/85 backdrop-blur-md border border-base-content/10 text-base-content hover:text-primary hover:scale-105 transition-all shadow-sm"
                    aria-label="Zoom certificate"
                    title="Full screen"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Desktop Floating Glass Arrows */}
                {certificates.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        prevSlide();
                      }}
                      className="hidden sm:flex items-center justify-center absolute left-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-base-100/80 hover:bg-primary hover:text-white backdrop-blur-md border border-base-content/10 shadow-lg transition-all opacity-80 group-hover:opacity-100"
                      aria-label="Previous certificate"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        nextSlide();
                      }}
                      className="hidden sm:flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-base-100/80 hover:bg-primary hover:text-white backdrop-blur-md border border-base-content/10 shadow-lg transition-all opacity-80 group-hover:opacity-100"
                      aria-label="Next certificate"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Clean Bottom Metadata & Action Bar (Never covers the certificate!) */}
              <div className="px-4 py-3.5 sm:px-6 sm:py-4 bg-base-200/95 border-t border-base-content/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg lg:text-xl font-bold text-base-content truncate">
                    {currentCert.title}
                  </h3>
                  {currentCert.description ? (
                    <p className="text-xs sm:text-sm text-base-content/60 line-clamp-1 mt-0.5">
                      {currentCert.description}
                    </p>
                  ) : (
                    <p className="text-xs text-base-content/50 mt-0.5 sm:hidden">
                      Swipe left/right or tap image to zoom
                    </p>
                  )}
                </div>

                {/* Controls Row: Compact Mobile Arrows + Action Buttons */}
                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                  {/* Mobile Prev/Next Pills */}
                  {certificates.length > 1 && (
                    <div className="flex sm:hidden items-center gap-1.5">
                      <button
                        type="button"
                        onClick={prevSlide}
                        className="p-2 rounded-xl bg-base-300/80 active:scale-95 text-base-content transition-transform"
                        aria-label="Previous certificate"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={nextSlide}
                        className="p-2 rounded-xl bg-base-300/80 active:scale-95 text-base-content transition-transform"
                        aria-label="Next certificate"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Open & Download Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        window.open(
                          currentCert.imageUrl,
                          "_blank",
                          "noopener,noreferrer"
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-base-300/80 hover:bg-primary hover:text-white text-xs sm:text-sm font-medium transition-colors"
                      aria-label="Open certificate in new tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="hidden xs:inline sm:inline">View</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(currentCert)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/15 hover:bg-primary text-primary hover:text-white text-xs sm:text-sm font-medium transition-colors"
                      aria-label="Download certificate"
                    >
                      <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Pill Indicators */}
            {certificates.length > 1 && (
              <div className="flex items-center justify-center gap-1.5 mt-4 sm:mt-5">
                {certificates.map((cert, index) => (
                  <button
                    key={cert._id || index}
                    type="button"
                    onClick={() => goToSlide(index)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      index === currentIndex
                        ? "w-7 bg-primary"
                        : "w-2 bg-base-content/20 hover:bg-base-content/40"
                    }`}
                    aria-label={`Go to certificate ${index + 1}`}
                  />
                ))}
              </div>
            )}

            {/* Mobile-Friendly Horizontal Snap Thumbnail Strip */}
            {certificates.length > 1 && (
              <div className="mt-5 flex gap-2.5 sm:gap-3 overflow-x-auto pb-2 px-1 snap-x snap-mandatory scrollbar-none justify-start sm:justify-center">
                {certificates.map((certificate, index) => {
                  const isActive = index === currentIndex;
                  return (
                    <button
                      key={certificate._id || index}
                      ref={(el) => (thumbRefs.current[index] = el)}
                      type="button"
                      onClick={() => goToSlide(index)}
                      className={`relative shrink-0 snap-center w-24 h-16 sm:w-28 sm:h-[72px] rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                        isActive
                          ? "border-primary ring-2 ring-primary/30 scale-[1.03] opacity-100"
                          : "border-base-content/10 opacity-55 hover:opacity-90 hover:border-primary/40"
                      }`}
                      aria-label={certificate.title || `Certificate ${index + 1}`}
                    >
                      <Image
                        src={
                          imageErrors[certificate._id]
                            ? "/imgs/not-found.png"
                            : certificate.imageUrl
                        }
                        alt={certificate.title || "Thumbnail"}
                        fill
                        sizes="112px"
                        className="object-cover"
                        onError={() => handleImageError(certificate._id)}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          <div className="text-center py-14 rounded-3xl bg-base-200/50 border border-base-300">
            <Award className="w-12 h-12 text-base-content/30 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-base-content/70 mb-1">
              No Certificates Found
            </h3>
            <p className="text-base-content/50 text-sm">
              Certificates will appear here once added
            </p>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal for Mobile & Desktop Zoom */}
      <AnimatePresence>
        {lightboxOpen && currentCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-3 sm:p-6"
          >
            <div className="w-full max-w-5xl flex items-center justify-between mb-3 text-white">
              <div className="truncate pr-4">
                <p className="font-semibold text-sm sm:text-base truncate">
                  {currentCert.title}
                </p>
                <p className="text-xs text-white/60">
                  {currentIndex + 1} / {certificates.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                aria-label="Close fullscreen preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              onClick={(e) => e.stopPropagation()}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="relative w-full max-w-5xl h-[70vh] sm:h-[80vh]"
            >
              <Image
                src={
                  imageErrors[currentCert._id]
                    ? "/imgs/not-found.png"
                    : currentCert.imageUrl
                }
                alt={currentCert.title || "Certificate preview"}
                fill
                sizes="100vw"
                className="object-contain"
                priority
              />

              {certificates.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevSlide}
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-black/60 hover:bg-primary text-white transition-colors"
                    aria-label="Previous certificate"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2.5 sm:p-3 rounded-full bg-black/60 hover:bg-primary text-white transition-colors"
                    aria-label="Next certificate"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
