import React, { useMemo } from 'react';
import { ArrowLeft, Lock, ShieldCheck, Target } from 'lucide-react';

// ─── 5-POINT STAR POLYGON ────────────────────────────────────────────────────
const StarShape = ({ cx, cy, r, fill = 'white', opacity = 1 }) => {
  const r2 = r * 0.42;
  const pts = Array.from({ length: 5 }, (_, i) => {
    const a1 = ((i * 72 - 90) * Math.PI) / 180;
    const a2 = ((i * 72 - 90 + 36) * Math.PI) / 180;
    return `${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} ${cx + r2 * Math.cos(a2)},${cy + r2 * Math.sin(a2)}`;
  }).join(' ');
  return <polygon points={pts} fill={fill} opacity={opacity} />;
};

// ─── GAME SHIELD BADGE SVG ───────────────────────────────────────────────────
const RankBadgeSVG = ({ color, secondary, size = 64, locked = false, tier = 1 }) => {
  const c  = locked ? '#94a3b8' : color;
  const c2 = locked ? '#cbd5e1' : secondary;
  const uid = `${color.replace('#', '')}-${tier}`;
  const starsCount = tier <= 4 ? 1 : tier <= 8 ? 2 : 3;

  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`g1-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={c2} />
          <stop offset="100%" stopColor={c} />
        </linearGradient>
        <linearGradient id={`g2-${uid}`} x1="0%" y1="0%" x2="60%" y2="100%">
          <stop offset="0%" stopColor="white" stopOpacity="0.4" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`gi-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={c2} stopOpacity="0.6" />
          <stop offset="100%" stopColor={c} stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Drop shadow */}
      <path
        d="M50 8 L90 24 L90 56 Q90 86 50 104 Q10 86 10 56 L10 24 Z"
        fill={c} opacity="0.2" transform="translate(0,4)"
      />

      {/* Outer shield */}
      <path
        d="M50 8 L90 24 L90 56 Q90 86 50 104 Q10 86 10 56 L10 24 Z"
        fill={`url(#g1-${uid})`}
      />

      {/* Shine overlay */}
      <path
        d="M50 8 L90 24 L90 56 Q90 86 50 104 Q10 86 10 56 L10 24 Z"
        fill={`url(#g2-${uid})`}
      />

      {/* Inner shield border ring */}
      <path
        d="M50 14 L84 28 L84 56 Q84 80 50 97 Q16 80 16 56 L16 28 Z"
        fill="none" stroke="white" strokeOpacity="0.3" strokeWidth="1.5"
      />

      {/* Inner shield panel */}
      <path
        d="M50 20 L78 32 L78 56 Q78 75 50 90 Q22 75 22 56 L22 32 Z"
        fill={`url(#gi-${uid})`}
      />

      {/* Center emblem circle */}
      <circle cx="50" cy="50" r="19" fill="white" opacity={locked ? 0.1 : 0.2} />
      <circle cx="50" cy="50" r="15" fill="white" opacity={locked ? 0.08 : 0.15} />

      {/* Rank tier number */}
      <text
        x="50" y="56"
        textAnchor="middle"
        fontSize="17"
        fontWeight="900"
        fill="white"
        opacity={locked ? 0.4 : 1}
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        {tier}
      </text>

      {/* Stars at the bottom of the shield */}
      {starsCount === 1 && (
        <StarShape cx={50} cy={88} r={7} fill="white" opacity={locked ? 0.3 : 0.95} />
      )}
      {starsCount === 2 && (
        <>
          <StarShape cx={38} cy={88} r={6} fill="white" opacity={locked ? 0.3 : 0.95} />
          <StarShape cx={62} cy={88} r={6} fill="white" opacity={locked ? 0.3 : 0.95} />
        </>
      )}
      {starsCount === 3 && (
        <>
          <StarShape cx={28} cy={90} r={5.5} fill="white" opacity={locked ? 0.3 : 0.95} />
          <StarShape cx={50} cy={86} r={7}   fill="white" opacity={locked ? 0.3 : 0.95} />
          <StarShape cx={72} cy={90} r={5.5} fill="white" opacity={locked ? 0.3 : 0.95} />
        </>
      )}

      {/* Top gem/rivet */}
      <circle cx="50" cy="13" r="3.5" fill="white" opacity={locked ? 0.2 : 0.55} />
      <circle cx="50" cy="13" r="2" fill="white" opacity={locked ? 0.15 : 0.8} />

      {/* Side rivets */}
      <circle cx="18" cy="30" r="2" fill="white" opacity={locked ? 0.1 : 0.3} />
      <circle cx="82" cy="30" r="2" fill="white" opacity={locked ? 0.1 : 0.3} />
    </svg>
  );
};

