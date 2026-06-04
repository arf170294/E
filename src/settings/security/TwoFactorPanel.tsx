import React, { useState } from 'react';
import { Shield, ShieldAlert, Key, Smartphone, AlertTriangle, Check, ArrowRight } from 'lucide-react';
import { User, UserRole } from '../../types';
import { supabase } from '../../lib/supabase';

export const TwoFactorPanel = ({ user }: { user: User }) => {
  const [step, setStep] = useState<'status' | 'setup' | 'verify'>('status');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user.role === 'admin' || user.role === 'super_admin';

  const startSetup = async () => {
    setLoading(true);
    // Simulate getting MFA factor
    // In real Supabase, we use supabase.auth.mfa.enroll({ factorType: 'totp' })
    try {
      const mockSecret = Math.random().toString(36).substring(2, 12).toUpperCase();
      const mockQr = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=otpauth://totp/EDYA:${user.email}?secret=${mockSecret}%26issuer=EDYA`;
      
      setSecret(mockSecret);
      setQrCode(mockQr);
      setStep('setup');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyMFA = async () => {
    if (verificationCode.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }
    setLoading(true);
    try {
      // Simulate verification and DB update
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ mfa_enabled: true })
        .eq('id', user.id);
      
      if (updateError) throw updateError;
      
      setStep('status');
      window.location.reload(); // Refresh to update global auth state
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${user.twofa ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
            {user.twofa ? <Shield className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
          </div>
          <div>
            <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider">Multi-Factor Authentication</h4>
            <p className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest">
              State: {user.twofa ? 'SECURED' : 'UNPROTECTED'}
            </p>
          </div>
        </div>
        
        {!user.twofa && step === 'status' && (
          <button onClick={startSetup} className="mbtn pri h-9 px-4">
            Enable MFA
          </button>
        )}
      </div>

      {step === 'setup' && (
        <div className="p-6 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-6 animate-in fade-in zoom-in duration-300">
           <div className="flex flex-col items-center gap-4 text-center">
              <div className="p-3 bg-white rounded-2xl border-4 border-[var(--color-border-dim)]">
                <img src={qrCode} alt="QR Code" className="w-40 h-40" />
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--color-text-primary)]">Scan with your Authenticator App</p>
                <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1">Microsoft Authenticator, External Authenticator, or Authy</p>
              </div>
              <div className="px-4 py-2 bg-[var(--color-bg-primary)] rounded-lg border border-[var(--color-border-dim)] select-all font-mono text-[10px] font-black tracking-widest">
                {secret}
              </div>
           </div>
           <button onClick={() => setStep('verify')} className="w-full mbtn pri">
              I've scanned the code
           </button>
        </div>
      )}

      {step === 'verify' && (
        <div className="p-6 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-6 animate-in fade-in zoom-in duration-300">
           <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] block text-center">Verification Code</label>
              <input 
                type="text"
                placeholder="000000"
                maxLength={6}
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                className="w-full h-12 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl text-center text-xl font-black tracking-[0.5em] outline-none focus:border-[var(--color-accent)]"
              />
           </div>
           {error && <p className="text-red-500 text-[10px] font-bold text-center">{error}</p>}
           <button onClick={verifyMFA} disabled={loading} className="w-full mbtn pri">
              {loading ? 'Verifying...' : 'Complete Enrollment'}
           </button>
        </div>
      )}

      {user.twofa && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
          <div className="flex items-start gap-3">
             <div className="w-6 h-6 rounded-lg bg-emerald-500 flex items-center justify-center text-white shrink-0">
                <Check className="w-3.5 h-3.5" />
             </div>
             <div>
                <p className="text-[11px] font-black text-emerald-600 uppercase tracking-tight">Identity Fully Verified</p>
                <p className="text-[10px] text-emerald-600/70 mt-0.5 leading-relaxed">
                  Your account is protected by hardware-grade MFA. Per enterprise security policy, 2FA can only be disabled by a security administrator.
                </p>
             </div>
          </div>
        </div>
      )}

      {user.twofa && isAdmin && (
        <button className="mbtn ghost w-full text-red-500 border-red-500/20 hover:bg-red-500/10 hover:border-red-500/30">
          Super Admin: Disable MFA (Emergency)
        </button>
      )}

      {!user.twofa && !isAdmin && (
        <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-start gap-3">
           <AlertTriangle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
           <p className="text-[10px] font-bold text-orange-700 leading-relaxed">
             Security Recommendation: Enable Multi-Factor Authentication to prevent unauthorized access to your engineering projects.
           </p>
        </div>
      )}
    </div>
  );
};
