import { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles, Zap, Code2, Layers } from 'lucide-react';
import LiveRenderer from './components/LiveRenderer';

// ── Shared motion presets ──────────────────────────────────────────
const spring     = { type: 'spring', stiffness: 100, damping: 20, mass: 1 };
const springFast = { type: 'spring', stiffness: 300, damping: 25 };

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const revealCard = {
  hidden:   { opacity: 0, y: 64, scale: 0.95 },
  visible:  { opacity: 1, y: 0,  scale: 1,   transition: spring },
};

// ── Reduce-motion helper ───────────────────────────────────────────
// Returns spread-ready props for whileInView reveal.
// When shouldReduce=true all props are empty so element renders at rest.
const revealProps = (shouldReduce, delay = 0) =>
  shouldReduce
    ? {}
    : {
        initial:    { opacity: 0, y: 64, scale: 0.95 },
        whileInView:{ opacity: 1, y: 0,  scale: 1 },
        viewport:   { once: true, margin: '-60px' },
        transition: { ...spring, delay },
      };

const headingReveal = (shouldReduce) =>
  shouldReduce
    ? {}
    : {
        initial:    { opacity: 0, y: 16 },
        whileInView:{ opacity: 1, y: 0 },
        viewport:   { once: true },
        transition: spring,
      };

// ── Landing page ───────────────────────────────────────────────────
const ModernLandingPage = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => {
      document.documentElement.style.scrollBehavior = '';
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const navLinks = [
    { key: 'features', label: 'Features',      href: '#features' },
    { key: 'demo',     label: 'How it works',   href: '#demo'     },
    { key: 'sandbox',  label: 'Share',           href: '#sandbox'  },
  ];

  if (currentPage === 'builder') {
    return <LiveRenderer onNavigateHome={() => setCurrentPage('home')} />;
  }

  return (
    <div style={{ background: '#0a0a0a', minHeight: '100vh', color: '#fafafa', fontFamily: "'Inter', -apple-system, sans-serif" }}>

      {/* ── Navigation ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        background: scrolled ? 'rgba(8,11,18,0.85)' : 'transparent',
        backdropFilter: scrolled ? 'blur(24px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
        transition: 'all 0.4s ease',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={() => setCurrentPage('home')}>
            <img src="/logo.png" alt="Hermes" style={{ height: 52, width: 'auto', mixBlendMode: 'screen' }} />
            <span style={{ fontSize: '1rem', fontWeight: 700, letterSpacing: '-0.02em', color: '#fff' }}>Hermes</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }} className="hidden-mobile">
            {navLinks.map(l => (
              <a key={l.key} href={l.href}
                style={{ padding: '0.5rem 1rem', borderRadius: 100, fontSize: '0.875rem', color: 'rgba(255,255,255,0.55)', textDecoration: 'none', transition: 'color 0.2s' }}
                onMouseEnter={e => e.target.style.color = '#fff'}
                onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.55)'}>
                {l.label}
              </a>
            ))}
          </div>

          <button onClick={() => setCurrentPage('builder')} style={{
            padding: '0.5rem 1.25rem', borderRadius: 100, border: 'none', cursor: 'pointer',
            background: '#00e599', color: '#080b12', fontSize: '0.875rem', fontWeight: 600,
            letterSpacing: '-0.01em', transition: 'all 0.2s', fontFamily: 'inherit',
          }}
            onMouseEnter={e => { e.target.style.background = '#1fffa8'; e.target.style.boxShadow = '0 0 20px rgba(0,229,153,0.3)'; }}
            onMouseLeave={e => { e.target.style.background = '#00e599'; e.target.style.boxShadow = 'none'; }}>
            Start Building
          </button>
        </div>
      </nav>

      {/* ── Loop keyframes ── */}
      <style>{`
        @keyframes glowPulse {
          0%, 100% { opacity: 0.16; }
          50%       { opacity: 0.26; }
        }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
      `}</style>

      {/* ── Hero ── */}
      <HeroSection onBuild={() => setCurrentPage('builder')} />

      {/* ── Tech stack band ── */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '1.75rem 1.5rem', background: 'rgba(255,255,255,0.01)' }}>
        <div style={{ maxWidth: 960, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.2)', marginBottom: '1.5rem', fontWeight: 600 }}>
            Powered by
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            {[
              { label: 'Gemini 2.0', dot: '#4285F4' },
              { label: 'React',      dot: '#61DAFB' },
              { label: 'FastAPI',    dot: '#009688' },
              { label: 'Tailwind',   dot: '#38BDF8' },
              { label: 'Unsplash',   dot: '#FAFAFA' },
            ].map(({ label, dot }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', userSelect: 'none' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: dot, opacity: 0.7, flexShrink: 0 }} />
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'rgba(255,255,255,0.22)', letterSpacing: '-0.02em' }}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Features: Bento Grid ── */}
      <BentoSection />

      {/* ── How It Works ── */}
      <HowItWorksSection />

      {/* ── Sandbox / Share ── */}
      <SandboxSection />

      {/* ── Final CTA ── */}
      <CtaSection onBuild={() => setCurrentPage('builder')} />

      {/* ── Footer ── */}
      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '2rem 1.5rem', textAlign: 'center' }}>
        <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.8125rem', margin: 0 }}>© 2025 Hermes. Built with Gemini AI.</p>
      </footer>
    </div>
  );
};

