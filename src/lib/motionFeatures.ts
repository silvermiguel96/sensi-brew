/**
 * Framer Motion animation features, split into their own chunk and loaded by
 * <LazyMotion> after the first paint (see App.tsx). domAnimation covers
 * animate/exit/hover/tap/inView; no layout animations (they need domMax).
 */
export { domAnimation } from 'framer-motion'
