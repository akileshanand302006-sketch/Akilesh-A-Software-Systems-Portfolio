import { Github, Linkedin, Instagram, Youtube, Twitter } from 'lucide-react';
import StarBorder from '../reactbits/StarBorder';
import socialsData from '../../data/socials';
import './SocialLinks.css';

const iconMap = { Github, Linkedin, Instagram, Youtube, Twitter };

export default function SocialLinks({ compact = false }) {
  const activeSocials = socialsData.filter((s) => s.url);

  if (activeSocials.length === 0) return null;

  return (
    <div className={`social-links ${compact ? 'compact' : ''}`}>
      {activeSocials.map((social) => {
        const Icon = iconMap[social.icon] || Github;
        return (
          <StarBorder
            key={social.id}
            as="div"
            className="star-border-inline"
            backgroundColor="transparent"
            borderColor="transparent"
            color="#D6B779"
            trailColor="#F1EEE7"
            radius={999}
            thickness={1.1}
            duration={4.5}
            trailLength={0.26}
            glow={0.38}
            hover="lap"
          >
            <a
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="social-link glass"
              aria-label={social.platform}
              title={social.platform}
            >
              <Icon size={compact ? 18 : 20} />
            </a>
          </StarBorder>
        );
      })}
    </div>
  );
}