/* ── Hero Section ─────────────────────────────────────────────────── */
const HeroSection = ({ onBuild }) => {
  const shouldReduce = useReducedMotion();
  const entrance = (delay) =>
    shouldReduce
      ? {}
      : { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { ...spring, delay } };

  return (
    <section id="home" style={{
      height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center',
      position: 'relative', overflow: 'hidden', paddingTop: 64,
    }}>

      {/* ① Breathing emerald crown glow */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 80% 55% at 50% -5%, rgba(0,229,153,1) 0%, transparent 65%)',
        animation: 'glowPulse 4s ease-in-out infinite',
      }} />

      {/* ② Blue accent — bottom left */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 55% 40% at 8% 92%, rgba(59,130,246,0.12) 0%, transparent 55%)',
      }} />

      {/* ③ God rays — conic from top-center, fanning downward */}
      <div style={{
        position: 'absolute',
        top: '-5%', left: '50%',
        transform: 'translateX(-50%)',
        width: '160%', height: '110%',
        background:
          'conic-gradient(from 258deg at 50% 0%,' +
          'transparent 0deg, rgba(0,229,153,0.18) 22deg, transparent 44deg,' +
          'transparent 100deg, rgba(0,229,153,0.08) 118deg, transparent 136deg,' +
          'transparent 214deg, rgba(59,130,246,0.10) 236deg, transparent 258deg)',
        filter: 'blur(52px)',
        pointerEvents: 'none', zIndex: 0,
      }} />

      {/* ④ Depth horizon glow */}
      <div style={{
        position: 'absolute',
        bottom: '30%', left: '50%',
        transform: 'translateX(-50%)',
        width: '80%', height: 120,
        background: 'radial-gradient(ellipse 100% 100% at 50% 50%, rgba(0,229,153,0.07) 0%, transparent 70%)',
        filter: 'blur(32px)',
        pointerEvents: 'none', zIndex: 0,
      }} />

      {/* ⑤ Procedural grid — visible lines, radial mask fades edges */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage:
          'repeating-linear-gradient(rgba(255,255,255,0.055) 1px, transparent 1px),' +
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.055) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        maskImage: 'radial-gradient(ellipse 90% 85% at 50% 20%, black 0%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 90% 85% at 50% 20%, black 0%, transparent 100%)',
      }} />

      {/* ── Text block ── */}
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '2.25rem 1.5rem 1.25rem', maxWidth: 640 }}>
        <motion.h1
          {...entrance(0.1)}
          style={{ fontSize: 'clamp(34px, 5vw, 68px)', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1.05, margin: '0 0 0.875rem', color: '#fafafa' }}
        >
          Describe it.<br />
          <span style={{ color: '#00e599' }}>Watch it build.</span>
        </motion.h1>

        <motion.p
          {...entrance(0.25)}
          style={{ fontSize: '0.9375rem', color: '#888', maxWidth: 380, margin: '0 auto 1.625rem', lineHeight: 1.6, letterSpacing: '-0.01em' }}
        >
          Type what you want. Hermes generates a full website, live in real time.
        </motion.p>

        {/* CTAs */}
        <motion.div
          {...entrance(0.4)}
          style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', position: 'relative' }}
        >
          {/* ⑤ Ambient glow blob behind primary button */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 240, height: 72,
            background: 'rgba(0,229,153,0.18)',
            filter: 'blur(52px)',
            borderRadius: '50%',
            pointerEvents: 'none', zIndex: 0,
          }} />

          <button onClick={onBuild} style={{
            position: 'relative', zIndex: 1,
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            padding: '0.6875rem 1.5rem', borderRadius: 100, border: 'none',
            background: '#00e599', color: '#050505', fontSize: '0.875rem', fontWeight: 700,
            cursor: 'pointer', letterSpacing: '-0.02em', fontFamily: 'inherit',
            boxShadow: '0 0 32px rgba(0,229,153,0.25)', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 52px rgba(0,229,153,0.5)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 32px rgba(0,229,153,0.25)'; e.currentTarget.style.transform = 'none'; }}>
            Start Building Free <ArrowRight size={14} />
          </button>

          <a href="#demo" style={{
            position: 'relative', zIndex: 1,
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            padding: '0.6875rem 1.5rem', borderRadius: 100,
            border: '1px solid rgba(255,255,255,0.09)', background: 'rgba(255,255,255,0.03)',
            color: '#a1a1aa', fontSize: '0.875rem', fontWeight: 600,
            textDecoration: 'none', letterSpacing: '-0.02em', transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = '#fafafa'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.color = '#a1a1aa'; }}>
            See how it works
          </a>
        </motion.div>
      </div>

      {/* ── Product mockup ── */}
      <motion.div
        {...(shouldReduce ? {} : {
          initial: { opacity: 0, y: 40, scale: 0.97 },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { ...spring, delay: 0.55 },
        })}
        style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 1020, flex: 1, padding: '0 2rem', minHeight: 0 }}
      >
        <HeroMockup />
      </motion.div>
    </section>
  );
};

