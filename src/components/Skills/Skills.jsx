import { motion } from 'framer-motion';
import { Code2, Layout, Server, Database, Wrench, Brain } from 'lucide-react';
import SkillTicker from '../SkillTicker/SkillTicker';
import TextReveal from '../animations/TextReveal';
import AnimatedContent from '../reactbits/AnimatedContent';
import skillsData from '../../data/skills';
import './Skills.css';

const iconMap = {
  Code2,
  Layout,
  Server,
  Database,
  Wrench,
  Brain,
};

export default function Skills() {
  return (
    <section id="skills" className="section">
      <div className="container-custom">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.35 }}
        >
          <div className="section-label">Technical Arsenal</div>
          <TextReveal variant="blur" as="h2" className="section-title">
            Technologies I Engineer With
          </TextReveal>
          <p className="section-subtitle" style={{ margin: '0 auto' }}>
            Programming languages, full-stack frameworks, databases, AI/ML pipelines, and systems tooling verified across real projects.
          </p>
        </motion.div>

        <SkillTicker />

        <AnimatedContent distance={60} direction="vertical" duration={0.75} stagger={0.07} threshold={0.1}>
          <div className="skills-grid">
          {skillsData.categories.map((category, catIndex) => {
            const Icon = iconMap[category.icon] || Code2;
            return (
              <motion.div
                key={category.name}
                className="skill-category glass-card"
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: catIndex * 0.04, duration: 0.35 }}
                style={{ '--category-color': category.color || 'var(--accent)' }}
              >
                <div className="skill-category-header">
                  <div
                    className="skill-category-icon"
                    style={{
                      background: `${category.color || '#D6B779'}16`,
                      color: category.color || 'var(--accent)',
                      borderColor: `${category.color || '#D6B779'}38`,
                    }}
                  >
                    <Icon size={20} />
                  </div>
                  <div className="skill-category-meta">
                    <h3 className="skill-category-name">{category.name}</h3>
                    <span className="skill-category-count">{category.skills.length} technologies</span>
                  </div>
                </div>

                <div className="skill-pills-wrap">
                  {category.skills.map((skillName) => (
                    <motion.span
                      key={skillName}
                      className="skill-pill glass-pill"
                      whileHover={{ scale: 1.04, y: -2 }}
                      transition={{ duration: 0.15 }}
                    >
                      <span
                        className="skill-dot"
                        style={{ background: category.color || 'var(--accent)' }}
                      />
                      <span className="skill-pill-text">{skillName}</span>
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            );
          })}
          </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
