import { Variants } from "framer-motion";

export const motionTokens = {
  easeEditorial: [0.16, 1, 0.3, 1] as const,
  durationFast: 0.18,
  durationMedium: 0.28,
  durationSlow: 0.42,
};

export const pageMotionVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionTokens.durationMedium,
      ease: motionTokens.easeEditorial,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: motionTokens.durationFast,
    },
  },
};

export const cardHoverVariants: Variants = {
  initial: { scale: 1, y: 0 },
  hover: {
    scale: 1.025,
    y: -4,
    transition: {
      duration: motionTokens.durationFast,
      ease: motionTokens.easeEditorial,
    },
  },
};

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 15 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionTokens.durationMedium,
      ease: motionTokens.easeEditorial,
    },
  },
};

export const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: motionTokens.durationMedium,
      ease: motionTokens.easeEditorial,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: {
      duration: motionTokens.durationFast,
    },
  },
};

