import React, { useState, useEffect, useCallback } from 'react';
import api from './services/api';
import { useTheme } from './hooks/useTheme';
import { useDevicePerformance } from './hooks/useDevicePerformance';
import WelcomeIntro, { shouldPlayWelcomeIntro } from './components/intro/WelcomeIntro';
import BackgroundEffects from './components/BackgroundEffects/BackgroundEffects';
import ParticlesBackground from './components/ParticlesBackground/ParticlesBackground';
import SplashCursor from './components/reactbits/SplashCursor';
import ClickSpark from './components/reactbits/ClickSpark';
import ScrollProgress from './components/ScrollProgress/ScrollProgress';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import About from './components/About/About';
import Skills from './components/Skills/Skills';
import Experience from './components/Experience/Experience';
import Projects from './components/Projects/Projects';
import Achievements from './components/Achievements/Achievements';
import CodingProfiles from './components/CodingProfiles/CodingProfiles';
import Resume from './components/Resume/Resume';
import CTA from './components/CTA/CTA';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';
import { PortfolioActionProvider } from './context/PortfolioActionContext';
import AkileshAI from './components/AkileshAI/AkileshAI';

import './styles/variables.css';
import './styles/animations.css';
import './styles/glass.css';
import './styles/background.css';
import './styles/3d-scene.css';
import './styles/responsive.css';
import './App.css';

if (typeof window !== 'undefined') {
  const commit = typeof __BUILD_COMMIT__ !== 'undefined' ? __BUILD_COMMIT__ : 'dev';
  const time = typeof __BUILD_TIME__ !== 'undefined' ? __BUILD_TIME__ : '';
  window.__BUILD_VERSION__ = `${commit} (${time})`;
  console.log(`[PORTFOLIO BUILD] ${commit} - ${time}`);
}

export default function App() {
  const { theme, setTheme } = useTheme();
  const { isMobile } = useDevicePerformance();
  const [introState, setIntroState] = useState(() => {
    const play = shouldPlayWelcomeIntro();
    return { showIntro: play, introRevealed: !play };
  });
  const { showIntro, introRevealed } = introState;

  const handleRevealStart = useCallback(() => {
    setIntroState((prev) => (prev.introRevealed ? prev : { ...prev, introRevealed: true }));
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroState({ showIntro: false, introRevealed: true });
  }, []);

  // Warm up Render backend on page load to eliminate cold-start lag for contact form
  useEffect(() => {
    api.get('/health').catch(() => {});
  }, []);

  return (
    <div className="portfolio-app" data-theme={theme}>
      {showIntro && (
        <WelcomeIntro
          theme={theme}
          onRevealStart={handleRevealStart}
          onComplete={handleIntroComplete}
        />
      )}

      <BackgroundEffects theme={theme} />
      <ParticlesBackground active={introRevealed} theme={theme} />

      <SplashCursor
        colors={['#D6B779', '#A98555', '#6C9B83']}
        rainbow={false}
        size={1}
        force={1}
        swirl={3}
        trail={1}
        clickSplash
        colorSpeed={1}
        intensity={0.95}
        momentum={1}
        shading={1}
        glow={0.14}
        quality={isMobile ? 'low' : 'high'}
        intro={introRevealed}
        contained={false}
        theme={theme}
        zIndex={9000}
      />
      <ScrollProgress />

      <PortfolioActionProvider theme={theme} onSetTheme={setTheme}>
        <ClickSpark
          sparkColor={theme === 'dark' ? '#D6B779' : '#9E7840'}
          shape="line"
          sparkCount={8}
          sparkSize={14}
          sparkRadius={30}
          duration={500}
          buttonsOnly={true}
        >
          <Navbar theme={theme} introRevealed={introRevealed} />

          <main id="main-content">
            <Hero theme={theme} introRevealed={introRevealed} />
            <About />
            <Skills />
            <Experience />
            <Projects />
            <Achievements />
            <CodingProfiles theme={theme} />
            <Resume />
            <CTA />
            <Contact />
          </main>

          <Footer />
        </ClickSpark>

        <AkileshAI introRevealed={introRevealed} theme={theme} />
      </PortfolioActionProvider>
    </div>
  );
}