/* ── Hero Mockup ──────────────────────────────────────────────────── */
const HeroMockup = () => (
  <div style={{ position: 'relative', width: '100%', height: '100%' }}>
    {/* Emerald underglow */}
    <div style={{
      position: 'absolute', bottom: 0, left: '50%',
      transform: 'translateX(-50%)',
      width: '55%', height: 80,
      background: 'radial-gradient(ellipse at center, rgba(0,229,153,0.18) 0%, transparent 70%)',
      filter: 'blur(28px)',
      pointerEvents: 'none', zIndex: 0,
    }} />

    {/* Frame + CSS mask fade */}
    <div style={{
      position: 'relative', zIndex: 1, height: '100%',
      maskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
      WebkitMaskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
    }}>
      <div style={{
        borderRadius: 14,
        background: 'linear-gradient(175deg, #252528 0%, #18181b 100%)',
        border: '1px solid rgba(255,255,255,0.1)',
        padding: '26px 20px 0',
        boxShadow:
          '0 48px 96px rgba(0,0,0,0.8),' +
          '0 0 0 1px rgba(255,255,255,0.04) inset,' +
          '0 1px 0 rgba(255,255,255,0.1) inset',
        overflow: 'hidden',
      }}>
        {/* Notch */}
        <div style={{
          position: 'absolute', top: 0, left: '50%',
          transform: 'translateX(-50%)',
          width: 120, height: 20,
          background: '#111113',
          borderRadius: '0 0 10px 10px',
          border: '1px solid rgba(255,255,255,0.06)',
          borderTop: 'none',
        }} />
        {/* Traffic lights */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'rgba(255,95,87,0.8)' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'rgba(254,188,46,0.8)' }} />
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'rgba(40,200,64,0.8)' }} />
        </div>
        <img
          src="/hero.png"
          alt="Hermes AI Web Builder interface"
          style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '6px 6px 0 0' }}
        />
      </div>
    </div>
  </div>
);

