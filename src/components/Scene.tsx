import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import { useLayoutEffect, type ReactNode } from "react";
import { useStill } from "../hooks/useStill";
function Chapter({ children }: { children: ReactNode }) {
  const still = useStill();
  const present = useIsPresent();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <motion.section
      inert={!present}
      className="scene relative isolate flex flex-col items-center justify-center overflow-hidden text-center"
      initial={still ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{
        duration: still ? 0 : present ? 0.38 : 0.24,
        ease: "easeInOut",
      }}
    >
      {children}
    </motion.section>
  );
}
export default function Scene({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <AnimatePresence mode="wait">
      <Chapter key={id}>{children}</Chapter>
    </AnimatePresence>
  );
}
