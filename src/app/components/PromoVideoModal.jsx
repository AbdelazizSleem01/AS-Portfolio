"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  RotateCcw,
  Maximize2,
  Minimize2,
  PlayCircle,
} from "lucide-react";

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

const SPEED_OPTIONS = [1, 1.25, 1.5, 2];

export default function PromoVideoModal({ isOpen, onClose }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const progressRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && video.volume === 0) {
      video.volume = 0.7;
      setVolume(0.7);
    }
  }, []);

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    const video = videoRef.current;
    if (!video) return;
    video.volume = val;
    video.muted = val === 0;
    setVolume(val);
    setIsMuted(val === 0);
  };

  const handleRestart = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => {});
    setIsPlaying(true);
  };

  const cycleSpeed = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextIdx = (SPEED_OPTIONS.indexOf(playbackRate) + 1) % SPEED_OPTIONS.length;
    const nextRate = SPEED_OPTIONS[nextIdx];
    video.playbackRate = nextRate;
    setPlaybackRate(nextRate);
  };

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen errors on unsupported mobile browsers
    }
  }, []);

  const handleSeek = (e) => {
    const video = videoRef.current;
    const bar = progressRef.current;
    if (!video || !bar || !duration) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    video.currentTime = ratio * duration;
    setCurrentTime(video.currentTime);
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !document.fullscreenElement) {
        onClose();
      } else if (e.key === " " || e.key.toLowerCase() === "k") {
        e.preventDefault();
        togglePlay();
      } else if (e.key.toLowerCase() === "m") {
        toggleMute();
      } else if (e.key.toLowerCase() === "f") {
        toggleFullscreen();
      } else if (e.key === "ArrowRight" && videoRef.current) {
        videoRef.current.currentTime = Math.min(
          duration,
          videoRef.current.currentTime + 5
        );
      } else if (e.key === "ArrowLeft" && videoRef.current) {
        videoRef.current.currentTime = Math.max(
          0,
          videoRef.current.currentTime - 5
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose, togglePlay, toggleMute, toggleFullscreen, duration]);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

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
            ref={containerRef}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className={
              isFullscreen
                ? "w-screen h-screen max-w-none rounded-none bg-base-200 flex flex-col overflow-hidden"
                : "w-full max-w-4xl rounded-2xl sm:rounded-3xl bg-base-200 border border-primary/30 shadow-2xl overflow-hidden flex flex-col"
            }
          >
            {/* Modal Header */}
            <div className="shrink-0 flex items-center justify-between px-4 py-3 sm:px-6 sm:py-3.5 bg-base-300/60 border-b border-base-content/10">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-xl bg-primary/15 text-primary">
                  <PlayCircle className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    AS Platform Promo
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full bg-base-100/80 hover:bg-primary hover:text-primary-content text-base-content transition-colors"
                aria-label="Close promo video"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* Clean Video Stage (No native controls covering bottom of video) */}
            <div
              className={`relative w-full bg-black cursor-pointer group ${
                isFullscreen ? "flex-1 min-h-0" : "aspect-video"
              }`}
              onClick={togglePlay}
            >
              <video
                ref={videoRef}
                src="/promo.mp4"
                className="w-full h-full object-contain"
                autoPlay
                playsInline
                preload="metadata"
                onTimeUpdate={() =>
                  videoRef.current && setCurrentTime(videoRef.current.currentTime)
                }
                onLoadedMetadata={() =>
                  videoRef.current && setDuration(videoRef.current.duration)
                }
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
              />

              {/* Center Play Overlay when Paused */}
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 transition-opacity">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-primary text-primary-content shadow-2xl flex items-center justify-center scale-100 group-hover:scale-110 transition-transform">
                    <Play className="w-7 h-7 fill-current ml-0.5" />
                  </div>
                </div>
              )}
            </div>

            {/* Custom Site-Styled Control Bar (Below video, matching theme) */}
            <div className="shrink-0 px-4 py-3 sm:px-6 sm:py-3.5 bg-base-200/95 border-t border-base-content/10 space-y-2.5">
              {/* Interactive Seek Bar */}
              <div
                ref={progressRef}
                onClick={handleSeek}
                className="group/bar relative h-2 w-full rounded-full bg-base-300 cursor-pointer overflow-hidden"
                role="slider"
                aria-label="Video progress"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-[width] duration-100"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Controls Row */}
              <div className="flex items-center justify-between gap-2">
                {/* Left: Play/Pause, Restart, Time */}
                <div className="flex items-center gap-1.5 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="p-2 rounded-xl bg-primary text-primary-content hover:bg-primary/90 active:scale-95 transition-all shadow-sm"
                    aria-label={isPlaying ? "Pause video" : "Play video"}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-current" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleRestart}
                    className="p-2 rounded-xl bg-base-300/80 hover:bg-primary/15 hover:text-primary text-base-content transition-colors"
                    aria-label="Restart video"
                    title="Restart"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <span className="text-xs sm:text-sm font-mono font-medium text-base-content/80 ml-1 tabular-nums">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                {/* Right: Volume, Speed, Fullscreen */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="p-2 rounded-xl bg-base-300/80 hover:bg-primary/15 hover:text-primary text-base-content transition-colors"
                      aria-label={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      aria-label="Volume"
                      className="hidden sm:block w-16 accent-primary cursor-pointer h-1.5"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={cycleSpeed}
                    className="px-2.5 py-1.5 rounded-xl bg-base-300/80 hover:bg-primary/15 hover:text-primary text-base-content text-xs font-bold transition-colors tabular-nums"
                    aria-label="Playback speed"
                    title="Change playback speed"
                  >
                    {playbackRate}x
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="p-2 rounded-xl bg-base-300/80 hover:bg-primary/15 hover:text-primary text-base-content transition-colors"
                    aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                  >
                    {isFullscreen ? (
                      <Minimize2 className="w-4 h-4" />
                    ) : (
                      <Maximize2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