// ─── RANK DATA ───────────────────────────────────────────────────────────────
const RANKS = [
  { id: 1,  name: "Noob",     threshold: 0,       color: "#7c3aed", secondary: "#c4b5fd" },
  { id: 2,  name: "Rookie",   threshold: 100,     color: "#db2777", secondary: "#f9a8d4" },
  { id: 3,  name: "Bronze",   threshold: 500,     color: "#92400e", secondary: "#fcd34d" },
  { id: 4,  name: "Silver",   threshold: 1000,    color: "#475569", secondary: "#cbd5e1" },
  { id: 5,  name: "Gold",     threshold: 5000,    color: "#b45309", secondary: "#fde68a" },
  { id: 6,  name: "Platinum", threshold: 10000,   color: "#0e7490", secondary: "#a5f3fc" },
  { id: 7,  name: "Diamond",  threshold: 25000,   color: "#1d4ed8", secondary: "#bfdbfe" },
  { id: 8,  name: "Ruby",     threshold: 50000,   color: "#b91c1c", secondary: "#fca5a5" },
  { id: 9,  name: "Sapphire", threshold: 75000,   color: "#1e40af", secondary: "#93c5fd" },
  { id: 10, name: "Emerald",  threshold: 100000,  color: "#065f46", secondary: "#6ee7b7" },
  { id: 11, name: "Obsidian", threshold: 500000,  color: "#0f172a", secondary: "#64748b" },
  { id: 12, name: "Mythic",   threshold: 1000000, color: "#581c87", secondary: "#f59e0b" },
];

