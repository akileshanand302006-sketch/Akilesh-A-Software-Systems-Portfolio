import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import ProjectCard from '../ProjectCard/ProjectCard';
import ProjectFilters, { PROJECT_FILTERS } from './ProjectFilters';
import ProjectDetailsModal from './ProjectDetailsModal';
import TextReveal from '../animations/TextReveal';
import AnimatedContent from '../reactbits/AnimatedContent';
import FadeContent from '../reactbits/FadeContent';
import { portfolioService } from '../../services/portfolioService';
import initialProjects from '../../data/projects';
import { usePortfolioActions } from '../../context/PortfolioActionContext';
import './Projects.css';

export default function Projects() {
  const [projectsList, setProjectsList] = useState(initialProjects);
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);
  const portfolioActions = usePortfolioActions();

  useEffect(() => {
    if (!portfolioActions) return undefined;
    return portfolioActions.registerHandlers({
      setProjectFilter: (cat) => {
        setActiveFilter(cat);
        portfolioActions.setActiveProjectFilter?.(cat);
      },
      openProjectBySlug: (slug) => {
        const match = projectsList.find(
          (p) => p.slug === slug || p.shortTitle.toLowerCase() === String(slug).toLowerCase()
        );
        if (match) {
          setSelectedProject(match);
          portfolioActions.setSelectedProjectSlug?.(match.slug);
        }
      },
    });
  }, [portfolioActions, projectsList]);

  useEffect(() => {
    portfolioActions?.setActiveProjectFilter?.(activeFilter);
  }, [activeFilter, portfolioActions]);

  useEffect(() => {
    portfolioActions?.setSelectedProjectSlug?.(selectedProject?.slug || null);
  }, [selectedProject, portfolioActions]);

  useEffect(() => {
    let isMounted = true;
    portfolioService.getProjects().then((data) => {
      if (isMounted && Array.isArray(data) && data.length > 0) {
        setProjectsList(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const filterCounts = useMemo(() => {
    const counts = { All: projectsList.length };
    for (const f of PROJECT_FILTERS) {
      if (f === 'All') continue;
      counts[f] = projectsList.filter((p) =>
        p.filterCategories?.includes(f)
      ).length;
    }
    return counts;
  }, [projectsList]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return projectsList;
    return projectsList.filter((p) =>
      p.filterCategories?.includes(activeFilter)
    );
  }, [projectsList, activeFilter]);

  return (
    <section id="projects" className="section">
      <div className="container-custom">
        <FadeContent effect="fade" duration={0.5} blur={4}>
          <div className="section-header">
            <div className="section-label">Selected Engineering Work</div>
            <TextReveal variant="blur" as="h2" className="section-title">
              Featured Projects
            </TextReveal>
            <p className="section-subtitle" style={{ margin: '0 auto' }}>
              Eight verified builds spanning AI/ML document intelligence, distributed networking, enterprise finance, geospatial travel, civic tech, and low-level systems.
            </p>
          </div>
        </FadeContent>

        <FadeContent effect="fade" duration={0.45} delay={0.05}>
          <ProjectFilters
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
            counts={filterCounts}
          />
        </FadeContent>

        <AnimatedContent distance={40} direction="vertical" duration={0.5} blur={0} threshold={0.08}>
          <motion.div className="projects-grid" layout>
            {filteredProjects.map((project, index) => (
              <ProjectCard
                key={project.slug || project.id}
                project={project}
                index={index}
                onOpenDetails={setSelectedProject}
              />
            ))}
          </motion.div>
        </AnimatedContent>
      </div>

      <ProjectDetailsModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
