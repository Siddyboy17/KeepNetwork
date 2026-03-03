import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabase';
import HalvingChart from './HalvingChart';
import EarningMechanics from './EarningMechanics';
import {
  Home, Users, BarChart2, Settings, HelpCircle, Bell, Zap,
  X, TrendingDown, Info, Loader2, Calendar, User,
  ChevronRight, ShieldCheck, LogOut, Clock, ArrowLeft, ExternalLink,
  Globe, Mail, Volume2, FileText, Lock, Trash2, Check, Send, Trophy, Crown,
  Copy, Share2, UserPlus, AlertCircle, CheckCircle2, Leaf, Award, MessageSquare,
} from 'lucide-react';
import TRANSLATIONS from './Translations';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';
// PushNotifications removed — not using Firebase
import { AdMob, InterstitialAdPluginEvents, RewardAdPluginEvents, RewardInterstitialAdPluginEvents } from '@capacitor-community/admob';
import { NativeSettings, AndroidSettings, IOSSettings } from 'capacitor-native-settings';
import RankBadgesView from './RankBadgesView';
import TasksSection from './TasksSection';
import { Instagram } from 'lucide-react';


const SOCIAL_LINKS = {
  x: "https://x.com/keepnetwork_app",
  instagram: "https://www.instagram.com/keepnetwork_app/"
};




// --- AD WATCHING MODAL (For simulation on web) ---
const AdWatchingModal = ({ onClose, type }) => (
  <div className="modal-overlay fade-in">
    <div className="modal-card" style={{ textAlign: 'center', maxWidth: '300px' }}>
      <X size={24} color="#94a3b8" style={{ position: 'absolute', top: '10px', right: '10px', cursor: 'pointer' }} onClick={onClose} />
      <Zap size={48} color="#fbbf24" style={{ marginBottom: '1rem' }} />
      <h2 style={{ color: '#1e293b', marginBottom: '0.5rem' }}>Watching {type}</h2>
      <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Please wait ...</p>
      <Loader2 size={32} className="ad-spinner" color="#8224bf" style={{ margin: '1rem auto', animationDuration: '1s' }} />
    </div>
  </div>
);

// --- MODERN ALERT MODAL (replaces all browser alert() calls) ---
const AlertModal = ({ message, onClose }) => {
  if (!message) return null;
  const isSuccess = /success|updated|saved|enabled|sent|copied|done|complete/i.test(message);
  const isError = /fail|error|wrong|invalid|not|cannot|could not/i.test(message);
  return (
    <div className="modal-overlay fade-in" style={{ zIndex: 10000 }} onClick={onClose}>
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'white', borderRadius: 24, padding: '2rem 1.75rem',
          maxWidth: 320, width: '90%', textAlign: 'center',
          boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
          animation: 'successPop 0.3s cubic-bezier(.34,1.56,.64,1) both',
        }}
      >
        <div style={{
          width: 64, height: 64, borderRadius: '50%', margin: '0 auto 1rem',
          background: isSuccess ? 'linear-gradient(135deg,#8224bf,#d946ef)'
            : isError ? 'linear-gradient(135deg,#ef4444,#f87171)'
              : 'linear-gradient(135deg,#8224bf,#d946ef)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: isSuccess ? '0 8px 24px rgba(130,36,191,0.35)'
            : isError ? '0 8px 24px rgba(239,68,68,0.35)'
              : '0 8px 24px rgba(130,36,191,0.35)',
        }}>
          {isSuccess ? <CheckCircle2 size={30} color="white" />
            : isError ? <AlertCircle size={30} color="white" />
              : <Info size={30} color="white" />}
        </div>
        <p style={{ color: '#1e293b', fontWeight: 600, fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
          {message}
        </p>
        <button
          onClick={onClose}
          style={{
            width: '100%', padding: '13px', borderRadius: 14, border: 'none',
            background: isSuccess ? 'linear-gradient(135deg,#8224bf,#d946ef)'
              : isError ? 'linear-gradient(135deg,#ef4444,#f87171)'
                : 'linear-gradient(135deg,#8224bf,#d946ef)',
            color: 'white', fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer',
          }}
        >
          OK
        </button>
      </div>
    </div>
  );
};

// --- MINING COMPLETION POPUP (Updated: Removed "View Stats" Button) ---
const MiningCompletePopup = ({ onClose, earned, streak, t }) => (
  <div className="modal-overlay fade-in">
    <div className="modal-card" style={{ textAlign: 'center' }}>
      <button className="modal-close-btn" onClick={onClose}><X size={24} /></button>
      <CheckCircle2 size={64} color="#8224bf" style={{ marginBottom: '1rem' }} />
      <h2 className="modal-title">{t('mining_complete')}</h2>
      <p className="modal-text" style={{ fontSize: '1rem', marginBottom: '1rem' }}>
        {t('earned')} <strong>{earned.toFixed(4)} {t('$KEEP')}</strong> {t('in_last_session')}
      </p>
      {streak > 0 && (
        <p className="modal-text">
          {t('streak_updated')}: <strong>{streak}</strong>
        </p>
      )}
      {/* Removed "View Stats" button; now just the X close */}
    </div>
  </div>
);

// --- PROFILE AD LOADING OVERLAY ---
// Shown while the interstitial ad is loading after profile save
const ProfileAdLoadingOverlay = () => (
  <div style={{
    position: 'fixed', inset: 0, zIndex: 9998,
    background: 'rgba(15, 10, 40, 0.92)',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
  }} className="fade-in">
    <style>{`
      @keyframes adLoadPulse {
        0%, 100% { transform: scale(0.95); opacity: 0.7; }
        50% { transform: scale(1.05); opacity: 1; }
      }
      @keyframes adLoadRing {
        to { transform: rotate(360deg); }
      }
    `}</style>
    <div style={{ position: 'relative', width: 80, height: 80, marginBottom: 24 }}>
      {/* Spinning ring */}
      <div style={{
        position: 'absolute', inset: -8,
        border: '3px solid transparent',
        borderTopColor: '#d946ef',
        borderRightColor: '#8224bf',
        borderRadius: '50%',
        animation: 'adLoadRing 1s linear infinite',
      }} />
      {/* Icon center */}
      <div style={{
        width: 80, height: 80, borderRadius: '50%',
        background: 'linear-gradient(135deg, #2d0a5e, #1a0533)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'adLoadPulse 1.5s ease-in-out infinite',
        boxShadow: '0 0 30px rgba(130, 36, 191, 0.5)',
      }}>
        <User size={32} color="white" />
      </div>
    </div>
    <h3 style={{ color: 'white', fontWeight: 800, fontSize: '1.1rem', marginBottom: 6 }}>
      Saving Profile...
    </h3>
    <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem', textAlign: 'center', maxWidth: 200 }}>
      Please wait a moment
    </p>
  </div>
);

// --- PROFILE SUCCESS MODAL ---
const ProfileSuccessModal = ({ onClose, type = 'profile', t }) => {
  const configs = {
    profile: {
      icon: '✨',
      title: 'Profile Updated!',
      subtitle: 'Your profile has been saved successfully.',
      color: '#8224bf',
      gradient: 'linear-gradient(135deg, #8224bf, #d946ef)',
    },
    email: {
      icon: '📧',
      title: 'Email Updated!',
      subtitle: 'Check your inbox to confirm the new email address.',
      color: '#3b82f6',
      gradient: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
    },
    password: {
      icon: '🔐',
      title: 'Password Changed!',
      subtitle: 'Your password has been updated successfully.',
      color: '#7210b9',
      gradient: 'linear-gradient(135deg, #7210b9, #d946ef)',
    },
  };
  const cfg = configs[type] || configs.profile;

  return (
    <div className="modal-overlay fade-in" style={{ zIndex: 9999 }}>
      <style>{`
        @keyframes successPop {
          0% { transform: scale(0.7); opacity: 0; }
          70% { transform: scale(1.08); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes checkDraw {
          0% { transform: scale(0) rotate(-20deg); opacity: 0; }
          60% { transform: scale(1.2) rotate(5deg); }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
      `}</style>
      <div style={{
        background: 'white',
        borderRadius: 28,
        padding: '2.5rem 2rem',
        maxWidth: 320,
        width: '90%',
        textAlign: 'center',
        animation: 'successPop 0.45s cubic-bezier(0.34,1.56,0.64,1) forwards',
        boxShadow: `0 20px 60px ${cfg.color}33`,
        position: 'relative',
      }}>
        {/* Top gradient accent bar */}
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0,
          height: 5, background: cfg.gradient, borderRadius: '28px 28px 0 0',
        }} />

        {/* Icon circle */}
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: cfg.gradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          boxShadow: `0 12px 30px ${cfg.color}44`,
          fontSize: '2.2rem',
          animation: 'checkDraw 0.5s 0.15s cubic-bezier(0.34,1.56,0.64,1) both',
        }}>
          {cfg.icon}
        </div>

        <h2 style={{
          color: '#1e293b', fontWeight: 900, fontSize: '1.35rem',
          marginBottom: 8, letterSpacing: '-0.3px',
        }}>
          {cfg.title}
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: 28 }}>
          {cfg.subtitle}
        </p>

        <button
          onClick={onClose}
          style={{
            width: '100%', padding: '14px',
            background: cfg.gradient,
            border: 'none', borderRadius: 16,
            color: 'white', fontWeight: 800, fontSize: '1rem',
            cursor: 'pointer',
            boxShadow: `0 6px 20px ${cfg.color}44`,
            letterSpacing: '0.3px',
          }}
        >
          Continue
        </button>
      </div>
    </div>
  );
};

// --- EMAIL VERIFICATION MODAL ---
const EmailVerificationModal = ({ onClose, t, playSuccessSound, onAlert }) => (
  <div className="modal-overlay fade-in">
    <div className="modal-card" style={{ textAlign: 'center', maxWidth: '320px' }}>
      <button className="modal-close-btn" onClick={onClose}><X size={24} /></button>
      <Mail size={64} color="#3b82f6" style={{ marginBottom: '1rem' }} />
      <h2 className="modal-title">{t('verify_email_title') || 'Verify Your Email'}</h2>
      <p className="modal-text">
        {t('verify_email_desc') || 'Please check your email and click the verification link to activate your account. You cannot access full features until verified.'}
      </p>
      <div style={{ marginTop: '1rem' }}>
        <button
          onClick={async () => {
            const { data: { user: resendUser } } = await supabase.auth.getUser();
            const { error } = await supabase.auth.resend({
              type: 'signup',
              email: resendUser?.email,
            });
            if (!error) playSuccessSound();
            onAlert?.(error ? '❌ Failed to resend. Please try again.' : '✅ Verification email resent!');
          }}
          style={{
            padding: '12px 24px', background: '#3b82f6', border: 'none', borderRadius: '12px', color: 'white', fontWeight: '600'
          }}
        >
          Resend Email
        </button>
      </div>
    </div>
  </div>
);

// --- SETTINGS CONFIRMATION MODAL (New: For Notification Permissions) ---
const SettingsConfirmModal = ({ onClose, message, onConfirm }) => (
  <div className="modal-overlay fade-in">
    <div className="modal-card" style={{ textAlign: 'center', maxWidth: '320px' }}>
      <button className="modal-close-btn" onClick={onClose}><X size={24} /></button>
      <Bell size={48} color="#f59e0b" style={{ marginBottom: '1rem' }} />
      <h2 className="modal-title">Enable Notifications?</h2>
      <p className="modal-text">{message}</p>
      <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '1.5rem' }}>
        <button
          onClick={onClose}
          style={{ padding: '12px 24px', background: '#f1f5f9', border: 'none', borderRadius: '12px', color: '#64748b', fontWeight: '600' }}
        >
          Later
        </button>
        <button
          onClick={onConfirm}
          style={{ padding: '12px 24px', background: 'linear-gradient(135deg,#8224bf,#d946ef)', border: 'none', borderRadius: '12px', color: 'white', fontWeight: '700' }}
        >
          Open Settings
        </button>
      </div>
    </div>
  </div>
);

