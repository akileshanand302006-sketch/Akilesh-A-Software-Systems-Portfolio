import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { fastSmoothScroll } from '../utils/smoothScroll';

const PortfolioActionContext = createContext(null);

const TRACKED_SECTIONS = [
  'home',
  'about',
  'skills',
  'experience',
  'projects',
  'achievements',
  'profiles',
  'resume',
  'contact',
];

const LANG_STORAGE_KEY = 'akilesh_ai_preferred_lang_v1';

export function PortfolioActionProvider({ children, theme = 'dark', onSetTheme }) {
  const [activeSection, setActiveSection] = useState('home');
  const [activeProjectFilter, setActiveProjectFilter] = useState('All');
  const [selectedProjectSlug, setSelectedProjectSlug] = useState(null);
  const [preferredLanguage, setPreferredLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return ['auto', 'en', 'ta', 'tanglish'].includes(saved) ? saved : 'auto';
    } catch {
      return 'auto';
    }
  });

  const setPreferredLanguage = useCallback((lang) => {
    if (['auto', 'en', 'ta', 'tanglish'].includes(lang)) {
      setPreferredLanguageState(lang);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch {}
    }
  }, []);

  const handlersRef = useRef({
    setProjectFilter: null,
    openProjectBySlug: null,
    prefillContact: null,
    openCertificateById: null,
    triggerResumeAction: null,
  });

  const registerHandlers = useCallback((partial) => {
    Object.assign(handlersRef.current, partial);
    return () => {
      for (const key of Object.keys(partial)) {
        if (handlersRef.current[key] === partial[key]) {
          handlersRef.current[key] = null;
        }
      }
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        let bestEntry = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
              bestEntry = entry;
            }
          }
        }
        if (bestEntry?.target?.id) {
          setActiveSection(bestEntry.target.id);
        }
      },
      { threshold: [0.22, 0.45, 0.7] }
    );

    TRACKED_SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const highlightSection = useCallback((sectionId) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    el.classList.remove('ai-section-pulse');
    void el.offsetWidth;
    el.classList.add('ai-section-pulse');
    setTimeout(() => {
      el.classList.remove('ai-section-pulse');
    }, 1800);
  }, []);

  const navigateToSection = useCallback(
    (sectionId, highlight = true) => {
      const el = document.getElementById(sectionId);
      if (!el) return;
      fastSmoothScroll(sectionId, { offset: -74, duration: 420 });
      setActiveSection(sectionId);
      if (highlight) {
        setTimeout(() => highlightSection(sectionId), 320);
      }
    },
    [highlightSection]
  );

  const executeUIActions = useCallback(
    (actions = []) => {
      if (!Array.isArray(actions) || !actions.length) return;

      for (const action of actions) {
        if (!action || typeof action !== 'object') continue;

        switch (action.type) {
          case 'navigate':
            if (action.sectionId) {
              navigateToSection(action.sectionId, action.highlight !== false);
            }
            break;

          case 'filter_projects':
            if (action.category) {
              setActiveProjectFilter(action.category);
              handlersRef.current.setProjectFilter?.(action.category);
            }
            break;

          case 'open_project':
            if (action.slug) {
              setSelectedProjectSlug(action.slug);
              handlersRef.current.openProjectBySlug?.(action.slug);
            }
            break;

          case 'prefill_contact':
            if (action.fields) {
              handlersRef.current.prefillContact?.(action.fields);
            }
            break;

          case 'open_certificate':
            if (action.id) {
              handlersRef.current.openCertificateById?.(action.id);
            }
            break;

          case 'resume_action':
            if (action.track && action.action) {
              handlersRef.current.triggerResumeAction?.(action.track, action.action);
            }
            break;

          case 'set_theme':
            if (action.theme === 'dark' || action.theme === 'light') {
              onSetTheme?.(action.theme);
            }
            break;

          case 'set_language':
            if (action.language) {
              setPreferredLanguage(action.language);
            }
            break;

          default:
            break;
        }
      }
    },
    [navigateToSection, onSetTheme, setPreferredLanguage]
  );

  const getContextSnapshot = useCallback(
    () => ({
      currentRoute:
        typeof window !== 'undefined'
          ? `${window.location.pathname}#${activeSection}`
          : `/#${activeSection}`,
      activeSection,
      activeProjectId: selectedProjectSlug || null,
      selectedProjectSlug,
      activeProjectFilter,
      theme,
      preferredLanguage,
      viewportMode:
        typeof window !== 'undefined' && window.innerWidth < 768
          ? 'mobile'
          : typeof window !== 'undefined' && window.innerWidth < 1024
          ? 'tablet'
          : 'desktop',
    }),
    [activeSection, activeProjectFilter, selectedProjectSlug, theme, preferredLanguage]
  );

  return (
    <PortfolioActionContext.Provider
      value={{
        theme,
        onSetTheme,
        preferredLanguage,
        setPreferredLanguage,
        activeSection,
        activeProjectFilter,
        setActiveProjectFilter,
        selectedProjectSlug,
        setSelectedProjectSlug,
        registerHandlers,
        navigateToSection,
        executeUIActions,
        getContextSnapshot,
      }}
    >
      {children}
    </PortfolioActionContext.Provider>
  );
}

export function usePortfolioActions() {
  return useContext(PortfolioActionContext);
}