// ─── MAIN VIEW ───────────────────────────────────────────────────────────────
export default function RankBadgesView({ balance, onBack, t }) {
  const currentRank = useMemo(() =>
    [...RANKS].reverse().find(r => balance >= r.threshold) || RANKS[0],
  [balance]);

  const nextRank = useMemo(() =>
    RANKS.find(r => r.threshold > balance),
  [balance]);

  const progress = nextRank
    ? ((balance - currentRank.threshold) / (nextRank.threshold - currentRank.threshold)) * 100
    : 100;

  return (
    <div className="notifications-view-container fade-in" style={{ background: '#f8fafc', minHeight: '100vh' }}>

      {/* ── HEADER ── */}
      <div className="notif-header-modern" style={{ paddingTop: 'max(1rem, calc(var(--sat) + 0.6rem))', paddingLeft: '1.5rem', paddingRight: '1.5rem', paddingBottom: '1rem', borderRadius: '0 0 30px 30px' }}>
        <button className="back-btn-glass" onClick={onBack}><ArrowLeft size={24} /></button>
        <div className="header-title-stack">
          <h2 className="header-main-title">{t?.('rank_progress') || 'Rank Progress'}</h2>
          <p className="header-sub-title">Level {currentRank.id} Miner</p>
        </div>
        <div style={{ width: 44 }} />
      </div>

      <div className="content-scroll" style={{ padding: '1.5rem' }}>

        {/* ── HERO CARD ── */}
        <div style={{
          background: `linear-gradient(135deg, ${currentRank.color}18 0%, white 100%)`,
          border: `1.5px solid ${currentRank.color}33`,
          borderRadius: 28,
          padding: '2rem 1.5rem',
          textAlign: 'center',
          boxShadow: `0 8px 32px ${currentRank.color}18`,
          marginBottom: '1.5rem',
        }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <div className="logo-bounce">
              <RankBadgeSVG
                color={currentRank.color}
                secondary={currentRank.secondary}
                size={120}
                tier={currentRank.id}
              />
            </div>
          </div>

          <h2 style={{ color: currentRank.color, fontSize: '2rem', fontWeight: 900, margin: '0 0 4px', letterSpacing: '-0.5px' }}>
            {currentRank.name.toUpperCase()}
          </h2>
          <p style={{ color: '#64748b', fontWeight: 600, fontSize: '0.85rem', margin: '0 0 1.5rem' }}>
            {t?.('current_rank') || 'Current Rank'} · Level {currentRank.id}
          </p>

          {/* Progress bar */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#1e293b' }}>
                {balance.toFixed(2)} $KEEP
              </span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: currentRank.color }}>
                {nextRank ? `${progress.toFixed(0)}%` : '👑 MAX RANK'}
              </span>
            </div>
            <div style={{ height: 10, background: '#e2e8f0', borderRadius: 10, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${Math.min(progress, 100)}%`,
                background: `linear-gradient(90deg, ${currentRank.color}, ${currentRank.secondary})`,
                borderRadius: 10,
                transition: 'width 0.6s ease',
                boxShadow: `0 0 12px ${currentRank.color}66`,
              }} />
            </div>
            {nextRank && (
              <p style={{ fontSize: '0.74rem', textAlign: 'center', marginTop: 10, color: '#94a3b8' }}>
                <Target size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {(nextRank.threshold - balance).toFixed(2)} $KEEP to reach {nextRank.name}
              </p>
            )}
          </div>
        </div>

        {/* ── BADGE COLLECTION ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem' }}>
          <ShieldCheck size={18} color="#8224bf" />
          <h3 style={{ margin: 0, fontWeight: 800, fontSize: '0.95rem', color: '#1e293b' }}>
            Badge Collection
          </h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {RANKS.map((rank) => {
            const isUnlocked = balance >= rank.threshold;
            return (
              <div key={rank.id} style={{
                background: 'white',
                borderRadius: 20,
                padding: '1.25rem 0.75rem 1rem',
                textAlign: 'center',
                border: isUnlocked ? `1.5px solid ${rank.color}33` : '1.5px solid #f1f5f9',
                position: 'relative',
                boxShadow: isUnlocked
                  ? `0 4px 20px ${rank.color}15`
                  : '0 2px 6px rgba(0,0,0,0.04)',
              }}>
                {/* Status chip */}
                <div style={{
                  position: 'absolute', top: 9, right: 9,
                  width: 20, height: 20, borderRadius: '50%',
                  background: isUnlocked ? `${rank.color}22` : '#f1f5f9',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {isUnlocked
                    ? <ShieldCheck size={12} color={rank.color} />
                    : <Lock size={11} color="#cbd5e1" />}
                </div>

                {/* Badge */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>
                  <RankBadgeSVG
                    color={rank.color}
                    secondary={rank.secondary}
                    size={62}
                    locked={!isUnlocked}
                    tier={rank.id}
                  />
                </div>

                <div style={{
                  fontWeight: 800, fontSize: '0.82rem',
                  color: isUnlocked ? rank.color : '#94a3b8',
                  marginBottom: 2,
                }}>
                  {rank.name}
                </div>
                <div style={{ fontSize: '0.66rem', color: '#94a3b8', fontWeight: 600 }}>
                  {rank.threshold === 0 ? 'Starter' : `${rank.threshold.toLocaleString()}+`}
                </div>

                {isUnlocked && (
                  <div style={{
                    marginTop: 7, fontSize: '0.63rem', fontWeight: 700,
                    color: rank.color,
                    background: `${rank.color}15`,
                    borderRadius: 20, padding: '2px 9px',
                    display: 'inline-block',
                  }}>
                    ✓ Unlocked
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ height: 28 }} />
      </div>
    </div>
  );
}