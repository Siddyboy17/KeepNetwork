import React from 'react';

const StreakContent = () => {
  // Data derived from the screenshots provided
  const milestones = [
    { label: "1 Day", val: "+3%" },
    { label: "5 Days", val: "+6%" },
    { label: "10 Days", val: "+9%" },
    { label: "15 Days", val: "+12%" },
    { label: "20 Days", val: "+15%" },
    { label: "25 Days", val: "+18%" },
    { label: "30 Days", val: "+21%" },
    { label: "35 Days", val: "+24%" },
    { label: "40 Days", val: "+27%" },
    { label: "45 Days", val: "+30%" },
    { label: "50 Days", val: "+33%" },
    { label: "55 Days", val: "+36%" },
    { label: "60 Days", val: "+39%" },
    { label: "65 Days", val: "+42%" },
    { label: "70 Days", val: "+45%" },
    { label: "75 Days", val: "+48%" },
    { label: "80 Days", val: "+51%" },
    { label: "85 Days", val: "+54%" },
    { label: "90 Days", val: "+57%" },
    { label: "95 Days", val: "+60%" },
  ];

  return (
    <div style={{ padding: '0 0.5rem' }}>
      <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: '1.5', marginBottom: '1rem' }}>
        Daily Streaks reward you for staying consistent on the Network App. The longer your streak, the greater your rewards.
      </p>
      
      <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: '1.5', marginBottom: '1rem' }}>
        Your daily streak multiplier boosts the total amount you earn during a mining session. For example, if your multiplier is 10% and you earn 100, you'll receive an extra 10 at the end of the session.
      </p>

      <div style={{ 
        background: '#fff7ed', 
        border: '1px solid #ffedd5', 
        borderRadius: '16px', 
        padding: '16px' 
      }}>
        <h4 style={{ color: '#c2410c', fontSize: '0.9rem', marginBottom: '12px', fontWeight: '700' }}>
          Milestones & Bonuses
        </h4>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {milestones.map((m, i) => (
            <div key={i} style={{ 
              background: 'white', 
              padding: '10px', 
              borderRadius: '8px', 
              textAlign: 'center',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '2px' }}>{m.label}</div>
              <div style={{ fontSize: '0.95rem', fontWeight: '800', color: '#ea580c' }}>{m.val}</div>
            </div>
          ))}
          {/* The 100 Days+ entry spans both columns */}
          <div style={{ 
            gridColumn: 'span 2', 
            background: 'white', 
            padding: '10px', 
            borderRadius: '8px', 
            textAlign: 'center',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            marginTop: '4px'
          }}>
             <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '2px' }}>100 Days+</div>
             <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#ea580c' }}>+69%</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreakContent;