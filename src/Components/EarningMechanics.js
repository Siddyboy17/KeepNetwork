import React, { useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';

const EarningMechanics = ({
  onBack,
  baseRate = 2.0,
  teamSize = 0,
  securityCircleCount = 0,
  boostsUsed = 0,
  balance = 0,
  streak = 0
}) => {
  const [expandedSection, setExpandedSection] = useState(null);
  const toggle = (id) => setExpandedSection(prev => prev === id ? null : id);

  const streakMilestones = [
    { day: 1, val: 3 }, { day: 5, val: 6 }, { day: 10, val: 9 }, { day: 15, val: 12 },
    { day: 20, val: 15 }, { day: 25, val: 18 }, { day: 30, val: 21 }, { day: 35, val: 24 },
    { day: 40, val: 27 }, { day: 45, val: 30 }, { day: 50, val: 33 }, { day: 55, val: 36 },
    { day: 60, val: 39 }, { day: 65, val: 42 }, { day: 70, val: 45 }, { day: 75, val: 48 },
    { day: 80, val: 51 }, { day: 85, val: 54 }, { day: 90, val: 57 }, { day: 95, val: 60 },
    { day: 100, val: 69 }
  ];

  const getStreakMultiplier = (days) => {
    const m = streakMilestones.slice().reverse().find(x => days >= x.day);
    return m ? m.val : 0;
  };

  const streakMultiplier = getStreakMultiplier(streak);
  const streakBonus = baseRate * (streakMultiplier / 100);
  const teamRate = teamSize * 0.025;
  const boostRate = boostsUsed * 0.1;
  const securityMultiplier = 1 + (securityCircleCount * 0.05);
  const baseSum = baseRate + streakBonus + teamRate + boostRate;
  const totalRate = baseSum * securityMultiplier;

  const ranks = [
    { name: 'Noob', threshold: 0, color: '#7c3aed', secondary: '#c4b5fd' },
    { name: 'Rookie', threshold: 100, color: '#db2777', secondary: '#f9a8d4' },
    { name: 'Bronze', threshold: 500, color: '#92400e', secondary: '#fcd34d' },
    { name: 'Silver', threshold: 1000, color: '#475569', secondary: '#cbd5e1' },
    { name: 'Gold', threshold: 5000, color: '#b45309', secondary: '#fde68a' },
    { name: 'Platinum', threshold: 10000, color: '#0e7490', secondary: '#a5f3fc' },
    { name: 'Diamond', threshold: 25000, color: '#1d4ed8', secondary: '#bfdbfe' },
    { name: 'Ruby', threshold: 50000, color: '#b91c1c', secondary: '#fca5a5' },
    { name: 'Sapphire', threshold: 75000, color: '#1e40af', secondary: '#93c5fd' },
    { name: 'Emerald', threshold: 100000, color: '#065f46', secondary: '#6ee7b7' },
    { name: 'Obsidian', threshold: 500000, color: '#0f172a', secondary: '#64748b' },
    { name: 'Mythic', threshold: 1000000, color: '#581c87', secondary: '#f59e0b' },
  ];
  const currentRank = ranks.slice().reverse().find(r => balance >= r.threshold) || ranks[0];
  const nextRank = ranks.find(r => r.threshold > balance);
  const progress = nextRank
    ? ((balance - currentRank.threshold) / (nextRank.threshold - currentRank.threshold)) * 100
    : 100;

  const rateBreakdown = [
    { label: 'Base Rate',        value: baseRate,                          color: '#8224bf', icon: '⚡' },
    { label: `Streak (${streak}d)`, value: streakBonus,                   color: '#f59e0b', icon: '🔥', note: `+${streakMultiplier}%` },
    { label: 'Team',             value: teamRate,                          color: '#8224bf', icon: '👥', note: `${teamSize} active` },
    { label: 'Boosts',           value: boostRate,                         color: '#a855f7', icon: '🚀', note: `${boostsUsed} used` },
    { label: 'Security',         value: baseSum * (securityMultiplier - 1),color: '#8224bf', icon: '🛡️', note: `×${securityMultiplier.toFixed(2)}` },
  ];

  const sections = [
    {
      id: 'base', icon: '⚡', iconBg: 'rgba(130,36,191,0.1)', iconBorder: 'rgba(130,36,191,0.25)',
      title: 'Base Rate', badge: `${baseRate} $KEEP/hr`, badgeColor: '#8224bf',
      content: (
        <div>
          <p style={{ color:'#64748b', fontSize:'0.82rem', lineHeight:1.65, margin:'0 0 0.9rem' }}>
            Earned just by having an active session. The foundation all other bonuses multiply on top of. It halves at each user milestone: 1K → 10K → 100K users.
          </p>
          <div style={{ background:'rgba(130,36,191,0.06)', border:'1px solid rgba(130,36,191,0.15)', borderRadius:11, padding:'11px 13px' }}>
            <p style={{ color:'#64748b', fontSize:'0.77rem', lineHeight:1.55, margin:0 }}>
              💡 Early miners always earn the most. Mine consistently before the next halving to maximise your lifetime $KEEP.
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'team', icon: '👥', iconBg: 'rgba(130,36,191,0.1)', iconBorder: 'rgba(130,36,191,0.25)',
      title: 'Team Member Rate', badge: `+${teamRate.toFixed(4)}/hr`, badgeColor: '#8224bf',
      content: (
        <div>
          <p style={{ color:'#64748b', fontSize:'0.82rem', lineHeight:1.65, margin:'0 0 0.9rem' }}>
            Each team member actively mining during your session adds +0.025 $KEEP/hr to your rate.
          </p>
          <div style={{ background:'rgba(130,36,191,0.06)', border:'1px solid rgba(130,36,191,0.15)', borderRadius:11, padding:'10px 13px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ fontSize:'0.75rem', color:'#94a3b8', fontWeight:600 }}>Formula</span>
            <span style={{ fontFamily:'JetBrains Mono,monospace', fontSize:'0.82rem', color:'#8224bf', fontWeight:700 }}>Active Members × 0.025</span>
          </div>
        </div>
      )
    },
    {
      id: 'boost', icon: '🚀', iconBg: 'rgba(168,85,247,0.1)', iconBorder: 'rgba(168,85,247,0.25)',
      title: 'Boost Rate', badge: `+${boostRate.toFixed(3)}/hr`, badgeColor: '#a855f7',
      content: (
        <div>
          <p style={{ color:'#64748b', fontSize:'0.82rem', lineHeight:1.65, margin:'0 0 0.9rem' }}>
            Watch a rewarded ad to activate a boost. Each boost adds +0.1 $KEEP/hr to your rate and gives 2 $KEEP instantly. Complete all 7 for a bonus reward.
          </p>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:7 }}>
            {[
              {label:'Per Boost', value:'+0.1/hr', color:'#8224bf'},
              {label:'Instant', value:'2 $KEEP', color:'#f59e0b'},
              {label:'Daily Limit', value:'7 boosts', color:'#a855f7'},
              {label:'Resets', value:'Every 24h', color:'#8224bf'},
            ].map((s,i) => (
              <div key={i} style={{ background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:10, padding:'9px', textAlign:'center' }}>
                <div style={{ fontSize:'0.6rem', color:'#94a3b8', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.6px', marginBottom:3 }}>{s.label}</div>
                <div style={{ fontFamily:'JetBrains Mono,monospace', fontWeight:800, color:s.color, fontSize:'0.85rem' }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      )
    },
    {
      id: 'streak', icon: '🔥', iconBg: 'rgba(245,158,11,0.1)', iconBorder: 'rgba(245,158,11,0.25)',
      title: 'Daily Streak Bonus', badge: `+${streakMultiplier}%`, badgeColor: '#f59e0b',
      content: (
        <div>
          <p style={{ color:'#64748b', fontSize:'0.82rem', lineHeight:1.65, margin:'0 0 0.9rem' }}>
            Mine every day to grow your streak. Each milestone unlocks a bigger rate bonus. Missing a day resets to 1.
          </p>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
            {streakMilestones.slice(0,-1).map((m,i) => {
              const reached = streak >= m.day;
              return (
                <div key={i} style={{ background:reached?'rgba(245,158,11,0.08)':'#f8fafc', border:reached?'1px solid rgba(245,158,11,0.3)':'1px solid #e2e8f0', borderRadius:9, padding:'7px 10px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ fontSize:'0.68rem', color:reached?'#d97706':'#94a3b8', fontWeight:600 }}>{m.day}d</span>
                  <span style={{ fontFamily:'JetBrains Mono,monospace', fontWeight:800, color:reached?'#f59e0b':'#cbd5e1', fontSize:'0.8rem' }}>+{m.val}%</span>
                </div>
              );
            })}
            <div style={{ gridColumn:'span 2', background:streak>=100?'rgba(245,158,11,0.1)':'#f8fafc', border:streak>=100?'1px solid rgba(245,158,11,0.3)':'1px solid #e2e8f0', borderRadius:9, padding:'9px 12px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ fontSize:'0.7rem', color:streak>=100?'#d97706':'#94a3b8', fontWeight:700 }}>100 Days+ 🏆</span>
              <span style={{ fontFamily:'JetBrains Mono,monospace', fontWeight:900, color:streak>=100?'#f59e0b':'#cbd5e1', fontSize:'0.92rem' }}>+69%</span>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'security', icon: '🛡️', iconBg: 'rgba(130,36,191,0.1)', iconBorder: 'rgba(130,36,191,0.25)',
      title: 'Security Circle', badge: `×${securityMultiplier.toFixed(2)}`, badgeColor: '#8224bf',
      content: (
        <div>
          <p style={{ color:'#64748b', fontSize:'0.82rem', lineHeight:1.65, margin:'0 0 0.9rem' }}>
            Add up to 5 trusted members to your Security Circle. Each adds +5% as a multiplier applied to your full rate — including all other bonuses.
          </p>
          <div style={{ background:'rgba(130,36,191,0.06)', border:'1px solid rgba(130,36,191,0.15)', borderRadius:11, padding:'10px 13px', marginBottom:'0.75rem' }}>
            <span style={{ fontFamily:'JetBrains Mono,monospace', fontSize:'0.8rem', color:'#8224bf', fontWeight:700 }}>(Base + Bonuses) × (1 + Members × 0.05)</span>
          </div>
          <div style={{ display:'flex', gap:6 }}>
            {[1,2,3,4,5].map(n => {
              const active = securityCircleCount >= n;
              return (
                <div key={n} style={{ flex:1, background:active?'rgba(130,36,191,0.08)':'#f8fafc', border:active?'1px solid rgba(130,36,191,0.3)':'1px solid #e2e8f0', borderRadius:10, padding:'8px 4px', textAlign:'center' }}>
                  <div style={{ fontSize:'0.68rem', color:active?'#8224bf':'#94a3b8', fontWeight:700 }}>+{n*5}%</div>
                  <div style={{ fontSize:'0.58rem', color:active?'rgba(130,36,191,0.55)':'#cbd5e1', marginTop:2 }}>{n}mem</div>
                </div>
              );
            })}
          </div>
        </div>
      )
    },
  ];

  return (
    <div style={{
      background: '#f8fafc',
      height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column',
      fontFamily: "'Inter',sans-serif",
      userSelect: 'none',
      WebkitUserSelect: 'none',
      touchAction: 'pan-y',
      WebkitTouchCallout: 'none',
    }}>
      <style>{`
        @keyframes totalPulse{0%,100%{box-shadow:0 0 20px rgba(130,36,191,0.12)}50%{box-shadow:0 0 36px rgba(130,36,191,0.28)}}
        @keyframes slideDown{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
        .mech-acc-btn{transition:background 0.15s;}
        .mech-acc-btn:active{transform:scale(0.99);}
      `}</style>

      {/* HEADER — matches notif-header-modern style from RankBadgesView */}
      <div style={{
        position: 'relative', flexShrink: 0, overflow: 'hidden',
        background: 'linear-gradient(135deg, #8224bf 0%, #a855f7 100%)',
        borderRadius: '0 0 30px 30px',
        paddingTop: 'max(1.25rem, calc(var(--sat) + 0.6rem))', paddingLeft: '1.5rem', paddingRight: '1.5rem', paddingBottom: '1.1rem',
        boxShadow: '0 4px 24px rgba(130,36,191,0.25)',
      }}>
        {/* Decorative orb */}
        <div style={{ position:'absolute', top:-40, right:-30, width:150, height:150, background:'radial-gradient(circle,rgba(255,255,255,0.12) 0%,transparent 70%)', pointerEvents:'none' }} />

        <div style={{ display:'flex', alignItems:'center', gap:'0.9rem', position:'relative', zIndex:1 }}>
          <button onClick={onBack} style={{ background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.2)', borderRadius:'50%', width:40, height:40, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0 }}>
            <ArrowLeft size={20} color="white" />
          </button>
          <div>
            <div style={{ fontSize:'0.6rem', fontWeight:800, color:'rgba(255,255,255,0.7)', textTransform:'uppercase', letterSpacing:'2px', marginBottom:2 }}>$KEEP Network</div>
            <h2 style={{ color:'white', fontWeight:900, fontSize:'1.05rem', margin:0, letterSpacing:'-0.3px' }}>Earning Mechanics</h2>
          </div>
        </div>
      </div>

      {/* SCROLLABLE BODY */}
      <div style={{ flex:1, overflowY:'auto', WebkitOverflowScrolling:'touch', padding:'1.1rem', paddingBottom:'2rem', touchAction:'pan-y' }}>

        {/* TOTAL RATE HERO */}
        <div style={{
          background: 'white',
          border: '1.5px solid rgba(130,36,191,0.2)',
          borderRadius: 22, padding: '1.25rem', marginBottom: '1rem',
          position: 'relative', overflow: 'hidden',
          animation: 'totalPulse 3s ease-in-out infinite',
          boxShadow: '0 4px 20px rgba(130,36,191,0.08)',
        }}>
          {/* Decorative gradient corner */}
          <div style={{ position:'absolute', top:-40, right:-30, width:130, height:130, background:'radial-gradient(circle,rgba(168,85,247,0.1) 0%,transparent 70%)', pointerEvents:'none' }} />

          <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:'0.9rem', position:'relative', zIndex:1 }}>
            <div style={{ width:7, height:7, borderRadius:'50%', background:'#8224bf', boxShadow:'0 0 8px rgba(130,36,191,0.6)' }} />
            <span style={{ fontSize:'0.62rem', fontWeight:800, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'1.5px' }}>Your Live Rate</span>
          </div>

          <div style={{ textAlign:'center', marginBottom:'1.1rem', position:'relative', zIndex:1 }}>
            <div style={{ color:'#8224bf', fontSize:'2.4rem', fontWeight:900, fontFamily:'JetBrains Mono,monospace', letterSpacing:'-1px', lineHeight:1 }}>{totalRate.toFixed(4)}</div>
            <div style={{ color:'#94a3b8', fontSize:'0.82rem', fontWeight:600, marginTop:3 }}>$KEEP / hour</div>
          </div>

          <div style={{ position:'relative', zIndex:1 }}>
            {rateBreakdown.map((row,i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:i<rateBreakdown.length-1?'1px solid #f1f5f9':'none' }}>
                <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                  <span style={{ fontSize:'0.9rem' }}>{row.icon}</span>
                  <span style={{ fontSize:'0.78rem', color:'#64748b', fontWeight:500 }}>{row.label}</span>
                  {row.note && <span style={{ fontSize:'0.6rem', background:'#f1f5f9', borderRadius:5, padding:'2px 6px', color:'#94a3b8', fontWeight:600 }}>{row.note}</span>}
                </div>
                <span style={{ fontFamily:'JetBrains Mono,monospace', fontWeight:800, color:row.color, fontSize:'0.82rem' }}>+{row.value.toFixed(4)}/hr</span>
              </div>
            ))}
            <div style={{ marginTop:9, paddingTop:9, borderTop:'1.5px solid rgba(130,36,191,0.15)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ fontSize:'0.8rem', fontWeight:800, color:'#1e293b' }}>Total Rate</span>
              <span style={{ fontFamily:'JetBrains Mono,monospace', fontWeight:900, color:'#8224bf', fontSize:'0.97rem' }}>{totalRate.toFixed(4)}/hr</span>
            </div>
          </div>
        </div>

        {/* RANK CARD */}
        <div style={{ background:'white', border:'1.5px solid #e2e8f0', borderRadius:18, padding:'1.1rem', marginBottom:'1rem', boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:'0.85rem' }}>
            <span style={{ fontSize:'0.95rem' }}>🏆</span>
            <span style={{ fontWeight:800, fontSize:'0.88rem', color:'#1e293b' }}>Rank Progress</span>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:7 }}>
            <div>
              <div style={{ fontSize:'0.62rem', color:'#94a3b8', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.8px' }}>Current Rank</div>
              <div style={{ color:currentRank.color, fontWeight:900, fontSize:'1.05rem' }}>{currentRank.name}</div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontSize:'0.62rem', color:'#94a3b8', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.8px' }}>Balance</div>
              <div style={{ color:'#1e293b', fontWeight:800, fontSize:'0.92rem', fontFamily:'JetBrains Mono,monospace' }}>{balance.toFixed(2)}</div>
            </div>
          </div>
          <div style={{ height:8, background:'#e2e8f0', borderRadius:4, overflow:'hidden' }}>
            <div style={{ height:'100%', width:`${Math.min(progress,100)}%`, background:`linear-gradient(90deg, #8224bf, #a855f7)`, borderRadius:4, transition:'width 0.6s ease', boxShadow:'0 0 8px rgba(130,36,191,0.4)' }} />
          </div>
          {nextRank && (
            <div style={{ display:'flex', justifyContent:'space-between', marginTop:6 }}>
              <span style={{ fontSize:'0.68rem', color:'#94a3b8', fontWeight:600 }}>{progress.toFixed(0)}% to {nextRank.name}</span>
              <span style={{ fontSize:'0.68rem', color:'#94a3b8', fontWeight:600 }}>{(nextRank.threshold-balance).toFixed(2)} to go</span>
            </div>
          )}
        </div>

        {/* SECTION LABEL */}
        <div style={{ fontSize:'0.6rem', color:'#94a3b8', fontWeight:800, textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:'0.65rem' }}>Rate Components</div>

        {/* ACCORDION */}
        <div style={{ display:'flex', flexDirection:'column', gap:7, marginBottom:'1.1rem' }}>
          {sections.map((sec) => {
            const open = expandedSection === sec.id;
            return (
              <div key={sec.id} style={{
                background: open ? 'white' : 'white',
                border: open ? '1.5px solid rgba(130,36,191,0.25)' : '1.5px solid #e2e8f0',
                borderRadius: 16, overflow: 'hidden',
                transition: 'border-color 0.2s',
                boxShadow: open ? '0 4px 16px rgba(130,36,191,0.08)' : '0 1px 4px rgba(0,0,0,0.04)',
              }}>
                <button className="mech-acc-btn" onClick={() => toggle(sec.id)} style={{ width:'100%', padding:'13px 14px', display:'flex', alignItems:'center', gap:11, background:'transparent', border:'none', cursor:'pointer', textAlign:'left' }}>
                  <div style={{ width:36, height:36, borderRadius:11, background:sec.iconBg, border:`1px solid ${sec.iconBorder}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.1rem', flexShrink:0 }}>{sec.icon}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ color:'#1e293b', fontWeight:700, fontSize:'0.85rem' }}>{sec.title}</div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                    <span style={{ fontFamily:'JetBrains Mono,monospace', fontWeight:800, color:sec.badgeColor, fontSize:'0.8rem' }}>{sec.badge}</span>
                    {open ? <ChevronUp size={15} color="#94a3b8" /> : <ChevronDown size={15} color="#cbd5e1" />}
                  </div>
                </button>
                {open && (
                  <div style={{ padding:'0 14px 14px', animation:'slideDown 0.2s ease' }}>
                    {sec.content}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* HALVING NOTE */}
        <div style={{ background:'#fff7ed', border:'1px solid #ffedd5', borderRadius:18, padding:'1.1rem' }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
            <span style={{ fontSize:'1rem' }}>📉</span>
            <span style={{ fontWeight:800, fontSize:'0.86rem', color:'#1e293b' }}>About Halving</span>
          </div>
          <p style={{ color:'#64748b', fontSize:'0.78rem', lineHeight:1.65, margin:0 }}>
            The base rate halves at each user milestone (1K → 10K → 100K → 1M users). Mine consistently now to lock in earnings before the next drop. Streak, team, boost, and security bonuses are all unaffected by halvings.
          </p>
        </div>

        <div style={{ height: 28 }} />
      </div>
    </div>
  );
};

export default EarningMechanics;