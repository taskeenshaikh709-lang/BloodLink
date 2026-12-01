import React, { useRef, useState, useCallback } from 'react';

/**
 * TiltCard
 * Theme-aware CSS 3D perspective tilt card with subtle cursor specular glow.
 * Automatically disables heavy tilt on touch devices, small screens, and reduced-motion.
 */
export const TiltCard = ({
  children,
  className = '',
  maxRotation = 6,
  perspective = 800,
  scale = 1.025,
  onClick,
  ...rest
}) => {
  const cardRef = useRef(null);
  const [transformStyle, setTransformStyle] = useState(
    `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)`
  );
  const [isHovered, setIsHovered] = useState(false);
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  const canTilt = () => {
    if (typeof window === 'undefined') return false;
    if (window.innerWidth < 768) return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    if (window.matchMedia?.('(hover: none)').matches) return false;
    return true;
  };

  const handleMouseMove = useCallback(
    (e) => {
      if (!cardRef.current || !canTilt()) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -maxRotation;
      const rotateY = ((x - centerX) / centerX) * maxRotation;

      setIsHovered(true);
      setGlowPos({
        x: Math.round((x / rect.width) * 100),
        y: Math.round((y / rect.height) * 100)
      });
      setTransformStyle(
        `perspective(${perspective}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px) scale(${scale})`
      );
    },
    [maxRotation, perspective, scale]
  );

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    setTransformStyle(
      `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)`
    );
  }, [perspective]);

  const handleKeyDown = (e) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick(e);
    }
    if (rest.onKeyDown) rest.onKeyDown(e);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      onKeyDown={onClick ? handleKeyDown : rest.onKeyDown}
      role={onClick ? (rest.role || 'button') : rest.role}
      tabIndex={onClick ? (rest.tabIndex ?? 0) : rest.tabIndex}
      style={{
        transform: transformStyle,
        boxShadow: isHovered ? 'var(--bl-shadow-3d)' : 'var(--bl-shadow-card)',
        transition: isHovered
          ? 'transform 90ms ease-out, box-shadow 180ms ease-out, border-color 200ms ease'
          : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 420ms ease, border-color 220ms ease'
      }}
      className={`relative overflow-hidden transform-gpu ${
        onClick ? 'cursor-pointer select-none focus:outline-none focus:ring-2 focus:ring-red-500/40' : ''
      } ${className}`}
      {...rest}
    >
      {/* Subtle 3D specular border & spotlight sheen on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(280px circle at ${glowPos.x}% ${glowPos.y}%, rgba(220, 38, 38, 0.08), transparent 70%)`
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
