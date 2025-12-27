import React from 'react';
import { motion } from 'framer-motion';

const LoadingGrid: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.05 }}
          className="aspect-video rounded-xl bg-secondary animate-shimmer"
        />
      ))}
    </div>
  );
};

const LoadingList: React.FC<{ count?: number }> = ({ count = 12 }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.03 }}
          className="h-20 rounded-xl bg-secondary animate-shimmer"
        />
      ))}
    </div>
  );
};

export { LoadingGrid, LoadingList };
