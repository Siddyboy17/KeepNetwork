import React from 'react';

// Maps each rate stage to the SVG coordinates of its step in the chart
// y value: the step's horizontal line y-coordinate + 4px gap so triangle tip touches the line
const RATE_BADGE_POSITIONS = {
  4.0:    { x: 63,  y: 48  },  // step line at y=40
  2.0:    { x: 107, y: 74  },  // step line at y=70  ← blue dot position
  1.0:    { x: 152, y: 104 },  // step line at y=100
  0.5:    { x: 197, y: 134 },  // step line at y=130
  0.25:   { x: 242, y: 164 },  // step line at y=160
  0.125:  { x: 295, y: 189 },  // step line at y=185
  0.0625: { x: 330, y: 189 },  // step line at y=185
};

const HalvingChart = ({ currentRate = 2.0 }) => {
  // Snap to closest known rate key — default to 2.0 (post-halving)
  const pos = RATE_BADGE_POSITIONS[currentRate] || RATE_BADGE_POSITIONS[2.0];

  return (
    <div style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }}>
      <svg viewBox="0 0 360 250" xmlns="http://www.w3.org/2000/svg">
        {/* Axes */}
        <line x1="40" y1="200" x2="340" y2="200" stroke="#420f85ff" strokeWidth="2" />
        <line x1="40" y1="20"  x2="40"  y2="200" stroke="#420f85ff" strokeWidth="2" />

        {/* X-axis labels */}
        <text x="60"  y="215" fontSize="10" fill="#420f85ff" textAnchor="middle" fontWeight="bold">1K</text>
        <text x="105" y="215" fontSize="10" fill="#420f85ff" textAnchor="middle" fontWeight="bold">10K</text>
        <text x="150" y="215" fontSize="10" fill="#420f85ff" textAnchor="middle" fontWeight="bold">100K</text>
        <text x="195" y="215" fontSize="10" fill="#420f85ff" textAnchor="middle" fontWeight="bold">1M</text>
        <text x="240" y="215" fontSize="10" fill="#420f85ff" textAnchor="middle" fontWeight="bold">10M</text>
        <text x="285" y="215" fontSize="10" fill="#420f85ff" textAnchor="middle" fontWeight="bold">100M</text>
        <text x="190" y="235" fontSize="12" fill="#1e293b"   textAnchor="middle" fontWeight="800">Total Users</text>

        {/* Y-axis label */}
        <text x="15" y="110" fontSize="11" fill="#1e293b" textAnchor="middle" fontWeight="800" transform="rotate(-90, 25, 110)">$KEEP/hr</text>

        {/* Filled area */}
        <path
          d="M 42 200 L 42 40 L 85 40 L 85 70 L 130 70 L 130 100 L 175 100 L 175 130 L 220 130 L 220 160 L 265 160 L 265 185 L 330 185 L 330 200 Z"
          fill="rgba(129, 52, 211, 0.2)" stroke="none"
        />

        {/* Step lines */}
        <path
          d="M 42 40 L 85 40 L 85 70 L 130 70 L 130 100 L 175 100 L 175 130 L 220 130 L 220 160 L 265 160 L 265 185 L 330 185"
          fill="none" stroke="#8224bf" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        />

        {/* Dotted drop lines */}
        <line x1="85"  y1="40"  x2="85"  y2="70"  stroke="#8224bf" strokeWidth="1" strokeDasharray="3,2" />
        <line x1="130" y1="70"  x2="130" y2="100" stroke="#8224bf" strokeWidth="1" strokeDasharray="3,2" />
        <line x1="175" y1="100" x2="175" y2="130" stroke="#8224bf" strokeWidth="1" strokeDasharray="3,2" />
        <line x1="220" y1="130" x2="220" y2="160" stroke="#8224bf" strokeWidth="1" strokeDasharray="3,2" />
        <line x1="265" y1="160" x2="265" y2="185" stroke="#8224bf" strokeWidth="1" strokeDasharray="3,2" />

        {/* Rate value labels */}
        {[
          { x: 63,  y: 25,  val: '4.0'   },
          { x: 107, y: 55,  val: '2.0'   },
          { x: 152, y: 85,  val: '1.0'   },
          { x: 197, y: 115, val: '0.5'   },
          { x: 242, y: 145, val: '0.25'  },
          { x: 295, y: 170, val: '0.125' },
        ].map((lbl, i) => (
          <text key={i} x={lbl.x} y={lbl.y} fontSize="9" fill="#420f85ff" textAnchor="middle" fontWeight="bold">
            <tspan x={lbl.x} dy="0">{lbl.val}</tspan>
            <tspan x={lbl.x} dy="10" fontSize="7" fill="#64748b">$KEEP/hr</tspan>
          </text>
        ))}

        {/* Mainnet */}
        <text x="330" y="175" fontSize="8" fill="#8224bf" textAnchor="middle" fontWeight="bold">Mainnet</text>
        <text x="330" y="195" fontSize="8" fill="#0f172a"  textAnchor="middle" fontWeight="bold">0.0625</text>

        {/* NOW badge — position driven by currentRate prop */}
        <g transform={`translate(${pos.x}, ${pos.y})`}>
          <rect x="-16" y="0" width="32" height="14" rx="7" fill="#8224bf" />
          <text x="0" y="10" fontSize="8" fill="white" textAnchor="middle" fontWeight="bold">NOW</text>
          <path d="M 0 -4 L 4 0 L -4 0 Z" fill="#8224bf" />
        </g>

        {/* Chart title */}
        <text x="180" y="10" fontSize="12" fill="#0f172a" textAnchor="middle" fontWeight="800">Halving Milestones</text>
      </svg>
    </div>
  );
};

export default HalvingChart;