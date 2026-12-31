import React from 'react';

export function PartnerLogoSvg({ partner, width, height, className = 'block shrink-0' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={partner.viewBox}
      width={width}
      height={height}
      fill="#3F3F46"
      shapeRendering="geometricPrecision"
      role="img"
      aria-label={partner.name}
      style={{ width: `${width}px`, height: `${height}px` }}
      className={className}
    >
      {partner.paths.map((item, idx) => {
        if (typeof item === 'string') {
          return <path key={idx} d={item} />;
        }
        if (item.cx !== undefined) {
          return (
            <circle
              key={idx}
              cx={item.cx}
              cy={item.cy}
              r={item.r}
              opacity={item.opacity}
            />
          );
        }
        return <path key={idx} d={item.d} transform={item.transform} />;
      })}
    </svg>
  );
}
