import React, { useState, useEffect } from 'react';
import { supabase } from './supabase';
import { Capacitor } from '@capacitor/core';
import { AdMob } from '@capacitor-community/admob';
import RegisterLogin from './Components/Register_login';
import MiningPage from './Components/Mining_page';
import LoadingScreen from './Components/LoadingScreen';
import './App.css';

// Max ms to wait for session before giving up and showing login
const SESSION_TIMEOUT_MS = 8000;

export default function App() {
    const [session, setSession]               = useState(null);
    const [sessionLoading, setSessionLoading] = useState(true);

    // ── AdMob init ───────────────────────────────────────────────────────
    useEffect(() => {
        const initializeAdMob = async () => {
            if (!Capacitor.isNativePlatform()) return;
            try {
                await AdMob.initialize({
                    requestTrackingAuthorization: true,
                    testingDevices: [],
                    initializeForTesting: false,
                });
                console.log('[AdMob] Initialized successfully');
            } catch (err) {
                console.warn('[AdMob] Init failed (non-fatal):', err);
            }
        };
        initializeAdMob();
    }, []);

    // ── Boot: fetch proxy URL from Supabase, then check session ─────────
    useEffect(() => {
        let resolved = false;

        const timeout = setTimeout(() => {
            if (!resolved) {
                resolved = true;
                console.warn('[Auth] Session check timed out — showing login');
                setSession(null);
                setSessionLoading(false);
            }
        }, SESSION_TIMEOUT_MS);

        const boot = async () => {
            // Supabase client is initialized on import — proceed directly to session check
            supabase.auth.getSession()
                .then(({ data: { session }, error }) => {
                    if (error) console.warn('[Auth] getSession error (non-fatal):', error.message);
                    if (!resolved) {
                        resolved = true;
                        clearTimeout(timeout);
                        setSession(session ?? null);
                        setSessionLoading(false);
                    }
                })
                .catch((err) => {
                    console.warn('[Auth] getSession fetch failed (non-fatal):', err);
                    if (!resolved) {
                        resolved = true;
                        clearTimeout(timeout);
                        setSession(null);
                        setSessionLoading(false);
                    }
                });
        };

        boot();

        // Auth state listener — handles sign-in / sign-out
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!resolved) {
                resolved = true;
                clearTimeout(timeout);
                setSessionLoading(false);
            }
            setSession(session);
        });

        return () => {
            clearTimeout(timeout);
            subscription.unsubscribe();
        };
    }, []);

    if (sessionLoading) return <LoadingScreen />;

    return (
        <div className="app-container">
            {session ? <MiningPage session={session} /> : <RegisterLogin />}
        </div>
    );
}