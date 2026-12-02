'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes (GA standard)
const IDLE_THRESHOLD_MS = 60 * 1000; // Stop counting after 60s of no interaction

const ADMIN_PREFIXES = [
  '/admin',
  '/Dashboard',
  '/addCategory',
  '/addCertificate',
  '/addExperience',
  '/addHeader',
  '/addProject',
  '/addSkill',
  '/allCategories',
  '/allCertificates',
  '/allExperiences',
  '/allFeedbacks',
  '/allHeaders',
  '/allProjects',
  '/allSkills',
  '/blog/admin-posts',
  '/blog/create-post-open',
  '/contacts',
  '/pending-questions',
  '/Subscribe-Page',
  '/updateCategory',
  '/updateCertificates',
  '/updateExperience',
  '/updateHeader',
  '/updateProject',
  '/updateSkill',
  '/visits',
  '/sign-in',
];

function isAdminPath(pathname) {
  if (!pathname) return false;
  return ADMIN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(prefix + '/')
  );
}

function getOrCreateVisitorId() {
  let visitorId = localStorage.getItem('as_visitor_id');
  if (!visitorId) {
    visitorId = `v_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
    localStorage.setItem('as_visitor_id', visitorId);
  }
  return visitorId;
}

function getOrCreateSessionId() {
  const now = Date.now();
  const existingId = sessionStorage.getItem('as_session_id');
  const lastSeen = Number(sessionStorage.getItem('as_session_last_seen') || 0);

  if (existingId && lastSeen && now - lastSeen < SESSION_TIMEOUT_MS) {
    sessionStorage.setItem('as_session_last_seen', String(now));
    return existingId;
  }

  const newId = `s_${now}_${Math.random().toString(36).slice(2, 11)}`;
  sessionStorage.setItem('as_session_id', newId);
  sessionStorage.setItem('as_session_last_seen', String(now));
  return newId;
}

const VisitTracker = () => {
  const pathname = usePathname();
  const sessionIdRef = useRef(null);
  const activeSecondsRef = useRef(0);
  const lastReportedSecondsRef = useRef(0);
  const lastInteractionRef = useRef(Date.now());
  const lastTrackedPathRef = useRef(null);

  // Track every public page navigation (including SPA route transitions)
  useEffect(() => {
    if (!pathname || isAdminPath(pathname)) return;
    if (lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;

    const visitorId = getOrCreateVisitorId();
    const sessionId = getOrCreateSessionId();
    sessionIdRef.current = sessionId;

    const sendPageView = async () => {
      try {
        await fetch('/api/visits', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            visitorId,
            url: pathname,
            referrer: document.referrer || '',
            userAgent: navigator.userAgent,
          }),
          keepalive: true,
        });
      } catch {
        // Silent fail — never disturb visitor UX
      }
    };

    sendPageView();
  }, [pathname]);

  // Accurately count ONLY active, visible time on site
  useEffect(() => {
    if (!pathname || isAdminPath(pathname)) return;

    const markActive = () => {
      lastInteractionRef.current = Date.now();
      sessionStorage.setItem('as_session_last_seen', String(Date.now()));
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach((ev) => document.addEventListener(ev, markActive, { passive: true }));

    // Tick every 5s: add 5s only if tab is visible and user interacted recently
    const tickInterval = setInterval(() => {
      if (document.hidden) return;
      if (Date.now() - lastInteractionRef.current <= IDLE_THRESHOLD_MS) {
        activeSecondsRef.current += 5;
      }
    }, 5000);

    const flushDuration = (useBeacon = false) => {
      const sessionId = sessionIdRef.current;
      const delta = activeSecondsRef.current - lastReportedSecondsRef.current;
      if (!sessionId || delta <= 0) return;

      lastReportedSecondsRef.current = activeSecondsRef.current;
      const payload = JSON.stringify({ sessionId, activeDelta: delta });

      if (useBeacon && navigator.sendBeacon) {
        const blob = new Blob([payload], { type: 'application/json' });
        navigator.sendBeacon('/api/visits/session-end', blob);
      } else {
        fetch('/api/visits/session-end', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    };

    const reportInterval = setInterval(() => flushDuration(false), 30000);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        flushDuration(true);
      } else {
        markActive();
      }
    };

    const handlePageHide = () => flushDuration(true);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      clearInterval(tickInterval);
      clearInterval(reportInterval);
      events.forEach((ev) => document.removeEventListener(ev, markActive));
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [pathname]);

  return null;
};

export default VisitTracker;