/* ── Bento Features ───────────────────────────────────────────────── */
const BentoSection = () => {
  const shouldReduce = useReducedMotion();
  return (
    <section id="features" style={{ padding: '6rem 1.5rem' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        {/* Heading */}
        <motion.div
          {...headingReveal(shouldReduce)}
          style={{ marginBottom: '2.5rem', textAlign: 'center' }}
        >
          <p style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#00e599', fontWeight: 600, margin: '0 0 0.5rem' }}>What Hermes does</p>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.1, margin: 0, color: '#fafafa' }}>
            Everything you need<br />
            <span style={{ color: '#555', fontWeight: 400 }}>to ship faster.</span>
          </h2>
        </motion.div>

        {/* Wide card */}
        <WideFeatureCard shouldReduce={shouldReduce} />

        {/* Square pair — staggered */}
        <motion.div
          variants={staggerContainer}
          initial={shouldReduce ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}
        >
          <StackedPromptsCard shouldReduce={shouldReduce} />
          <ModifyCard shouldReduce={shouldReduce} />
        </motion.div>

        {/* Strip */}
        <FeatureStrip shouldReduce={shouldReduce} />
      </div>
    </section>
  );
};

/* Wide card: text left + generate micro-mockup right */
const WideFeatureCard = ({ shouldReduce }) => (
  <motion.div
    {...revealProps(shouldReduce)}
    whileHover={shouldReduce ? {} : { scale: 1.015, transition: springFast }}
    style={{
      display: 'grid', gridTemplateColumns: '1fr 1fr',
      background: '#111113',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 20, overflow: 'hidden', minHeight: 300,
    }}
  >
    {/* Text */}
    <div style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <h3 style={{ fontSize: 'clamp(22px, 2.2vw, 30px)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.2, color: '#fafafa', margin: '0 0 0.875rem' }}>
        One prompt.<br />
        <span style={{ color: '#555', fontWeight: 400 }}>A full website.</span>
      </h3>
      <p style={{ fontSize: '0.875rem', color: '#666', lineHeight: 1.65, margin: 0, maxWidth: 320 }}>
        Describe what you want in plain English. Hermes generates the HTML, CSS, and JavaScript — streaming live as you watch.
      </p>
    </div>

    {/* Micro-mockup */}
    <div style={{ padding: '1.75rem', display: 'flex', alignItems: 'center', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ width: '100%', background: '#0d0d0f', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '14px 16px' }}>
        <div style={{ display: 'flex', gap: 5, marginBottom: 14 }}>
          {['rgba(255,95,87,0.5)','rgba(254,188,46,0.5)','rgba(40,200,64,0.5)'].map((c,i) => (
            <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />
          ))}
        </div>
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '10px 12px', marginBottom: 10, minHeight: 72, fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.55 }}>
          A SaaS landing page with dark theme, animated hero, and pricing table
          <span style={{ display: 'inline-block', width: 1.5, height: '0.9em', background: '#00e599', marginLeft: 2, verticalAlign: 'text-bottom', animation: 'blink 1s step-end infinite' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '7px 0', background: '#00e599', borderRadius: 100, fontSize: '0.75rem', fontWeight: 700, color: '#050505', letterSpacing: '-0.01em' }}>
          <Sparkles size={11} /> Generate
        </div>
      </div>
    </div>
  </motion.div>
);

/* Square card: fading stack of prompts */
const StackedPromptsCard = ({ shouldReduce }) => {
  const rows = [
    'Build a startup landing page',
    'Portfolio site with dark theme',
    'SaaS pricing page with toggle',
    'Restaurant site with menu grid',
    'Agency site with case studies',
  ];
  return (
    <motion.div
      variants={revealCard}
      whileHover={shouldReduce ? {} : { scale: 1.02, transition: springFast }}
      style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '2rem', overflow: 'hidden' }}
    >
      <h3 style={{ fontSize: '1.125rem', fontWeight: 700, letterSpacing: '-0.025em', color: '#fafafa', margin: '0 0 0.375rem', lineHeight: 1.3 }}>
        Describe <em style={{ fontStyle: 'italic' }}>anything</em>...
      </h3>
      <p style={{ fontSize: '0.8125rem', color: '#555', margin: '0 0 1.5rem', lineHeight: 1.55 }}>
        No templates. No forms. Just say what you want.
      </p>
      <div style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 48, background: 'linear-gradient(to bottom, #111113, transparent)', zIndex: 2, pointerEvents: 'none' }} />
        {rows.map((text, i) => {
          const opacities = [0.12, 0.25, 0.45, 0.7, 1];
          const isLast = i === rows.length - 1;
          return (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '7px 10px', marginBottom: 3, borderRadius: 8,
              background: isLast ? 'rgba(0,229,153,0.06)' : 'transparent',
              border: isLast ? '1px solid rgba(0,229,153,0.12)' : '1px solid transparent',
              opacity: opacities[i],
            }}>
              <Sparkles size={11} color={isLast ? '#00e599' : '#444'} />
              <span style={{ fontSize: '0.8rem', color: isLast ? '#ddd' : '#777', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{text}</span>
              <span style={{ fontSize: '0.7rem', color: isLast ? '#00e599' : '#333', flexShrink: 0, fontWeight: 600 }}>Build</span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

/* Square card: modify chat mockup */
const ModifyCard = ({ shouldReduce }) => (
  <motion.div
    variants={revealCard}
    whileHover={shouldReduce ? {} : { scale: 1.02, transition: springFast }}
    style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '2rem', overflow: 'hidden' }}
  >
    <h3 style={{ fontSize: '1.125rem', fontWeight: 700, letterSpacing: '-0.025em', color: '#fafafa', margin: '0 0 0.375rem', lineHeight: 1.3 }}>
      Modify <em style={{ fontStyle: 'italic' }}>with words</em>
    </h3>
    <p style={{ fontSize: '0.8125rem', color: '#555', margin: '0 0 1.75rem', lineHeight: 1.55 }}>
      Say what to change. The AI applies it surgically — nothing else moves.
    </p>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ alignSelf: 'flex-end', maxWidth: '85%', padding: '9px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px 14px 4px 14px', fontSize: '0.8rem', color: '#ccc', lineHeight: 1.5 }}>
        Make the hero gradient purple and add a floating CTA button
      </div>
      <div style={{ alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: 7, padding: '7px 13px', background: 'rgba(0,229,153,0.05)', border: '1px solid rgba(0,229,153,0.12)', borderRadius: '14px 14px 14px 4px' }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00e599', animation: 'blink 1.2s ease-in-out infinite' }} />
        <span style={{ fontSize: '0.775rem', color: '#00e599', fontWeight: 500 }}>Applying change…</span>
      </div>
    </div>
  </motion.div>
);

/* Bottom strip */
const FeatureStrip = ({ shouldReduce }) => (
  <motion.div
    {...revealProps(shouldReduce, 0.3)}
    style={{
      display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
      border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20,
      overflow: 'hidden', marginTop: '1rem',
    }}
  >
    {[
      { icon: <Zap size={14} />,      label: 'Streams live',    desc: 'Preview updates token by token' },
      { icon: <Code2 size={14} />,    label: 'Export anywhere', desc: 'One click to CodeSandbox'        },
      { icon: <Sparkles size={14} />, label: 'Gemini 2 Flash',  desc: 'Full sites in under 15 s'        },
    ].map((item, i) => (
      <div key={i} style={{ padding: '1.375rem 1.75rem', borderLeft: i > 0 ? '1px solid rgba(255,255,255,0.07)' : 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ color: '#00e599', opacity: 0.65, flexShrink: 0 }}>{item.icon}</div>
        <div>
          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#e0e0e0', letterSpacing: '-0.015em' }}>{item.label}</div>
          <div style={{ fontSize: '0.75rem', color: '#444', marginTop: 2 }}>{item.desc}</div>
        </div>
      </div>
    ))}
  </motion.div>
);

/* ── How It Works ─────────────────────────────────────────────────── */
const StepCard = ({ step, index, shouldReduce }) => (
  <motion.div
    variants={{
      hidden:   { opacity: 0, y: 32, scale: 0.98 },
      visible:  { opacity: 1, y: 0,  scale: 1,   transition: { ...spring, delay: index * 0.1 } },
    }}
    whileHover={shouldReduce ? {} : { scale: 1.02, transition: springFast }}
    style={{
      padding: '1.75rem',
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: 16,
      display: 'flex', flexDirection: 'column', gap: '1.25rem',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <span style={{
        fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.06em',
        color: 'rgba(255,255,255,0.3)',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 100, padding: '0.2rem 0.65rem',
      }}>{step.n}</span>
      <div style={{ color: '#00e599', opacity: 0.55 }}>{step.icon}</div>
    </div>
    <div>
      <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fafafa', margin: '0 0 0.5rem', letterSpacing: '-0.02em' }}>{step.title}</h3>
      <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.36)', lineHeight: 1.65, margin: 0 }}>{step.desc}</p>
    </div>
  </motion.div>
);

const HowItWorksSection = () => {
  const shouldReduce = useReducedMotion();
  const steps = [
    { n: '01', icon: <Sparkles size={15} />, title: 'Describe your vision',   desc: 'Write a sentence or a paragraph. Be as specific or vague as you like — Hermes adapts.' },
    { n: '02', icon: <Zap size={15} />,      title: 'Watch it generate',       desc: 'The AI streams HTML, CSS, and JS live into the preview. No waiting for a spinner.'        },
    { n: '03', icon: <Layers size={15} />,   title: 'Refine with language',    desc: 'Type modifications like "change the font" or "add a dark mode toggle" to iterate instantly.' },
    { n: '04', icon: <Code2 size={15} />,    title: 'Export and ship',         desc: 'Open in CodeSandbox with one click. Own your code completely — no lock-in.'               },
  ];
  return (
    <section id="demo" style={{ padding: '6rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        <motion.div
          {...headingReveal(shouldReduce)}
          style={{ marginBottom: '3rem', textAlign: 'center' }}
        >
          <p style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#00e599', fontWeight: 600, margin: '0 0 0.5rem' }}>Process</p>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-0.035em', lineHeight: 1.1, margin: 0, color: '#fff' }}>
            Four steps from blank page<br />
            <span style={{ color: '#444', fontWeight: 400 }}>to live website.</span>
          </h2>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial={shouldReduce ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}
        >
          {steps.map((step, i) => <StepCard key={i} step={step} index={i} shouldReduce={shouldReduce} />)}
        </motion.div>

      </div>
    </section>
  );
};

/* ── Sandbox / Share Section ──────────────────────────────────────── */
const SandboxExportCard = ({ shouldReduce }) => {
  const files = [
    { name: 'index.html', size: '14 kb', w: 88 },
    { name: 'style.css',  size: '8 kb',  w: 64 },
    { name: 'script.js',  size: '6 kb',  w: 52 },
  ];
  return (
    <motion.div
      {...revealProps(shouldReduce)}
      whileHover={shouldReduce ? {} : { scale: 1.02, transition: springFast }}
      style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '2rem', overflow: 'hidden' }}
    >
      <h3 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.03em', color: '#fafafa', margin: '0 0 0.375rem' }}>
        Open in <em style={{ fontStyle: 'italic' }}>CodeSandbox</em>
      </h3>
      <p style={{ fontSize: '0.8125rem', color: '#555', margin: '0 0 1.75rem', lineHeight: 1.55 }}>
        Press a button. Your full project opens in a live sandbox — ready to edit and deploy.
      </p>
      <div style={{ position: 'relative' }}>
        <div style={{ background: '#0d0d0f', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '12px 14px' }}>
          <div style={{ display: 'flex', gap: 5, marginBottom: 12 }}>
            {['rgba(255,95,87,0.5)', 'rgba(254,188,46,0.5)', 'rgba(40,200,64,0.5)'].map((c, i) => (
              <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: c }} />
            ))}
          </div>
          {files.map((f, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Code2 size={11} color="#444" />
              <span style={{ fontSize: '0.775rem', color: '#888', flex: 1 }}>{f.name}</span>
              <div style={{ height: 4, width: f.w, background: 'rgba(255,255,255,0.08)', borderRadius: 4 }} />
              <span style={{ fontSize: '0.65rem', color: '#444', width: 32, textAlign: 'right' }}>{f.size}</span>
            </div>
          ))}
          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 0', background: '#00e599', borderRadius: 100, fontSize: '0.775rem', fontWeight: 700, color: '#050505' }}>
            <Zap size={11} /> Open in CodeSandbox
          </div>
        </div>
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 48, background: 'linear-gradient(to top, #111113, transparent)', pointerEvents: 'none', borderRadius: '0 0 12px 12px' }} />
      </div>
    </motion.div>
  );
};

