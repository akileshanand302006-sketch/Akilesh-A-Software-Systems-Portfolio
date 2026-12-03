import api from './api';

// Local static data fallbacks (authoritative curated frontend dataset)
import localProfile from '../data/profile';
import localProjects from '../data/projects';
import localSkills from '../data/skills';
import localExperience from '../data/experience';
import localProfiles from '../data/profiles';
import localSocials from '../data/socials';
import localAchievements from '../data/achievements';

const BASE = import.meta.env.BASE_URL || '/';
const cleanBase = BASE.endsWith('/') ? BASE : `${BASE}/`;

let profilePromise = null;
let projectsPromise = null;

export const portfolioService = {
  /**
   * Get Profile with resolved GridFS profile picture & resume (deduplicated across components)
   */
  async getProfile() {
    if (profilePromise) return profilePromise;

    profilePromise = (async () => {
      try {
        const res = await api.get('/profile');
        if (res?.success && res.data) {
          const remote = { ...res.data };

          // Preserve local authoritative headline, stats, and interests while resolving remote GridFS media
          return {
            ...localProfile,
            ...remote,
            heroHeadline: localProfile.heroHeadline,
            heroSubline: localProfile.heroSubline,
            roleLine: localProfile.roleLine,
            degree: localProfile.degree,
            interests: localProfile.interests,
            stats: localProfile.stats,
            profileImage: remote.profileImageId
              ? api.getFileUrl(remote.profileImageId, `${cleanBase}profile.png`)
              : `${cleanBase}profile.png`,
            resumePath: remote.resumeFileId
              ? api.getFileUrl(remote.resumeFileId, `${cleanBase}resumes/Akilesh_A_SDE_Resume.pdf`)
              : `${cleanBase}resumes/Akilesh_A_SDE_Resume.pdf`,
            dataResumePath: remote.dataResumeFileId
              ? api.getFileUrl(remote.dataResumeFileId, `${cleanBase}resumes/Akilesh_A_Data_Resume.pdf`)
              : `${cleanBase}resumes/Akilesh_A_Data_Resume.pdf`,
          };
        }
      } catch {
        // Fallback to local profile
      }

      return {
        ...localProfile,
        profileImage: `${cleanBase}profile.png`,
        resumePath: `${cleanBase}resumes/Akilesh_A_SDE_Resume.pdf`,
        dataResumePath: `${cleanBase}resumes/Akilesh_A_Data_Resume.pdf`,
      };
    })();

    return profilePromise;
  },

  /**
   * Return the authoritative 8-project collection in strict required order,
   * optionally enriching GridFS image URLs if matching remote slugs exist.
   */
  async getProjects() {
    if (projectsPromise) return projectsPromise;

    projectsPromise = (async () => {
      const resolvedLocal = localProjects.map((proj) => ({
        ...proj,
        image: proj.image ? `${cleanBase}${proj.image.replace(/^\//, '')}` : '',
      }));

      try {
        const res = await api.get('/projects');
        if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
          const remoteBySlug = new Map(
            res.data.map((r) => [(r.slug || '').toLowerCase(), r])
          );

          return resolvedLocal.map((proj) => {
            const match = remoteBySlug.get(proj.slug.toLowerCase());
            if (!match) return proj;

            const resolvedImage = match.imageFileId
              ? api.getFileUrl(match.imageFileId, proj.image)
              : proj.image;

            return {
              ...proj,
              _id: match._id,
              image: resolvedImage,
            };
          });
        }
      } catch {
        // Fallback to local curated projects
      }

      return resolvedLocal;
    })();

    return projectsPromise;
  },

  async getSkills() {
    return localSkills;
  },

  async getExperience() {
    return localExperience;
  },

  async getCodingProfiles() {
    return localProfiles;
  },

  async getSocialLinks() {
    return localSocials;
  },

  async getAchievements() {
    return localAchievements;
  },
};

export default portfolioService;
