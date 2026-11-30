import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

export interface UseDashboardHistoryOptions<T extends string> {
  defaultSection: T;
  validSections: readonly T[];
  basePath: string;
}

export function useDashboardHistory<T extends string>({
  defaultSection,
  validSections,
  basePath,
}: UseDashboardHistoryOptions<T>) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [showExitModal, setShowExitModal] = useState(false);

  // Read section from URL query param
  const sectionParam = searchParams.get('section') as T | null;
  const activeSection: T =
    sectionParam && validSections.includes(sectionParam) ? sectionParam : defaultSection;

  const currentSectionRef = useRef<T>(activeSection);
  const showExitModalRef = useRef(showExitModal);

  useEffect(() => {
    currentSectionRef.current = activeSection;
  }, [activeSection]);

  useEffect(() => {
    showExitModalRef.current = showExitModal;
  }, [showExitModal]);

  // When on default section (Dashboard/Overview), ensure a history guard is active
  useEffect(() => {
    if (activeSection === defaultSection) {
      const state = window.history.state;
      if (!state || !state.hmsGuard) {
        window.history.pushState(
          { ...(typeof state === 'object' ? state : {}), hmsGuard: true },
          '',
          window.location.href
        );
      }
    }
  }, [activeSection, defaultSection]);

  // Handle direct links in a fresh tab with no prior history
  useEffect(() => {
    if (activeSection !== defaultSection && window.history.length <= 1) {
      window.history.replaceState({ hmsGuard: true }, '', `/#${basePath}`);
      window.history.pushState(null, '', `/#${basePath}?section=${activeSection}`);
    }
  }, [activeSection, basePath, defaultSection]);

  // Listen to popstate (Android physical/system Back button, browser Back/Forward)
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const fromSection = currentSectionRef.current;

      if (fromSection === defaultSection) {
        // User was on the root Dashboard/Overview and pressed Back
        if (showExitModalRef.current) {
          // If modal was already open, pressing Back dismisses the modal
          setShowExitModal(false);
          window.history.pushState(
            { ...(typeof event.state === 'object' ? event.state : {}), hmsGuard: true },
            '',
            window.location.href
          );
        } else {
          // Show exit confirmation modal
          setShowExitModal(true);
          // Re-push guard so the user stays on the Dashboard screen
          window.history.pushState(
            { ...(typeof event.state === 'object' ? event.state : {}), hmsGuard: true },
            '',
            window.location.href
          );
        }
      } else {
        // User was on an inner section (Restaurant, Billing, Rooms, Bookings, etc.)
        // Normal backward navigation: dismiss modal if open, let router transition to previous section
        setShowExitModal(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [defaultSection]);

  // Safe section navigation that creates history entries and prevents duplicates
  const handleNavigate = useCallback(
    (nextSection: T, extraParams?: Record<string, string>) => {
      // Prevent duplicate history entries if clicking the current section without new params
      if (nextSection === currentSectionRef.current && !extraParams) {
        return;
      }

      const params = new URLSearchParams();
      if (nextSection !== defaultSection) {
        params.set('section', nextSection);
      }
      if (extraParams) {
        Object.entries(extraParams).forEach(([k, v]) => {
          if (v) params.set(k, v);
        });
      }

      const searchStr = params.toString();
      const targetUrl = searchStr ? `${basePath}?${searchStr}` : basePath;
      navigate(targetUrl);
    },
    [basePath, defaultSection, navigate]
  );

  const handleCancelExit = useCallback(() => {
    setShowExitModal(false);
  }, []);

  const handleConfirmExit = useCallback(() => {
    setShowExitModal(false);
    navigate('/', { replace: true });
  }, [navigate]);

  return {
    activeSection,
    handleNavigate,
    showExitModal,
    setShowExitModal,
    handleCancelExit,
    handleConfirmExit,
    searchParams,
  };
}