// --- MEMOIZED NOTIFICATIONS VIEW (To Prevent Unnecessary Re-renders) ---
const NotificationsView = React.memo(({ notifications, loadingNotifications, onMarkAsRead, onBack, t }) => {
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="notifications-view-container fade-in">
      {/* MODERN HEADER */}
      <div className="notif-header-modern">
        <button className="back-btn-glass" onClick={onBack}>
          <ArrowLeft size={24} />
        </button>

        <div className="header-title-stack">
          <h2 className="header-main-title">{t('alert_center') || 'Alert Center'}</h2>
          <p className="header-sub-title">{unreadCount} {t('unread_messages') || 'unread messages'}</p>
        </div>

        {/* The requested Bell icon with the Red Badge */}
        <div className="header-bell-wrapper">
          <Bell size={26} color="white" />
          {unreadCount > 0 && <span className="red-badge-pulse">{unreadCount}</span>}
        </div>
      </div>

      <div className="notif-content-area">
        {loadingNotifications ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <Loader2 className="ad-spinner" size={24} />
          </div>
        ) : notifications.length === 0 ? (
          <div className="notif-empty-state">
            <Bell size={40} opacity={0.2} />
            <p>{t('no_notifications_yet') || 'No notifications yet.'}</p>
          </div>
        ) : (
          <div className="notif-list-animated">
            {notifications.map((notif, index) => {
              const Icon = notif.type === 'rank' ? Trophy : Users;
              return (
                <div
                  key={notif.id}
                  className={`notif-card-modern ${!notif.read ? 'unread' : ''}`}
                  style={{ animationDelay: `${index * 0.05}s` }} // Staggered entry animation
                  onClick={() => onMarkAsRead(notif.id)}
                >
                  <div className={`notif-icon-box ${notif.type}`}>
                    <Icon size={20} />
                  </div>

                  <div className="notif-body">
                    <div className="notif-title-row">
                      <span className="notif-subject">{notif.title}</span>
                      <span className="notif-time">
                        {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="notif-message">{notif.message}</p>
                  </div>
                  {!notif.read && <div className="unread-dot-indicator"></div>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});


// ─── NOTIFICATION PERMISSION MODAL ────────────────────────────────────────────
const NotificationPermissionModal = ({ onAllow, onDismiss }) => (
  <div className="modal-overlay fade-in" style={{ zIndex: 10001 }}>
    <div
      style={{
        background: 'white', borderRadius: 28, padding: '2.5rem 2rem 2rem',
        maxWidth: 340, width: '90%', textAlign: 'center',
        boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
        animation: 'successPop 0.35s cubic-bezier(.34,1.56,.64,1) both',
      }}
    >
      <div style={{
        width: 80, height: 80, borderRadius: '50%', margin: '0 auto 1.25rem',
        background: 'linear-gradient(135deg, #8224bf, #d946ef)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 10px 30px rgba(130,36,191,0.35)',
      }}>
        <span style={{ fontSize: '2.2rem' }}>🔔</span>
      </div>
      <h2 style={{ fontWeight: 900, fontSize: '1.2rem', color: '#1e293b', marginBottom: '0.5rem' }}>
        Stay on Your Streak! 🔥
      </h2>
      <p style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.6, marginBottom: '1.5rem' }}>
        Enable notifications so we can remind you when your mining session ends and when your next session is ready — so you never miss a day.
      </p>
      {[
        { icon: '⏱️', text: 'Alert when 24-hr session ends' },
        { icon: '🔔', text: 'Reminder if you haven\'t started yet' },
        { icon: '🔥', text: 'Protect your daily streak' },
      ].map((f, i) => (
        <div key={i} style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: '#f8f4ff', borderRadius: 12, padding: '10px 14px',
          marginBottom: 8, textAlign: 'left',
        }}>
          <span style={{ fontSize: '1.3rem' }}>{f.icon}</span>
          <span style={{ fontSize: '0.82rem', color: '#475569', fontWeight: 600 }}>{f.text}</span>
        </div>
      ))}
      <button
        onClick={onAllow}
        style={{
          width: '100%', padding: '14px', borderRadius: 16, border: 'none',
          background: 'linear-gradient(135deg, #8224bf, #d946ef)',
          color: 'white', fontWeight: 800, fontSize: '1rem', cursor: 'pointer',
          marginTop: '1.25rem', boxShadow: '0 8px 24px rgba(130,36,191,0.3)',
        }}
      >
        Allow Notifications
      </button>
      <button
        onClick={onDismiss}
        style={{
          width: '100%', padding: '12px', borderRadius: 16, border: 'none',
          background: 'transparent', color: '#94a3b8',
          fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer', marginTop: 8,
        }}
      >
        Not Now
      </button>
    </div>
  </div>
);
// ──────────────────────────────────────────────────────────────────────────────
export default function MiningPage({ session }) {

  const [showConfirmSettings, setShowConfirmSettings] = useState(false);
  const [showNotifPermModal, setShowNotifPermModal] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  // --- State Initialization (Added: last_completed_time, notifications, isEmailVerified) ---
  const [data, setData] = useState({
    balance: 0.00,
    mining_end_time: 0,
    last_completed_time: 0,  // New: Tracks when last session COMPLETED for streak calc
    streak: 0,
    mining_rate: 2.0000,   // Post-halving default; overwritten on load
    team_size: 0,
    last_mine_time: 0,
    username: 'Miner',
    avatar_id: 1,
    boosts_used: 0,
    referred_by: null,
    security_circle: [],
    notifications_enabled: true,  // New: For email toggle
    sounds_enabled: true,
    has_sent_welcome: false,  // New: For initial welcome message
    has_sent_initial_rank: false  // New: For initial rank message
  });

  // New: Last Notified Balance for Reliable Rank Detection
  const [lastNotifiedBalance, setLastNotifiedBalance] = useState(0);

  const [liveBalance, setLiveBalance] = useState(0.0000);
  const [timeLeft, setTimeLeft] = useState('00:00:00');
  const [progressPercent, setProgressPercent] = useState(0);
  const [isMining, setIsMining] = useState(false);

  // Halving — all values fetched from Supabase app_config (persist across restarts)
  const [halvingTarget, setHalvingTarget] = useState(null);      // Unix ms deadline
  const [halvingApplied, setHalvingApplied] = useState(false);   // true = halving happened
  const [halvingNewRate, setHalvingNewRate] = useState(2.0);     // rate after halving
  const [halvingCountdown, setHalvingCountdown] = useState({ hours: '00', minutes: '00', seconds: '00', expired: false });

  // Boost State
  const [boostCooldown, setBoostCooldown] = useState(0);
  const MAX_BOOSTS = 7

  // New: Settings Toggles State (Loaded from profile)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundsEnabledState, setSoundsEnabledState] = useState(true);  // Local state for UI

  // New: Email Verification State
  const [showEmailVerifyModal, setShowEmailVerifyModal] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(true);

  // Ad Watching State
  // isWatchingAd = web-only simulation modal (never shown on native when real ad plays)
  // isAdLoading  = brief native-only "Loading Ad..." spinner while SDK prepares the ad
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [isAdLoading, setIsAdLoading] = useState(false);

  // ── Keyboard height tracking (for ticket chat input on Android EdgeToEdge) ──
  // When the soft keyboard opens in a Capacitor WebView with EdgeToEdge enabled,
  // the keyboard OVERLAYS the content instead of resizing the viewport.
  // window.visualViewport gives us the actual visible height, so we can compute
  // exactly how much of the screen the keyboard is covering and push the input up.
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [currentAdType, setCurrentAdType] = useState('');

  // Modal States
  const [showHalvingModal, setShowHalvingModal] = useState(false);
  const [showBoostModal, setShowBoostModal] = useState(false);
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  // Profile save: ad loading overlay + success modal
  const [showProfileAdLoading, setShowProfileAdLoading] = useState(false);
  const [profileSuccessType, setProfileSuccessType] = useState(null); // 'profile' | 'email' | 'password' | null

  // New: Mining Completion Popup
  const [showMiningComplete, setShowMiningComplete] = useState(false);
  const [lastEarned, setLastEarned] = useState(0);

  // New: Confirmation Modals
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [alertModal, setAlertModal] = useState(null);
  const showAlert = (msg) => setAlertModal(msg);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // New: Full-Screen Update Views
  const [showUpdateEmailView, setShowUpdateEmailView] = useState(false);
  const [showUpdatePasswordView, setShowUpdatePasswordView] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updating, setUpdating] = useState(false);

  // Announcement States
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [visibleAnnouncements, setVisibleAnnouncements] = useState(4);

  const [currentView, setCurrentView] = useState('home');
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  // Language State
  const [lang, setLang] = useState('en');

  // Leaderboard & Team Data State
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);

  // TEAM & SECURITY CIRCLE STATE
  const [earningTeam, setEarningTeam] = useState([]);
  const [securityCircle, setSecurityCircle] = useState([]);
  const [loadingTeam, setLoadingTeam] = useState(false);
  const [pingCooldowns, setPingCooldowns] = useState({});
  const [globalPingCooldown, setGlobalPingCooldown] = useState(0);

  // Feedback State
  const [feedbackType, setFeedbackType] = useState('Bug');
  const [feedbackSubject, setFeedbackSubject] = useState('');
  const [feedbackDesc, setFeedbackDesc] = useState('');
  const [isSendingFeedback, setIsSendingFeedback] = useState(false);
  // ── Support ticket chat states ──
  const [myTickets, setMyTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [activeTicket, setActiveTicket] = useState(null);
  const [ticketReplies, setTicketReplies] = useState([]);
  const [ticketMsg, setTicketMsg] = useState('');
  const [sendingTicketMsg, setSendingTicketMsg] = useState(false);
  const ticketChatBottomRef = React.useRef(null);

  // ── App announcement modal ──
  const [activeAnnouncement, setActiveAnnouncement] = useState(null);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);

  // Edit Profile States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editAvatarId, setEditAvatarId] = useState(1);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [usernameCheckLoading, setUsernameCheckLoading] = useState(false);

  // Account Management States
  const [showDeleteView, setShowDeleteView] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Active Team Size
  const [activeTeamSize, setActiveTeamSize] = useState(0);

  // AdMob Ad Unit IDs (from dashboard)
  const interstitialAdId = 'ca-app-pub-6392794155176236/8667895564';      // Interstitial  → shown after Mining Session Completes
  const rewardedAdId = 'ca-app-pub-6392794155176236/7057777913';      // Rewarded      → shown when user taps Boost button
  const rewardedInterstitialAdId = 'ca-app-pub-6392794155176236/3149876042'; // Rewarded Interstitial → shown when user taps Start Mining button

  // New: Notifications State
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  // New: Welcome Notification Flag
  const [hasSentWelcome, setHasSentWelcome] = useState(false);

  // New: Ref to prevent Strict Mode duplicates in dev
  const hasInitialized = useRef(false);

  // Fix #4: Mutex ref to prevent double balance credit in handleMiningCompletion
  const isCompletingRef = useRef(false);

  // Prevents mining completion modal from re-triggering after it already fired.
  // Only reset when a NEW session starts (in startMiningSession).
  const completionShownRef = useRef(false);

  // ✅ FIX 4: dataRef keeps timer interval always reading latest data
  // without needing `data` in the timer's dependency array.
  // This prevents the interval from being torn down and rebuilt every
  // time any profile field changes via realtime.
  const dataRef = useRef(data);
  useEffect(() => { dataRef.current = data; }, [data]);

  // Startup interstitial ref — declared here, useEffect is below dataLoading state
  const hasShownStartupAdRef = useRef(false);

  // New: Logo fallback state
  const [showLogoFallback, setShowLogoFallback] = useState(false);

  // Data loading skeleton state — true until first profile fetch completes
  const [dataLoading, setDataLoading] = useState(true);

  // ── Startup interstitial: shown once per session when profile finishes loading ──
  // NOTE: showInterstitialAd is defined further below but is hoisted via function
  // scope — this effect only executes after full mount so it's always available.
  useEffect(() => {
    if (dataLoading) return;
    if (hasShownStartupAdRef.current) return;
    hasShownStartupAdRef.current = true;
    showInterstitialAd(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataLoading]);

  // --- SOUND EFFECT (Now Checks Global State) ---
  // --- SOUND EFFECT (Uses local state) ---
  const playSuccessSound = () => {
    if (!soundsEnabledState) return;  // Now in scope
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3');
      audio.volume = 0.4;
      audio.play().catch(() => {
        console.log("Audio play failed (interaction required first).");
      });
    } catch (e) {
      console.log("Audio play failed:", e);
    }
  };

  // --- Static Data & Utility Functions ---
  const banners = [
    {
      id: 1,
      type: 'HAPPY NEW YEAR TO ALL $KEEP NETWORK USER',
      title: 'HAPPY NEW YEAR',  // Optional overlay text if you want, but image has visuals
      subtitle: 'HAPPY NEW YEAR TO ALL $KEEP NETWORK USER',
      badge: 'HAPPY NEW YEAR',
      link: 'https://keepnetwork.app/',  // Change to your desired redirect URL
      image: 'https://xeolhklyeapzlstakizv.supabase.co/storage/v1/object/sign/Keep%20Network/banner%201.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9jMzI3ZGUzNC1kZWNlLTRjZDAtOTA5OC0wYjAzOWJkZjA1ZTAiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJLZWVwIE5ldHdvcmsvYmFubmVyIDEuanBnIiwiaWF0IjoxNzY2NjY0MjM3LCJleHAiOjE3OTgyMDAyMzd9.4IBlgE9m9lOZe0HQrp1PT6M8S1HI3r1Q3yeoLirys84',  // Futuristic crypto mining banner
    },
    {
      id: 2,
      type: 'Halving',
      title: 'Halving',
      subtitle: 'Halving',
      badge: 'Halving',
      link: 'https://keepnetwork.app/',  // Updated to your actual X link (or any promo URL)
      image: 'https://mexxfvoehspxzzczwlmu.supabase.co/storage/v1/object/public/My%20files/photo_2026-02-26_19-44-35.jpg',
    },
    {
      id: 3,
      type: 'promo',
      title: 'DAILY REWARDS',
      subtitle: 'CLAIM YOUR BOOST',
      badge: 'Promo',
      link: 'https://keepnetwork.app/',  // Updated to your actual X link (or any promo URL)
      image: 'https://xeolhklyeapzlstakizv.supabase.co/storage/v1/object/sign/Keep%20Network/banner%202.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9jMzI3ZGUzNC1kZWNlLTRjZDAtOTA5OC0wYjAzOWJkZjA1ZTAiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJLZWVwIE5ldHdvcmsvYmFubmVyIDIuanBnIiwiaWF0IjoxNzY2NjY0MTQ5LCJleHAiOjE3OTgyMDAxNDl9.jQqP1ig_6iQm0EpBUwjKHI4fbJ01s2MTgXtSlb6ickk',  // Purple luxurious rewards/airdrop banner
    },

  ];

  const announcements = [
    {
      id: 3,
      title: "🚀 $KEEP Network Completed it first Halving",
      date: "27 Feb 2026",
      preview: "Start your journey today! Earn $KEEP through daily mining, referrals, and interactive boosts.",
      fullText: "Here is everything you need to know about what's coming: 👇\n\n🔹 What is a Halving?\nIt is a built-in deflationary mechanism where the $KEEP base mining rate is literally cut in half as our user base hits specific growth milestones. [cite: 63][cite_start]\n\n🔹 Why is it Important?\nThe halving protocol is designed to ensure the scarcity of the token. [cite: 63] [cite_start]Most importantly, it serves to reward the early adopters who have supported the network during its infancy. [cite: 64]\n\n🔹 What changes will you see?\nOnce the halving triggers, you will see a drop in the base amount of $KEEP you mine per hour. [cite_start]For instance, as the network scales from under 10,000 users to the next tier, the base rate will drop from 4.0 $KEEP/hr down to 2.0 $KEEP/hr. [cite: 65]\n\n🔹 What do you need to do?\nNothing changes with your daily routine! [cite_start]Just keep tapping that central Lightning button every 24 hours to initiate your mining session. [cite: 41, 42, 93] [cite_start]If you want to offset the lower base rate after the halving, you can invite friends to grow your team, which will increase your hourly earnings. [cite: 49, 50, 94]",
      tags: ["halving", "Education", "Announcement"],
      image: "https://mexxfvoehspxzzczwlmu.supabase.co/storage/v1/object/public/My%20files/photo_2026-02-26_19-44-35.jpg",
      x_link: "https://x.com/keepnetwork_app/status/2027024691773464762?s=20"
    },
    {
      id: 2,
      title: "🚀 $KEEP Network Achieved its First 1k Users",
      date: "24 Feb 2026",
      preview: "Start your journey today! Earn $KEEP through daily mining, referrals, and interactive boosts.",
      fullText: "1,000+ Downloads and counting! 📈🔥\n\nThe $KEEP Network is growing faster than ever. Huge shoutout to everyone mining and building the future with us. If you haven't started your digital mining journey yet, now is the time!\n\nLet’s get to 10K. 🤝💜",
      tags: ["Achievement", "Announcement"],
      image: "https://mexxfvoehspxzzczwlmu.supabase.co/storage/v1/object/public/My%20files/Banner%203.jpg",
      x_link: "https://x.com/keepnetwork_app/status/2026194480014237946?s=20"
    },
    {
      id: 1,
      title: "🚀 $KEEP Network is Officially Live!",
      date: "1 Jan 2026",
      preview: "Start your journey today! Earn $KEEP through daily mining, referrals, and interactive boosts.",
      fullText: "The wait is over! $KEEP Network is now live and open to everyone.\n\nWe want to thank our early community for helping us grow. You can now maximize your earnings by:\n\n• Starting your 24-hour mining session daily.\n• Building your Earning Team to get a +0.025 $KEEP/hr bonus per member.\n• Using the 'Boost' feature to get instant rewards and rate increases.\n• Completing your Security Circle for a massive +25% multiplier.\n\nLet's build the future of the network together!",
      tags: ["Launch", "Announcement"],
      image: "https://xeolhklyeapzlstakizv.supabase.co/storage/v1/object/sign/Keep%20Network/banner%202.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9jMzI3ZGUzNC1kZWNlLTRjZDAtOTA5OC0wYjAzOWJkZjA1ZTAiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJLZWVwIE5ldHdvcmsvYmFubmVyIDIuanBnIiwiaWF0IjoxNzY2NjY0MTQ5LCJleHAiOjE3OTgyMDAxNDl9.jQqP1ig_6iQm0EpBUwjKHI4fbJ01s2MTgXtSlb6ickk",
      x_link: "https://x.com/keepnetwork"
    },

  ];

  const streakMilestones = [
    { day: 1, val: 3 }, { day: 5, val: 6 }, { day: 10, val: 9 }, { day: 15, val: 12 },
    { day: 20, val: 15 }, { day: 25, val: 18 }, { day: 30, val: 21 }, { day: 35, val: 24 },
    { day: 40, val: 27 }, { day: 45, val: 30 }, { day: 50, val: 33 }, { day: 55, val: 36 },
    { day: 60, val: 39 }, { day: 65, val: 42 }, { day: 70, val: 45 }, { day: 75, val: 48 },
    { day: 80, val: 51 }, { day: 85, val: 54 }, { day: 90, val: 57 }, { day: 95, val: 60 },
    { day: 100, val: 69 }
  ];

  const renderAvatar = (id, size = 24) => {
    const avatars = [
      { icon: '16683419', bg: ['#8224bf', '#d946ef'], label: 'Boy' }, // id 0
      { icon: '16683463', bg: ['#ec4899', '#f472b6'], label: 'Stylish Girl' }, // id 1
      { icon: '16683461', bg: ['#3b82f6', '#60a5fa'], label: 'Stylish Boy' }, // id 2
      { icon: '16683465', bg: ['#10b981', '#34d399'], label: 'Man' }, // id 3
      { icon: '16683469', bg: ['#f59e0b', '#fbbf24'], label: 'Young Boy' }, // id 4
      { icon: '16683457', bg: ['#6366f1', '#818cf8'], label: 'Nerd' }, // id 5
    ];
    const av = avatars[id % avatars.length];
    const px = Math.max(size * 2, 32);
    const imgSize = Math.round(px * 0.72);
    return (
      <div style={{
        width: px, height: px, borderRadius: '50%', flexShrink: 0,
        background: `linear-gradient(135deg, ${av.bg[0]}, ${av.bg[1]})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 2px 10px ${av.bg[0]}66`,
        overflow: 'hidden',
      }}>
        <img
          src={`https://cdn-icons-png.flaticon.com/512/16683/${av.icon}.png`}
          alt={av.label}
          width={imgSize}
          height={imgSize}
          style={{ objectFit: 'contain', display: 'block' }}
        />
      </div>
    );
  };

  const getStreakMultiplier = (days) => {
    const milestone = streakMilestones.slice().reverse().find(m => days >= m.day);
    return milestone ? milestone.val : 0;
  };

  const calculateMiningRate = (profileData, activeTeamCount) => {
    const baseRate = halvingNewRate;   // reads from app_config via state
    const streakMultiplier = getStreakMultiplier(profileData.streak || 0);
    const streakBonus = baseRate * (streakMultiplier / 100);
    const teamBonus = activeTeamCount * 0.025;
    const boostBonus = (profileData.boosts_used || 0) * 0.1;
    const securityMultiplier = 1 + ((profileData.security_circle || []).length * 0.05);
    const totalRate = (baseRate + streakBonus + teamBonus + boostBonus) * securityMultiplier;
    return parseFloat(totalRate.toFixed(4));
  };

  const generateUniqueUsername = async (base = 'Miner') => {
    let attempts = 0;
    const maxAttempts = 20;

    while (attempts < maxAttempts) {
      const timestamp = Date.now() + Math.floor(Math.random() * 10000);
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const candidate = `${base}${timestamp.toString().slice(-4)}${randomNum}`;

      const { data: existing, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', candidate);

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking username:', error);
      }

      if (!existing || existing.length === 0) {
        return candidate;
      }
      attempts++;
    }

    return `${base}${Date.now()}`;
  };

  const checkUsernameUnique = async (username) => {
    if (username === data.username) return true;
    setUsernameCheckLoading(true);
    const { data: existing, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('username', username.trim());

    setUsernameCheckLoading(false);

    if (error && error.code !== 'PGRST116') {
      console.error('Error checking username uniqueness:', error);
      return false;
    }

    return !existing || existing.length === 0;
  };

  const resolveReferralCodeToUUID = async (code) => {
    if (!code) return null;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', code.trim());

      if (error && error.code !== 'PGRST116') {
        console.error('Error resolving referral code:', error);
        return null;
      }

      return data && data.length > 0 ? data[0].id : null;
    } catch (err) {
      console.error('Unexpected error resolving referral:', err);
      return null;
    }
  };

  const updateMiningRateFromSecurity = async (newCircle = securityCircle, _activeTeamCount = 0) => {
    // Rate recalculation is now handled server-side by add/remove_from_security_circle RPCs.
    // This function is kept for compatibility but no longer writes directly.
    // The caller (toggleSecurityCircle) uses the RPCs directly.
    return true;
  };

  const insertNotification = async (userId, title, message, type = 'general', extraData = {}) => {
    try {
      // Optional: Prevent duplicates (same as before)
      const { data: recent } = await supabase
        .from('notifications')
        .select('id')
        .eq('user_id', userId)
        .eq('title', title)
        .ilike('message', message.substring(0, 50) + '%')
        .gt('created_at', new Date(Date.now() - 60000).toISOString());

      if (recent && recent.length > 0) {
        console.log('Skipping duplicate notification:', title);
        return;
      }

      // Call the secure function
      const { error } = await supabase.rpc('insert_notification', {
        target_user_id: userId,
        title: title,
        message: message,
        notif_type: type
      });

      if (error) {
        console.error('Failed to send notification:', error);
      } else {
        console.log('Notification sent:', title);
        // ✅ FIX 1: Removed fetchNotifications() here.
        // The realtime subscription on notifications table pushes new records
        // directly to state — no full refetch needed. This was causing a
        // double-fetch on every single notification insert.
      }
    } catch (err) {
      console.error('Unexpected error:', err);
    }
  };
  // New: Fetch Notifications
  const fetchNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      setNotifications(data || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  // New: Mark Notification as Read
  const markAsRead = async (notifId) => {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', notifId);
    if (error) console.error('Error marking notification as read:', error);
    else {
      setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, read: true } : n));
    }
  };

  // Helper for Translation
  const t = (key) => {
    const currentLang = TRANSLATIONS[lang];
    return (currentLang && currentLang[key]) ? currentLang[key] : TRANSLATIONS['en'][key];
  };

  // New: Toggle Handlers for Settings
  const handleNotificationsToggle = async (enabled) => {
    setNotificationsEnabled(enabled);
    const updates = { notifications_enabled: enabled };
    const { error } = await supabase.from('profiles').update(updates).eq('id', session.user.id);
    if (error) console.error('Failed to update notifications:', error);
    else {
      console.log('Email notifications', enabled ? 'enabled' : 'disabled');
      // Placeholder: Integrate with email service here (e.g., via Supabase function)
      showAlert(enabled ? '✅ Email notifications enabled!' : 'Email notifications disabled.');
    }
  };

  const handleSoundsToggle = async (enabled) => {
    setSoundsEnabledState(enabled);
    const updates = { sounds_enabled: enabled };
    const { error } = await supabase.from('profiles').update(updates).eq('id', session.user.id);
    if (error) console.error('Failed to update sounds:', error);
    else {
      playSuccessSound();  // Play once to demo (if enabled)
      showAlert(enabled ? '✅ Sounds enabled!' : 'Sounds disabled.');
    }
  };

  // New: Open App Settings for Notifications
  const openAppSettings = async () => {
    if (!Capacitor.isNativePlatform()) return; // Do nothing on web

    try {
      await NativeSettings.open({
        optionAndroid: AndroidSettings.ApplicationDetails,  // Opens your app's info/settings on Android
        optionIOS: IOSSettings.App                         // Opens your app's settings on iOS
      });
    } catch (err) {
      console.warn('Failed to open app settings:', err);
      showAlert('Could not open settings. Please go to your device settings manually.');
    }
  };

  // New: Link Openers
  const openExternalLink = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };


  // ═══════════════════════════════════════════════════════════════════
  //  LOCAL NOTIFICATION HELPERS (Supabase-only, no Firebase)
  //
  //  scheduleLocalNotifications(endTimeMs):
  //    Schedules TWO native OS notifications when mining starts:
  //      1. Session-end alert — fires when the 24-hr session ends.
  //      2. 12-hr reminder  — fires 12 hours after session ends,
  //         only if the user hasn't started a new session.
  //
  //  cancelScheduledNotifications():
  //    Cancels both pending notifications (called when user is in-app
  //    and the session-end popup is shown naturally).
  //
  //  checkAndRequestNotifPermission(activeEndTime):
  //    Checks actual OS permission status on every app launch.
  //    Shows the custom modal only when the OS has NOT yet been asked,
  //    respecting a 3-day snooze when the user taps "Not Now".
  // ═══════════════════════════════════════════════════════════════════

  const NOTIF_SESSION_END_ID  = 1001;
  const NOTIF_STREAK_REMIND_ID = 1002;
  const SNOOZE_KEY = 'keep_notif_snooze_until';
  const isNative = Capacitor.isNativePlatform();

  const scheduleLocalNotifications = async (endTimeMs) => {
    if (!isNative) return;
    try {
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') return;

      // Cancel any previous pair before scheduling fresh ones
      await LocalNotifications.cancel({ notifications: [
        { id: NOTIF_SESSION_END_ID },
        { id: NOTIF_STREAK_REMIND_ID },
      ]}).catch(() => {});

      const endDate       = new Date(endTimeMs);
      const reminderDate  = new Date(endTimeMs + 12 * 60 * 60 * 1000); // +12 hrs

      await LocalNotifications.schedule({
        notifications: [
          {
            id:    NOTIF_SESSION_END_ID,
            title: '⏱️ Mining Session Complete!',
            body:  'Your session just ended. Tap to start a new one and protect your streak! 🔥',
            schedule: { at: endDate },
            sound: 'default',
            extra: { action: 'open_app' },
          },
          {
            id:    NOTIF_STREAK_REMIND_ID,
            title: '🔥 Don\'t break your streak!',
            body:  'You haven\'t started your mining session yet. Tap to earn $KEEP now!',
            schedule: { at: reminderDate },
            sound: 'default',
            extra: { action: 'open_app' },
          },
        ],
      });
      console.log('[Notif] Scheduled session-end + 12-hr reminder');
    } catch (err) {
      console.warn('[Notif] scheduleLocalNotifications failed:', err);
    }
  };

  const cancelScheduledNotifications = async () => {
    if (!isNative) return;
    try {
      await LocalNotifications.cancel({ notifications: [
        { id: NOTIF_SESSION_END_ID },
        { id: NOTIF_STREAK_REMIND_ID },
      ]});
      console.log('[Notif] Cancelled pending notifications');
    } catch (err) {
      console.warn('[Notif] cancelScheduledNotifications failed:', err);
    }
  };

  const isSnoozeActive = () => {
    try {
      const until = localStorage.getItem(SNOOZE_KEY);
      return until ? Date.now() < parseInt(until, 10) : false;
    } catch { return false; }
  };

  const snoozeNotifPermission = () => {
    try {
      // Snooze for 3 days — re-ask next time the snooze expires
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + 3 * 24 * 60 * 60 * 1000));
    } catch {}
    setShowNotifPermModal(false);
  };

  const clearNotifSnooze = () => {
    try { localStorage.removeItem(SNOOZE_KEY); } catch {}
  };

  const requestLocalNotifPermission = async (activeEndTime) => {
    setShowNotifPermModal(false);
    if (!isNative) return;
    try {
      let perm = await LocalNotifications.checkPermissions();
      if (perm.display === 'prompt' || perm.display === 'prompt-with-rationale') {
        perm = await LocalNotifications.requestPermissions();
      }
      if (perm.display === 'granted') {
        clearNotifSnooze();
        // If a mining session is already active, schedule notifications now
        if (activeEndTime && activeEndTime > Date.now()) {
          await scheduleLocalNotifications(activeEndTime);
        }
      }
    } catch (err) {
      console.warn('[Notif] requestPermissions failed:', err);
    }
  };

  const checkAndRequestNotifPermission = async (activeEndTime) => {
    if (!isNative) return;
    try {
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display === 'granted') {
        clearNotifSnooze();
        // Already granted — schedule if a session is running
        if (activeEndTime && activeEndTime > Date.now()) {
          await scheduleLocalNotifications(activeEndTime);
        }
        return; // no modal needed
      }
      if (perm.display === 'denied') return; // OS blocked — can't do anything
      // Status is 'prompt' — show modal unless snoozed
      if (!isSnoozeActive()) {
        setShowNotifPermModal(true);
      }
    } catch (err) {
      console.warn('[Notif] checkPermissions failed:', err);
    }
  };

  // === ADMOB INTEGRATION ===
  // Ad placement strategy:
  // ═══════════════════════════════════════════════════════════════════════
  //  AD ENGINE — Robust retry + fallback for ALL ad types
  // ═══════════════════════════════════════════════════════════════════════
  //
  //  KEY FIXES vs old implementation:
  //  1. NEVER call AdMob.removeAllListeners() — that kills concurrent ads.
  //     Instead each call tracks its own handles and removes only those.
  //  2. Retry FailedToLoad up to MAX_AD_RETRIES times (1.5s gap) before
  //     falling through to the fallback action.
  //  3. Fallback action is always safe: interstitials just proceed, rewarded
  //     ads grant the reward so the user is never permanently blocked.
  //  4. Single shared helper `runAdWithRetry` keeps logic DRY.
  //  5. Safety timer per ad type so the UI never hangs indefinitely.
  // ═══════════════════════════════════════════════════════════════════════

  const MAX_AD_RETRIES    = 5;
  const AD_RETRY_DELAY_MS = 1500;

  /**
   * runAdWithRetry — core ad engine
   *
   * @param {object} opts
   *   prepareAd      async ()     — calls AdMob.prepare*({ adId, isTesting:false })
   *   showAd         async ()     — calls AdMob.show*()
   *   LoadedEvent    string       — AdPluginEvents.Loaded
   *   DismissedEvent string       — AdPluginEvents.Dismissed
   *   FailedToLoadEvent string    — AdPluginEvents.FailedToLoad
   *   FailedToShowEvent string    — AdPluginEvents.FailedToShow
   *   RewardedEvent  string|null  — AdPluginEvents.Rewarded (null for non-rewarded)
   *   onReward       fn|null      — called on reward grant (null for non-rewarded)
   *   onDone         fn           — called when ad lifecycle ends (success OR failure)
   *   timeoutMs      number       — max ms before auto-proceeding (default 30000)
   *   grantOnFail    bool         — if true, calls onReward() when all retries fail
   *   adLabel        string       — for log messages
   */
  const runAdWithRetry = async (opts) => {
    const {
      prepareAd, showAd,
      LoadedEvent, DismissedEvent, FailedToLoadEvent, FailedToShowEvent,
      RewardedEvent = null, onReward = null,
      onDone, timeoutMs = 30000, grantOnFail = false, adLabel = 'Ad',
    } = opts;

    let attempt       = 0;
    let isDone        = false;
    let rewardEarned  = false; // true when RewardedEvent fires (user earned reward)
    let rewardGranted = false; // true when onReward() is actually called
    let isCleanedUp   = false;
    const handles     = [];

    const cleanup = () => {
      if (isCleanedUp) return;
      isCleanedUp = true;
      handles.forEach(h => { try { h?.remove(); } catch (_) {} });
      handles.length = 0;
    };

    const finish = (grantReward = false) => {
      if (isDone) return;
      isDone = true;
      clearTimeout(safetyTimer);
      cleanup();
      setIsAdLoading(false);
      // Grant reward if:
      //  a) grantOnFail=true — all retries exhausted, give reward as fallback, OR
      //  b) rewardEarned but DismissedEvent never fired (edge case: FailedToShow after earning)
      if (onReward && !rewardGranted && (grantReward || rewardEarned)) {
        rewardGranted = true;
        onReward();
        playSuccessSound();
      }
      onDone?.();
    };

    const safetyTimer = setTimeout(() => {
      console.warn(`[AdMob] ${adLabel} safety timeout — proceeding`);
      finish(grantOnFail);
    }, timeoutMs);

    const tryLoad = async () => {
      attempt++;
      isCleanedUp = false;
      // Clear only handles from previous attempt
      handles.forEach(h => { try { h?.remove(); } catch (_) {} });
      handles.length = 0;

      try {
        // ── LOADED ───────────────────────────────────────────────────────
        handles.push(await AdMob.addListener(LoadedEvent, async () => {
          console.log(`[AdMob] ${adLabel} loaded ✓ (attempt ${attempt})`);
          setIsAdLoading(false);
          try { await showAd(); }
          catch (e) {
            console.warn(`[AdMob] ${adLabel} showAd error:`, e);
            finish(grantOnFail);
          }
        }));

        // ── REWARDED (rewarded ads only) ─────────────────────────────────
        // Only MARK the reward as earned here — do NOT call onReward() yet.
        // onReward() is deliberately deferred to the DismissedEvent so the
        // boost / reward is only credited AFTER the ad fully closes, never
        // while the video is still mid-play.
        if (RewardedEvent && onReward) {
          handles.push(await AdMob.addListener(RewardedEvent, (reward) => {
            console.log(`[AdMob] ${adLabel} reward earned ✓ (will credit on close)`, reward);
            clearTimeout(safetyTimer);
            rewardEarned = true; // mark earned; onReward fires in DismissedEvent below
          }));
        }

        // ── DISMISSED ────────────────────────────────────────────────────
        // Ad is fully closed. Now grant the reward if it was earned.
        handles.push(await AdMob.addListener(DismissedEvent, () => {
          console.log(`[AdMob] ${adLabel} dismissed — rewardEarned=${rewardEarned}`);
          if (rewardEarned && onReward && !rewardGranted) {
            rewardGranted = true;
            onReward();
            playSuccessSound();
          }
          finish(false); // finish without re-granting (already handled above)
        }));

        // ── FAILED TO LOAD → retry or fallback ───────────────────────────
        handles.push(await AdMob.addListener(FailedToLoadEvent, async (err) => {
          console.warn(`[AdMob] ${adLabel} FailedToLoad (attempt ${attempt}):`, err);
          cleanup();
          if (attempt < MAX_AD_RETRIES) {
            console.log(`[AdMob] ${adLabel} retrying in ${AD_RETRY_DELAY_MS}ms...`);
            await new Promise(r => setTimeout(r, AD_RETRY_DELAY_MS));
            if (!isDone) tryLoad();
          } else {
            console.warn(`[AdMob] ${adLabel} all retries exhausted — fallback`);
            finish(grantOnFail);
          }
        }));

        // ── FAILED TO SHOW → fallback ─────────────────────────────────────
        handles.push(await AdMob.addListener(FailedToShowEvent, (err) => {
          console.warn(`[AdMob] ${adLabel} FailedToShow:`, err);
          finish(grantOnFail);
        }));

        console.log(`[AdMob] Preparing ${adLabel} (attempt ${attempt})...`);
        await prepareAd();

      } catch (err) {
        console.warn(`[AdMob] ${adLabel} setup error:`, err);
        cleanup();
        if (attempt < MAX_AD_RETRIES && !isDone) {
          await new Promise(r => setTimeout(r, AD_RETRY_DELAY_MS));
          if (!isDone) tryLoad();
        } else {
          finish(grantOnFail);
        }
      }
    };

    await tryLoad();
  };

  //   ① Mining START button → Rewarded Interstitial  (user watches full video → mining begins)
  //   ② Boost button        → Rewarded               (user watches video → boost credited)
  //   ③ Mining COMPLETE     → Interstitial            (full-screen ad before completion popup)

  // ── ③ INTERSTITIAL AD (shown when Mining Session Completes naturally) ─────
  // Non-rewarded: user just closes it, then the completion popup appears.
  // Uses runAdWithRetry — no removeAllListeners(), retries on failure, always proceeds.
  const showInterstitialAd = async (onComplete) => {
    if (!Capacitor.isNativePlatform()) { onComplete?.(); return; }
    await runAdWithRetry({
      prepareAd:        () => AdMob.prepareInterstitial({ adId: interstitialAdId, isTesting: false }),
      showAd:           () => AdMob.showInterstitial(),
      LoadedEvent:      InterstitialAdPluginEvents.Loaded,
      DismissedEvent:   InterstitialAdPluginEvents.Dismissed,
      FailedToLoadEvent:InterstitialAdPluginEvents.FailedToLoad,
      FailedToShowEvent:InterstitialAdPluginEvents.FailedToShow,
      onDone:           onComplete,
      timeoutMs:        25000,
      grantOnFail:      false,
      adLabel:          'Interstitial',
    });
  };


  // ── INTERSTITIAL FOR VIEW NAVIGATION (Earning Mechanics, Notifications, Rank) ──
  // Shows a standard interstitial before navigating. Navigation always happens
  // regardless of ad outcome (fail / unavailable / dismissed).
  const showInterstitialForView = async (onComplete) => {
    if (!Capacitor.isNativePlatform()) { onComplete?.(); return; }
    setIsAdLoading(true);
    await showInterstitialAd(() => { setIsAdLoading(false); onComplete?.(); });
    // Note: setIsAdLoading(false) is also called inside runAdWithRetry on all paths
  };
  // ── ① REWARDED INTERSTITIAL AD (shown on Mining Session Start button) ────
  // User watches video → mining begins. If ad unavailable after retries, mining
  // starts anyway (fallback) so users are never permanently blocked.
  const showRewardedInterstitialAdForMining = async (onComplete) => {
    if (!Capacitor.isNativePlatform()) {
      setIsWatchingAd(true);
      setCurrentAdType('Rewarded Interstitial');
      setTimeout(() => { setIsWatchingAd(false); onComplete?.(); }, 3000);
      return;
    }
    setIsAdLoading(true);
    setCurrentAdType('Rewarded Interstitial');
    let miningStarted = false;
    await runAdWithRetry({
      prepareAd:        () => AdMob.prepareRewardInterstitialAd({ adId: rewardedInterstitialAdId, isTesting: false }),
      showAd:           () => AdMob.showRewardInterstitialAd(),
      LoadedEvent:      RewardInterstitialAdPluginEvents.Loaded,
      DismissedEvent:   RewardInterstitialAdPluginEvents.Dismissed,
      FailedToLoadEvent:RewardInterstitialAdPluginEvents.FailedToLoad,
      FailedToShowEvent:RewardInterstitialAdPluginEvents.FailedToShow,
      RewardedEvent:    RewardInterstitialAdPluginEvents.Rewarded,
      onReward:         () => { miningStarted = true; },
      onDone:           () => onComplete?.(), // always starts mining
      timeoutMs:        45000,
      grantOnFail:      true,  // start mining even if ad fails
      adLabel:          'RewardedInterstitial(Mining)',
    });
  };

  // ── ② REWARDED AD (shown when user taps Boost) ──────────────────────────
  //
  // FIX: Uses runAdWithRetry engine.
  // • Reward granted on RewardAdPluginEvents.Rewarded (correct per AdMob docs —
  //   this fires when the user has earned the reward, usually near end of video).
  // • After MAX_AD_RETRIES load failures, boost is granted as fallback so the
  //   user is never permanently blocked by an ad-fill outage.
  // • NO removeAllListeners() — only this call's own handles are cleaned up.
  //
  const showRewardedAd = async (onReward) => {
    if (!Capacitor.isNativePlatform()) {
      setIsWatchingAd(true);
      setCurrentAdType('Rewarded');
      setTimeout(() => { setIsWatchingAd(false); onReward?.(); playSuccessSound(); }, 3000);
      return;
    }
    setIsAdLoading(true);
    setCurrentAdType('Rewarded');
    await runAdWithRetry({
      prepareAd:        () => AdMob.prepareRewardVideoAd({ adId: rewardedAdId, isTesting: false }),
      showAd:           () => AdMob.showRewardVideoAd(),
      LoadedEvent:      RewardAdPluginEvents.Loaded,
      DismissedEvent:   RewardAdPluginEvents.Dismissed,
      FailedToLoadEvent:RewardAdPluginEvents.FailedToLoad,
      FailedToShowEvent:RewardAdPluginEvents.FailedToShow,
      RewardedEvent:    RewardAdPluginEvents.Rewarded,
      onReward,
      onDone:           null,   // reward callback handles everything
      timeoutMs:        45000,
      grantOnFail:      true,   // grant boost after all retries fail (never permanently block user)
      adLabel:          'Rewarded(Boost)',
    });
  };

  // ── REWARDED INTERSTITIAL for view navigation (Earning Mechanics & Rank badges) ──
  // View always opens regardless of ad outcome — ad is just a non-blocking monetization touch.
  const showRewardedInterstitialForView = async (onComplete) => {
    if (!Capacitor.isNativePlatform()) { onComplete?.(); return; }
    setIsAdLoading(true);
    await runAdWithRetry({
      prepareAd:        () => AdMob.prepareRewardInterstitialAd({ adId: rewardedInterstitialAdId, isTesting: false }),
      showAd:           () => AdMob.showRewardInterstitialAd(),
      LoadedEvent:      RewardInterstitialAdPluginEvents.Loaded,
      DismissedEvent:   RewardInterstitialAdPluginEvents.Dismissed,
      FailedToLoadEvent:RewardInterstitialAdPluginEvents.FailedToLoad,
      FailedToShowEvent:RewardInterstitialAdPluginEvents.FailedToShow,
      RewardedEvent:    RewardInterstitialAdPluginEvents.Rewarded,
      onReward:         null,
      onDone:           () => { setIsAdLoading(false); onComplete?.(); },
      timeoutMs:        30000,
      grantOnFail:      true,  // always open the view
      adLabel:          'RewardedInterstitial(View)',
    });
  };

  // PushNotifications / Firebase removed — no push registration needed.
  // In-app notifications are handled via Supabase (insertNotification) only.

  // Notification Permission — only runs once on native when session is ready.
  // requestPermissions() will show the system dialog AND our custom modal if denied.
  // No pre-modal needed here — it was causing the user to see TWO permission prompts.

  // ── Keyboard height via visualViewport ───────────────────────────────────
  // Fires whenever the soft keyboard opens/closes on Android (EdgeToEdge mode)
  // or iOS. We compute the gap between the full window height and the visible
  // viewport height — that gap IS the keyboard height. When the keyboard is
  // closed, this returns 0. The ticket chat reply bar uses this value to push
  // itself above the keyboard so it's never hidden.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      // offsetTop accounts for any top browser chrome (address bar) that may hide
      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboardHeight(kb);
    };
    vv.addEventListener('resize', onResize);
    vv.addEventListener('scroll', onResize);
    return () => {
      vv.removeEventListener('resize', onResize);
      vv.removeEventListener('scroll', onResize);
    };
  }, []);

  // Hardware Back Button Handler (Enhanced for more views)
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const backButtonHandler = App.addListener('backButton', () => {
      // Priority order: Close modals first
      if (showMiningComplete) {
        setShowMiningComplete(false);
        return;
      }
      if (showEmailVerifyModal) {
        // Don't allow closing email verify modal easily (critical)
        return;
      }
      if (showBoostModal) {
        setShowBoostModal(false);
        return;
      }
      if (showStreakModal) {
        setShowStreakModal(false);
        return;
      }
      if (showHalvingModal) {
        setShowHalvingModal(false);
        return;
      }
      if (showLanguageModal) {
        setShowLanguageModal(false);
        return;
      }
      if (showLogoutConfirm) {
        setShowLogoutConfirm(false);
        return;
      }
      if (showDeleteConfirm) {
        setShowDeleteConfirm(false);
        return;
      }
      if (showConfirmSettings) {
        setShowConfirmSettings(false);
        return;
      }
      if (isWatchingAd) {
        // Don't close during simulation
        return;
      }
      if (isAdLoading) {
        // Don't close during native ad load
        return;
      }

      // Full-screen views
      if (showUpdateEmailView) {
        setShowUpdateEmailView(false);
        return;
      }
      if (showUpdatePasswordView) {
        setShowUpdatePasswordView(false);
        return;
      }
      if (showDeleteView) {
        setShowDeleteView(false);
        return;
      }

      // Detail or secondary views
      if (selectedAnnouncement) {
        setSelectedAnnouncement(null);
        return;
      }

      // Other navigation views
      if (currentView === 'notifications') {
        setCurrentView('home');
        return;
      }
      if (currentView === 'feedback') {
        setCurrentView('settings');
        return;
      }
      if (currentView === 'earning_mechanics') {
        setCurrentView('home');
        return;
      }
      if (currentView === 'ranks') {
        setCurrentView('home');
        return;
      }
      if (currentView === 'ticket_chat') {
        setCurrentView('my_tickets');
        setActiveTicket(null);
        setTicketReplies([]);
        return;
      }
      if (currentView === 'my_tickets') {
        setCurrentView('settings');
        return;
      }
      if (currentView === 'team' || currentView === 'leaderboard' || currentView === 'settings') {
        setCurrentView('home');
        return;
      }

      // If we're on home and no modal is open → allow exit (or show toast/confirm if desired)
      if (currentView === 'home') {
        // Optional: Show toast "Press back again to exit"
        // Or just exit
        navigator['app']?.exitApp(); // This exits the app
        // OR: return true to let system handle (exit)
        return;
      }
    });

    return () => {
      backButtonHandler.remove();
    };
  }, [
    // List all states that affect navigation
    currentView,
    selectedAnnouncement,
    showUpdateEmailView,
    showUpdatePasswordView,
    showDeleteView,
    showMiningComplete,
    showEmailVerifyModal,
    showBoostModal,
    showStreakModal,
    showHalvingModal,
    showLanguageModal,
    showLogoutConfirm,
    showDeleteConfirm,
    showConfirmSettings,
    isWatchingAd,
    isAdLoading,
    activeTicket,
  ]);

  // Updated handleActionClick:
  // - Mine: show Rewarded Interstitial before starting session
  // - Boost: show Rewarded ad; boost credited ONLY after successful watch
  const handleActionClick = async (type) => {
    if (type === 'boost') {
      if ((data.boosts_used || 0) >= MAX_BOOSTS || boostCooldown > 0) return;
      console.log('[AdMob] Showing rewarded ad for boost');
      showRewardedAd(applyBoost);
      return;
    }

    if (type === 'mine' && isMining) return;

    if (type === 'mine') {
      console.log('[AdMob] Showing rewarded interstitial for mining start');
      showRewardedInterstitialAdForMining(async () => {
        await startMiningSession();
      });
    }
  };

  // --- FIX #2 & #4: handleMiningCompletion with mutex guard + decoupled from isMining state ---
  const handleMiningCompletion = async () => {
    // Guard 1: No active session end
    // ✅ CRITICAL FIX: Read from dataRef.current, NOT the stale `data` closure.
    // The timer effect runs with [currentView] deps only, so it captures an old
    // handleMiningCompletion from initial render where data.mining_end_time = 0.
    // That stale check `data.mining_end_time <= 0` was always TRUE → early return
    // → popup never fires until the user switches tabs (refreshing the closure).
    // dataRef.current is always kept fresh via useEffect(() => { dataRef.current = data; }, [data]).
    const miningEndTime = dataRef.current.mining_end_time;
    if (miningEndTime <= 0 || miningEndTime > Date.now()) return;
    // Guard 2: Already shown completion for this session — don't repeat
    // This is the key fix for the "modal keeps showing" bug when tapping a notification.
    // completionShownRef persists across re-renders and is only reset in startMiningSession.
    if (completionShownRef.current) return;
    // Guard 3: Mutex ref prevents double-credit from timer + realtime firing simultaneously
    if (isCompletingRef.current) return;
    isCompletingRef.current = true;
    // Mark as shown IMMEDIATELY so any concurrent calls bail out
    completionShownRef.current = true;
    // Cancel pending OS notifications — user is in-app, they'll see the popup
    cancelScheduledNotifications();
    // Also patch dataRef synchronously so the timer loop sees mining_end_time=0
    // right away without waiting for the React re-render cycle
    dataRef.current = { ...dataRef.current, mining_end_time: 0 };

    try {
      // ── SERVER-SIDE COMPLETION: balance calculated and verified by DB ──────
      // The RPC validates the session is genuinely over, caps earnings at 24h,
      // resets boosts, recalculates mining_rate, and updates streak atomically.
      // No client-side balance math trusted here.
      const { data: result, error } = await supabase.rpc('complete_mining_session');

      if (error) {
        console.error('[Mining] complete_mining_session RPC error:', error);
        // Revert the mutex so it can retry
        isCompletingRef.current = false;
        completionShownRef.current = false;
        return;
      }

      if (!result?.success) {
        console.warn('[Mining] Session completion rejected by server:', result?.reason);
        isCompletingRef.current = false;
        completionShownRef.current = false;
        return;
      }

      const { earned, balance: newBalance, streak: newStreak, mining_rate: newRate } = result;
      setLastEarned(earned);

      const updates = {
        balance:             newBalance,
        mining_end_time:     0,
        last_completed_time: Date.now(),
        boosts_used:         0,
        streak:              newStreak,
        mining_rate:         newRate,
      };

      setData(prev => ({ ...prev, ...updates }));
      setIsMining(false);
      setLiveBalance(newBalance);

      setTimeout(() => {
        setShowMiningComplete(true);
      }, 500);

      playSuccessSound();
    } finally {
      isCompletingRef.current = false;
    }
  };

  // --- Effects (fetchProfile + Mining Completion Check + Load Toggle States + Notifications + Permissions + Email Check) ---
  useEffect(() => {
    if (hasInitialized.current) return; // Prevent Strict Mode duplicates
    hasInitialized.current = true;

    const fetchProfile = async () => {
      const { user } = session;
      // New: Check email verification first
      if (!user.email_confirmed_at) {
        setIsEmailVerified(false);
        setShowEmailVerifyModal(true);
        setDataLoading(false); // ← FIX: must release loading state or screen stays white
        return; // Block access until verified
      }
      setIsEmailVerified(true);

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      let safeProfile;
      let isNewUser = false;

      if (error && error.code === 'PGRST116') {
        // === FIRST TIME USER — CREATE PROFILE ===
        isNewUser = true;
        const referrerCodeText = user.user_metadata?.referral_code || null;
        const referrerUUID = await resolveReferralCodeToUUID(referrerCodeText);

        const uniqueUsername = await generateUniqueUsername();

        const newProfile = {
          id: user.id,
          balance: 0.00,
          mining_end_time: 0,
          last_completed_time: 0,  // New: Default for new users
          streak: 0,
          mining_rate: halvingNewRate,   // new joiners get current post-halving rate
          username: uniqueUsername,
          avatar_id: 1,
          boosts_used: 0,
          referred_by: referrerUUID,
          referral_code: uniqueUsername,
          security_circle: [],
          team_size: 0,
          notifications_enabled: true,  // New defaults
          sounds_enabled: true,
          has_sent_welcome: false,  // New: For initial welcome
          has_sent_initial_rank: false  // New: For initial rank
        };

        const { error: insertError } = await supabase
          .from('profiles')
          .insert(newProfile);

        if (!insertError) {
          safeProfile = newProfile;
          setSecurityCircle([]);
          setLiveBalance(0.00);
          setNotificationsEnabled(true);
          setSoundsEnabledState(true);
          setData(newProfile);
          setDataLoading(false); // ← New user profile ready, show the UI

          // === SEND TEAM JOIN NOTIFICATION ONCE HERE ===
          if (referrerUUID) {
            console.log('Sending referral notification to:', referrerUUID, 'from new user:', uniqueUsername);
            await insertNotification(referrerUUID, 'New Team Member Joined!', `${uniqueUsername} has joined your team using your referral code!`, 'team_member', { username: uniqueUsername, joined_at: new Date().toISOString() });
          }

          // Initialize lastNotifiedBalance for new user
          setLastNotifiedBalance(0);

          // === NEW: SEND INITIAL WELCOME NOTIFICATION ===
          await insertNotification(
            session.user.id,
            'Welcome to $KEEP Network!',
            'Start Earning $KEEP by just Tapping on Home $KEEP icon',
            'welcome'
          );

          // Update flag in DB
          await supabase.from('profiles').update({ has_sent_welcome: true }).eq('id', session.user.id);

          // === NEW: SEND INITIAL RANK NOTIFICATION ===
          await insertNotification(
            session.user.id,
            '🏆 Your Starting Rank',
            'Welcome! You begin at Noob rank. Mine daily to level up!',
            'rank'
          );

          // Update flag in DB
          await supabase.from('profiles').update({ has_sent_initial_rank: true }).eq('id', session.user.id);

        } else {
          console.error('Failed to create profile:', insertError);
          setDataLoading(false); // ← FIX: release loading so user doesn't see white screen
        }

      } else if (profile) {
        safeProfile = { ...profile, boosts_used: profile.boosts_used || 0, security_circle: profile.security_circle || [], team_size: profile.team_size || 0, last_completed_time: profile.last_completed_time || 0 };  // New: Safe default

        let needsUsernamePatch = false;
        let generatedUsername = null;

        // Check for default or non-unique username and regenerate
        if (!profile.username || profile.username === 'Miner') {
          generatedUsername = await generateUniqueUsername();
          needsUsernamePatch = true;
          safeProfile.username = generatedUsername;
        }

        let patchUpdates = {};
        if (user.user_metadata?.referral_code && !profile.referred_by) {
          const missedCodeText = user.user_metadata.referral_code.trim();
          const referrerUUID = await resolveReferralCodeToUUID(missedCodeText);
          if (referrerUUID) {
            patchUpdates.referred_by = referrerUUID;

            // *** KEY FIX: Send notification even for existing users ***
            await insertNotification(referrerUUID, 'New Team Member Joined!', `${safeProfile.username || 'A new user'} has joined your team using your referral code!`, 'team_member', { username: safeProfile.username, joined_at: new Date().toISOString() });
          }
        }

        const targetReferralCode = safeProfile.username || generatedUsername;
        if (!profile.referral_code || profile.referral_code !== targetReferralCode) {
          patchUpdates.referral_code = targetReferralCode;
        }

        setSecurityCircle(safeProfile.security_circle || []);

        // New: Load toggle states from profile (with defaults)
        setNotificationsEnabled(safeProfile.notifications_enabled !== undefined ? safeProfile.notifications_enabled : true);
        setSoundsEnabledState(safeProfile.sounds_enabled !== undefined ? safeProfile.sounds_enabled : true);

        if (Object.keys(patchUpdates).length > 0 || needsUsernamePatch) {
          if (needsUsernamePatch) {
            patchUpdates.username = generatedUsername;
          }
          const { error: patchError } = await supabase
            .from('profiles')
            .update(patchUpdates)
            .eq('id', user.id);

          if (!patchError) {
            safeProfile = { ...safeProfile, ...patchUpdates };
          } else {
            console.error('Failed to repair profile:', patchError);
          }
        }

        // Recalculate mining_rate for display purposes only (actual DB update
        // happens server-side via start_mining_session RPC when user starts mining)
        const { data: teamMembers } = await supabase
          .from('profiles')
          .select('id, mining_end_time')
          .eq('referred_by', user.id);
        const activeTeamCount = teamMembers ? teamMembers.filter(m => m.mining_end_time > Date.now()).length : 0;
        const recalculatedRate = calculateMiningRate(safeProfile, activeTeamCount);
        safeProfile.mining_rate = recalculatedRate;
        // NOTE: mining_rate is no longer written directly — server updates it via RPCs

        setData(safeProfile);
        setDataLoading(false); // ← Profile data is ready, show the UI

        // Pre-calculate the TRUE live balance including active mining earnings
        // so the correct number shows from frame 1 — no visible jump after load
        const now = Date.now();
        const initialLiveBalance = (safeProfile.mining_end_time > now && safeProfile.last_mine_time)
          ? safeProfile.balance + ((now - safeProfile.last_mine_time) / (1000 * 60 * 60)) * safeProfile.mining_rate
          : safeProfile.balance;
        setLiveBalance(initialLiveBalance);

        // ✅ FIX: Set isMining immediately on load instead of waiting up to 1s
        // for the timer interval to tick. Without this, the Start button is briefly
        // enabled on every app restart even when a session is already active,
        // allowing the user to accidentally tap it and trigger an ad.
        if (safeProfile.mining_end_time > now) {
          setIsMining(true);
          const diff = safeProfile.mining_end_time - now;
          const totalDuration = 24 * 60 * 60 * 1000;
          const elapsed = totalDuration - diff;
          setProgressPercent((elapsed / totalDuration) * 100);
          const h = Math.floor(diff / (1000 * 60 * 60));
          const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const s = Math.floor((diff % (1000 * 60)) / 1000);
          setTimeLeft(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`);
        } else {
          setIsMining(false);
        }
        setLastNotifiedBalance(safeProfile.balance || 0);

        // === NEW: CHECK AND SEND INITIAL WELCOME IF NOT SENT (for existing users with balance 0) ===
        if (safeProfile.balance === 0 && !safeProfile.has_sent_welcome) {
          await insertNotification(
            session.user.id,
            'Welcome to $KEEP Network!',
            'Start Earning $KEEP by just Tapping on Home $KEEP icon',
            'welcome'
          );
          await supabase.from('profiles').update({ has_sent_welcome: true }).eq('id', session.user.id);
        }

        // === NEW: CHECK AND SEND INITIAL RANK IF NOT SENT (for low-balance users) ===
        if (safeProfile.balance < 100 && !safeProfile.has_sent_initial_rank) {
          const startingRank = safeProfile.balance >= 100 ? 'Rookie' : 'Noob';
          await insertNotification(
            session.user.id,
            '🏆 Your Starting Rank',
            `Welcome! You are currently at ${startingRank} rank. Mine daily to level up!`,
            'rank'
          );
          await supabase.from('profiles').update({ has_sent_initial_rank: true }).eq('id', session.user.id);
        }

        // Check for completed mining session on load
        // ✅ CRITICAL FIX: Update dataRef.current synchronously before calling
        // handleMiningCompletion. The useEffect that syncs dataRef runs AFTER
        // the render, but we call handleMiningCompletion() immediately here.
        // Without this, dataRef.current still has the stale initial state
        // (mining_end_time = 0) and the completion guard returns early.
        dataRef.current = safeProfile;
        handleMiningCompletion();

      } else {
        console.error('Unexpected profile fetch error:', error);
        setDataLoading(false); // ← FIX: release loading state on all error paths
      }
    };

    fetchProfile();

    const channel = supabase.channel('schema-db-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'profiles',
        filter: `id=eq.${session.user.id}`
      }, (payload) => {
        setData(prev => ({
          ...prev,
          ...payload.new,
          security_circle: payload.new.security_circle || []
        }));
        setSecurityCircle(payload.new.security_circle || []);

        // CRITICAL: Do NOT overwrite liveBalance if mining is active.
        // During mining, the timer recalculates liveBalance every second using last_mine_time.
        // Overwriting with payload.new.balance here would revert the instant boost UI update
        // and cause a visible 1-2s lag every time the DB save triggers realtime.
        const nowMs = Date.now();
        if (!payload.new.mining_end_time || payload.new.mining_end_time <= nowMs) {
          // Not mining — safe to sync liveBalance directly from DB
          setLiveBalance(payload.new.balance);
        }
        // If mining, liveBalance is managed by the timer effect — leave it alone.

        // New: Update toggles on realtime change
        setNotificationsEnabled(payload.new.notifications_enabled !== undefined ? payload.new.notifications_enabled : true);
        setSoundsEnabledState(payload.new.sounds_enabled !== undefined ? payload.new.sounds_enabled : true);

        handleMiningCompletion(); // Check on realtime update
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [session]);

  // ── Re-fetch profile from DB when app comes to foreground ──────────────────
  // This ensures boosts_used (and other fields) are always in sync with DB
  // after the user backgrounds and returns — e.g. if a session completed or
  // boosts were applied on another device while the app was in background.
  useEffect(() => {
    if (!Capacitor.isNativePlatform() || !session?.user?.id) return;
    let handle;
    App.addListener('appStateChange', async ({ isActive }) => {
      if (!isActive) return;
      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('boosts_used, balance, mining_end_time, mining_rate, streak, last_mine_time, last_completed_time')
          .eq('id', session.user.id)
          .single();
        if (!error && profile) {
          setData(prev => ({ ...prev, ...profile }));
        }
      } catch (e) {
        console.warn('[Mining] foreground re-fetch failed:', e);
      }
    }).then(h => { handle = h; });
    return () => { handle?.remove?.(); };
  }, [session]);

  // Notifications Fetch and Realtime
  // ✅ FIX 2: Incremental state update instead of full refetch on every change.
  // Before: fetchNotifications() on EVERY realtime event = full DB read per event.
  // After:  patch local state with just the changed record — zero extra queries.
  useEffect(() => {
    fetchNotifications(); // Initial load only

    const notifChannel = supabase.channel('notifications-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${session.user.id}`
      }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setNotifications(prev => [payload.new, ...prev].slice(0, 50));
        } else if (payload.eventType === 'UPDATE') {
          setNotifications(prev => prev.map(n => n.id === payload.new.id ? payload.new : n));
        } else if (payload.eventType === 'DELETE') {
          setNotifications(prev => prev.filter(n => n.id !== payload.old?.id));
        }
      })
      .subscribe();

    return () => supabase.removeChannel(notifChannel);
  }, [session.user.id]);

  // ─── ANNOUNCEMENT FETCH on load ──────────────────────────────────────────────
  useEffect(() => {
    fetchAndShowAnnouncement();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── TICKET CHAT — realtime subscription while chat is open ──────────────────
  useEffect(() => {
    if (currentView !== 'ticket_chat' || !activeTicket) return;
    const unsub = subscribeTicketChat(activeTicket.id);
    return unsub;
  }, [currentView, activeTicket]); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── SCROLL ticket chat to bottom on new message ─────────────────────────────
  useEffect(() => {
    ticketChatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticketReplies]);

  // === RANK & WELCOME NOTIFICATIONS (Improved & Reliable) ===
  useEffect(() => {
    if (!data.balance || data.balance === lastNotifiedBalance) return;

    const currentBalance = data.balance;

    // Fix #11: Wrap async work in an inner async function — useEffect callback cannot be async
    const handleBalanceNotifications = async () => {
      // Welcome message for absolute first earnings (only once, DB-persisted so survives refresh)
      if (!data.has_sent_welcome && currentBalance > 0) {
        await insertNotification(
          session.user.id,
          '🎉 Amazing! First Earning',
          `You've started mining and earned your first $KEEP! Keep going!`,
          'general'
        );
        await supabase.from('profiles').update({ has_sent_welcome: true }).eq('id', session.user.id);
        setData(prev => ({ ...prev, has_sent_welcome: true }));
      }

      // Rank upgrades
      const rankThresholds = [100, 500, 1000, 5000, 10000, 25000, 50000, 75000, 100000, 500000, 1000000];
      const rankNames = ['Rookie', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ruby', 'Sapphire', 'Emerald', 'Obsidian', 'Mythic'];

      for (let i = 0; i < rankThresholds.length; i++) {
        if (lastNotifiedBalance < rankThresholds[i] && currentBalance >= rankThresholds[i]) {
          const rankName = rankNames[i] || 'Legendary';
          await insertNotification(
            session.user.id,
            '🏆 Rank Upgraded!',
            `Congratulations! You've reached ${rankName} rank with ${currentBalance.toFixed(2)} $KEEP!`,
            'rank'
          );
        }
      }

      // Update last notified balance
      setLastNotifiedBalance(currentBalance);
    };

    handleBalanceNotifications();
  }, [data.balance, data.has_sent_welcome]);

  // --- HALVING SYSTEM: Fetch config from Supabase app_config + realtime ---
  // pg_cron fires trigger_halving_if_due() every 1 min server-side (primary trigger).
  // Realtime pushes halving_applied=true to ALL open clients instantly.
  // Client backup trigger retries every 10 min if pg_cron is delayed.
  useEffect(() => {
    const fetchHalvingConfig = async () => {
      try {
        const { data } = await supabase
          .from('app_config')
          .select('key, value')
          .in('key', ['halving_target', 'halving_applied', 'halving_new_rate']);

        if (data && data.length > 0) {
          const cfg = {};
          data.forEach(row => { cfg[row.key] = row.value; });
          if (cfg.halving_new_rate) setHalvingNewRate(parseFloat(cfg.halving_new_rate));
          if (cfg.halving_applied === 'true') {
            setHalvingApplied(true);
          } else if (cfg.halving_target) {
            setHalvingTarget(parseInt(cfg.halving_target, 10));
          }
        }
      } catch (err) {
        console.warn('[Halving] Config fetch failed (non-fatal):', err);
      }
    };
    fetchHalvingConfig();

    // Realtime: fires on ALL open clients the instant pg_cron applies halving.
    const halvingChannel = supabase.channel('halving-config-watch')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'app_config',
      }, (payload) => {
        if (payload.new?.key === 'halving_applied' && payload.new?.value === 'true') {
          setHalvingApplied(true);
        }
        if (payload.new?.key === 'halving_new_rate') {
          setHalvingNewRate(parseFloat(payload.new.value));
        }
      })
      .subscribe();

    return () => supabase.removeChannel(halvingChannel);
  }, []);

  // --- CLIENT BACKUP TRIGGER: fires when timer hits 0 on client ---
  // Safety net in case pg_cron is delayed. Retries every 10 min.
  // trigger_halving_if_due() is idempotent — safe to call multiple times.
  useEffect(() => {
    if (!halvingTarget || halvingApplied) return;

    const tryClientTrigger = async () => {
      if (Date.now() < halvingTarget || halvingApplied) return;
      try {
        console.log('[Halving] Client backup trigger firing...');
        const { data: result } = await supabase.rpc('trigger_halving_if_due');
        if (result?.status === 'applied' || result?.status === 'already_applied') {
          console.log('[Halving] Confirmed applied');
          setHalvingApplied(true);
        } else {
          console.warn('[Halving] Status:', result?.status, '— retrying in 10 min');
        }
      } catch (err) {
        console.warn('[Halving] Backup trigger error, retrying in 10 min:', err);
      }
    };

    tryClientTrigger();
    const retryInterval = setInterval(tryClientTrigger, 10 * 60 * 1000);
    return () => clearInterval(retryInterval);
  }, [halvingTarget, halvingApplied]);

  // --- HALVING COUNTDOWN TICK: stops automatically once halvingApplied is true ---
  useEffect(() => {
    if (!halvingTarget || halvingApplied) return;

    const updateCountdown = () => {
      const now = Date.now();
      const diff = halvingTarget - now;
      if (diff <= 0) {
        setHalvingCountdown({ hours: '00', minutes: '00', seconds: '00', expired: true });
        return;
      }
      const totalSeconds = Math.floor(diff / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      setHalvingCountdown({
        hours: String(hours).padStart(2, '0'),
        minutes: String(minutes).padStart(2, '0'),
        seconds: String(seconds).padStart(2, '0'),
        expired: false,
      });
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [halvingTarget, halvingApplied]);

  // ✅ FIX 3: Team fetch — eliminated infinite dependency loop.
  // REMOVED from deps: data.team_size, data.mining_rate, data.streak,
  //                    data.boosts_used, data.security_circle
  // Those deps caused fetchTeam() → updates mining_rate via setData →
  // effect re-triggers → fetchTeam() again → infinite loop of DB queries.
  // The team tab only needs a fresh fetch when the user navigates to it.
  useEffect(() => {
    if (currentView !== 'team') return;

    setLoadingTeam(true);

    const fetchTeam = async () => {
      const { data: teamMembers, error } = await supabase
        .from('profiles')
        .select('id, username, avatar_id, mining_end_time, last_mine_time, balance')
        .eq('referred_by', session.user.id);

      if (teamMembers) {
        setEarningTeam(teamMembers);
        const activeCount = teamMembers.filter(m => m.mining_end_time > Date.now()).length;
        const totalSize = teamMembers.length;
        setActiveTeamSize(activeCount);

        // Update local UI state only (display). Real DB writes for team_size and
        // mining_rate happen server-side in start_mining_session RPC.
        setData(prev => {
          const newRate = calculateMiningRate(prev, activeCount);
          const updates = {};
          if (totalSize !== prev.team_size) updates.team_size = totalSize;
          if (Math.abs(newRate - prev.mining_rate) > 0.001) updates.mining_rate = newRate;
          return Object.keys(updates).length > 0 ? { ...prev, ...updates } : prev;
        });

      } else {
        setEarningTeam([]);
      }
      setLoadingTeam(false);
    };

    fetchTeam();

    // Real-time: patch state incrementally — do NOT call fetchTeam() on every event
    const teamChannel = supabase.channel('team-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'profiles',
        filter: `referred_by=eq.${session.user.id}`
      }, (payload) => {
        if (payload.eventType === 'UPDATE') {
          setEarningTeam(prev => {
            const updated = prev.map(m => m.id === payload.new.id ? { ...m, ...payload.new } : m);
            setActiveTeamSize(updated.filter(m => m.mining_end_time > Date.now()).length);
            return updated;
          });
        } else if (payload.eventType === 'INSERT') {
          setEarningTeam(prev => {
            const updated = [...prev, payload.new];
            setActiveTeamSize(updated.filter(m => m.mining_end_time > Date.now()).length);
            return updated;
          });
        } else if (payload.eventType === 'DELETE') {
          setEarningTeam(prev => {
            const updated = prev.filter(m => m.id !== payload.old?.id);
            setActiveTeamSize(updated.filter(m => m.mining_end_time > Date.now()).length);
            return updated;
          });
        }
      })
      .subscribe();

    return () => supabase.removeChannel(teamChannel);

  }, [currentView, session.user.id]); // ✅ Only 2 deps — loop eliminated

  // --- Active Team Size Fetch for Earning Mechanics (Hoisted to top level) ---
  useEffect(() => {
    if (currentView === 'earning_mechanics') {
      const fetchActiveTeam = async () => {
        const { data: teamMembers } = await supabase
          .from('profiles')
          .select('mining_end_time')
          .eq('referred_by', session.user.id);
        const activeCount = teamMembers ? teamMembers.filter(m => m.mining_end_time > Date.now()).length : 0;
        setActiveTeamSize(activeCount);
      };
      fetchActiveTeam();
    }
  }, [currentView]);

  // --- LEADERBOARD FETCH ---
  useEffect(() => {
    if (currentView === 'leaderboard') {
      const fetchLeaderboard = async () => {
        setLoadingLeaderboard(true);
        const { data, error } = await supabase
          .from('profiles')
          .select('username, balance, avatar_id')
          .order('balance', { ascending: false })
          .limit(50);

        if (!error && data) {
          setLeaderboardData(data);
        }
        setLoadingLeaderboard(false);
      };
      fetchLeaderboard();
    }
  }, [currentView]);

  // ✅ FIX 4: Timer reads from dataRef — no longer needs `data` in deps.
  // Before: [data, currentView] → interval rebuilds on every realtime update
  //         = the interval was being torn down/recreated dozens of times/hour.
  // After:  [currentView] only → one stable interval, always reads fresh data via ref.
  useEffect(() => {
    const interval = setInterval(() => {
      const d = dataRef.current; // Always fresh, no stale closure
      const now = Date.now();
      if (d.mining_end_time > now) {
        if (currentView === 'home') {
          setIsMining(true);
          const diff = d.mining_end_time - now;
          const totalDuration = 24 * 60 * 60 * 1000;
          const elapsed = totalDuration - diff;
          const pct = (elapsed / totalDuration) * 100;
          setProgressPercent(pct);

          const h = Math.floor(diff / (1000 * 60 * 60));
          const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const s = Math.floor((diff % (1000 * 60)) / 1000);
          setTimeLeft(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);

          const timeElapsedMs = now - d.last_mine_time;
          const earnedSoFar = (timeElapsedMs / (1000 * 60 * 60)) * d.mining_rate;
          setLiveBalance(d.balance + earnedSoFar);
        }
      } else {
        if (currentView === 'home') {
          setIsMining(false);
          setTimeLeft('24:00:00');
          setProgressPercent(0);
          setLiveBalance(d.balance);
        }
        handleMiningCompletion();
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [currentView]); // ✅ Stable — only rebuilds when user switches tabs

  useEffect(() => {
    let timer;
    if (boostCooldown > 0) {
      timer = setInterval(() => {
        setBoostCooldown(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [boostCooldown]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentBannerIndex(p => p === banners.length - 1 ? 0 : p + 1), 4000);
    return () => clearInterval(timer);
  }, [banners.length]);

  // ═══════════════════════════════════════════════════════════════════
  //  NOTIFICATION PERMISSION CHECK — fires on every app start / login
  //
  //  Runs once dataLoading flips to false (profile is ready).
  //  Uses actual OS permission status as the source of truth:
  //    • Already granted  → schedules if mining active, no modal
  //    • OS denied        → silent (user must go to Settings)
  //    • Never asked      → shows modal (unless snoozed < 3 days)
  //    • "Not Now"        → snoozed 3 days via localStorage
  // ═══════════════════════════════════════════════════════════════════
  useEffect(() => {
    if (dataLoading) return;
    const activeEndTime = dataRef.current?.mining_end_time > Date.now()
      ? dataRef.current.mining_end_time
      : null;
    // Short delay so the rest of the UI renders first
    const t = setTimeout(() => checkAndRequestNotifPermission(activeEndTime), 1800);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataLoading]);

  // --- startMiningSession: All game-state writes are server-side via RPC ---
  const startMiningSession = async () => {
    // Fetch active team count to pass to RPC (server also verifies this independently)
    const { data: teamMembers } = await supabase
      .from('profiles')
      .select('id, mining_end_time')
      .eq('referred_by', session.user.id);
    const activeTeamCount = teamMembers
      ? teamMembers.filter(m => m.mining_end_time > Date.now()).length
      : 0;

    // ── SERVER-SIDE SESSION START ───────────────────────────────────────────
    // The RPC: reads base_rate from app_config, counts real team/circle/boosts
    // from DB, calculates and writes mining_rate, streak, timestamps atomically.
    // No client-calculated values are trusted for game state.
    const { data: result, error } = await supabase.rpc('start_mining_session', {
      p_active_team_count: activeTeamCount,
    });

    if (error || !result?.success) {
      console.error('[Mining] start_mining_session failed:', error || result?.reason);
      return;
    }

    const updates = {
      streak:          result.streak,
      last_mine_time:  Date.now(),
      mining_end_time: result.end_time,
      mining_rate:     result.mining_rate,
    };

    setIsMining(true);
    isCompletingRef.current = false;    // reset mutex for new session
    completionShownRef.current = false; // allow completion modal for new session
    setData(prev => ({ ...prev, ...updates }));

    // Schedule native OS notifications: session-end + 12-hr streak reminder
    scheduleLocalNotifications(result.end_time);
  };

  const applyBoost = async () => {
    // ✅ FIX: Read from dataRef.current — NOT the `data` closure value.
    //
    // WHY THIS BUG EXISTED:
    //   applyBoost is passed as onReward callback to showRewardedAd(applyBoost).
    //   The ad takes 15–30 seconds to play. During that time, the live balance
    //   timer fires every 1 second, triggering re-renders. Each re-render creates
    //   a NEW applyBoost closure with updated `data`. But showRewardedAd's
    //   internal onReward variable still points to the OLD applyBoost captured
    //   at click time — with STALE data.boosts_used. Reading stale
    //   boosts_used causes the optimistic update to use the wrong count, and
    //   the RPC reversion logic uses the wrong snapshot for rollback, making
    //   the boost appear to silently do nothing or double-deduct on retry.
    //
    //   dataRef.current is always kept in sync via:
    //     useEffect(() => { dataRef.current = data; }, [data]);
    //   so it always reads the freshest profile values no matter when it runs.
    const snapshot = dataRef.current;
    const currentUsed = snapshot.boosts_used || 0;

    // Guard: do not apply if already maxed out (DB is source of truth)
    if (currentUsed >= MAX_BOOSTS) {
      console.warn('[Boost] Already at max boosts — skipping');
      return;
    }

    // ── SERVER-SIDE VERIFICATION ──────────────────────────────────────────
    // We call the RPC FIRST without optimistic UI to avoid the state divergence
    // where the optimistic update fires then gets reverted (causing 7→0 flicker).
    // The RPC is fast (<1s) so the UX difference is negligible.
    const { data: result, error } = await supabase.rpc('apply_boost');

    if (error || !result?.success) {
      console.error('[Boost] apply_boost RPC failed:', error || result?.reason);
      // Show feedback without touching state (DB is unchanged)
      return;
    }

    // ── Sync UI with server-authoritative values from RPC response ────────
    // result.boosts_used and result.balance come directly from the DB row
    // after the atomic update — always correct, never stale.
    const pastEarningsMs = isMining ? (Date.now() - snapshot.last_mine_time) : 0;
    const pastEarnings   = (pastEarningsMs / (1000 * 60 * 60)) * snapshot.mining_rate;
    const optimisticRate = calculateMiningRate(
      { ...snapshot, boosts_used: result.boosts_used },
      activeTeamSize
    );

    setData(prev => ({
      ...prev,
      balance:     result.balance,
      // result.boosts_used may be undefined if the RPC doesn't return it.
      // Fall back to currentUsed + 1 so UI always increments correctly.
      boosts_used: result.boosts_used ?? (currentUsed + 1),
      mining_rate: result.mining_rate ?? optimisticRate,
    }));
    setBoostCooldown(30);
    if (!isMining) {
      setLiveBalance(result.balance);
    } else {
      setLiveBalance(result.balance + pastEarnings);
    }
  };

  const handleBannerClick = (link) => window.open(link, '_blank');

  const handleLogoutConfirm = async () => {
    setShowLogoutConfirm(false);
    await supabase.auth.signOut();
  };
  const handleDeleteAccountConfirm = async () => {
    setShowDeleteConfirm(false);
    setIsDeleting(true);
    try {
      const response = await supabase.functions.invoke('delete-user-account', {
        // Add this to see raw response if needed
      });

      console.log('Raw invoke response:', response); // Check this in console!

      const { data: deleteResult, error: deleteError } = response;

      if (deleteError) {
        console.error('Invoke error:', deleteError);
        // Still try to sign out if it might have succeeded server-side
        await supabase.auth.signOut();
        showAlert('Account may have been deleted. You are now logged out.');
        return;
      }

      if (deleteResult?.success) {
        await supabase.auth.signOut();
        // Optional: show success message
        showAlert('✅ Account deleted successfully!');
      } else {
        throw new Error('Deletion failed on server');
      }
    } catch (err) {
      console.error('Delete catch:', err);
      // Force logout anyway — server logs show success
      await supabase.auth.signOut();
      showAlert('Account deleted. You are now logged out.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditProfile = () => {
    setEditUsername(data.username);
    setEditAvatarId(data.avatar_id);
    setIsEditingProfile(true);
  };

  const saveProfile = async () => {
    const trimmedUsername = editUsername.trim();
    if (!trimmedUsername) {
      showAlert(t('username_required') || 'Username is required.');
      return;
    }

    const isUnique = await checkUsernameUnique(trimmedUsername);
    if (!isUnique) {
      showAlert(`${t('username_exists') || 'Username already exists.'} Please choose a different username.`);
      return;
    }

    setIsSavingProfile(true);
    const updates = { username: trimmedUsername, avatar_id: editAvatarId, referral_code: trimmedUsername };
    const { error } = await supabase.from('profiles').update(updates).eq('id', session.user.id);

    if (error) {
      console.error('Error saving profile:', error);
      showAlert(t('update_failed') || 'Failed to update profile. Please try again.');
      setIsSavingProfile(false);
      return;
    }

    setData(prev => ({ ...prev, ...updates }));
    setIsSavingProfile(false);

    // Show loading overlay while ad loads, then success modal after ad closes
    setShowProfileAdLoading(true);
    showInterstitialAd(() => {
      setShowProfileAdLoading(false);
      setIsEditingProfile(false);
      playSuccessSound();
      setProfileSuccessType('profile');
    });
  };

  // --- FULL-SCREEN UPDATE HANDLERS ---
  const updateEmail = async () => {
    if (!newEmail || newEmail === session.user.email) return;
    setUpdating(true);
    try {
      const { error } = await supabase.auth.updateUser({ email: newEmail });
      if (error) throw error;
      // Show loading overlay while ad loads, then success modal after ad closes
      setShowProfileAdLoading(true);
      showInterstitialAd(() => {
        setShowProfileAdLoading(false);
        playSuccessSound();
        setProfileSuccessType('email');
        setShowUpdateEmailView(false);
        setNewEmail('');
      });
      // After email update, check confirmation status
      const { data: { user } } = await supabase.auth.getUser();
      if (!user.email_confirmed_at) {
        setIsEmailVerified(false);
        setShowEmailVerifyModal(true);
      }
    } catch (err) {
      showAlert(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const updatePassword = async () => {
    if (!newPassword || newPassword !== confirmPassword || newPassword.length < 6) {
      showAlert(t('passwords_mismatch'));
      return;
    }
    setUpdating(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      // Show loading overlay while ad loads, then success modal after ad closes
      setShowProfileAdLoading(true);
      showInterstitialAd(() => {
        setShowProfileAdLoading(false);
        playSuccessSound();
        setProfileSuccessType('password');
        setShowUpdatePasswordView(false);
        setNewPassword('');
        setConfirmPassword('');
      });
    } catch (err) {
      showAlert(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleSubmitFeedback = async () => {
    if (!feedbackSubject || feedbackSubject.trim().length < 3) {
      showAlert('\u274c Subject must be at least 3 characters.');
      return;
    }
    if (!feedbackDesc || feedbackDesc.trim().length < 10) {
      showAlert('\u274c Description must be at least 10 characters. Please provide more detail.');
      return;
    }
    setIsSendingFeedback(true);
    try {
      const userEmail = session.user.email || data.email || 'unknown@keepnetwork.app';
      const { error } = await supabase.from('support_tickets').insert({
        user_id: session.user.id,
        email: userEmail,
        type: feedbackType,
        subject: feedbackSubject.trim(),
        description: feedbackDesc.trim(),
        status: 'new'
      });
      if (error) {
        console.error('[Feedback] Insert error:', error.message);
        showAlert('\u274c Failed to send: ' + error.message);
        setIsSendingFeedback(false);
        return;
      }
      showAlert(t('report_sent'));
      setFeedbackSubject('');
      setFeedbackDesc('');
      setFeedbackType('Bug');
      setIsSendingFeedback(false);
      setCurrentView('settings');
    } catch (e) {
      console.error('[Feedback] Unexpected error:', e);
      showAlert('\u274c Something went wrong. Please try again.');
      setIsSendingFeedback(false);
    }
  };

  // ─── SUPPORT TICKET FUNCTIONS ────────────────────────────────────────────────

  /** Fetch all tickets for the current user */
  const fetchMyTickets = async () => {
    setLoadingTickets(true);
    const { data: tickets } = await supabase
      .from('support_tickets')
      .select('*')
      .eq('user_id', session.user.id)
      .order('updated_at', { ascending: false });
    setMyTickets(tickets || []);
    setLoadingTickets(false);
  };

  /** Open a ticket's chat — load replies + subscribe realtime */
  const openTicketChat = async (ticket) => {
    setActiveTicket(ticket);
    const { data } = await supabase
      .from('ticket_replies')
      .select('*')
      .eq('ticket_id', ticket.id)
      .order('created_at');
    setTicketReplies(data || []);
    setCurrentView('ticket_chat');
  };

  /** Subscribe to realtime replies + status changes for the active ticket (called in useEffect) */
  const subscribeTicketChat = (ticketId) => {
    const ch = supabase.channel('ticket-user-' + ticketId)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'ticket_replies',
        filter: `ticket_id=eq.${ticketId}`,
      }, payload => {
        setTicketReplies(prev => {
          // Dedup: if we already have this real id OR an optimistic placeholder
          // with same sender+message, don't add a duplicate
          const alreadyExists = prev.some(m =>
            m.id === payload.new.id ||
            (m._optimistic &&
              m.sender_id === payload.new.sender_id &&
              m.message === payload.new.message)
          );
          if (alreadyExists) {
            // Replace optimistic with real row
            return prev.map(m =>
              (m._optimistic &&
                m.sender_id === payload.new.sender_id &&
                m.message === payload.new.message)
                ? payload.new
                : m
            );
          }
          return [...prev, payload.new];
        });
      })
      // ← Listen for admin status changes (close, reopen, in_progress, etc.)
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'support_tickets',
        filter: `id=eq.${ticketId}`,
      }, payload => {
        // Update the active ticket state so UI reacts (hides input, shows reopen, etc.)
        setActiveTicket(prev => prev ? { ...prev, ...payload.new } : prev);
        // Also refresh the ticket list so the status badge updates
        setMyTickets(prev => prev.map(t => t.id === ticketId ? { ...t, ...payload.new } : t));
      })
      .subscribe();
    return () => supabase.removeChannel(ch);
  };

  /** User sends a reply on their ticket */
  const sendTicketReply = async () => {
    const msgText = ticketMsg.trim();
    if (!msgText || !activeTicket) return;
    setSendingTicketMsg(true);

    // Optimistic update: show message instantly before DB round-trip
    const optimisticId = 'optimistic-' + Date.now();
    const optimisticMsg = {
      id: optimisticId,
      ticket_id: activeTicket.id,
      sender_id: session.user.id,
      role: 'user',
      message: msgText,
      created_at: new Date().toISOString(),
      _optimistic: true,
    };
    setTicketMsg('');
    setTicketReplies(prev => [...prev, optimisticMsg]);

    const { data: inserted, error } = await supabase
      .from('ticket_replies')
      .insert({
        ticket_id: activeTicket.id,
        sender_id: session.user.id,
        role: 'user',
        message: msgText,
      }).select().single();

    if (error) {
      // Roll back optimistic message on failure
      setTicketReplies(prev => prev.filter(m => m.id !== optimisticId));
      setTicketMsg(msgText);
      console.error('[Chat] Send failed:', error.message);
    } else if (inserted) {
      // Replace placeholder with real DB row
      setTicketReplies(prev => prev.map(m => m.id === optimisticId ? inserted : m));
    }

    setSendingTicketMsg(false);
  };

  /** User requests to reopen a closed ticket */
  const reopenTicket = async (ticketId) => {
    const { data } = await supabase.rpc('user_reopen_ticket', { p_ticket_id: ticketId });
    if (data?.success) {
      setMyTickets(prev => prev.map(t =>
        t.id === ticketId ? { ...t, status: 'open', closed_at: null } : t
      ));
      if (activeTicket?.id === ticketId) setActiveTicket(prev => ({ ...prev, status: 'open', closed_at: null }));
      showAlert('✅ Ticket reopened!');
    } else if (data?.reason === 'expired') {
      showAlert('⏰ The 24-hour reopen window has passed. Please submit a new ticket.');
    } else {
      showAlert('Could not reopen ticket. Please try again.');
    }
  };

  /** Fetch active app announcement and show modal if needed */
  const fetchAndShowAnnouncement = async () => {
    try {
      const { data } = await supabase
        .from('app_announcements')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      if (!data) return;
      const seenKey = `seen_announcement_${data.id}`;
      if (data.show_once && localStorage.getItem(seenKey)) return;
      setActiveAnnouncement(data);
      setShowAnnouncementModal(true);
    } catch { /* no announcement — non-fatal */ }
  };

  // --- TEAM HANDLERS ---
  // Generates a unique referral link combining Play Store URL + referral code
  const getReferralLink = () => {
    const playStoreUrl = 'https://play.google.com/store/apps/details?id=com.keepnetwork.app';
    const referralCode = data.username; // username is used as referral code
    return `${playStoreUrl}&referral=${encodeURIComponent(referralCode)}`;
  };

  // Copies ONLY the referral code (username) to clipboard
  const copyToClipboard = () => {
    const code = data.username;
    const doCopy = () => {
      try {
        const el = document.createElement('textarea');
        el.value = code;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        showAlert(t('invite_copied') || '✅ Referral code copied!');
      } catch (e) {
        showAlert('Your code is: ' + code);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code)
        .then(() => showAlert(t('invite_copied') || '✅ Referral code copied!'))
        .catch(doCopy);
    } else {
      doCopy();
    }
  };

  const shareInvite = async () => {
    const referralLink = getReferralLink();
    const shareText = `Join me on $KEEP Network and start earning $KEEP! 🚀\n\nUse my referral code: ${data.username}\n\nDownload the app:`;

    // navigator.share works natively on Android/iOS (opens share sheet)
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join $KEEP Network!',
          text: shareText,
          url: referralLink,
        });
        return;
      } catch (err) {
        if (err.name === 'AbortError') return; // user cancelled — do nothing
      }
    }

    // Fallback: silently copy to clipboard
    const fullText = `${shareText}\n${referralLink}`;
    try {
      await navigator.clipboard.writeText(fullText);
      showAlert('✅ Invite link copied! Paste it anywhere to share.');
    } catch {
      showAlert('Your referral code is: ' + data.username);
    }
  };

  // Fix #15: Ping now actually sends a notification to the target user
  const handlePing = async (memberId) => {
    setPingCooldowns(prev => ({ ...prev, [memberId]: Date.now() + 3600000 }));
    const member = earningTeam.find(m => m.id === memberId);
    await insertNotification(
      memberId,
      'Mining Reminder',
      `Your teammate ${data.username} is waiting for you! Start mining to boost the team.`,
      'general'
    );
    showAlert(t('notification_sent'));
  };

  const handlePingAll = async () => {
    setGlobalPingCooldown(Date.now() + 3600000);
    const inactiveMembers = earningTeam.filter(m => m.mining_end_time <= Date.now());
    for (const member of inactiveMembers) {
      await insertNotification(
        member.id,
        'Mining Reminder',
        `Your teammate ${data.username} wants you to start mining. Don't break the chain!`,
        'general'
      );
    }
    showAlert(t('pinged_members'));
  };

  const toggleSecurityCircle = async (memberId) => {
    const oldCircle = [...securityCircle];
    const isRemoving = oldCircle.includes(memberId);

    if (!isRemoving && oldCircle.length >= 5) {
      showAlert('⚠️ Security circle is full (max 5 members).');
      return;
    }

    // Optimistic UI update
    const newCircle = isRemoving
      ? oldCircle.filter(id => id !== memberId)
      : [...oldCircle, memberId];
    setSecurityCircle(newCircle);
    setData(prev => ({ ...prev, security_circle: newCircle }));

    // ── SERVER-SIDE: validates real user, recalculates mining_rate atomically ──
    const rpcName = isRemoving ? 'remove_from_security_circle' : 'add_to_security_circle';
    const { data: result, error } = await supabase.rpc(rpcName, { p_target_id: memberId });

    if (error || !result?.success) {
      console.error('[Circle]', rpcName, 'failed:', error || result?.reason);
      // Revert optimistic update
      setSecurityCircle(oldCircle);
      setData(prev => ({ ...prev, security_circle: oldCircle }));
      showAlert('❌ Failed to update security circle. Please try again.');
      return;
    }

    // Sync mining_rate from server
    if (result.mining_rate !== undefined) {
      setData(prev => ({ ...prev, mining_rate: result.mining_rate }));
    }
    playSuccessSound();
  };

  // --- UPDATED SETTINGS ITEM COMPONENT (With Toggles & Links) ---
  const SettingsItem = ({ icon: Icon, label, value, isToggle, isDestructive, onClick, toggleValue, onToggle }) => (
    <div className="announcement-item border-b" onClick={onClick || undefined} style={{ alignItems: 'center', padding: '16px 10px', cursor: (onClick || isToggle) ? 'pointer' : 'default' }}>
      {Icon && <Icon size={22} color={isDestructive ? '#ef4444' : '#8224bf'} style={{ marginRight: '12px' }} />}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <span style={{ fontSize: '0.95rem', fontWeight: '600', color: isDestructive ? '#ef4444' : '#1e293b' }}>{label}</span>
      </div>
      {value && <span style={{ fontSize: '0.85rem', color: '#94a3b8', marginRight: '8px' }}>{value}</span>}
      {isToggle ? (
        <button
          onClick={(e) => { e.stopPropagation(); onToggle(!toggleValue); }}
          style={{
            width: '40px', height: '22px', background: toggleValue ? '#8224bf' : '#e2e8f0',
            borderRadius: '20px', position: 'relative', border: 'none', cursor: 'pointer',
            transition: 'background 0.2s'
          }}
        >
          <div style={{
            width: '18px', height: '18px', background: 'white', borderRadius: '50%',
            position: 'absolute', top: '2px', left: toggleValue ? '20px' : '2px',
            transition: 'left 0.2s'
          }}></div>
        </button>
      ) : (
        <ChevronRight size={18} color="#cbd5e1" />
      )}
    </div>
  );


  // Block all views if not verified
  if (!isEmailVerified) {
    return (
      <div className="content-scroll" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
        <Mail size={64} style={{ marginBottom: '1rem', opacity: 0.5 }} />
        <h2 style={{ color: '#1e293b', marginBottom: '1rem' }}>Email Verification Required</h2>
        <p>Please verify your email to access the app.</p>
        <EmailVerificationModal onClose={() => { }} t={t} playSuccessSound={playSuccessSound} onAlert={showAlert} />
      </div>
    );
  }

  // --- FULL-SCREEN VIEWS (Earning Mechanics, Update Email, Update Password) ---
  if (currentView === 'earning_mechanics') {
    return (
      <EarningMechanics
        onBack={() => setCurrentView('home')}
        baseRate={halvingNewRate}
        teamSize={activeTeamSize}
        securityCircleCount={securityCircle.length}
        boostsUsed={data.boosts_used}
        balance={liveBalance}
        streak={data.streak}
      />
    );
  }

  if (currentView === 'notifications') {
    return (
      <NotificationsView
        notifications={notifications}
        loadingNotifications={loadingNotifications}
        onMarkAsRead={markAsRead}
        onBack={() => setCurrentView('home')}
        t={t}
      />
    );
  }

  if (showUpdateEmailView) {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'white', zIndex: 100, display: 'flex', flexDirection: 'column' }}>
        <div style={{ paddingTop: 'max(1.5rem, calc(var(--sat) + 0.75rem))', paddingLeft: '1.5rem', paddingRight: '1.5rem', paddingBottom: '1rem', display: 'flex', alignItems: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
          <button onClick={() => setShowUpdateEmailView(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', marginRight: '1rem' }}>
            <ArrowLeft size={24} />
          </button>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b' }}>{t('update_email')}</h2>
        </div>
        <div style={{ padding: '2rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <p style={{ textAlign: 'center', color: '#64748b', lineHeight: '1.5', marginBottom: '2rem' }}>
            {t('update_email_desc')}
          </p>
          <input
            className="form-input"
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder={t('new_email_ph')}
            style={{ marginBottom: '1rem' }}
          />
          <button
            onClick={updateEmail}
            disabled={updating || !newEmail}
            style={{
              width: '100%', padding: '16px', borderRadius: '30px', border: 'none',
              background: updating ? '#94a3b8' : '#8224bf', color: 'white', fontWeight: '700', fontSize: '1rem',
              cursor: updating ? 'not-allowed' : 'pointer'
            }}
          >
            {updating ? <Loader2 className="ad-spinner" size={18} /> : t('save')}
          </button>
        </div>
      </div>
    );
  }

  if (showUpdatePasswordView) {
    return (
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'white', zIndex: 100, display: 'flex', flexDirection: 'column' }}>
        <div style={{ paddingTop: 'max(1.5rem, calc(var(--sat) + 0.75rem))', paddingLeft: '1.5rem', paddingRight: '1.5rem', paddingBottom: '1rem', display: 'flex', alignItems: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
          <button onClick={() => setShowUpdatePasswordView(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', marginRight: '1rem' }}>
            <ArrowLeft size={24} />
          </button>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b' }}>{t('update_password')}</h2>
        </div>
        <div style={{ padding: '2rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <p style={{ textAlign: 'center', color: '#64748b', lineHeight: '1.5', marginBottom: '2rem' }}>
            {t('update_password_desc')}
          </p>
          <input
            className="form-input"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={t('new_password_ph')}
            style={{ marginBottom: '1rem' }}
          />
          <input
            className="form-input"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={t('confirm_password_ph')}
            style={{ marginBottom: '1rem' }}
          />
          <button
            onClick={updatePassword}
            disabled={updating || !newPassword || newPassword !== confirmPassword}
            style={{
              width: '100%', padding: '16px', borderRadius: '30px', border: 'none',
              background: updating ? '#94a3b8' : '#8224bf', color: 'white', fontWeight: '700', fontSize: '1rem',
              cursor: updating ? 'not-allowed' : 'pointer'
            }}
          >
            {updating ? <Loader2 className="ad-spinner" size={18} /> : t('save')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      {/* --- HOME VIEW (With Logo Mining Button + Bell for Notifications) --- */}
      {currentView === 'home' && !selectedAnnouncement && (
        <div className="content-scroll">

          {/* ── SKELETON LOADER: shown for ~1-2s while Supabase profile loads ── */}
          {dataLoading && (
            <div style={{
              position: 'fixed', inset: 0, zIndex: 100,
              background: 'linear-gradient(135deg, #1a0533 0%, #2d0a5e 50%, #1a0533 100%)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: '16px',
            }}>
              <style>{`
                @keyframes shimmer {
                  0% { background-position: -400px 0; }
                  100% { background-position: 400px 0; }
                }
                .skel {
                  border-radius: 12px;
                  background: linear-gradient(90deg, rgba(255,255,255,0.07) 25%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.07) 75%);
                  background-size: 400px 100%;
                  animation: shimmer 1.4s infinite;
                }
              `}</style>
              {/* Fake circle HUD */}
              <div style={{ width: 180, height: 180, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.1)' }}
                className="skel" />
              {/* Fake balance text */}
              <div className="skel" style={{ width: 160, height: 18, borderRadius: 8 }} />
              {/* Fake rate pill */}
              <div className="skel" style={{ width: 120, height: 14, borderRadius: 8 }} />
              {/* Fake action buttons row */}
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <div className="skel" style={{ width: 80, height: 40, borderRadius: 20 }} />
                <div className="skel" style={{ width: 80, height: 40, borderRadius: 20 }} />
                <div className="skel" style={{ width: 80, height: 40, borderRadius: 20 }} />
              </div>
            </div>
          )}

          <div className="curved-header-container">
            {/* LEFT SIDE STACK (Mechanics + Socials) */}
            <div style={{ position: 'absolute', left: '15px', top: 'max(15px, calc(var(--sat) + 8px))', display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center' }}>
              <button className="header-icon-btn" onClick={() => showInterstitialForView(() => setCurrentView('earning_mechanics'))}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="white" viewBox="0 0 16 16">
                  <path d="M8.05 9.6c.336 0 .504-.24.554-.627.04-.534.198-.815.847-1.26.673-.475 1.049-1.09 1.049-1.986 0-1.325-.92-2.227-2.262-2.227-1.02 0-1.792.492-2.1 1.29A1.7 1.7 0 0 0 6 5.48c0 .393.203.64.545.64.272 0 .455-.147.564-.51.158-.592.525-.915 1.074-.915.61 0 1.03.446 1.03 1.084 0 .563-.208.885-.822 1.325-.619.433-.926.914-.926 1.64v.111c0 .428.208.745.585.745" />
                  <path d="m10.273 2.513-.921-.944.715-.698.622.637.89-.011a2.89 2.89 0 0 1 2.924 2.924l-.01.89.636.622a2.89 2.89 0 0 1 0 4.134l-.637.622.011.89a2.89 2.89 0 0 1-2.924 2.924l-.89-.01-.622.636a2.89 2.89 0 0 1-4.134 0l-.622-.637-.89.011a2.89 2.89 0 0 1-2.924-2.924l.01-.89-.636-.622a2.89 2.89 0 0 1 0-4.134l.637-.622-.011-.89a2.89 2.89 0 0 1 2.924-2.924l.89.01.622-.636a2.89 2.89 0 0 1 4.134 0l-.715.698a1.89 1.89 0 0 0-2.704 0l-.92.944-1.32-.016a1.89 1.89 0 0 0-1.911 1.912l.016 1.318-.944.921a1.89 1.89 0 0 0 0 2.704l.944.92-.016 1.32a1.89 1.89 0 0 0 1.912 1.911l1.318-.016.921.944a1.89 1.89 0 0 0 2.704 0l.92-.944 1.32.016a1.89 1.89 0 0 0 1.911-1.912l-.016-1.318.944-.921a1.89 1.89 0 0 0 0-2.704l-.944-.92.016-1.32a1.89 1.89 0 0 0-1.912-1.911z" />
                  <path d="M7.001 11a1 1 0 1 1 2 0 1 1 0 0 1-2 0" />
                </svg>
              </button>

              {/* X (Twitter) Icon - Using Lucide Twitter (bird logo, still official for many apps) */}
              <button className="header-icon-btn social-mini" onClick={() => openExternalLink(SOCIAL_LINKS.x)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="white" viewBox="0 0 16 16">
                  <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z" />
                </svg>
              </button>

              {/* Instagram Icon - Using Lucide Instagram */}
              <button className="header-icon-btn social-mini" onClick={() => openExternalLink(SOCIAL_LINKS.instagram)}>
                <Instagram size={22} color="white" />
              </button>
            </div>

            <span className="app-name">$KEEP NETWORK</span>

            {/* RIGHT SIDE STACK (Notif + Rank) */}
            <div style={{ position: 'absolute', right: '15px', top: 'max(15px, calc(var(--sat) + 8px))', display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center' }}>
              <button className="header-icon-btn" onClick={() => showInterstitialForView(() => setCurrentView('notifications'))}>
                <Bell size={24} />
                {notifications.filter(n => !n.read).length > 0 && <span>{notifications.filter(n => !n.read).length}</span>}
              </button>
              <button className="header-icon-btn" onClick={() => showInterstitialForView(() => setCurrentView('ranks'))}>
                <Award size={26} color="#ffffffff" />
              </button>
            </div>

            <div className="header-info-area">
              <p className="greeting-text">
                <span role="img" aria-label="sun">🌤️</span> {t('hello')}, {data.username}!
              </p>

              {/* Fix #6: Proper rank progress using rank thresholds */}
              {(() => {
                const RANK_STEPS = [
                  { name: 'Noob', threshold: 0 }, { name: 'Rookie', threshold: 100 },
                  { name: 'Bronze', threshold: 500 }, { name: 'Silver', threshold: 1000 },
                  { name: 'Gold', threshold: 5000 }, { name: 'Platinum', threshold: 10000 },
                  { name: 'Diamond', threshold: 25000 }, { name: 'Ruby', threshold: 50000 },
                  { name: 'Sapphire', threshold: 75000 }, { name: 'Emerald', threshold: 100000 },
                  { name: 'Obsidian', threshold: 500000 }, { name: 'Mythic', threshold: 1000000 },
                ];
                const curR = [...RANK_STEPS].reverse().find(r => liveBalance >= r.threshold) || RANK_STEPS[0];
                const nxtR = RANK_STEPS.find(r => r.threshold > liveBalance);
                const pct = nxtR
                  ? Math.min(((liveBalance - curR.threshold) / (nxtR.threshold - curR.threshold)) * 100, 100)
                  : 100;
                return (
                  <div style={{ width: '100%', maxWidth: '200px', margin: '0 auto' }}>
                    <div className="level-progress-bar">
                      <div className="level-progress-fill" style={{ width: `${pct}%` }}></div>
                    </div>
                    <p className="level-text">
                      {liveBalance.toFixed(2)} / {nxtR ? nxtR.threshold : 'MAX'} for {nxtR ? nxtR.name : 'Mythic'}
                    </p>
                  </div>
                );
              })()}
            </div>
          </div>

          <div className={`hud-overlap-container ${isMining ? 'mining-glow' : ''}`}>
            <div
              className={`hud-white-circle ${isMining ? 'mining-active' : ''}`}
              style={{
                backgroundImage: isMining
                  ? `linear-gradient(white, white), conic-gradient(#c026d3 0%, #a855f7 ${progressPercent * 0.4}%, #7c3aed ${progressPercent * 0.75}%, #d946ef ${progressPercent}%, #e2e8f0 0%)`
                  : undefined
              }}
            >
              <div className="hud-inner-ring">
                <span className="hud-label">{t('balance')}</span>
                <h1 className="hud-balance-main">{liveBalance.toFixed(4)}</h1>
                <span className="hud-subtext">{t('$KEEP')}</span>
                <div className="hud-timer-large">{isMining ? timeLeft : t('start')}</div>
                <div className="hud-rate-pill">{t('mining_rate')}: {data.mining_rate.toFixed(2)}{t('per_hr')}</div>
              </div>
            </div>

            <div className="coin-wrapper">
              <button
                className={`logo-mining-btn ${!isMining ? 'animate' : 'rotating'}`}  // Updated: Logo class with rotation
                onClick={() => handleActionClick('mine')}
                disabled={isMining || data.mining_end_time > Date.now()}
                style={{ background: 'white' }}  // White background as requested
              >
                {/* Updated: Use Logo Image with Fallback */}
                {showLogoFallback ? (
                  <Leaf size={28} color="#8224bf" />
                ) : (
                  <img
                    src="/keep-logo.png"
                    alt="$KEEP Logo"
                    style={{
                      width: '40px',
                      height: '40px',
                      objectFit: 'contain'
                    }}
                    onError={() => setShowLogoFallback(true)}
                  />
                )}
              </button>
            </div>

            <div style={{
              position: 'relative',
              width: '100%',
              display: 'flex',
              justifyContent: 'center',
              marginTop: '1rem',
              padding: '0 20px'
            }}>

              <button
                className="boost-pill-btn"
                onClick={() => handleActionClick('boost')}
                disabled={(data.boosts_used || 0) >= MAX_BOOSTS || boostCooldown > 0}
                style={{
                  margin: '0 auto',
                  opacity: boostCooldown > 0 ? 0.7 : 1,
                  cursor: boostCooldown > 0 ? 'not-allowed' : 'pointer'
                }}
              >
                {boostCooldown > 0 ? <Clock size={18} fill="white" /> : <Zap size={18} fill="white" />}
                {boostCooldown > 0 ? `${t('wait')} ${boostCooldown}s` : `${t('boost')} (${MAX_BOOSTS - (data.boosts_used || 0)}/7)`}
              </button>

              <button
                onClick={() => setShowBoostModal(true)}
                style={{
                  position: 'absolute', right: '85px', top: '50%', transform: 'translateY(-50%)',
                  background: 'white', border: 'none', borderRadius: '50%', width: '24px', height: '24px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                  cursor: 'pointer', color: '#8224bf'
                }}
              >
                <Info size={16} />
              </button>
            </div>

            <span className="boost-subtext">Tap to {t('boost')}</span>
          </div>

          <div className="stats-container-2col">
            <div className="stat-card-white">
              <div className="stat-icon-wrapper">🎉</div>
              <span className="stat-value">{earningTeam.length || data.team_size}</span>
              <span className="stat-label">{t('earning_team')}</span>
            </div>

            <div className="stat-card-white" style={{ position: 'relative' }}>
              <button onClick={() => setShowStreakModal(true)} style={{ position: 'absolute', top: '4px', right: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#8224bf' }}>
                <Info size={14} />
              </button>
              <div className="stat-icon-wrapper">🔥</div>
              <span className="stat-value">{data.streak}</span>
              <span className="stat-label">{t('daily_streak')}</span>
            </div>
          </div>

          {/* ── HALVING SECTION: Countdown or Success Card ──────────────── */}
          <style>{`
            @keyframes halvingPulse { 0%,100%{opacity:.5;transform:scale(1)} 50%{opacity:1;transform:scale(1.05)} }
            @keyframes digitTick    { 0%{transform:translateY(-4px);opacity:0} 100%{transform:translateY(0);opacity:1} }
          `}</style>

          {halvingApplied ? (
            /* ══ HALVING SUCCESS CARD — white + purple ══ */
            <div style={{ margin:'0 1.25rem 1rem', background:'white', borderRadius:24, overflow:'hidden', boxShadow:'0 8px 32px rgba(130,36,191,0.12)', border:'1px solid rgba(130,36,191,0.1)' }}>
              {/* Purple top band */}
              <div style={{ background:'linear-gradient(135deg,#8224bf,#a855f7)', padding:'1.25rem 1.25rem 1rem', position:'relative', overflow:'hidden' }}>
                <div style={{ position:'absolute', top:-40, right:-40, width:120, height:120, borderRadius:'50%', background:'rgba(255,255,255,0.1)', pointerEvents:'none' }} />
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <div style={{ width:8, height:8, borderRadius:'50%', background:'white', opacity:0.9, animation:'halvingPulse 2s ease-in-out infinite' }} />
                    <span style={{ color:'rgba(255,255,255,0.85)', fontSize:'0.62rem', fontWeight:800, textTransform:'uppercase', letterSpacing:'1.5px' }}>Halving Event</span>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <button onClick={() => setShowHalvingModal(true)} style={{ background:'rgba(255,255,255,0.18)', border:'1px solid rgba(255,255,255,0.35)', borderRadius:8, width:30, height:30, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                      <Info size={15} color="white" />
                    </button>
                    <div style={{ background:'rgba(255,255,255,0.2)', border:'1px solid rgba(255,255,255,0.35)', borderRadius:30, padding:'3px 12px' }}>
                      <span style={{ color:'white', fontSize:'0.62rem', fontWeight:800, letterSpacing:'0.8px' }}>✓ COMPLETE</span>
                    </div>
                  </div>
                </div>
              </div>
              {/* White content */}
              <div style={{ padding:'1.25rem', textAlign:'center' }}>
                <div style={{ width:64, height:64, borderRadius:'50%', background:'linear-gradient(135deg,#8224bf,#a855f7)', margin:'0 auto 0.9rem', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 24px rgba(130,36,191,0.3)' }}>
                  <span style={{ fontSize:'1.8rem' }}>✅</span>
                </div>
                <h3 style={{ color:'#1e293b', fontWeight:900, fontSize:'1.1rem', margin:'0 0 4px' }}>HALVING SUCCESSFUL</h3>
                <p style={{ color:'#64748b', fontSize:'0.75rem', margin:'0 0 1rem' }}>The base mining rate has been halved</p>
                <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'#faf5ff', borderRadius:40, padding:'9px 20px', border:'1.5px solid #d8b4fe', marginBottom:'1rem' }}>
                  <span style={{ fontSize:'1rem' }}>⚡</span>
                  <span style={{ color:'#8224bf', fontSize:'1.15rem', fontWeight:900, fontFamily:'JetBrains Mono,monospace' }}>{halvingNewRate.toFixed(1)} $KEEP/hr</span>
                </div>
                <div style={{ background:'#faf5ff', borderRadius:14, padding:'10px 14px', border:'1px solid #e9d5ff' }}>
                  <p style={{ color:'#7c3aed', fontSize:'0.79rem', lineHeight:1.6, margin:0, fontWeight:600 }}>
                    🎉 Mining at <strong style={{ color:'#8224bf' }}>{halvingNewRate.toFixed(1)} $KEEP/hr</strong> — keep your streak alive to maximise earnings!
                  </p>
                </div>
                {/* ✅ FIX: HalvingChart was previously only shown in the !halvingApplied block.
                    Since halvingApplied=true hides that block, the chart was never visible.
                    Now we render it here so users always see the rate schedule. */}
                <div style={{ marginTop: '1rem' }}>
                  <HalvingChart currentRate={halvingNewRate} />
                </div>
              </div>
            </div>
          ) : (
            /* ══ COUNTDOWN CARD — white + purple ══ */
            <div style={{ margin:'0 1.25rem 1rem', background:'white', borderRadius:24, overflow:'hidden', boxShadow:'0 8px 32px rgba(130,36,191,0.12)', border:'1px solid rgba(130,36,191,0.1)' }}>
              {/* Purple top band */}
              <div style={{ background:'linear-gradient(135deg,#8224bf,#a855f7)', padding:'1rem 1.25rem 0.9rem', position:'relative', overflow:'hidden' }}>
                <div style={{ position:'absolute', top:-40, right:-40, width:120, height:120, borderRadius:'50%', background:'rgba(255,255,255,0.08)', pointerEvents:'none' }} />
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                    <div style={{ width:7, height:7, borderRadius:'50%', background:'white', animation:'halvingPulse 1.5s ease-in-out infinite' }} />
                    <span style={{ color:'rgba(255,255,255,0.9)', fontSize:'0.65rem', fontWeight:800, textTransform:'uppercase', letterSpacing:'1.2px' }}>Next Halving</span>
                  </div>
                  <span style={{ color:'rgba(255,255,255,0.65)', fontSize:'0.62rem', fontWeight:600 }}>
                    {halvingCountdown.expired ? '🔴 Processing...' : '⏳ Countdown'}
                  </span>
                </div>
              </div>
              {/* White digit area */}
              <div style={{ padding:'1.1rem' }}>
                {halvingCountdown.expired ? (
                  <div style={{ textAlign:'center', padding:'0.5rem 0' }}>
                    <div style={{ color:'#d97706', fontWeight:800, fontSize:'0.9rem', marginBottom:4 }}>⏳ Halving in progress...</div>
                    <div style={{ color:'#94a3b8', fontSize:'0.73rem' }}>Server is applying the new rate. May take up to a minute.</div>
                  </div>
                ) : (
                  <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:8 }}>
                    {[
                      { val:halvingCountdown.hours,   label:'Hours' },
                      { val:null },
                      { val:halvingCountdown.minutes, label:'Mins' },
                      { val:null },
                      { val:halvingCountdown.seconds, label:'Secs' },
                    ].map((item,i) =>
                      item.val === null ? (
                        <span key={i} style={{ color:'#8224bf', fontSize:'1.6rem', fontWeight:900, marginBottom:14 }}>:</span>
                      ) : (
                        <div key={i} style={{ display:'flex', flexDirection:'column', alignItems:'center' }}>
                          <div style={{ background:'#faf5ff', borderRadius:12, padding:'9px 15px', border:'1.5px solid #e9d5ff', boxShadow:'0 2px 8px rgba(130,36,191,0.08)' }}>
                            <span style={{ fontFamily:'JetBrains Mono,monospace', fontSize:'1.7rem', fontWeight:900, color:'#8224bf', animation:'digitTick 0.2s ease-out', display:'block' }}>
                              {item.val}
                            </span>
                          </div>
                          <span style={{ color:'#94a3b8', fontSize:'0.58rem', marginTop:5, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.8px' }}>{item.label}</span>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Halving Info Card — white + purple */}
          {!halvingApplied && (
            <div style={{ margin:'0 1.25rem 1rem', background:'white', borderRadius:22, padding:'1.25rem', border:'1px solid rgba(130,36,191,0.1)', boxShadow:'0 4px 20px rgba(130,36,191,0.08)' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'0.75rem' }}>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{ width:32, height:32, borderRadius:10, background:'#faf5ff', border:'1px solid #e9d5ff', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <TrendingDown size={17} color="#8224bf" />
                  </div>
                  <h3 style={{ color:'#1e293b', fontWeight:800, fontSize:'0.9rem', margin:0 }}>{t('next_halving')}</h3>
                </div>
                <button onClick={() => setShowHalvingModal(true)} style={{ background:'#faf5ff', border:'1px solid #e9d5ff', borderRadius:10, width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                  <Info size={17} color="#8224bf" />
                </button>
              </div>
              <p style={{ color:'#64748b', fontSize:'0.79rem', lineHeight:1.55, margin:'0 0 1rem' }}>
                Earn at <span style={{ color:'#8224bf', fontWeight:800 }}>{halvingNewRate.toFixed(1)} $KEEP/hr</span> while you can — rate halves as more users join!
              </p>
              <HalvingChart currentRate={halvingNewRate} />
            </div>
          )}


          {/* ── TASKS SECTION ─────────────────────────────────────────────────── */}
          <TasksSection
            userId={session.user.id}
            teamSize={earningTeam.length || data.team_size || 0}
            rewardedAdId={rewardedAdId}
            playSuccessSound={playSuccessSound}
            onBalanceUpdate={(newBalance) => {
              if (newBalance !== null && newBalance !== undefined) {
                setData(prev => ({ ...prev, balance: newBalance }));
                if (!isMining) setLiveBalance(newBalance);
              }
            }}
          />
          {/* ── END TASKS SECTION ─────────────────────────────────────────────── */}

          <div className="carousel-wrapper" onClick={() => handleBannerClick(banners[currentBannerIndex].link)}>
            <div className="carousel-track" style={{ transform: `translateX(-${currentBannerIndex * 100}%)` }}>
              {banners.map((banner) => (
                <div key={banner.id} className="carousel-slide" style={{ position: 'relative' }}>
                  {/* Full Image Banner */}
                  <img
                    src={banner.image}
                    alt={banner.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',  // Or 'contain' if you don't want cropping
                      borderRadius: '16px',  // Match your app's rounded style
                    }}
                  />

                  {/* Optional: Overlay Badge */}
                  {banner.badge && (
                    <div className="banner-badge" style={{ position: 'absolute', top: 12, left: 12 }}>
                      {banner.badge}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="announcements-wrapper">
            <h3 className="section-title"><Bell size={18} /> {t('announcements')}</h3>
            <div className="announcement-list-card">
              {announcements.slice(0, visibleAnnouncements).map((item, index) => (
                <div
                  key={item.id}
                  className={`announcement-item ${index !== visibleAnnouncements - 1 ? 'border-b' : ''}`}
                  onClick={() => setSelectedAnnouncement(item)}
                >
                  <div className="ann-image-wrapper"><img src={item.image} alt="Announcement" className="ann-img" /></div>
                  <div className="announcement-content">
                    <h4 className="ann-title">{item.title}</h4>
                    <div className="ann-date"><Calendar size={12} /> {item.date}</div>
                    <p className="ann-preview">{item.preview.substring(0, 45)}...</p>
                  </div>
                </div>
              ))}

              {visibleAnnouncements < announcements.length && (
                <button className="load-more-btn" onClick={() => setVisibleAnnouncements(prev => prev + 4)}>
                  Load More
                </button>
              )}
            </div>
          </div>

          {/* end of home view */}
        </div>
      )}

      {/* --- TEAM VIEW (Updated with Stats, Real-time, Security Circle List) --- */}
      {currentView === 'team' && (
        <div className="content-scroll">
          <div className="team-hero-container">
            <h2 style={{ color: 'white', fontWeight: '800', marginBottom: '5px', textShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>{t('invite_earn')}</h2>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem' }}>{t('grow_team')}</p>

            <div className="invite-card fade-in">
              <div className="invite-label">{t('your_invite_code')}</div>
              <div className="invite-code-box">
                <span className="code-text">{data.username}</span>
                <button className="copy-btn-icon" onClick={copyToClipboard}>
                  <Copy size={20} />
                </button>
              </div>

              <button className="share-full-btn" onClick={shareInvite}>
                <Share2 size={18} /> {t('share_invite_link')}
              </button>
            </div>
          </div>

          {/* How Earning Team Works Description */}
          <div className="mech-card" style={{ margin: '1rem', background: 'white', borderRadius: '16px', padding: '1rem' }}>
            <h3 style={{ fontWeight: '700', fontSize: '1rem', marginBottom: '0.5rem' }}>How Earning Team Works</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: '1.4' }}>
              Invite friends using your code to build your team! Each active team member boosts your mining rate by +0.025 $KEEP/hr.
              Grow your network to earn more passively. Add trusted members to your Security Circle for an extra +5% multiplier per member (max 5).
            </p>
          </div>

          {/* Team Stats Card */}
          <div className="mech-card" style={{ margin: '1rem', background: 'white', borderRadius: '16px', padding: '1rem' }}>
            <h3 style={{ fontWeight: '700', fontSize: '1rem', marginBottom: '1rem' }}>Team Stats</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.85rem' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#10b981' }}>{activeTeamSize}</div>
                <div style={{ color: '#64748b' }}>Active</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#ef4444' }}>{earningTeam.length - activeTeamSize}</div>
                <div style={{ color: '#64748b' }}>Inactive</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#3b82f6' }}>{earningTeam.length}</div>
                <div style={{ color: '#64748b' }}>Total Invited</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#f59e0b' }}>{(activeTeamSize * 0.025).toFixed(3)}</div>
                <div style={{ color: '#64748b' }}>Team Boost ($KEEP/hr)</div>
              </div>
            </div>
          </div>

          <div className="security-circle-card fade-in">
            <div className="circle-header">
              <div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={18} color="#10b981" /> {t('security_circle')}
                </h3>
                <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{t('security_bonus')} <span style={{ color: '#10b981', fontWeight: 'bold' }}>+{securityCircle.length * 5}%</span></p>
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: '800', color: '#1e293b' }}>{securityCircle.length}/5</div>
            </div>
            <div className="circle-progress-track">
              <div className="circle-progress-fill" style={{ width: `${(securityCircle.length / 5) * 100}%` }}></div>
            </div>
            <p style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '8px' }}>{t('add_trusted')}</p>

            {/* Added: List of Security Circle Members */}
            {securityCircle.length > 0 && (
              <div style={{ marginTop: '12px', padding: '8px', background: '#f0fdf4', borderRadius: '8px', maxHeight: '150px', overflowY: 'auto' }}>
                <h4 style={{ fontSize: '0.8rem', fontWeight: '700', color: '#166534', marginBottom: '8px' }}>Added Members ({securityCircle.length})</h4>
                {earningTeam.filter(m => securityCircle.includes(m.id)).map(member => (
                  <div key={member.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0', fontSize: '0.75rem' }}>
                    {renderAvatar(member.avatar_id, 16)}
                    <span style={{ color: '#166534' }}>{member.username}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="team-list-container">
            <div className="team-list-header">
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#1e293b' }}>{t('your_team')} ({earningTeam.length})</h3>
              <button
                className="ping-all-btn"
                onClick={handlePingAll}
                disabled={globalPingCooldown > Date.now()}
                style={{ opacity: globalPingCooldown > Date.now() ? 0.5 : 1 }}
              >
                <Bell size={14} /> {t('ping_inactive')}
              </button>
            </div>

            {loadingTeam ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                <Loader2 className="ad-spinner" size={24} />
                <p>Loading Team...</p>
              </div>
            ) : earningTeam.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8', background: 'white', borderRadius: '16px' }}>
                <Users size={32} style={{ opacity: 0.3, marginBottom: '10px' }} />
                <p>{t('no_team')}<br />{t('share_to_earn')}</p>
              </div>
            ) : (
              <div className="fade-in">
                {earningTeam.map((member) => {
                  const isMiningActive = member.mining_end_time > Date.now();
                  const lastActiveDate = new Date(member.last_mine_time).toLocaleDateString();
                  const inCircle = securityCircle.includes(member.id);

                  return (
                    <div key={member.id} className={`team-member-card ${inCircle ? 'added-to-circle' : ''}`}>
                      <div style={{ position: 'relative' }}>
                        <div className="avatar-large" style={{ width: '45px', height: '45px', border: 'none' }}>
                          {renderAvatar(member.avatar_id, 24)}
                        </div>
                        <div className={`member-status-dot ${isMiningActive ? 'active' : ''}`}></div>
                      </div>

                      <div className="member-info">
                        <span className="member-name">{member.username}</span>
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                          <div>Balance: {member.balance.toFixed(2)} $KEEP</div>
                          <div>Last Active: {lastActiveDate}</div>
                        </div>
                        <span className="member-last-seen">
                          {isMiningActive ? (
                            <span style={{ color: '#10b981', fontWeight: '600', fontSize: '0.75rem', display: 'flex', alignItems: 'center' }}>
                              <div className="mining-indicator"></div> {t('mining')}
                            </span>
                          ) : t('inactive')}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className={`action-btn-small btn-add-circle ${inCircle ? 'active' : ''}`}
                          onClick={() => toggleSecurityCircle(member.id)}
                        >
                          {inCircle ? <Check size={16} /> : <UserPlus size={16} />}
                        </button>

                        {!isMiningActive && (
                          <button
                            className={`action-btn-small btn-ping ${pingCooldowns[member.id] > Date.now() ? 'disabled' : ''}`}
                            onClick={() => handlePing(member.id)}
                            disabled={pingCooldowns[member.id] > Date.now()}
                          >
                            {t('ping')}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- LEADERBOARD VIEW --- */}
      {currentView === 'leaderboard' && (
        <div className="content-scroll">
          <div className="leaderboard-header">
            <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
              <h2 style={{ color: '#1e293b', fontWeight: '800', fontSize: '1.4rem' }}>{t('leaderboard_title')}</h2>
              <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '4px' }}>{t('top_holders')}</p>
              <p style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{t('updates_daily')}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
              <Trophy size={18} /> {t('leaderboard_title')}
            </div>
          </div>

          <div className="leaderboard-list fade-in">
            {loadingLeaderboard ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                <Loader2 className="ad-spinner" size={24} />
                <p>Loading...</p>
              </div>
            ) : (
              <>
                {leaderboardData.map((user, index) => {
                  const rank = index + 1;
                  let rankClass = 'rank-common';
                  let icon = null;
                  if (rank === 1) { rankClass = 'rank-1'; icon = <Crown size={16} fill="#f59e0b" />; }
                  if (rank === 2) { rankClass = 'rank-2'; icon = <Crown size={16} fill="#94a3b8" />; }
                  if (rank === 3) { rankClass = 'rank-3'; icon = <Crown size={16} fill="#b45309" />; }

                  return (
                    <div key={user.username || index} className="rank-item">
                      <div className={`rank-badge ${rankClass}`}>
                        {icon || rank}
                      </div>
                      <div className="rank-avatar">
                        {renderAvatar(user.avatar_id || 0, 36)}
                      </div>
                      <div className="rank-info">
                        <span className="rank-name">{user.username || 'Miner'}</span>
                        <span className="rank-balance">{user.balance.toFixed(2)} {t('$KEEP')}</span>
                      </div>
                      <div className="rank-sub">{t('$KEEP')}</div>
                    </div>
                  )
                })}
              </>
            )}
          </div>
        </div>
      )}

      {/* --- FEEDBACK VIEW --- */}
      {currentView === 'feedback' && (
        <div className="content-scroll" style={{ background: 'white' }}>
          <div className="detail-header">
            <button className="detail-back-btn" onClick={() => setCurrentView('settings')}>
              <ArrowLeft size={24} />
            </button>
            <span style={{ fontWeight: '700', fontSize: '1rem' }}>{t('feedback_title')}</span>
          </div>

          <div className="feedback-container fade-in">
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
              {t('feedback_desc')}
            </p>

            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '8px', color: '#1e293b' }}>{t('type_bug')}</label>
            <div className="feedback-select-wrapper">
              <select className="feedback-select" value={feedbackType} onChange={(e) => setFeedbackType(e.target.value)}>
                <option value="Bug">{t('type_bug')}</option>
                <option value="Feature">{t('type_feedback') || 'Feature Request'}</option>
                <option value="Complaint">Complaint</option>
                <option value="Other">{t('type_other')}</option>
              </select>
            </div>

            <div className="feedback-select-wrapper">
              <input
                className="feedback-select"
                placeholder={t('subject_ph')}
                value={feedbackSubject}
                onChange={(e) => setFeedbackSubject(e.target.value)}
              />
            </div>

            <textarea
              className="feedback-textarea"
              placeholder={t('describe_ph')}
              value={feedbackDesc}
              onChange={(e) => setFeedbackDesc(e.target.value)}
            />

            <button
              onClick={handleSubmitFeedback}
              disabled={isSendingFeedback || !feedbackSubject || !feedbackDesc}
              style={{
                width: '100%', padding: '16px', borderRadius: '30px', border: 'none',
                background: 'linear-gradient(135deg,#8224bf,#d946ef)', color: 'white', fontWeight: '700', fontSize: '1rem',
                cursor: isSendingFeedback ? 'not-allowed' : 'pointer', opacity: isSendingFeedback ? 0.7 : 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}
            >
              {isSendingFeedback ? <Loader2 className="ad-spinner" size={18} /> : <Send size={18} />}
              {t('submit')}
            </button>

            <div style={{ marginTop: '2rem', padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', fontSize: '0.85rem', color: '#166534' }}>
              <strong>{t('what_next')}</strong><br />
              {t('next_desc1')}<br />
              {t('next_desc2')}
            </div>
          </div>
        </div>
      )}

      {/* ── ACTIVE QUERIES (ticket list) ───────────────────────── */}
      {currentView === 'my_tickets' && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: '#f8fafc', zIndex: 100, display: 'flex', flexDirection: 'column' }}>
          {/* Header */}
          <div style={{
            paddingTop: 'max(1.25rem, calc(var(--sat) + 0.6rem))', paddingLeft: '1rem', paddingRight: '1rem', paddingBottom: '1rem', display: 'flex', alignItems: 'center', gap: 10,
            background: 'white', boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}>
            <button onClick={() => setCurrentView('settings')} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 4 }}>
              <ArrowLeft size={24} color="#1e293b" />
            </button>
            <h2 style={{ flex: 1, fontSize: '1.1rem', fontWeight: 800, color: '#1e293b' }}>My Support Queries</h2>
            <button onClick={() => setCurrentView('feedback')}
              style={{
                padding: '8px 16px', background: 'linear-gradient(135deg,#8224bf,#d946ef)',
                border: 'none', borderRadius: 10, color: 'white', fontWeight: 700, fontSize: '0.82rem'
              }}>
              + New
            </button>
          </div>
          {/* List */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
            {loadingTickets ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                <Loader2 size={32} color="#8224bf" style={{ animation: 'spin 0.8s linear infinite' }} />
              </div>
            ) : myTickets.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🎫</div>
                <p style={{ fontWeight: 600, marginBottom: 6 }}>No tickets yet</p>
                <p style={{ fontSize: '0.85rem' }}>Tap "+ New" to submit a support request</p>
              </div>
            ) : (
              myTickets.map(ticket => {
                const statusColors = { open: '#dbeafe', in_progress: '#fef9c3', resolved: '#dcfce7', closed: '#f1f5f9' };
                const statusText = { open: '#1d4ed8', in_progress: '#a16207', resolved: '#166534', closed: '#64748b' };
                const isClosed = ticket.status === 'closed';
                const canReopen = isClosed && ticket.closed_at &&
                  Date.now() - new Date(ticket.closed_at).getTime() < 24 * 60 * 60 * 1000;

                return (
                  <div key={ticket.id} style={{
                    background: 'white', borderRadius: 16, padding: '1rem 1.25rem',
                    marginBottom: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                    borderLeft: `4px solid ${statusText[ticket.status] || '#3b82f6'}`
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{
                        fontWeight: 800, fontSize: '0.95rem', flex: 1,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                      }}>
                        {ticket.subject}
                      </div>
                      <span style={{
                        background: statusColors[ticket.status] || '#f1f5f9',
                        color: statusText[ticket.status] || '#64748b',
                        padding: '3px 10px', borderRadius: 20, fontSize: '0.72rem',
                        fontWeight: 700, textTransform: 'capitalize', whiteSpace: 'nowrap', flexShrink: 0
                      }}>
                        {(ticket.status || 'open').replace('_', ' ')}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: 6, lineHeight: 1.4 }}>
                      {ticket.description?.slice(0, 80)}{ticket.description?.length > 80 ? '…' : ''}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                      <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                        Updated {new Date(ticket.updated_at).toLocaleDateString()}
                      </span>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {/* Always allow opening chat — closed tickets are viewable too */}
                        <button onClick={() => openTicketChat(ticket)}
                          style={{
                            padding: '6px 14px',
                            background: isClosed
                              ? '#f1f5f9'
                              : 'linear-gradient(135deg,#8224bf,#d946ef)',
                            border: 'none', borderRadius: 8,
                            color: isClosed ? '#64748b' : 'white',
                            fontWeight: 700, fontSize: '0.78rem'
                          }}>
                          {isClosed ? '👁 View' : 'Open Chat →'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ── TICKET CHAT ───────────────────────────────────────────── */}
      {currentView === 'ticket_chat' && activeTicket && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          background: 'white', zIndex: 100, display: 'flex', flexDirection: 'column',
          // ✅ FIX: Resize with the keyboard on Android (WebView default is resize)
          // On iOS this is handled by the safe-area padding on the input bar below.
        }}>
          {/* Header */}
          <div style={{
            paddingTop: 'max(1rem, calc(var(--sat) + 0.5rem))', paddingLeft: '1rem', paddingRight: '1rem', paddingBottom: '1rem', display: 'flex', alignItems: 'center', gap: 10,
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)', flexShrink: 0
          }}>
            <button onClick={() => { setCurrentView('my_tickets'); setActiveTicket(null); setTicketReplies([]); }}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 4 }}>
              <ArrowLeft size={24} color="#1e293b" />
            </button>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {activeTicket.subject}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 1 }}>
                {activeTicket.type}
              </div>
            </div>
            {/* Live status badge */}
            <span style={{
              padding: '4px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 700,
              textTransform: 'capitalize', flexShrink: 0,
              background: {
                open: '#dbeafe', in_progress: '#fef9c3', resolved: '#dcfce7', closed: '#f1f5f9'
              }[activeTicket.status] || '#f1f5f9',
              color: {
                open: '#1d4ed8', in_progress: '#a16207', resolved: '#166534', closed: '#64748b'
              }[activeTicket.status] || '#64748b',
            }}>
              {(activeTicket.status || 'open').replace('_', ' ')}
            </span>
          </div>
          {/* Original message */}
          <div style={{
            padding: '10px 14px', background: '#fafafa', borderBottom: '1px solid #f1f5f9',
            fontSize: '0.82rem', color: '#64748b', flexShrink: 0
          }}>
            <strong style={{ color: '#1e293b' }}>Your original message:</strong><br />
            {activeTicket.description}
          </div>
          {/* Chat messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '14px', display: 'flex',
            flexDirection: 'column', gap: 10
          }}>
            {ticketReplies.length === 0 && (
              <p style={{ margin: 'auto', color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center' }}>
                Waiting for a reply from our team 🛡️
              </p>
            )}
            {ticketReplies.map(r => (
              <div key={r.id} style={{
                display: 'flex', flexDirection: 'column',
                alignItems: r.role === 'admin' ? 'flex-start' : 'flex-end'
              }}>
                <div style={{
                  maxWidth: '78%', padding: '10px 14px', fontSize: '0.88rem', lineHeight: 1.5,
                  wordBreak: 'break-word', borderRadius: r.role === 'admin' ? '16px 16px 16px 4px' : '16px 16px 4px 16px',
                  background: r.role === 'admin' ? '#f0fdf4' : '#ede9fe',
                  color: r.role === 'admin' ? '#166534' : '#3730a3',
                }}>
                  {r.message}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginTop: 2 }}>
                  {r.role === 'admin' ? '🛡️ Support Team' : '👤 You'} · {new Date(r.created_at).toLocaleTimeString()}
                </div>
              </div>
            ))}
            <div ref={ticketChatBottomRef} />
          </div>
          {/* Reply box or closed footer */}
          {activeTicket.status !== 'closed' ? (
            <div style={{
              // ✅ FIX (KEYBOARD + SAFE AREA) — two separate problems solved:
              //
              // PROBLEM 1 — PHONE NAVIGATION BAR:
              //   On Android EdgeToEdge / iPhone, the home indicator or gesture
              //   bar sits at the very bottom of the screen. Without accounting
              //   for it, the input box renders behind that bar and is cut off.
              //   Fix: var(--sab) = env(safe-area-inset-bottom) handles this.
              //
              // PROBLEM 2 — SOFT KEYBOARD OVERLAY:
              //   In Capacitor WebViews with EdgeToEdge, the soft keyboard
              //   overlays the WebView instead of resizing it. The input box
              //   stays at its original position and the keyboard covers it.
              //   Fix: `keyboardHeight` is tracked via window.visualViewport.
              //   When the keyboard opens, this value equals its height in px.
              //   We use it as the paddingBottom, pushing the input UP above
              //   the keyboard. When keyboard is closed, keyboardHeight = 0
              //   and we fall back to the safe-area-inset-bottom value.
              paddingBottom: keyboardHeight > 0
                ? `${keyboardHeight + 10}px`
                : 'max(10px, calc(var(--sab) + 10px))',
              paddingTop: '10px',
              paddingLeft: '12px',
              paddingRight: '12px',
              borderTop: '1px solid #f1f5f9',
              display: 'flex', gap: 10, flexShrink: 0, background: 'white',
              position: 'relative', zIndex: 10,
              // Animate the bar smoothly as keyboard opens/closes
              transition: 'padding-bottom 0.15s ease',
            }}>
              <input
                value={ticketMsg}
                onChange={e => setTicketMsg(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') sendTicketReply(); }}
                // After keyboard animates open, scroll messages to bottom
                // so the most recent message is always visible above the input
                onFocus={() => setTimeout(() => ticketChatBottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 350)}
                placeholder="Type your message…"
                style={{ flex: 1, padding: '10px 14px', borderRadius: 24, border: '1.5px solid #e2e8f0', fontSize: '0.88rem', outline: 'none' }}
              />
              <button onClick={sendTicketReply} disabled={sendingTicketMsg || !ticketMsg.trim()}
                style={{
                  width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                  background: 'linear-gradient(135deg,#8224bf,#d946ef)',
                  border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: sendingTicketMsg ? 0.6 : 1, cursor: sendingTicketMsg ? 'not-allowed' : 'pointer',
                }}>
                <Send size={18} color="white" />
              </button>
            </div>
          ) : (() => {
            // Calculate reopen window
            // Calculate reopen window
            const closedAt = activeTicket.closed_at ? new Date(activeTicket.closed_at).getTime() : null;
            const canReopen = closedAt && (Date.now() - closedAt < 24 * 60 * 60 * 1000);
            const hoursLeft = closedAt
              ? Math.max(0, Math.ceil((closedAt + 24 * 60 * 60 * 1000 - Date.now()) / (60 * 60 * 1000)))
              : 0;
            return (
              <div style={{ borderTop: '1px solid #f1f5f9', flexShrink: 0, background: '#f8fafc' }}>
                {/* Closed banner */}
                <div style={{
                  padding: '10px 14px', display: 'flex', alignItems: 'center',
                  gap: 10, background: '#f1f5f9'
                }}>
                  <span style={{ fontSize: '1.1rem' }}>🔒</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#475569' }}>
                      Ticket Closed
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 1 }}>
                      {canReopen
                        ? `You can reopen within ${hoursLeft}h`
                        : 'Reopen window has expired'}
                    </div>
                  </div>
                  {canReopen && (
                    <button
                      onClick={() => reopenTicket(activeTicket.id)}
                      style={{
                        padding: '8px 16px',
                        background: 'linear-gradient(135deg,#8224bf,#d946ef)',
                        border: 'none', borderRadius: 10,
                        color: 'white', fontWeight: 700, fontSize: '0.82rem',
                        cursor: 'pointer', flexShrink: 0
                      }}>
                      🔓 Reopen
                    </button>
                  )}
                </div>
                {/* Countdown bar */}
                {canReopen && closedAt && (() => {
                  const pct = Math.max(0, Math.min(100,
                    ((24 * 60 * 60 * 1000 - (Date.now() - closedAt)) / (24 * 60 * 60 * 1000)) * 100
                  ));
                  return (
                    <div style={{ height: 3, background: '#e2e8f0' }}>
                      <div style={{
                        height: '100%', width: `${pct}%`,
                        background: 'linear-gradient(90deg,#8224bf,#d946ef)',
                        transition: 'width 60s linear'
                      }} />
                    </div>
                  );
                })()}
              </div>
            );
          })()}
        </div>
      )}

      {/* ── APP ANNOUNCEMENT MODAL ──────────────────────────────────── */}
      {showAnnouncementModal && activeAnnouncement && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000,
          padding: '1rem'
        }}
          onClick={() => {
            localStorage.setItem(`seen_announcement_${activeAnnouncement.id}`, '1');
            setShowAnnouncementModal(false);
          }}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 28, overflow: 'hidden', width: '100%', maxWidth: 340,
            boxShadow: '0 24px 60px rgba(0,0,0,0.3)',
            animation: 'slideUp 0.3s ease',
          }}>
            {/* Gradient header */}
            <div style={{
              background: `linear-gradient(135deg, ${activeAnnouncement.bg_color}, #d946ef)`,
              padding: `max(2rem, calc(var(--sat) + 1rem)) 1.5rem 1.5rem`, textAlign: 'center', color: 'white',
            }}>
              <div style={{ fontSize: '2.8rem', marginBottom: 10 }}>{activeAnnouncement.emoji || '📢'}</div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 900, lineHeight: 1.3 }}>{activeAnnouncement.title}</h2>
            </div>
            {/* Body */}
            <div style={{ padding: '1.5rem', textAlign: 'center' }}>
              <p style={{ color: '#475569', lineHeight: 1.6, fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                {activeAnnouncement.message}
              </p>
              <button onClick={() => {
                localStorage.setItem(`seen_announcement_${activeAnnouncement.id}`, '1');
                setShowAnnouncementModal(false);
                if (activeAnnouncement.button_url) window.open(activeAnnouncement.button_url, '_blank');
              }} style={{
                width: '100%', padding: '14px', borderRadius: 14, border: 'none',
                background: `linear-gradient(135deg,${activeAnnouncement.bg_color},#d946ef)`,
                color: 'white', fontWeight: 800, fontSize: '1rem', cursor: 'pointer',
              }}>
                {activeAnnouncement.button_text || 'Got it!'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- ANNOUNCEMENT DETAIL VIEW --- */}
      {selectedAnnouncement && (
        <div className="announcement-detail-view">
          <div className="detail-header">
            <button className="detail-back-btn" onClick={() => setSelectedAnnouncement(null)}>
              <ArrowLeft size={24} />
            </button>
            <span style={{ fontWeight: '700', fontSize: '1rem' }}>Announcement</span>
          </div>

          <img src={selectedAnnouncement.image} alt="Detail" className="detail-hero-img" />

          <div className="detail-content">
            <div className="detail-meta">
              {selectedAnnouncement.tags.map(tag => (
                <span key={tag} className="tag-pill" style={{ fontSize: '0.75rem', padding: '4px 10px' }}>{tag}</span>
              ))}
              <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={14} /> {selectedAnnouncement.date}
              </span>
            </div>

            <h1 className="detail-title">{selectedAnnouncement.title}</h1>
            <p className="detail-body">{selectedAnnouncement.fullText}</p>

            <div className="detail-footer-box">
              <p style={{ fontSize: '0.85rem', fontWeight: '600' }}>Want to know more?</p>
              <a href={selectedAnnouncement.x_link} target="_blank" rel="noreferrer" className="learn-more-btn">
                View on X <ExternalLink size={16} />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* --- UPDATED SETTINGS VIEW (With Working Toggles & Links) --- */}
      {currentView === 'settings' && !selectedAnnouncement && !showDeleteView && (
        <div className="content-scroll">
          <div className="settings-header"><h2>{t('settings')}</h2></div>

          <div className="profile-card fade-in">
            {!isEditingProfile ? (
              <>
                <div className="avatar-section"><div className="avatar-large">{renderAvatar(data.avatar_id, 40)}</div></div>
                <h3 className="profile-name">{data.username}</h3>
                <p className="profile-email">{session.user.email}</p>
                <button className="edit-profile-btn" onClick={handleEditProfile}>{t('edit_profile')}</button>
              </>
            ) : (
              <>
                <div className="avatar-grid">{[0, 1, 2, 3, 4, 5].map(id => (<div key={id} className={`avatar-option ${editAvatarId === id ? 'selected' : ''}`} onClick={() => setEditAvatarId(id)}>{renderAvatar(id, 20)}</div>))}</div>
                <input className="form-input" value={editUsername} onChange={(e) => setEditUsername(e.target.value)} placeholder={t('profile')} />
                <div style={{ display: 'flex', gap: '10px', width: '100%' }}><button className="edit-profile-btn" onClick={() => setIsEditingProfile(false)} style={{ flex: 1 }}>{t('cancel')}</button><button className="save-btn" onClick={saveProfile} disabled={isSavingProfile || usernameCheckLoading} style={{ flex: 1 }}>{isSavingProfile ? <Loader2 className="ad-spinner" size={16} /> : t('save')}</button></div>
              </>
            )}
          </div>

          <h4 className="settings-section-title">{t('account_settings')}</h4>
          <div className="announcement-list-card" style={{ margin: '0 1.5rem 1.5rem' }}>
            <SettingsItem icon={Mail} label={t('change_email')} onClick={() => setShowUpdateEmailView(true)} />
            <SettingsItem icon={Lock} label={t('change_pass')} onClick={() => setShowUpdatePasswordView(true)} />
            {/* Updated: Notification Settings opens app settings */}
            <SettingsItem icon={Bell} label={t('notif_settings')} onClick={openAppSettings} />
            <SettingsItem
              icon={Globe}
              label={t('lang_settings')}
              onClick={() => setShowLanguageModal(true)}
              value={lang.toUpperCase()}
            />
            {/* New: Working Email Toggle */}
            <SettingsItem
              icon={Mail}
              label={t('email_notif')}
              isToggle={true}
              toggleValue={notificationsEnabled}
              onToggle={handleNotificationsToggle}
            />
          </div>

          <h4 className="settings-section-title">{t('app_settings')}</h4>
          <div className="announcement-list-card" style={{ margin: '0 1.5rem 1.5rem' }}>
            {/* New: Working Sound Toggle */}
            <SettingsItem
              icon={Volume2}
              label={t('sound_fx')}
              isToggle={true}
              toggleValue={soundsEnabledState}
              onToggle={handleSoundsToggle}
            />
          </div>

          <h4 className="settings-section-title">{t('support')}</h4>
          <div className="announcement-list-card" style={{ margin: '0 1.5rem 1.5rem' }}>
            {/* Updated: FAQ Link */}
            <SettingsItem
              icon={HelpCircle}
              label={t('faq')}
              onClick={() => openExternalLink('https://keepnetwork.app/faq')}
            />
            {/* Updated: Whitepaper Link */}
            <SettingsItem
              icon={FileText}
              label={t('white_paper')}
              onClick={() => openExternalLink('https://keepnetwork.app/whitepaper')}
            />
            {/* ── Support — Active Queries + New Ticket ── */}
            <SettingsItem
              icon={MessageSquare}
              label="My Support Queries"
              onClick={() => { fetchMyTickets(); setCurrentView('my_tickets'); }}
            />
            <SettingsItem
              icon={FileText}
              label={t('feedback')}
              onClick={() => setCurrentView('feedback')}
            />
            {/* Updated: Terms Link */}
            <SettingsItem
              icon={FileText}
              label={t('terms')}
              onClick={() => openExternalLink('https://keepnetwork.app/terms')}
            />
            {/* Updated: Privacy Link */}
            <SettingsItem
              icon={Lock}
              label={t('privacy')}
              onClick={() => openExternalLink('https://keepnetwork.app/privacy')}
            />
          </div>

          <div style={{ margin: '0 1.5rem 2rem', textAlign: 'center' }}>
            <button
              onClick={() => setShowLogoutConfirm(true)}
              style={{
                width: '100%', padding: '16px', borderRadius: '16px', border: 'none',
                background: '#ef4444', color: 'white', fontWeight: '800', fontSize: '1rem',
                boxShadow: '0 4px 10px rgba(239, 68, 68, 0.3)', cursor: 'pointer', marginBottom: '16px'
              }}
            >
              <LogOut size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              {t('logout')}
            </button>

            <button
              onClick={() => setShowDeleteView(true)}
              style={{
                background: 'transparent', border: 'none', color: '#14b8a6',
                fontWeight: '600', fontSize: '0.9rem', cursor: 'pointer', textDecoration: 'underline'
              }}
            >
              {t('manage_account')}
            </button>

            <p style={{ marginTop: '20px', color: '#cbd5e1', fontSize: '0.8rem' }}>Version 1.2.9</p>
          </div>
        </div>
      )}

      {/* --- ACCOUNT DELETION SCREEN --- */}
      {showDeleteView && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'white', zIndex: 100,
          display: 'flex', flexDirection: 'column'
        }}>
          <div style={{ paddingTop: 'max(1.5rem, calc(var(--sat) + 0.75rem))', paddingLeft: '1.5rem', paddingRight: '1.5rem', paddingBottom: '1rem', display: 'flex', alignItems: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
            <button onClick={() => setShowDeleteView(false)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', marginRight: '1rem' }}>
              <ArrowLeft size={24} color="#1e293b" />
            </button>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b' }}>{t('account_deletion')}</h2>
          </div>

          <div style={{ padding: '2rem', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start' }}>
            <div style={{ background: '#fef2f2', padding: '1rem', borderRadius: '50%', marginBottom: '2rem' }}>
              <Trash2 size={40} color="#ef4444" />
            </div>

            <p style={{ textAlign: 'center', color: '#64748b', lineHeight: '1.6', fontSize: '0.95rem', marginBottom: '3rem' }}>
              {t('delete_desc')}
            </p>

            <button
              onClick={() => setShowDeleteConfirm(true)}
              style={{
                width: '100%', padding: '16px', borderRadius: '30px', border: 'none',
                background: '#0e7490', color: 'white', fontWeight: '700', fontSize: '1rem',
                cursor: 'pointer'
              }}
            >
              {t('confirm_delete')}
            </button>
          </div>
        </div>
      )}

      {/* --- CONFIRMATION MODALS --- */}
      {showLogoutConfirm && (
        <div className="modal-overlay fade-in" onClick={() => setShowLogoutConfirm(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 24, padding: '2rem 1.75rem',
            maxWidth: 320, width: '90%', textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
            animation: 'successPop 0.3s cubic-bezier(.34,1.56,.64,1) both',
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', margin: '0 auto 1.25rem',
              background: 'linear-gradient(135deg,#ef4444,#f87171)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(239,68,68,0.35)',
            }}>
              <LogOut size={28} color="white" />
            </div>
            <h2 style={{ fontWeight: 800, fontSize: '1.15rem', color: '#1e293b', marginBottom: 8 }}>{t('confirm_logout')}</h2>
            <p style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: '1.75rem' }}>{t('logout_warning')}</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setShowLogoutConfirm(false)} style={{
                flex: 1, padding: '13px', background: '#f1f5f9', border: 'none',
                borderRadius: 14, color: '#64748b', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
              }}>{t('cancel')}</button>
              <button onClick={handleLogoutConfirm} style={{
                flex: 1, padding: '13px', background: 'linear-gradient(135deg,#ef4444,#f87171)',
                border: 'none', borderRadius: 14, color: 'white', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
              }}>{t('confirm')}</button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div className="modal-overlay fade-in" onClick={() => setShowDeleteConfirm(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: 24, padding: '2rem 1.75rem',
            maxWidth: 320, width: '90%', textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
            animation: 'successPop 0.3s cubic-bezier(.34,1.56,.64,1) both',
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', margin: '0 auto 1.25rem',
              background: 'linear-gradient(135deg,#dc2626,#ef4444)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(220,38,38,0.35)',
            }}>
              <Trash2 size={28} color="white" />
            </div>
            <h2 style={{ fontWeight: 800, fontSize: '1.15rem', color: '#1e293b', marginBottom: 8 }}>{t('confirm_delete')}</h2>
            <p style={{ color: '#64748b', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: '1.75rem' }}>{t('delete_warning')}</p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setShowDeleteConfirm(false)} style={{
                flex: 1, padding: '13px', background: '#f1f5f9', border: 'none',
                borderRadius: 14, color: '#64748b', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
              }}>{t('cancel')}</button>
              <button onClick={handleDeleteAccountConfirm} disabled={isDeleting} style={{
                flex: 1, padding: '13px', background: 'linear-gradient(135deg,#dc2626,#ef4444)',
                border: 'none', borderRadius: 14, color: 'white', fontWeight: 700, fontSize: '0.9rem',
                cursor: isDeleting ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}>
                {isDeleting ? <Loader2 className="ad-spinner" size={18} /> : t('confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- SETTINGS CONFIRM MODAL --- */}
      {showConfirmSettings && (
        <SettingsConfirmModal
          onClose={() => setShowConfirmSettings(false)}
          message={confirmMessage}
          onConfirm={openAppSettings}
        />
      )}

      {/* --- MINING COMPLETE POPUP --- */}
      {showMiningComplete && (
        <MiningCompletePopup
          onClose={() => setShowMiningComplete(false)}
          earned={lastEarned}
          streak={data.streak}
          t={t}
        />
      )}

      {/* --- EMAIL VERIFICATION MODAL --- */}
      {showEmailVerifyModal && (
        <EmailVerificationModal onClose={() => setShowEmailVerifyModal(false)} t={t} playSuccessSound={playSuccessSound} onAlert={showAlert} />
      )}

      {/* --- PROFILE SAVE: AD LOADING OVERLAY --- */}
      {showProfileAdLoading && <ProfileAdLoadingOverlay />}

      {/* --- PROFILE / EMAIL / PASSWORD SUCCESS MODAL --- */}
      {profileSuccessType && (
        <ProfileSuccessModal
          type={profileSuccessType}
          t={t}
          onClose={() => setProfileSuccessType(null)}
        />
      )}

      {/* --- AD WATCHING MODAL (web simulation / native fallback only) --- */}
      {isWatchingAd && <AdWatchingModal onClose={() => setIsWatchingAd(false)} type={currentAdType} />}

      {/* --- NATIVE AD LOADING SPINNER (replaces simulation on native while SDK loads) --- */}
      {isAdLoading && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          zIndex: 9999,
        }}>
          <div style={{
            background: 'white', borderRadius: '20px',
            padding: '28px 36px', textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}>
            <Loader2 size={36} color="#8224bf" style={{ animation: 'spin 1s linear infinite', marginBottom: '12px' }} />
            <p style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.95rem', margin: 0 }}>
              Loading...
            </p>
            <p style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '4px' }}>
              Please wait a moment
            </p>
          </div>
        </div>
      )}

      {/* --- OTHER MODALS (Boost, Streak, Halving, Language) --- */}
      {showBoostModal && (
        <div className="modal-overlay fade-in" onClick={() => setShowBoostModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white',
            borderRadius: 28,
            width: '92%', maxWidth: 380,
            maxHeight: '88vh',
            display: 'flex', flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 24px 64px rgba(130,36,191,0.18), 0 0 0 1px rgba(130,36,191,0.08)',
            animation: 'successPop 0.35s cubic-bezier(.34,1.56,.64,1) both',
          }}>
            <style>{`
              @keyframes zapBounce { 0%,100%{transform:translateY(0) scale(1)} 40%{transform:translateY(-6px) scale(1.1)} }
            `}</style>

            {/* ── Purple header band ── */}
            <div style={{ background:'linear-gradient(135deg,#8224bf 0%,#a855f7 100%)', padding:'1.75rem 1.5rem 1.5rem', textAlign:'center', position:'relative', overflow:'hidden' }}>
              <div style={{ position:'absolute', top:-40, right:-40, width:130, height:130, borderRadius:'50%', background:'rgba(255,255,255,0.07)', pointerEvents:'none' }} />
              <div style={{ position:'absolute', bottom:-30, left:-20, width:100, height:100, borderRadius:'50%', background:'rgba(255,255,255,0.05)', pointerEvents:'none' }} />

              <button onClick={() => setShowBoostModal(false)} style={{ position:'absolute', top:14, right:14, background:'rgba(255,255,255,0.15)', border:'none', borderRadius:'50%', width:32, height:32, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                <X size={16} color="white" />
              </button>

              <div style={{ width:68, height:68, borderRadius:'50%', background:'rgba(255,255,255,0.2)', border:'2px solid rgba(255,255,255,0.35)', margin:'0 auto 0.9rem', display:'flex', alignItems:'center', justifyContent:'center', animation:'zapBounce 2s ease-in-out infinite' }}>
                <Zap size={32} color="white" fill="white" />
              </div>
              <div style={{ fontSize:'0.64rem', fontWeight:800, color:'rgba(255,255,255,0.75)', textTransform:'uppercase', letterSpacing:'2px', marginBottom:4 }}>Power-Up</div>
              <h2 style={{ color:'white', fontSize:'1.3rem', fontWeight:900, margin:0 }}>{t('about_boosts')}</h2>
            </div>

            {/* ── White body ── */}
            <div style={{ padding:'1.5rem', overflowY:'auto', WebkitOverflowScrolling:'touch', flex:1 }}>
              <p style={{ color:'#64748b', fontSize:'0.85rem', lineHeight:1.65, textAlign:'center', marginBottom:'1.25rem' }}>
                {t('boosts_desc')}
              </p>

              {/* Stats grid */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:'1.25rem' }}>
                {[
                  { icon:'⚡', label:'Per Boost Rate', value:'+0.1/hr', bg:'#faf5ff', border:'#e9d5ff', color:'#8224bf' },
                  { icon:'🎁', label:'Instant Reward', value:'2 $KEEP', bg:'#fffbeb', border:'#fde68a', color:'#d97706' },
                  { icon:'🔄', label:'Daily Reset', value:'Every 24h', bg:'#eff6ff', border:'#bfdbfe', color:'#2563eb' },
                  { icon:'🚀', label:'Max Boosts', value:'7 / day', bg:'#f0fdf4', border:'#bbf7d0', color:'#16a34a' },
                ].map((s,i) => (
                  <div key={i} style={{ background:s.bg, border:`1px solid ${s.border}`, borderRadius:16, padding:'12px 10px', textAlign:'center' }}>
                    <div style={{ fontSize:'1.4rem', marginBottom:4 }}>{s.icon}</div>
                    <div style={{ fontSize:'0.62rem', color:'#94a3b8', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.6px', marginBottom:3 }}>{s.label}</div>
                    <div style={{ fontSize:'0.95rem', fontWeight:900, color:s.color, fontFamily:'JetBrains Mono,monospace' }}>{s.value}</div>
                  </div>
                ))}
              </div>

              {/* Bonus note */}
              <div style={{ background:'#fffbeb', border:'1px solid #fde68a', borderRadius:14, padding:'12px 14px', display:'flex', gap:10, alignItems:'flex-start', marginBottom:'1rem' }}>
                <span style={{ fontSize:'1.1rem', flexShrink:0 }}>🏆</span>
                <p style={{ color:'#92400e', fontSize:'0.78rem', lineHeight:1.55, margin:0, fontWeight:600 }}>{t('new_bonus_note')}</p>
              </div>

              <p style={{ color:'#d97706', fontSize:'0.75rem', fontWeight:700, textAlign:'center', margin:'0 0 1.25rem' }}>{t('complete_boosts')}</p>

              <button onClick={() => setShowBoostModal(false)} style={{ width:'100%', padding:'14px', borderRadius:16, border:'none', background:'linear-gradient(135deg,#8224bf,#a855f7)', color:'white', fontWeight:800, fontSize:'0.95rem', cursor:'pointer', boxShadow:'0 6px 20px rgba(130,36,191,0.3)' }}>
                Got it! ⚡
              </button>
            </div>
          </div>
        </div>
      )}
      {showStreakModal && (
        <div className="modal-overlay fade-in" onClick={() => setShowStreakModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background:'white',
            borderRadius:28, width:'92%', maxWidth:400,
            maxHeight:'88vh', display:'flex', flexDirection:'column',
            boxShadow:'0 24px 64px rgba(130,36,191,0.18), 0 0 0 1px rgba(130,36,191,0.08)',
            animation:'successPop 0.35s cubic-bezier(.34,1.56,.64,1) both',
            overflow:'hidden',
          }}>
            <style>{`
              @keyframes flameDance { 0%,100%{transform:scale(1) rotate(-4deg)} 50%{transform:scale(1.2) rotate(4deg)} }
            `}</style>

            {/* ── Purple header ── */}
            <div style={{ background:'linear-gradient(135deg,#8224bf 0%,#a855f7 100%)', padding:'1.75rem 1.5rem 1.5rem', textAlign:'center', position:'relative', overflow:'hidden', flexShrink:0 }}>
              <div style={{ position:'absolute', top:-50, right:-50, width:150, height:150, borderRadius:'50%', background:'rgba(255,255,255,0.07)', pointerEvents:'none' }} />
              <button onClick={() => setShowStreakModal(false)} style={{ position:'absolute', top:14, right:14, background:'rgba(255,255,255,0.15)', border:'none', borderRadius:'50%', width:32, height:32, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                <X size={16} color="white" />
              </button>
              <div style={{ fontSize:'2.6rem', marginBottom:8, animation:'flameDance 1.8s ease-in-out infinite', display:'inline-block' }}>🔥</div>
              <div style={{ fontSize:'0.64rem', fontWeight:800, color:'rgba(255,255,255,0.75)', textTransform:'uppercase', letterSpacing:'2px', marginBottom:4 }}>Rewards System</div>
              <h2 style={{ color:'white', fontSize:'1.3rem', fontWeight:900, margin:'0 0 4px' }}>{t('daily_streaks')}</h2>
              <p style={{ color:'rgba(255,255,255,0.75)', fontSize:'0.78rem', margin:0 }}>Mine every day. Longer streaks = bigger bonuses.</p>
            </div>

            {/* ── Scrollable white body ── */}
            <div style={{ overflowY:'auto', WebkitOverflowScrolling:'touch', padding:'1.25rem', flex:1 }}>
              {/* Your streak summary */}
              <div style={{ background:'linear-gradient(135deg,#faf5ff,#f3e8ff)', border:'1px solid #e9d5ff', borderRadius:18, padding:'14px 16px', display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
                <div>
                  <div style={{ fontSize:'0.64rem', color:'#9333ea', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:3 }}>Your Streak</div>
                  <div style={{ color:'#1e293b', fontWeight:900, fontSize:'1.4rem', fontFamily:'JetBrains Mono,monospace' }}>{data.streak || 0} <span style={{ fontSize:'0.8rem', color:'#94a3b8', fontWeight:600 }}>days</span></div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:'0.64rem', color:'#9333ea', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:3 }}>Bonus Active</div>
                  <div style={{ color:'#8224bf', fontWeight:900, fontSize:'1.4rem', fontFamily:'JetBrains Mono,monospace' }}>
                    +{(() => { const m=[{d:1,v:3},{d:5,v:6},{d:10,v:9},{d:15,v:12},{d:20,v:15},{d:25,v:18},{d:30,v:21},{d:35,v:24},{d:40,v:27},{d:45,v:30},{d:50,v:33},{d:55,v:36},{d:60,v:39},{d:65,v:42},{d:70,v:45},{d:75,v:48},{d:80,v:51},{d:85,v:54},{d:90,v:57},{d:95,v:60},{d:100,v:69}]; const found=[...m].reverse().find(x=>(data.streak||0)>=x.d); return found?found.v:0; })()}%
                  </div>
                </div>
              </div>

              {/* Milestones label */}
              <div style={{ fontSize:'0.65rem', color:'#94a3b8', fontWeight:800, textTransform:'uppercase', letterSpacing:'1.2px', marginBottom:10 }}>All Milestones</div>

              {/* Grid */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                {[{d:1,v:3},{d:5,v:6},{d:10,v:9},{d:15,v:12},{d:20,v:15},{d:25,v:18},{d:30,v:21},{d:35,v:24},{d:40,v:27},{d:45,v:30},{d:50,v:33},{d:55,v:36},{d:60,v:39},{d:65,v:42},{d:70,v:45},{d:75,v:48},{d:80,v:51},{d:85,v:54},{d:90,v:57},{d:95,v:60}].map((m,i) => {
                  const reached = (data.streak||0) >= m.d;
                  return (
                    <div key={i} style={{ background: reached ? '#faf5ff' : '#f8fafc', border: reached ? '1.5px solid #d8b4fe' : '1px solid #f1f5f9', borderRadius:14, padding:'10px 12px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <div>
                        <div style={{ fontSize:'0.65rem', color: reached ? '#7c3aed' : '#94a3b8', fontWeight:700, textTransform:'uppercase' }}>{m.d} Days</div>
                        {reached && <div style={{ fontSize:'0.6rem', color:'#a78bfa', marginTop:1 }}>✓ Reached</div>}
                      </div>
                      <div style={{ fontSize:'1rem', fontWeight:900, color: reached ? '#8224bf' : '#cbd5e1', fontFamily:'JetBrains Mono,monospace' }}>+{m.v}%</div>
                    </div>
                  );
                })}
                {/* 100 Days full-width */}
                <div style={{ gridColumn:'span 2', background:(data.streak||0)>=100 ? 'linear-gradient(135deg,#faf5ff,#ede9fe)' : '#f8fafc', border:(data.streak||0)>=100 ? '1.5px solid #c4b5fd' : '1px solid #f1f5f9', borderRadius:14, padding:'12px 16px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontSize:'0.65rem', color:(data.streak||0)>=100?'#7c3aed':'#94a3b8', fontWeight:700, textTransform:'uppercase' }}>100 Days+ 🏆</div>
                    {(data.streak||0)>=100 && <div style={{ fontSize:'0.6rem', color:'#a78bfa', marginTop:1 }}>Max tier unlocked!</div>}
                  </div>
                  <div style={{ fontSize:'1.3rem', fontWeight:900, color:(data.streak||0)>=100?'#8224bf':'#cbd5e1', fontFamily:'JetBrains Mono,monospace' }}>+69%</div>
                </div>
              </div>

              {/* Tip */}
              <div style={{ marginTop:'1.25rem', background:'#fffbeb', border:'1px solid #fde68a', borderRadius:14, padding:'12px 14px', display:'flex', gap:10, alignItems:'center' }}>
                <span style={{ fontSize:'1.1rem' }}>💡</span>
                <p style={{ color:'#92400e', fontSize:'0.76rem', lineHeight:1.55, margin:0, fontWeight:600 }}>
                  Mine every 24 hours to grow your streak. Missing a day resets it to 1.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      {showHalvingModal && (
        <div className="modal-overlay fade-in" onClick={() => setShowHalvingModal(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background:'white',
            borderRadius:28, width:'92%', maxWidth:400,
            maxHeight:'88vh', display:'flex', flexDirection:'column',
            boxShadow:'0 24px 64px rgba(130,36,191,0.18), 0 0 0 1px rgba(130,36,191,0.08)',
            animation:'successPop 0.35s cubic-bezier(.34,1.56,.64,1) both',
            overflow:'hidden',
          }}>
            <style>{`
              .hv3-divider { height:1px; background:#f1f5f9; margin:0; }
              .hv3-sec { padding:1rem 1.5rem; }
              .hv3-badge { display:inline-flex; align-items:center; gap:4px; padding:3px 10px; border-radius:20px; font-size:0.63rem; font-weight:800; letter-spacing:1px; text-transform:uppercase; margin-bottom:8px; }
              .hv3-q { font-size:0.92rem; font-weight:800; color:#1e293b; margin-bottom:8px; }
              .hv3-a { font-size:0.82rem; color:#64748b; line-height:1.65; }
            `}</style>

            {/* ── Purple header ── */}
            <div style={{ background:'linear-gradient(135deg,#8224bf 0%,#a855f7 100%)', padding:'1.75rem 1.5rem 1.5rem', position:'relative', overflow:'hidden', flexShrink:0 }}>
              <div style={{ position:'absolute', top:-50, right:-50, width:160, height:160, borderRadius:'50%', background:'rgba(255,255,255,0.07)', pointerEvents:'none' }} />
              <div style={{ position:'absolute', bottom:-40, left:-30, width:120, height:120, borderRadius:'50%', background:'rgba(255,255,255,0.05)', pointerEvents:'none' }} />
              <button onClick={() => setShowHalvingModal(false)} style={{ position:'absolute', top:14, right:14, background:'rgba(255,255,255,0.15)', border:'none', borderRadius:'50%', width:32, height:32, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                <X size={16} color="white" />
              </button>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ width:52, height:52, borderRadius:16, background:'rgba(255,255,255,0.2)', border:'1.5px solid rgba(255,255,255,0.3)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <TrendingDown size={26} color="white" />
                </div>
                <div>
                  <div style={{ fontSize:'0.63rem', fontWeight:800, color:'rgba(255,255,255,0.75)', textTransform:'uppercase', letterSpacing:'1.5px', marginBottom:3 }}>$KEEP Network</div>
                  <h2 style={{ color:'white', fontSize:'1.25rem', fontWeight:900, margin:0 }}>Halving Explained</h2>
                </div>
              </div>
            </div>

            {/* ── Scrollable white body ── */}
            <div style={{ overflowY:'auto', WebkitOverflowScrolling:'touch', flex:1 }}>

              {/* Current rate pill */}
              <div className="hv3-sec" style={{ paddingBottom:'0.75rem' }}>
                <div style={{ background:'linear-gradient(135deg,#faf5ff,#f3e8ff)', border:'1.5px solid #d8b4fe', borderRadius:18, padding:'14px 16px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontSize:'0.63rem', color:'#7c3aed', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:3 }}>Current Base Rate</div>
                    <div style={{ color:'#8224bf', fontSize:'1.5rem', fontWeight:900, fontFamily:'JetBrains Mono,monospace' }}>{halvingNewRate.toFixed(1)} <span style={{ fontSize:'0.82rem', color:'#a78bfa', fontWeight:700 }}>$KEEP/hr</span></div>
                  </div>
                  <div style={{ background:'white', border:'1.5px solid #d8b4fe', borderRadius:14, padding:'8px 14px', textAlign:'center' }}>
                    <div style={{ fontSize:'0.6rem', color:'#94a3b8', fontWeight:700, textTransform:'uppercase', marginBottom:2 }}>Stage</div>
                    <div style={{ color:'#8224bf', fontSize:'1.3rem', fontWeight:900, fontFamily:'JetBrains Mono,monospace' }}>{halvingApplied?'2':'1'}</div>
                  </div>
                </div>
              </div>

              <div className="hv3-divider" />

              {/* Q1 */}
              <div className="hv3-sec">
                <div className="hv3-badge" style={{ background:'#ede9fe', color:'#7c3aed' }}>📖 Basics</div>
                <div className="hv3-q">What is Halving?</div>
                <div className="hv3-a">Halving cuts the $KEEP mining rate in half at key user milestones — making $KEEP scarcer over time and rewarding early miners who act now.</div>
              </div>

              <div className="hv3-divider" />

              {/* Q2 — Schedule */}
              <div className="hv3-sec">
                <div className="hv3-badge" style={{ background:'#fef9c3', color:'#854d0e' }}>⚙️ Schedule</div>
                <div className="hv3-q">Full Halving Schedule</div>
                <div style={{ display:'flex', flexDirection:'column', gap:6, marginTop:4 }}>
                  {[
                    { users:'0 – 1K users',    rate:'4.0',    rateVal:4.0 },
                    { users:'1K – 10K users',  rate:'2.0',    rateVal:2.0 },
                    { users:'10K – 100K',      rate:'1.0',    rateVal:1.0 },
                    { users:'100K – 1M',       rate:'0.5',    rateVal:0.5 },
                    { users:'1M – 10M',        rate:'0.25',   rateVal:0.25 },
                    { users:'10M – 100M',      rate:'0.125',  rateVal:0.125 },
                    { users:'100M+ (Mainnet)', rate:'0.0625', rateVal:0.0625 },
                  ].map((r,i) => {
                    const active = r.rateVal === halvingNewRate;
                    const past   = r.rateVal > halvingNewRate;
                    return (
                      <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'9px 12px', borderRadius:12, background: active ? '#faf5ff' : '#f8fafc', border: active ? '1.5px solid #d8b4fe' : '1px solid #f1f5f9', opacity: past ? 0.45 : 1 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          {active && <div style={{ width:7, height:7, borderRadius:'50%', background:'#8224bf', boxShadow:'0 0 6px rgba(130,36,191,0.5)' }} />}
                          <span style={{ fontSize:'0.8rem', color: active ? '#1e293b' : '#94a3b8', fontWeight: active ? 700 : 400 }}>{r.users}</span>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                          <span style={{ fontSize:'0.88rem', fontWeight:900, color: active ? '#8224bf' : '#cbd5e1', fontFamily:'JetBrains Mono,monospace' }}>{r.rate}/hr</span>
                          {active && <span style={{ background:'#8224bf', color:'white', fontSize:'0.58rem', fontWeight:800, padding:'2px 8px', borderRadius:10 }}>NOW</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="hv3-divider" />

              {/* Q3 — Next halving */}
              <div className="hv3-sec">
                <div className="hv3-badge" style={{ background:'#fff7ed', color:'#c2410c' }}>⚠️ Next Halving</div>
                <div className="hv3-q">Next Rate Drop</div>
                <div style={{ background:'#fff7ed', border:'1px solid #fed7aa', borderRadius:14, padding:'14px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontSize:'0.73rem', color:'#c2410c', fontWeight:700 }}>Triggers at 1,000 users</div>
                    <div style={{ fontSize:'0.7rem', color:'#9a3412', marginTop:3 }}>Rate drops 50% permanently</div>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:'0.62rem', color:'#94a3b8', fontWeight:600 }}>New rate</div>
                    <div style={{ fontSize:'1.3rem', fontWeight:900, color:'#ea580c', fontFamily:'JetBrains Mono,monospace' }}>{(halvingNewRate/2).toFixed(2)}<span style={{ fontSize:'0.7rem' }}>/hr</span></div>
                  </div>
                </div>
              </div>

              <div className="hv3-divider" />

              {/* Q4 — Tips */}
              <div className="hv3-sec">
                <div className="hv3-badge" style={{ background:'#eff6ff', color:'#1d4ed8' }}>💡 Pro Tips</div>
                <div className="hv3-q">Maximize Before Next Halving</div>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {[
                    { icon:'🔥', text:'Keep your daily streak — up to +69% bonus rate', bg:'#fff7ed', border:'#fed7aa' },
                    { icon:'👥', text:'Invite team members — each active one adds +0.025/hr', bg:'#eff6ff', border:'#bfdbfe' },
                    { icon:'🛡️', text:'Fill Security Circle — 5 members = +25% total rate', bg:'#faf5ff', border:'#e9d5ff' },
                    { icon:'⚡', text:'Use daily boosts — each adds +0.1/hr instantly', bg:'#fffbeb', border:'#fde68a' },
                  ].map((item,i) => (
                    <div key={i} style={{ display:'flex', gap:10, alignItems:'center', background:item.bg, border:`1px solid ${item.border}`, borderRadius:12, padding:'10px 12px' }}>
                      <span style={{ fontSize:'1.15rem', flexShrink:0 }}>{item.icon}</span>
                      <span style={{ fontSize:'0.79rem', color:'#475569', lineHeight:1.5 }}>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <div style={{ padding:'0.75rem 1.5rem 1.5rem' }}>
                <button onClick={() => setShowHalvingModal(false)} style={{ width:'100%', padding:'14px', background:'linear-gradient(135deg,#8224bf,#a855f7)', color:'white', border:'none', borderRadius:16, fontWeight:800, fontSize:'0.95rem', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, boxShadow:'0 8px 24px rgba(130,36,191,0.3)' }}>
                  <Zap size={17} fill="currentColor" /> Mine Now & Maximize Earnings!
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* --- LANGUAGE MODAL --- */}
      {/* --- LANGUAGE MODAL --- */}
      {showLanguageModal && (
        <div className="modal-overlay fade-in">
          <div className="modal-card" style={{ padding: '0 0 1rem 0', borderRadius: '20px', overflow: 'hidden' }}>
            <div style={{ padding: '1.5rem 1.5rem 0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800' }}>{t('language')}</h2>
              <button onClick={() => setShowLanguageModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={24} /></button>
            </div>
            <div className="lang-list" style={{ padding: '0 1rem 1rem' }}>
              {[
                { code: 'en', label: 'English' },
                { code: 'es', label: 'Español' },
                { code: 'fil', label: 'Filipino' },
                { code: 'zh', label: '中文' },
                { code: 'hi', label: 'हिंदी' },
                { code: 'ar', label: 'العربية' },
                { code: 'pt', label: 'Português' },
                { code: 'id', label: 'Bahasa Indonesia' }
              ].map(l => (
                <div
                  key={l.code}
                  className={`lang-item ${lang === l.code ? 'active' : ''}`}
                  onClick={() => { setLang(l.code); setShowLanguageModal(false); }}
                >
                  <span>{l.label}</span>
                  {lang === l.code && <Check size={18} />}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}


      {/* --- RANK & BADGES VIEW --- */}
      {currentView === 'ranks' && (
        <RankBadgesView
          balance={liveBalance}
          onBack={() => setCurrentView('home')}
          t={t}
        />
      )}
      {/* --- NAV --- */}
      <nav className="bottom-nav-container">
        <button className={`nav-item-modern ${currentView === 'home' ? 'active' : ''}`} onClick={() => { setCurrentView('home'); setSelectedAnnouncement(null); }}>
          <div className="icon-box"><Home size={24} /></div><span className="nav-label">{t('home')}</span>
        </button>
        <button className={`nav-item-modern ${currentView === 'team' ? 'active' : ''}`} onClick={() => { setCurrentView('team'); setSelectedAnnouncement(null); }}>
          <div className="icon-box"><Users size={24} /></div><span className="nav-label">{t('team')}</span>
        </button>
        <button className={`nav-item-modern ${currentView === 'leaderboard' ? 'active' : ''}`} onClick={() => { setCurrentView('leaderboard'); setSelectedAnnouncement(null); }}>
          <div className="icon-box"><BarChart2 size={24} /></div><span className="nav-label">{t('rank')}</span>
        </button>
        <button className={`nav-item-modern ${['settings', 'feedback'].includes(currentView) ? 'active' : ''}`} onClick={() => { setCurrentView('settings'); setSelectedAnnouncement(null); setShowDeleteView(false); }}>
          <div className="icon-box"><Settings size={24} /></div><span className="nav-label">{t('settings')}</span>
        </button>
      </nav>

      {/* --- ALERT MODAL (replaces all browser alert() calls) --- */}
      <AlertModal message={alertModal} onClose={() => setAlertModal(null)} />

      {/* ── NOTIFICATION PERMISSION MODAL ─────────────────────────────
           Shows on every app launch until OS permission is granted.
           "Not Now" snoozed 3 days via localStorage. No DB needed.
      ──────────────────────────────────────────────────────────────── */}
      {showNotifPermModal && (
        <NotificationPermissionModal
          onAllow={() => {
            const activeEndTime = dataRef.current?.mining_end_time > Date.now()
              ? dataRef.current.mining_end_time
              : null;
            requestLocalNotifPermission(activeEndTime);
          }}
          onDismiss={snoozeNotifPermission}
        />
      )}

    </div>
  );
}