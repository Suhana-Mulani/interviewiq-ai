import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

export default function AnimatedNumber({ value, suffix = "" }) {
  const reduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (reduceMotion) {
      setDisplayValue(value);
      return undefined;
    }

    let frame;
    const start = performance.now();
    const duration = 650;
    const animate = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setDisplayValue(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    setDisplayValue(0);
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [reduceMotion, value]);

  return <>{displayValue}{suffix}</>;
}
