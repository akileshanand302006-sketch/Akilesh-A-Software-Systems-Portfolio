import { motion } from 'framer-motion';
import {
  Sparkles, Target, Layers, BookOpen, GraduationCap, MapPin, Building2,
  Cpu, Globe, Code2, Network, Terminal, Server, BarChart3
} from 'lucide-react';
import { useCountUp } from '../../hooks/useCountUp';
import { createGlassSheen } from '../../animations';
import TextReveal from '../animations/TextReveal';
import AnimatedContent from '../reactbits/AnimatedContent';
import profile from '../../data/profile';
import './About.css';

const statIcons = {
  0: Layers,
  1: Target,
  2: Code2,
  3: BookOpen,
};

const domainConfig = [
  { name: 'Software Engineering', icon: Code2, color: '#D6B779' },
  { name: 'Full-Stack Development', icon: Globe, color: '#6C9B83' },
  { name: 'Artificial Intelligence and Machine Learning', icon: Sparkles, color: '#E9D3A3' },
  { name: 'Computer Networks', icon: Network, color: '#C8CDD4' },
  { name: 'Systems Programming', icon: Terminal, color: '#A98555' },
  { name: 'Backend Architecture', icon: Server, color: '#6C9B83' },
  { name: 'Data Science', icon: BarChart3, color: '#D6B779' },
];

function StatCard({ stat, index }) {
  const { count, ref } = useCountUp(stat.value, 1400);
  const Icon = statIcons[index] || Sparkles;

  return (
    <motion.div
      className="stat-card glass-card"
      ref={ref}
      onMouseEnter={(e) => createGlassSheen(e.currentTarget)}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.04, duration: 0.4 }}
    >
      <div className="stat-icon-wrap">
        <Icon size={20} />
      </div>
      <div className="stat-value">
        {count}{stat.suffix}
      </div>
      <div className="stat-label">{stat.label}</div>
    </motion.div>
  );
}

export default function About() {
  return (
    <section id="about" className="section">
      <div className="container-custom">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35 }}
        >
          <div className="section-label">About Me</div>
          <TextReveal variant="blur" as="h2" className="section-title">
            Engineering Profile
          </TextReveal>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Academic foundation, systems thinking, and full-stack craftsmanship.
          </p>
        </motion.div>

        <AnimatedContent distance={55} direction="vertical" duration={0.75} blur={0} stagger={0.08} threshold={0.1}>
          <div className="about-grid">
          {/* Left: Editorial Bio, Education & Interests */}
          <motion.div
            className="about-text glass-panel"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35 }}
          >
            <div className="about-education-spotlight">
              <div className="aed-icon-wrap">
                <GraduationCap size={24} />
              </div>
              <div className="aed-details">
                <span className="aed-badge">3rd Year · Academic Program (2024–2029)</span>
                <h3 className="aed-degree">3rd Year Integrated M.Sc. in Software Systems</h3>
                <p className="aed-institution">
                  <Building2 size={14} />
                  <span>Coimbatore Institute of Technology</span>
                </p>
                <p className="aed-location">
                  <MapPin size={14} />
                  <span>{profile.location}</span>
                </p>
              </div>
            </div>

            <p className="about-bio">{profile.bio}</p>

            <div className="about-highlights">
              {profile.highlights.map((item, i) => (
                <span key={i} className="highlight-tag glass-pill">
                  {item}
                </span>
              ))}
            </div>

            <div className="about-interests">
              <div className="about-interests-header">
                <Cpu size={16} className="aih-icon" />
                <h3 className="about-interests-title">Core Interests & Domains</h3>
              </div>

              <div className="interest-list">
                {domainConfig.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.name}
                      className="interest-tag"
                      style={{
                        '--domain-color': item.color,
                        '--domain-bg': `${item.color}14`,
                        '--domain-border': `${item.color}38`,
                        '--domain-glow': `${item.color}28`,
                      }}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.03, duration: 0.35 }}
                      whileHover={{ scale: 1.03, y: -2 }}
                    >
                      <span className="it-icon-wrap">
                        <Icon size={14} />
                      </span>
                      <span className="it-text">{item.name}</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right: Editorial Visual, Stats Grid & Engineering Philosophy */}
          <motion.div
            className="about-stats"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.08 }}
          >
            <div className="about-stats-row">
              {profile.stats.map((stat, i) => (
                <StatCard key={i} stat={stat} index={i} />
              ))}
            </div>

            <div
              className="about-quote-card glass-card"
              onMouseEnter={(e) => createGlassSheen(e.currentTarget)}
            >
              <span className="aqc-label">Engineering Philosophy</span>
              <p className="aqc-text">
                “I enjoy developing practical applications that combine engineering fundamentals, modern technologies, and intuitive user experiences — from low-level protocols to intelligent AI systems.”
              </p>
              <span className="aqc-author">— Akilesh A</span>
            </div>
          </motion.div>
        </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
