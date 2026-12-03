/**
 * Framer Motion variants dedicated to Welcome Intro typography choreography.
 */

export const charContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.048,
      delayChildren: 0.04,
    },
  },
};

export const charItemVariants = {
  hidden: {
    opacity: 0,
    y: 16,
    scale: 0.94,
    filter: 'blur(10px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      type: 'spring',
      stiffness: 185,
      damping: 24,
      mass: 0.85,
    },
  },
};

export const roleSubtitleVariants = {
  hidden: {
    opacity: 0,
    y: 10,
    letterSpacing: '0.52em',
  },
  visible: {
    opacity: 1,
    y: 0,
    letterSpacing: '0.38em',
    transition: {
      delay: 0.56,
      duration: 0.72,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const separatorVariants = {
  hidden: {
    scaleX: 0,
    opacity: 0,
  },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const wordContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.085,
      delayChildren: 0.14,
    },
  },
};

export const wordItemVariants = {
  hidden: {
    opacity: 0,
    y: 12,
    filter: 'blur(6px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.58,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const secondaryMessageVariants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.62,
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const supportingCaptionVariants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.92,
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};
