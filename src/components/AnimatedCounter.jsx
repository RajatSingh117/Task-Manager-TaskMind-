import { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

export const AnimatedCounter = ({ value, className = '' }) => {
  const spring = useSpring(0, { stiffness: 90, damping: 22 });
  const display = useTransform(spring, (current) => Math.round(current));
  const [text, setText] = useState('0');

  useEffect(() => {
    spring.set(Number(value) || 0);
  }, [spring, value]);

  useEffect(() => {
    return display.on('change', (latest) => setText(String(latest)));
  }, [display]);

  return (
    <motion.span className={className} layout>
      {text}
    </motion.span>
  );
};
