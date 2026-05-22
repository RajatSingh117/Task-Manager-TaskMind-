import React from 'react';

/**
 * Reusable loading skeleton for shimmer placeholders.
 * Use different variants: 'card', 'stat', 'table-row', 'text'
 */

export const SkeletonCard = () => (
  <div className="card-glass p-5 space-y-4 animate-fade-in">
    <div className="flex justify-between items-start">
      <div className="skeleton h-5 w-36"></div>
      <div className="skeleton h-5 w-20 rounded-full"></div>
    </div>
    <div className="space-y-2">
      <div className="skeleton h-3 w-full"></div>
      <div className="skeleton h-3 w-3/4"></div>
    </div>
    <div className="space-y-2 pt-2">
      <div className="flex justify-between">
        <div className="skeleton h-3 w-16"></div>
        <div className="skeleton h-3 w-10"></div>
      </div>
      <div className="skeleton h-1.5 w-full rounded-full"></div>
    </div>
  </div>
);

export const SkeletonStat = () => (
  <div className="card-glass p-6 animate-fade-in">
    <div className="flex items-center justify-between">
      <div className="space-y-3">
        <div className="skeleton h-3 w-24"></div>
        <div className="skeleton h-8 w-16"></div>
      </div>
      <div className="skeleton h-12 w-12 rounded-xl"></div>
    </div>
  </div>
);

export const SkeletonTaskRow = () => (
  <div className="card p-4 flex items-center justify-between animate-fade-in">
    <div className="flex items-center space-x-3 flex-1">
      <div className="skeleton h-4 w-4 rounded"></div>
      <div className="skeleton h-4 w-48"></div>
    </div>
    <div className="flex items-center space-x-3">
      <div className="skeleton h-5 w-20 rounded-full"></div>
      <div className="skeleton h-5 w-16 rounded-full"></div>
      <div className="skeleton h-6 w-6 rounded-full"></div>
    </div>
  </div>
);
