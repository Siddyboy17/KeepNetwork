import React, { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../supabase';
import {
  ExternalLink, Play, CheckCircle2, Gift, Users,
  Link2, Loader2, Lock, X, AlertCircle, Video, Clock
} from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { AdMob, RewardAdPluginEvents } from '@capacitor-community/admob';

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const SOCIAL = {
  x:         'https://x.com/keepnetwork_app',
  instagram: 'https://www.instagram.com/keepnetwork.app/',
};

const REWARD = {
  FOLLOW:    1,
  POST:      5,
  ADS:      10,
  INVITE_3:  5,
  INVITE_5: 10,
  INVITE_10:20,
};

const MS_24H        = 86_400_000;
const AD_COOLDOWN_S = 30;
const ADS_REQUIRED  = 3;

const DEFAULT_TASK_DATA = {
  follow_twitter_claimed:   false,
  follow_instagram_claimed: false,
  post_twitter_last:        0,
  post_instagram_last:      0,
  watch_ads_count:          0,
  watch_ads_last_reset:     0,
  watch_ads_claimed:        false,
  invite_claimed_3:         false,
  invite_claimed_5:         false,
  invite_claimed_10:        false,
};

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const isValidXPostLink = (url) => {
  try {
    const u = new URL(url);
    return (u.hostname === 'x.com' || u.hostname === 'twitter.com') &&
           /\/status\/\d+/.test(u.pathname);
  } catch { return false; }
};

const isValidIGPostLink = (url) => {
  try {
    const u = new URL(url);
    return (u.hostname === 'www.instagram.com' || u.hostname === 'instagram.com') &&
           /^\/(p|reel)\/[\w-]+/.test(u.pathname);
  } catch { return false; }
};

// ts must be a past timestamp no older than 24h.
// Without the `ts <= now` guard, FUTURE timestamps pass because
// Date.now() - futureTs is negative → always < MS_24H.
const isWithin24h = (ts) => {
  if (!ts) return false;
  const now = Date.now();
  return ts <= now && now - ts < MS_24H;
};

// ─── INLINE SVG ICONS ────────────────────────────────────────────────────────
const XIcon = ({ size = 22, color = '#000' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.748l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const IGIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="ig-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%"   stopColor="#f9ce34"/>
        <stop offset="50%"  stopColor="#ee2a7b"/>
        <stop offset="100%" stopColor="#6228d7"/>
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"
      stroke="url(#ig-gradient)" strokeWidth="2"/>
    <circle cx="12" cy="12" r="4"
      stroke="url(#ig-gradient)" strokeWidth="2"/>
    <circle cx="17.5" cy="6.5" r="1.2" fill="#ee2a7b"/>
  </svg>
);

// ─── LINK VERIFY MODAL ───────────────────────────────────────────────────────
const LinkVerifyModal = ({ platform, onClose, onSuccess }) => {
  const [link,    setLink]    = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const isX = platform === 'twitter';

  const handleVerify = async () => {
    setError('');
    const trimmed = link.trim();
    const valid = isX ? isValidXPostLink(trimmed) : isValidIGPostLink(trimmed);
    if (!valid) {
      setError(isX
        ? 'Enter a valid X post link, e.g. https://x.com/yourname/status/123…'
        : 'Enter a valid Instagram post/reel link, e.g. https://instagram.com/p/ABC…');
      return;
    }
    setLoading(true);
    await onSuccess(trimmed);
    setLoading(false);
  };

  return (
    <div style={{
      position:'fixed', inset:0, zIndex:9100,
      background:'rgba(15,10,40,0.82)', backdropFilter:'blur(6px)',
      display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem',
    }}>
      <div style={{
        background:'white', borderRadius:24, padding:'2rem 1.5rem',
        width:'100%', maxWidth:360,
        boxShadow:'0 20px 60px rgba(0,0,0,0.25)',
        position:'relative',
      }}>
        <button onClick={onClose} style={{
          position:'absolute', top:14, right:14,
          background:'none', border:'none', cursor:'pointer', color:'#94a3b8',
        }}>
          <X size={22}/>
        </button>

        <div style={{textAlign:'center', marginBottom:'1.5rem'}}>
          <div style={{
            width:56, height:56, borderRadius:16, margin:'0 auto 12px',
            background: isX ? '#000' : 'linear-gradient(135deg,#f9ce34,#ee2a7b,#6228d7)',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            {isX ? <XIcon size={26} color="white"/> : <IGIcon size={26}/>}
          </div>
          <h3 style={{fontWeight:800, fontSize:'1.05rem', color:'#1e293b', marginBottom:4}}>
            Verify Your Post
          </h3>
          <p style={{fontSize:'0.81rem', color:'#64748b', lineHeight:1.5}}>
            Post about $KEEP Network on {isX ? 'X (Twitter)' : 'Instagram'},
            then paste your post link below to verify and claim +{REWARD.POST} $KEEP.
          </p>
        </div>

        <div style={{marginBottom:14}}>
          <div style={{
            display:'flex', alignItems:'center', gap:8,
            border:`2px solid ${error ? '#ef4444' : '#e2e8f0'}`,
            borderRadius:12, padding:'10px 14px', background:'#f8fafc',
          }}>
            <Link2 size={16} color="#94a3b8"/>
            <input
              type="url" value={link}
              onChange={e => setLink(e.target.value)}
              placeholder={isX ? 'https://x.com/you/status/...' : 'https://instagram.com/p/...'}
              style={{
                border:'none', background:'transparent', flex:1,
                fontSize:'0.85rem', outline:'none', color:'#1e293b',
              }}
            />
          </div>
          {error && (
            <p style={{color:'#ef4444', fontSize:'0.74rem', marginTop:6, display:'flex', gap:4, alignItems:'flex-start'}}>
              <AlertCircle size={13} style={{flexShrink:0, marginTop:1}}/> {error}
            </p>
          )}
        </div>

        <div style={{display:'flex', gap:10}}>
          <button onClick={onClose} style={{
            flex:1, padding:'12px', borderRadius:12,
            border:'1.5px solid #e2e8f0', background:'white',
            color:'#64748b', fontWeight:600, fontSize:'0.9rem', cursor:'pointer',
          }}>Cancel</button>
          <button onClick={handleVerify} disabled={!link.trim() || loading} style={{
            flex:2, padding:'12px', borderRadius:12, border:'none',
            background: (!link.trim() || loading) ? '#e2e8f0' : 'linear-gradient(135deg,#8224bf,#d946ef)',
            color: (!link.trim() || loading) ? '#94a3b8' : 'white',
            fontWeight:700, fontSize:'0.9rem',
            cursor: (!link.trim() || loading) ? 'not-allowed' : 'pointer',
            display:'flex', alignItems:'center', justifyContent:'center', gap:6,
          }}>
            {loading && <Loader2 size={16} style={{animation:'ts-spin 1s linear infinite'}}/>}
            {loading ? 'Verifying…' : `Claim +${REWARD.POST} $KEEP`}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── TASK CARD (non-ad tasks) ─────────────────────────────────────────────────
const TaskCard = ({ icon, title, description, reward, status, onAction, actionLabel, badge }) => {
  const isDone    = status === 'done';
  const isLoading = status === 'loading';

  return (
    <div style={{
      background:'white', borderRadius:18, padding:'1rem 1.1rem',
      border:`1.5px solid ${isDone ? '#d1fae5' : '#f1f5f9'}`,
      display:'flex', alignItems:'center', gap:'0.9rem',
      boxShadow:'0 2px 8px rgba(0,0,0,0.04)',
      opacity: isDone ? 0.88 : 1,
    }}>
      <div style={{
        width:46, height:46, borderRadius:13, flexShrink:0,
        background: isDone ? '#d1fae5' : '#f3f4f6',
        display:'flex', alignItems:'center', justifyContent:'center',
      }}>
        {isDone ? <CheckCircle2 size={24} color="#10b981"/> : icon}
      </div>

      <div style={{flex:1, minWidth:0}}>
        <div style={{display:'flex', alignItems:'center', gap:6, marginBottom:2, flexWrap:'wrap'}}>
          <span style={{fontWeight:700, fontSize:'0.87rem', color:'#1e293b'}}>{title}</span>
          {badge && (
            <span style={{
              fontSize:'0.62rem', fontWeight:700, padding:'2px 7px', borderRadius:8,
              background:'#fff7ed', color:'#c2410c', border:'1px solid #ffedd5',
            }}>{badge}</span>
          )}
        </div>
        <p style={{fontSize:'0.74rem', color:'#64748b', margin:0, lineHeight:1.45}}>{description}</p>
      </div>

      <div style={{display:'flex', flexDirection:'column', alignItems:'flex-end', gap:5, flexShrink:0}}>
        <span style={{fontSize:'0.74rem', fontWeight:800, color:'#10b981'}}>+{reward} $KEEP</span>
        {isDone ? (
          <span style={{fontSize:'0.7rem', color:'#10b981', fontWeight:600}}>Claimed ✓</span>
        ) : (
          <button onClick={onAction} disabled={isLoading} style={{
            padding:'7px 13px', borderRadius:10, border:'none',
            background: isLoading ? '#e2e8f0' : 'linear-gradient(135deg,#8224bf,#d946ef)',
            color: isLoading ? '#94a3b8' : 'white',
            fontWeight:700, fontSize:'0.74rem',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            display:'flex', alignItems:'center', gap:5, whiteSpace:'nowrap',
          }}>
            {isLoading && <Loader2 size={13} style={{animation:'ts-spin 1s linear infinite'}}/>}
            {!isLoading && actionLabel}
          </button>
        )}
      </div>
    </div>
  );
};

// ─── AD TASK CARD ─────────────────────────────────────────────────────────────
const AdTaskCard = ({ adsCount, adsClaimed, adWatching, cooldown, onWatch, onClaim, claimLoading }) => {
  const pct          = Math.round((adsCount / ADS_REQUIRED) * 100);
  const allWatched   = adsCount >= ADS_REQUIRED;
  const readyToClaim = allWatched && !adsClaimed;

  return (
    <div style={{
      background: 'white', borderRadius: 18, padding: '1rem 1.1rem',
      border: `1.5px solid ${adsClaimed ? '#d1fae5' : readyToClaim ? '#c4b5fd' : '#f1f5f9'}`,
      boxShadow: readyToClaim ? '0 4px 20px rgba(130,36,191,0.13)' : '0 2px 8px rgba(0,0,0,0.04)',
      transition: 'border-color 0.3s, box-shadow 0.3s',
    }}>

      {/* Top row */}
      <div style={{display:'flex', alignItems:'center', gap:'0.9rem'}}>
        <div style={{
          width:46, height:46, borderRadius:13, flexShrink:0,
          background: adsClaimed ? '#d1fae5' : '#f3f4f6',
          display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          {adsClaimed ? <CheckCircle2 size={24} color="#10b981"/> : <Video size={22} color="#8224bf"/>}
        </div>
        <div style={{flex:1, minWidth:0}}>
          <div style={{display:'flex', alignItems:'center', gap:6, marginBottom:2, flexWrap:'wrap'}}>
            <span style={{fontWeight:700, fontSize:'0.87rem', color:'#1e293b'}}>Watch 3 Video Ads</span>
            <span style={{
              fontSize:'0.62rem', fontWeight:700, padding:'2px 7px', borderRadius:8,
              background:'#fff7ed', color:'#c2410c', border:'1px solid #ffedd5',
            }}>24hr</span>
          </div>
          <p style={{fontSize:'0.74rem', color:'#64748b', margin:0, lineHeight:1.45}}>
            Watch 3 rewarded ads to earn +{REWARD.ADS} $KEEP tokens.
          </p>
        </div>
        <span style={{fontSize:'0.74rem', fontWeight:800, color:'#10b981', flexShrink:0}}>
          +{REWARD.ADS} $KEEP
        </span>
      </div>

      {/* Progress (hidden after full claim) */}
      {!adsClaimed && (
        <div style={{marginTop:14}}>
          <div style={{display:'flex', justifyContent:'space-between', marginBottom:5}}>
            <span style={{fontSize:'0.72rem', color:'#64748b', fontWeight:600}}>
              {adsCount}/{ADS_REQUIRED} ads watched
            </span>
            <span style={{fontSize:'0.72rem', color:'#8224bf', fontWeight:700}}>{pct}%</span>
          </div>
          <div style={{height:8, background:'#f1f5f9', borderRadius:8, overflow:'hidden'}}>
            <div style={{
              height:'100%', borderRadius:8,
              width:`${pct}%`,
              background:'linear-gradient(90deg,#8224bf,#d946ef)',
              transition:'width 0.5s ease',
              boxShadow: pct > 0 ? '0 0 8px rgba(130,36,191,0.35)' : 'none',
            }}/>
          </div>

          {/* Step dots */}
          <div style={{display:'flex', justifyContent:'space-around', marginTop:10}}>
            {Array.from({length: ADS_REQUIRED}, (_, i) => (
              <div key={i} style={{display:'flex', flexDirection:'column', alignItems:'center', gap:3}}>
                <div style={{
                  width:24, height:24, borderRadius:'50%',
                  background: i < adsCount ? 'linear-gradient(135deg,#8224bf,#d946ef)' : '#f1f5f9',
                  border: i < adsCount ? 'none' : '1.5px solid #e2e8f0',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  transition:'all 0.35s ease',
                  boxShadow: i < adsCount ? '0 2px 8px rgba(130,36,191,0.3)' : 'none',
                }}>
                  {i < adsCount
                    ? <CheckCircle2 size={13} color="white"/>
                    : <span style={{fontSize:'0.62rem', color:'#94a3b8', fontWeight:700}}>{i+1}</span>}
                </div>
                <span style={{fontSize:'0.6rem', fontWeight:600, color: i < adsCount ? '#8224bf' : '#94a3b8'}}>
                  Ad {i+1}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action area */}
      <div style={{marginTop:14}}>
        {adsClaimed ? (
          <div style={{
            textAlign:'center', padding:'11px', borderRadius:12,
            background:'#f0fdf4', color:'#16a34a', fontWeight:700, fontSize:'0.84rem',
          }}>
            ✓ Reward Claimed — resets in 24 hrs
          </div>

        ) : readyToClaim ? (
          <button onClick={onClaim} disabled={claimLoading} style={{
            width:'100%', padding:'13px', borderRadius:13, border:'none',
            background: claimLoading ? '#e2e8f0' : 'linear-gradient(135deg,#8224bf,#d946ef)',
            color: claimLoading ? '#94a3b8' : 'white',
            fontWeight:800, fontSize:'0.95rem',
            cursor: claimLoading ? 'not-allowed' : 'pointer',
            display:'flex', alignItems:'center', justifyContent:'center', gap:8,
            boxShadow: claimLoading ? 'none' : '0 4px 18px rgba(130,36,191,0.38)',
            transition:'all 0.2s',
          }}>
            {claimLoading
              ? <><Loader2 size={16} style={{animation:'ts-spin 1s linear infinite'}}/> Claiming…</>
              : <><Gift size={16}/> Claim +{REWARD.ADS} $KEEP</>}
          </button>

        ) : cooldown > 0 ? (
          <div style={{
            display:'flex', alignItems:'center', justifyContent:'center', gap:8,
            padding:'11px', borderRadius:12,
            background:'#fff7ed', border:'1px solid #fed7aa',
          }}>
            <Clock size={15} color="#c2410c"/>
            <span style={{fontSize:'0.85rem', fontWeight:700, color:'#c2410c'}}>
              Next ad available in {cooldown}s
            </span>
          </div>

        ) : adWatching ? (
          <div style={{
            display:'flex', alignItems:'center', justifyContent:'center', gap:8,
            padding:'11px', borderRadius:12,
            background:'#faf5ff', border:'1px solid #e9d5ff',
          }}>
            <Loader2 size={15} color="#8224bf" style={{animation:'ts-spin 1s linear infinite'}}/>
            <span style={{fontSize:'0.85rem', fontWeight:700, color:'#8224bf'}}>Ad playing…</span>
          </div>

        ) : (
          <button onClick={onWatch} style={{
            width:'100%', padding:'11px', borderRadius:12, border:'none',
            background:'linear-gradient(135deg,#8224bf,#d946ef)',
            color:'white', fontWeight:700, fontSize:'0.87rem', cursor:'pointer',
            display:'flex', alignItems:'center', justifyContent:'center', gap:7,
            boxShadow:'0 3px 12px rgba(130,36,191,0.25)',
          }}>
            <Play size={15} fill="white"/>
            Watch Ad {adsCount + 1} of {ADS_REQUIRED}
          </button>
        )}
      </div>
    </div>
  );
};

// ─── MAIN EXPORT ─────────────────────────────────────────────────────────────
const TasksSection = ({
  userId,
  teamSize = 0,
  onBalanceUpdate,
  rewardedAdId,
  playSuccessSound,
}) => {
  const [taskData,    setTaskData]    = useState(DEFAULT_TASK_DATA);
  const [dataLoaded,  setDataLoaded]  = useState(false);
  const [actionLoad,  setActionLoad]  = useState({});
  const [verifyModal, setVerifyModal] = useState(null);
  const [toast,       setToast]       = useState(null);

  const [adWatching, setAdWatching] = useState(false);
  const [cooldown,   setCooldown]   = useState(0);
  const [claimLoad,  setClaimLoad]  = useState(false);

  const cooldownRef    = useRef(null);
  const taskDataRef    = useRef(taskData);   // always mirrors latest taskData, avoids stale closure in ad callbacks
  useEffect(() => { taskDataRef.current = taskData; }, [taskData]);
  const isNative       = Capacitor.isNativePlatform();
  // ✅ FIX: Guards appStateChange from calling loadTaskData during an ad.
  // When the AdMob ad plays, the OS backgrounds our app which fires appStateChange.
  // Without this guard, loadTaskData() re-fetches from DB while DB still has the
  // OLD watch_ads_claimed=true value → UI immediately shows task as complete
  // even though user only watched 1 ad.
  const isAdPlayingRef = useRef(false);

  // ── Load task_data from DB ────────────────────────────────────────────
  const loadTaskData = useCallback(async () => {
    if (!userId) return;
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('task_data')
        .eq('id', userId)
        .single();
      if (!error && data?.task_data) {
        const raw = { ...DEFAULT_TASK_DATA, ...data.task_data };
        const now = Date.now();

        // ✅ CRITICAL FIX: If watch_ads_last_reset is a future timestamp (corrupted),
        // ALSO reset watch_ads_count and watch_ads_claimed, AND persist to DB.
        //
        // BUG CHAIN (before fix):
        //   1. Old bug left DB with {claimed:true, last_reset: future, count:1}
        //   2. loadTaskData sanitized LOCAL state only — DB still had claimed:true
        //   3. User watches 1 ad → save_ad_progress(count=2, last_reset=now)
        //   4. Ad plays → app backgrounds → appStateChange → loadTaskData from DB
        //   5. DB now has {claimed:true, last_reset:now (valid!)} → adsClaimed=true
        //   6. UI shows "Reward Claimed" after only 1 ad
        //
        // Fix: persist the reset to DB so DB and local state are always in sync.
        if (raw.watch_ads_last_reset > now) {
          console.warn('[Tasks] Corrupted watch_ads state detected — resetting and syncing to DB');
          raw.watch_ads_last_reset = 0;
          raw.watch_ads_claimed    = false;
          raw.watch_ads_count      = 0;  // also reset count — stale count caused wrong newCount calc
          // Persist sanitization to DB (save_ad_progress with count=0 also clears claimed flag)
          supabase.rpc('save_ad_progress', { p_ad_count: 0, p_last_reset_ms: 0 })
            .catch(err => console.warn('[Tasks] Corruption reset DB sync failed:', err));
        }

        setTaskData(raw);
      }
    } catch (e) {
      console.warn('[Tasks] loadTaskData error:', e);
    } finally {
      setDataLoaded(true);
    }
  }, [userId]);

  // ── Fetch on mount + whenever userId changes ──────────────────────────
  useEffect(() => {
    setDataLoaded(false);
    loadTaskData();
  }, [loadTaskData]);

  // ── Re-fetch when app comes back to foreground (Capacitor) ────────────
  useEffect(() => {
    if (!isNative) return;
    let handle;
    CapApp.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        // ✅ FIX: Skip DB re-fetch if an ad is currently playing.
        // AdMob takes over the foreground which makes the OS fire a background event.
        // Calling loadTaskData here reads the OLD claimed=true value from DB and
        // overwrites local state with adsClaimed=true after just 1 ad.
        if (isAdPlayingRef.current) {
          console.log('[Tasks] appStateChange skipped — ad is playing');
          return;
        }
        loadTaskData();
      }
    }).then(h => { handle = h; });
    return () => { handle?.remove?.(); };
  }, [loadTaskData, isNative]);

  // ── 24h ad reset ──────────────────────────────────────────────────────

useEffect(() => {
    if (!dataLoaded) return;
    const now = Date.now();
    if (taskData.watch_ads_last_reset && now - taskData.watch_ads_last_reset >= MS_24H) {
      const reset = {
        ...taskData,
        watch_ads_count:      0,
        watch_ads_claimed:    false,
        watch_ads_last_reset: 0,
      };
      setTaskData(reset);

      (async () => {
        try {
          await supabase.rpc('save_ad_progress', { p_ad_count: 0, p_last_reset_ms: 0 });
        } catch (err) {
          console.warn('[Ad] reset save failed:', err);
        }
      })();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataLoaded]);

  // ── Cooldown ticker ───────────────────────────────────────────────────
  const startCooldown = () => {
    setCooldown(AD_COOLDOWN_S);
    clearInterval(cooldownRef.current);
    cooldownRef.current = setInterval(() => {
      setCooldown(prev => {
        if (prev <= 1) { clearInterval(cooldownRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => () => clearInterval(cooldownRef.current), []);

  // ── DB ────────────────────────────────────────────────────────────────
  // NOTE: task_data is no longer written directly by the client.
  // The server-side credit_task_reward RPC atomically updates BOTH
  // the balance AND the task_data claimed flag in one transaction.
  // This prevents calling the RPC twice to claim the same reward.

  const creditReward = async (amount, taskKey, optimisticFlagUpdates) => {
    // Server validates: task not already claimed, 24h cooldowns, daily cap (50/day).
    // It atomically credits balance AND marks the task as claimed in task_data.
    const { data: result, error } = await supabase.rpc('credit_task_reward', {
      reward_amount: amount,
      task_key:      taskKey,   // server uses this to enforce dedup
    });
    if (error) throw error;
    if (!result?.success) {
      const reason = result?.reason || 'unknown';
      if (reason === 'already_claimed') throw new Error('Task already claimed.');
      if (reason === 'cooldown_24h') throw new Error('This task resets in 24 hours.');
      if (reason === 'already_claimed_today') throw new Error('Already claimed today. Resets in 24 hours.');
      if (reason === 'not_enough_ads_watched') throw new Error('Watch all 3 ads first.');
      if (reason === 'daily_task_limit_reached') throw new Error('Daily task limit reached (50 $KEEP/day).');
      throw new Error('Could not claim reward: ' + reason);
    }
    // Optimistic local state update — server is already the source of truth
    const newTaskData = { ...taskData, ...optimisticFlagUpdates };
    setTaskData(newTaskData);
    if (onBalanceUpdate) onBalanceUpdate(result?.balance ?? null);
    if (playSuccessSound) playSuccessSound();
    showToast(`+${amount} $KEEP added to your balance! 🎉`);
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const setLoad = (key, val) => setActionLoad(p => ({ ...p, [key]: val }));

  // ── Non-ad handlers ───────────────────────────────────────────────────
  const handleFollowTwitter = async () => {
    if (taskData.follow_twitter_claimed) return;
    window.open(SOCIAL.x, '_blank', 'noopener');
    setLoad('follow_tw', true);
    try   { await creditReward(REWARD.FOLLOW, 'follow_twitter_claimed', { follow_twitter_claimed: true }); }
    catch (e) { showToast(e.message || 'Something went wrong, try again.'); }
    finally { setLoad('follow_tw', false); }
  };

  const handleFollowInstagram = async () => {
    if (taskData.follow_instagram_claimed) return;
    window.open(SOCIAL.instagram, '_blank', 'noopener');
    setLoad('follow_ig', true);
    try   { await creditReward(REWARD.FOLLOW, 'follow_instagram_claimed', { follow_instagram_claimed: true }); }
    catch (e) { showToast(e.message || 'Something went wrong, try again.'); }
    finally { setLoad('follow_ig', false); }
  };

  const handlePostVerify = async (platform, _link) => {
    const key = platform === 'twitter' ? 'post_twitter_last' : 'post_instagram_last';
    try {
      await creditReward(REWARD.POST, key, { [key]: Date.now() });
      setVerifyModal(null);
    } catch (e) { showToast(e.message || 'Something went wrong, try again.'); }
  };

  // ── Watch one ad — with retry logic ──────────────────────────────────
  //
  // KEY FIXES vs previous implementation:
  //  1. isAdPlayingRef=true blocks appStateChange from calling loadTaskData
  //     while the ad is playing (AdMob backgrounds our app during playback,
  //     which would re-fetch DB and overwrite local state with stale claimed=true).
  //  2. DB is updated BEFORE local state (with retries) so they never diverge.
  //  3. Retry on FailedToLoad up to MAX_RETRIES times (2s gap) before giving up.
  //  4. If all retries fail → proceed anyway so user is never permanently blocked.
  //  5. Reward fires in DISMISSED event — only after ad fully closes.
  //  6. Safety timeout (40s) so the UI never hangs.
  //
  const MAX_AD_RETRIES_TASK = 3;
  const AD_RETRY_DELAY_TASK = 2000;

  const handleWatchAd = async () => {
    if (adWatching || cooldown > 0 || adsClaimed || adsCount >= ADS_REQUIRED) return;
    setAdWatching(true);
    isAdPlayingRef.current = true; // ✅ Block appStateChange DB re-fetch during playback

    // ── Web simulation (non-native) ───────────────────────────────────────
    if (!isNative || !rewardedAdId) {
      await new Promise(r => setTimeout(r, 3000));
      const fresh      = taskDataRef.current;
      const newCount   = Math.min((fresh.watch_ads_count || 0) + 1, ADS_REQUIRED);
      const now        = Date.now();
      const resetStamp = (!fresh.watch_ads_last_reset || fresh.watch_ads_last_reset > now) ? now : fresh.watch_ads_last_reset;

      // ✅ FIX: Save to DB FIRST, then update local state — never diverge
      try {
        await supabase.rpc('save_ad_progress', { p_ad_count: newCount, p_last_reset_ms: resetStamp });
      } catch (err) {
        console.warn('[Ad] save_ad_progress failed (web):', err);
        showToast('⚠️ Ad progress could not be saved. Check your connection.');
        setAdWatching(false);
        isAdPlayingRef.current = false;
        return;
      }

      const updated = { ...fresh, watch_ads_count: newCount, watch_ads_last_reset: resetStamp };
      setTaskData(updated);
      setAdWatching(false);
      isAdPlayingRef.current = false;
      if (newCount < ADS_REQUIRED) {
        showToast(`✅ Ad ${newCount}/${ADS_REQUIRED} complete! Wait ${AD_COOLDOWN_S}s for the next.`);
        startCooldown();
      } else {
        showToast('🎉 All 3 ads done! Tap Claim to get your $KEEP.');
      }
      return;
    }

    // ── Native: load with retries ─────────────────────────────────────────
    let attempt       = 0;
    let rewardEarned  = false; // RewardedEvent fired
    let rewardGranted = false; // progress actually saved
    let isDone        = false;
    const handles     = [];

    const cleanup = () => {
      handles.forEach(h => { try { h?.remove(); } catch (_) {} });
      handles.length = 0;
    };

    // Grant progress (runs once, on dismiss)
    const grantProgress = async (byFallback = false) => {
      if (rewardGranted) return;
      rewardGranted = true;

      // ✅ Read from ref — NOT the closure value of `taskData`.
      // The ad plays for 15–30s. During that time, `taskData` state can be
      // updated. taskDataRef.current is always kept in sync via useEffect.
      const fresh      = taskDataRef.current;
      const newCount   = Math.min((fresh.watch_ads_count || 0) + 1, ADS_REQUIRED);
      const now        = Date.now();
      const resetStamp = (!fresh.watch_ads_last_reset || fresh.watch_ads_last_reset > now) ? now : fresh.watch_ads_last_reset;

      // ✅ CRITICAL FIX: Save to DB FIRST (with retries), THEN update local state.
      // Previously: setTaskData() ran immediately, save failed silently → DB/UI diverged.
      // On appStateChange re-fetch, DB returned stale claimed=true → task showed done.
      // Now: local state only updates after DB confirms the write.
      const MAX_SAVE_RETRIES = 3;
      let saved = false;
      for (let i = 0; i < MAX_SAVE_RETRIES; i++) {
        try {
          await supabase.rpc('save_ad_progress', { p_ad_count: newCount, p_last_reset_ms: resetStamp });
          saved = true;
          break;
        } catch (err) {
          console.warn(`[Ad] save_ad_progress attempt ${i + 1} failed:`, err);
          if (i < MAX_SAVE_RETRIES - 1) await new Promise(r => setTimeout(r, 1500));
        }
      }

      if (!saved) {
        console.error('[Ad] save_ad_progress failed after all retries — not crediting progress');
        showToast('⚠️ Ad progress could not be saved. Check your connection and try again.');
        return; // Do NOT update local state — stay in sync with DB
      }

      const updated = { ...fresh, watch_ads_count: newCount, watch_ads_last_reset: resetStamp };
      setTaskData(updated);

      if (byFallback) console.warn('[Ad] Granting progress as fallback (ad failed after retries)');

      if (newCount < ADS_REQUIRED) {
        showToast(`✅ Ad ${newCount}/${ADS_REQUIRED} complete! Wait ${AD_COOLDOWN_S}s for the next.`);
        startCooldown();
      } else {
        showToast('🎉 All 3 ads done! Tap Claim to get your $KEEP.');
      }
    };

    const finish = async (grantFallback = false) => {
      if (isDone) return;
      isDone = true;
      clearTimeout(safetyTimer);
      cleanup();
      if (grantFallback || rewardEarned) {
        await grantProgress(grantFallback && !rewardEarned);
      }
      setAdWatching(false);
      isAdPlayingRef.current = false; // ✅ Re-enable appStateChange DB re-fetch
    };

    // Safety net — never hang UI
    const safetyTimer = setTimeout(() => {
      console.warn('[Ad] Safety timeout — proceeding as fallback');
      finish(true);
    }, 40000);

    const tryLoad = async () => {
      attempt++;
      // Remove listeners from previous attempt
      cleanup();

      try {
        // DISMISSED: ad fully closed — now grant progress if reward was earned
        handles.push(await AdMob.addListener(RewardAdPluginEvents.Dismissed, async () => {
          console.log(`[Ad] Dismissed — rewardEarned=${rewardEarned}`);
          await finish(false);
        }));

        // REWARDED: user earned reward (mark only — actual grant on dismiss)
        handles.push(await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => {
          console.log('[Ad] Reward earned ✓ (will credit on close)');
          rewardEarned = true;
        }));

        // FAILED TO LOAD → retry or fallback
        handles.push(await AdMob.addListener(RewardAdPluginEvents.FailedToLoad, async (err) => {
          console.warn(`[Ad] FailedToLoad attempt ${attempt}:`, err?.message || err);
          cleanup();
          if (attempt < MAX_AD_RETRIES_TASK && !isDone) {
            console.log(`[Ad] Retrying in ${AD_RETRY_DELAY_TASK}ms... (${attempt}/${MAX_AD_RETRIES_TASK})`);
            await new Promise(r => setTimeout(r, AD_RETRY_DELAY_TASK));
            if (!isDone) tryLoad();
          } else {
            console.warn('[Ad] All retries exhausted — granting fallback');
            await finish(true);
          }
        }));

        // FAILED TO SHOW → fallback
        handles.push(await AdMob.addListener(RewardAdPluginEvents.FailedToShow, async (err) => {
          console.warn('[Ad] FailedToShow:', err?.message || err);
          await finish(true);
        }));

        // LOADED: ad ready, show it
        handles.push(await AdMob.addListener(RewardAdPluginEvents.Loaded, async () => {
          console.log(`[Ad] Loaded ✓ (attempt ${attempt})`);
          try {
            await AdMob.showRewardVideoAd();
          } catch (e) {
            console.warn('[Ad] showRewardVideoAd error:', e);
            await finish(true);
          }
        }));

        console.log(`[Ad] Preparing rewarded ad (attempt ${attempt})...`);
        await AdMob.prepareRewardVideoAd({ adId: rewardedAdId, isTesting: false });

      } catch (err) {
        console.warn(`[Ad] Setup error (attempt ${attempt}):`, err);
        cleanup();
        if (attempt < MAX_AD_RETRIES_TASK && !isDone) {
          await new Promise(r => setTimeout(r, AD_RETRY_DELAY_TASK));
          if (!isDone) tryLoad();
        } else {
          await finish(true);
        }
      }
    };

    await tryLoad();
  };

  // ── Claim reward ──────────────────────────────────────────────────────
  const handleClaimAdReward = async () => {
    if (claimLoad) return;
    setClaimLoad(true);
    try {
      // Server validates 3 ads were actually watched (from task_data in DB)
      await creditReward(REWARD.ADS, 'watch_ads_claimed', {
        watch_ads_claimed:    true,
        watch_ads_last_reset: Date.now(),
        watch_ads_count:      0,
      });
      // ✅ Re-fetch from DB after successful claim to guarantee local state
      // exactly mirrors DB (RPC writes fresh timestamp; local optimistic update
      // used Date.now() which could differ by a few ms — not critical but good hygiene).
      await loadTaskData();
    } catch (e) {
      showToast(e?.message || 'Claim failed. Please try again.');
    } finally {
      setClaimLoad(false);
    }
  };

  const handleInviteClaim = async (m) => {
    if (teamSize < m.required || taskData[m.key]) return;
    setLoad(m.key, true);
    try   { await creditReward(m.reward, m.key, { [m.key]: true }); }
    catch (e) { showToast(e.message || 'Something went wrong, try again.'); }
    finally { setLoad(m.key, false); }
  };

  // ── Derived ───────────────────────────────────────────────────────────
  const postTwDone = isWithin24h(taskData.post_twitter_last);
  const postIGDone = isWithin24h(taskData.post_instagram_last);
  const adsCount   = taskData.watch_ads_count || 0;
  const adsClaimed = taskData.watch_ads_claimed && isWithin24h(taskData.watch_ads_last_reset);

  const MILESTONES = [
    { key:'invite_claimed_3',  required:3,  reward:REWARD.INVITE_3,  label:'3 Invites'  },
    { key:'invite_claimed_5',  required:5,  reward:REWARD.INVITE_5,  label:'5 Invites'  },
    { key:'invite_claimed_10', required:10, reward:REWARD.INVITE_10, label:'10 Invites' },
  ];

  if (!dataLoaded) {
    return (
      <div style={{padding:'1.5rem', textAlign:'center'}}>
        <Loader2 size={22} color="#8224bf" style={{animation:'ts-spin 1s linear infinite'}}/>
      </div>
    );
  }

  return (
    <div style={{padding:'0 1.2rem 1.5rem'}}>
      <style>{`
        @keyframes ts-spin  { to { transform:rotate(360deg); } }
        @keyframes ts-toast {
          0%   { opacity:0; transform:translateX(-50%) translateY(12px) scale(0.93); }
          100% { opacity:1; transform:translateX(-50%) translateY(0) scale(1); }
        }
      `}</style>

      {/* Header */}
      <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:'1rem'}}>
        <div style={{
          width:32, height:32, borderRadius:9,
          background:'linear-gradient(135deg,#8224bf,#d946ef)',
          display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          <Gift size={17} color="white"/>
        </div>
        <h3 style={{fontWeight:800, fontSize:'1rem', color:'#1e293b', margin:0}}>Earn $KEEP Tasks</h3>
        <span style={{
          marginLeft:'auto', fontSize:'0.7rem', fontWeight:700,
          background:'#fff7ed', color:'#c2410c',
          border:'1px solid #ffedd5', padding:'3px 8px', borderRadius:8,
        }}>24hr Reset*</span>
      </div>

      <div style={{display:'flex', flexDirection:'column', gap:'0.75rem'}}>

        {/* ① Follow X */}
        <TaskCard
          icon={<XIcon size={22}/>}
          title="Follow on X (Twitter)"
          description="Follow @keepnetwork_app on X to stay updated on $KEEP."
          reward={REWARD.FOLLOW} badge="One-time"
          status={taskData.follow_twitter_claimed ? 'done' : actionLoad.follow_tw ? 'loading' : 'idle'}
          actionLabel="Follow & Claim"
          onAction={handleFollowTwitter}
        />

        {/* ② Follow Instagram */}
        <TaskCard
          icon={<IGIcon size={22}/>}
          title="Follow on Instagram"
          description="Follow @keepnetwork_app on Instagram."
          reward={REWARD.FOLLOW} badge="One-time"
          status={taskData.follow_instagram_claimed ? 'done' : actionLoad.follow_ig ? 'loading' : 'idle'}
          actionLabel="Follow & Claim"
          onAction={handleFollowInstagram}
        />

        {/* ③ Post on X */}
        <TaskCard
          icon={<XIcon size={22}/>}
          title="Post about $KEEP on X"
          description="Share a post about $KEEP Network on X, paste your link to verify and earn."
          reward={REWARD.POST} badge="24hr"
          status={postTwDone ? 'done' : 'idle'}
          actionLabel={<><ExternalLink size={13}/> Post & Verify</>}
          onAction={() => setVerifyModal('twitter')}
        />

        {/* ④ Post on Instagram */}
        <TaskCard
          icon={<IGIcon size={22}/>}
          title="Post about $KEEP on Instagram"
          description="Share a post or reel about $KEEP Network on Instagram, paste your link to verify."
          reward={REWARD.POST} badge="24hr"
          status={postIGDone ? 'done' : 'idle'}
          actionLabel={<><ExternalLink size={13}/> Post & Verify</>}
          onAction={() => setVerifyModal('instagram')}
        />

        {/* ⑤ Watch 3 Ads */}
        <AdTaskCard
          adsCount={adsCount}
          adsClaimed={adsClaimed}
          adWatching={adWatching}
          cooldown={cooldown}
          onWatch={handleWatchAd}
          onClaim={handleClaimAdReward}
          claimLoading={claimLoad}
        />

        {/* ⑥ Invite Milestones */}
        <div style={{
          background:'white', borderRadius:18, padding:'1rem 1.1rem',
          border:'1.5px solid #f1f5f9', boxShadow:'0 2px 8px rgba(0,0,0,0.04)',
        }}>
          <div style={{display:'flex', alignItems:'center', gap:10, marginBottom:'0.85rem'}}>
            <div style={{
              width:36, height:36, borderRadius:10, background:'#ede9fe',
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <Users size={20} color="#7c3aed"/>
            </div>
            <div>
              <span style={{fontWeight:700, fontSize:'0.87rem', color:'#1e293b', display:'block'}}>
                Invite Milestones
              </span>
              <span style={{fontSize:'0.71rem', color:'#64748b'}}>
                You have invited {teamSize} member{teamSize !== 1 ? 's' : ''}
              </span>
            </div>
            <span style={{
              marginLeft:'auto', fontSize:'0.65rem', fontWeight:700,
              padding:'2px 7px', borderRadius:8,
              background:'#faf5ff', color:'#7e22ce', border:'1px solid #e9d5ff',
            }}>Permanent</span>
          </div>

          <div style={{display:'flex', flexDirection:'column', gap:'0.5rem'}}>
            {MILESTONES.map(m => {
              const claimed  = taskData[m.key];
              const unlocked = teamSize >= m.required;
              const isLd     = actionLoad[m.key];
              return (
                <div key={m.key} style={{
                  display:'flex', alignItems:'center',
                  background: claimed ? '#f0fdf4' : unlocked ? '#faf5ff' : '#f8fafc',
                  border:`1px solid ${claimed ? '#bbf7d0' : unlocked ? '#e9d5ff' : '#f1f5f9'}`,
                  borderRadius:12, padding:'10px 12px', gap:10, transition:'all 0.2s',
                }}>
                  <div style={{
                    width:30, height:30, borderRadius:8, flexShrink:0,
                    background: claimed ? '#d1fae5' : unlocked ? '#ede9fe' : '#f1f5f9',
                    display:'flex', alignItems:'center', justifyContent:'center',
                  }}>
                    {claimed
                      ? <CheckCircle2 size={17} color="#10b981"/>
                      : unlocked ? <Gift size={17} color="#7c3aed"/>
                      : <Lock size={15} color="#cbd5e1"/>}
                  </div>
                  <div style={{flex:1}}>
                    <span style={{
                      fontWeight:700, fontSize:'0.82rem', display:'block',
                      color: claimed ? '#166534' : unlocked ? '#4c1d95' : '#94a3b8',
                    }}>{m.label}</span>
                    <span style={{fontSize:'0.7rem', color:'#94a3b8'}}>
                      {claimed ? 'Reward collected!'
                        : unlocked ? 'Ready to claim!'
                        : `${m.required - teamSize} more invite${m.required - teamSize !== 1 ? 's' : ''} needed`}
                    </span>
                  </div>
                  <span style={{fontSize:'0.78rem', fontWeight:800, color:'#10b981', flexShrink:0}}>
                    +{m.reward} $KEEP
                  </span>
                  {!claimed && unlocked && (
                    <button onClick={() => handleInviteClaim(m)} disabled={isLd} style={{
                      padding:'7px 13px', borderRadius:9, border:'none',
                      background: isLd ? '#e2e8f0' : 'linear-gradient(135deg,#8224bf,#d946ef)',
                      color: isLd ? '#94a3b8' : 'white',
                      fontWeight:700, fontSize:'0.74rem',
                      cursor: isLd ? 'not-allowed' : 'pointer',
                      display:'flex', alignItems:'center', gap:4, flexShrink:0,
                    }}>
                      {isLd
                        ? <Loader2 size={13} style={{animation:'ts-spin 1s linear infinite'}}/>
                        : 'Claim'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <p style={{fontSize:'0.7rem', color:'#94a3b8', textAlign:'center', margin:'0.2rem 0 0'}}>
          * Post &amp; Ad tasks reset every 24 hours. Follow &amp; Invite tasks are permanent.
        </p>
      </div>

      {verifyModal && (
        <LinkVerifyModal
          platform={verifyModal}
          onClose={() => setVerifyModal(null)}
          onSuccess={(link) => handlePostVerify(verifyModal, link)}
        />
      )}

      {toast && (
        <div style={{
          position:'fixed', bottom:90, left:'50%',
          transform:'translateX(-50%)',
          background:'#1e293b', color:'white', borderRadius:30,
          padding:'12px 22px', fontSize:'0.84rem', fontWeight:600,
          zIndex:9999, whiteSpace:'nowrap',
          boxShadow:'0 8px 30px rgba(0,0,0,0.25)',
          animation:'ts-toast 0.3s ease both',
        }}>
          {toast}
        </div>
      )}
    </div>
  );
};

export default TasksSection;