const SandboxShareCard = ({ shouldReduce }) => (
  <motion.div
    {...revealProps(shouldReduce, 0.1)}
    whileHover={shouldReduce ? {} : { scale: 1.02, transition: springFast }}
    style={{ background: '#111113', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20, padding: '2rem', overflow: 'hidden' }}
  >
    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.03em', color: '#fafafa', margin: '0 0 0.375rem' }}>
      Share <em style={{ fontStyle: 'italic' }}>in a click</em>
    </h3>
    <p style={{ fontSize: '0.8125rem', color: '#555', margin: '0 0 1.75rem', lineHeight: 1.55 }}>
      Copy a live link. Anyone with it can view your generated site — no account needed.
    </p>
    <div style={{ background: '#0d0d0f', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: '14px' }}>
      <div style={{ fontSize: '0.675rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#444', marginBottom: 8, fontWeight: 600 }}>Share link</div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
        <div style={{ flex: 1, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, padding: '7px 10px', fontSize: '0.75rem', color: '#555', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          hermes.app/s/xk9m3a
        </div>
        <div style={{ padding: '7px 12px', background: 'rgba(0,229,153,0.1)', border: '1px solid rgba(0,229,153,0.15)', borderRadius: 8, fontSize: '0.75rem', color: '#00e599', fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer' }}>
          Copy
        </div>
      </div>
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', margin: '0 0 12px' }} />
      <div style={{ fontSize: '0.675rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#444', marginBottom: 10, fontWeight: 600 }}>Shared with</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex' }}>
          {[['#6366f1','A'],['#ec4899','B'],['#f59e0b','C']].map(([color, letter], i) => (
            <div key={i} style={{ width: 24, height: 24, borderRadius: '50%', background: `radial-gradient(circle at 35% 35%, ${color}cc, ${color}66)`, border: '2px solid #0d0d0f', marginLeft: i === 0 ? 0 : -6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.55rem', fontWeight: 700, color: '#fff', position: 'relative', zIndex: 3 - i }}>
              {letter}
            </div>
          ))}
          <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', border: '2px solid #0d0d0f', marginLeft: -6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.55rem', color: '#555', fontWeight: 600 }}>+3</div>
        </div>
        <span style={{ fontSize: '0.75rem', color: '#444' }}>6 viewers</span>
      </div>
    </div>
  </motion.div>
);

const SandboxStrip = ({ shouldReduce }) => (
  <motion.div
    {...revealProps(shouldReduce, 0.2)}
    style={{
      display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
      border: '1px solid rgba(255,255,255,0.07)', borderRadius: 20,
      overflow: 'hidden', marginTop: '1rem',
    }}
  >
    {[
      { icon: <Code2 size={14} />,  label: 'Your code, always', desc: 'No lock-in. Export clean HTML/CSS/JS.'  },
      { icon: <Layers size={14} />, label: 'Live preview URL',  desc: 'Shareable link works instantly.'        },
      { icon: <Zap size={14} />,    label: 'One-click sandbox', desc: 'Edit and deploy from CodeSandbox.'      },
    ].map((item, i) => (
      <div key={i} style={{ padding: '1.375rem 1.75rem', borderLeft: i > 0 ? '1px solid rgba(255,255,255,0.07)' : 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{ color: '#00e599', opacity: 0.65, flexShrink: 0 }}>{item.icon}</div>
        <div>
          <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#e0e0e0', letterSpacing: '-0.015em' }}>{item.label}</div>
          <div style={{ fontSize: '0.75rem', color: '#444', marginTop: 2 }}>{item.desc}</div>
        </div>
      </div>
    ))}
  </motion.div>
);

const SandboxSection = () => {
  const shouldReduce = useReducedMotion();
  return (
    <section id="sandbox" style={{ padding: '6rem 1.5rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        <motion.div
          {...headingReveal(shouldReduce)}
          style={{ textAlign: 'center', marginBottom: '3rem' }}
        >
          <p style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#00e599', fontWeight: 600, margin: '0 0 0.5rem' }}>Export & share</p>
          <h2 style={{ fontSize: 'clamp(32px, 4vw, 52px)', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1.08, margin: '0 0 1rem', color: '#fafafa' }}>
            Share your build.<br />
            <span style={{ fontWeight: 400, color: '#555' }}>Zero extra steps.</span>
          </h2>
          <p style={{ fontSize: '0.9375rem', color: '#666', maxWidth: 380, margin: '0 auto', lineHeight: 1.6 }}>
            Export to CodeSandbox or copy a live link. Your code, your way — no lock-in, ever.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <SandboxExportCard shouldReduce={shouldReduce} />
          <SandboxShareCard shouldReduce={shouldReduce} />
        </div>
        <SandboxStrip shouldReduce={shouldReduce} />

      </div>
    </section>
  );
};

/* ── Final CTA ────────────────────────────────────────────────────── */
const CtaSection = ({ onBuild }) => {
  const shouldReduce = useReducedMotion();
  return (
    <section style={{ padding: '8rem 1.5rem 10rem', textAlign: 'center' }}>
      <motion.div {...revealProps(shouldReduce, 0.1)}>

        <div style={{
          width: 96, height: 96, borderRadius: 24, margin: '0 auto 2.5rem',
          background: 'linear-gradient(145deg, #111113, #0a0a0a)',
          border: '1px solid rgba(0,229,153,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 48px rgba(0,229,153,0.14), 0 0 96px rgba(0,229,153,0.06), 0 24px 48px rgba(0,0,0,0.6)',
        }}>
          <img src="/logo.png" alt="Hermes" style={{ height: 68, width: 'auto', mixBlendMode: 'screen' }} />
        </div>

        <h2 style={{ fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1.08, margin: '0 0 2.5rem', color: 'rgba(255,255,255,0.7)' }}>
          Start building<br />for free today.
        </h2>

        <motion.button
          onClick={onBuild}
          whileHover={shouldReduce ? {} : { scale: 1.04, transition: springFast }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.625rem',
            padding: '0.75rem 2rem', borderRadius: 100,
            border: '1px solid rgba(255,255,255,0.15)', background: 'transparent',
            color: 'rgba(255,255,255,0.65)', fontSize: '0.8125rem', fontWeight: 600,
            letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer',
            fontFamily: 'inherit', transition: 'border-color 0.25s, color 0.25s, background 0.25s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.35)'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'rgba(255,255,255,0.65)'; e.currentTarget.style.background = 'transparent'; }}
        >
          Get started for free <ArrowRight size={13} />
        </motion.button>

      </motion.div>
    </section>
  );
};

export default ModernLandingPage;
