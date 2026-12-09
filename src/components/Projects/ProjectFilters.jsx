import React from 'react';
import { motion } from 'framer-motion';
import Magnet from '../reactbits/Magnet';
import GlassSurface from '../reactbits/GlassSurface';
import StarBorder from '../reactbits/StarBorder';

export const PROJECT_FILTERS = [
  'All',
  'AI / ML',
  'Full Stack',
  'Web Development',
  'Networking & Systems',
  'Data & Analytics',
];

export default function ProjectFilters({
  activeFilter,
  onSelectFilter,
  counts = {},
}) {
  return (
    <div
      className="project-filters-wrap"
      role="tablist"
      aria-label="Filter projects by domain"
    >
      {PROJECT_FILTERS.map((filter) => {
        const isActive = activeFilter === filter;
        const count = counts[filter] ?? 0;

        return (
          <Magnet key={filter} padding={32} magnetStrength={3.4} maxOffset={6}>
            <StarBorder
              as="div"
              className="star-border-inline"
              backgroundColor="transparent"
              borderColor="transparent"
              color={isActive ? '#F1EEE7' : '#D6B779'}
              trailColor="#D6B779"
              radius={999}
              thickness={1.1}
              duration={4.2}
              trailLength={0.28}
              glow={isActive ? 0.54 : 0.34}
              hover={isActive ? 'brighten' : 'lap'}
              clickPulse
            >
              <GlassSurface
                refraction={false}
                borderRadius={999}
                backgroundOpacity={isActive ? 0.16 : 0.08}
                blur={8}
                className="glass-surface-btn-frame"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`project-filter-btn ${isActive ? 'active' : ''}`}
                  onClick={() => onSelectFilter(filter)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="projectFilterPill"
                      className="project-filter-pill-bg"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="pf-label">{filter}</span>
                  <span className="pf-count">{count}</span>
                </button>
              </GlassSurface>
            </StarBorder>
          </Magnet>
        );
      })}
    </div>
  );
}
