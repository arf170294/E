import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  Video, 
  Image, 
  ShieldAlert, 
  CheckCircle, 
  AlertCircle, 
  HelpCircle, 
  X, 
  Laptop, 
  Smartphone, 
  Tablet,
  Play,
  Square
} from 'lucide-react';

export type PermissionStatusType = 'Allowed' | 'Blocked' | 'Not Requested' | 'Unavailable';

interface PermissionsSettingsPanelProps {
  micStatus: PermissionStatusType;
  cameraStatus: PermissionStatusType;
  photosStatus: PermissionStatusType;
  onUpdateStatus?: (type: 'microphone' | 'camera' | 'photos', value: PermissionStatusType) => void;
}

export const PermissionsSettingsPanel: React.FC<PermissionsSettingsPanelProps> = ({
  micStatus,
  cameraStatus,
  photosStatus,
  onUpdateStatus
}) => {
  // Local active tests state
  const [activeMicTest, setActiveMicTest] = useState(false);
  const [activeCameraTest, setActiveCameraTest] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [helpSelectedPlatform, setHelpSelectedPlatform] = useState<'desktop' | 'ios' | 'android'>('desktop');
  
  // Refs for media elements
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Helper local status updates
  const updateStatus = (type: 'microphone' | 'camera' | 'photos', val: PermissionStatusType) => {
    if (onUpdateStatus) {
      onUpdateStatus(type, val);
    }
  };

  // Cleanup tests on unmount
  useEffect(() => {
    return () => {
      stopCameraTest();
      stopMicTest();
    };
  }, []);

  // Microphone Auditory testing loop
  const startMicTest = async () => {
    if (activeMicTest) {
      stopMicTest();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      updateStatus('microphone', 'Allowed');
      setActiveMicTest(true);

      // Simple Web Audio analyser
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const audioContext = new AudioCtx();
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);

        audioContextRef.current = audioContext;
        analyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateVolume = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const average = sum / dataArray.length;
          setMicVolume(Math.min(100, Math.round((average / 128) * 100)));
          animationFrameRef.current = requestAnimationFrame(updateVolume);
        };
        updateVolume();
      }
    } catch (err: any) {
      console.error('Mic test permission failed:', err);
      updateStatus('microphone', 'Blocked');
      setActiveMicTest(false);
    }
  };

  const stopMicTest = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop());
      micStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setMicVolume(0);
    setActiveMicTest(false);
  };

  // Camera output stream test
  const startCameraTest = async () => {
    if (activeCameraTest) {
      stopCameraTest();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } });
      cameraStreamRef.current = stream;
      updateStatus('camera', 'Allowed');
      setActiveCameraTest(true);

      // Bind preview element
      setTimeout(() => {
        if (videoRef.current && cameraStreamRef.current) {
          videoRef.current.srcObject = cameraStreamRef.current;
          videoRef.current.play().catch(err => {
            console.error('Video element play error:', err);
          });
        }
      }, 100);
    } catch (err: any) {
      console.error('Camera test permission failed:', err);
      updateStatus('camera', 'Blocked');
      setActiveCameraTest(false);
    }
  };

  const stopCameraTest = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach(track => track.stop());
      cameraStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setActiveCameraTest(false);
  };

  // Status visual attributes mapping helper
  const getStatusAttributes = (status: PermissionStatusType) => {
    switch (status) {
      case 'Allowed':
        return {
          bg: 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/30 text-emerald-500',
          label: 'Allowed',
          icon: CheckCircle
        };
      case 'Blocked':
        return {
          bg: 'bg-rose-500/10 dark:bg-rose-500/15 border-rose-500/30 text-rose-500',
          label: 'Blocked',
          icon: ShieldAlert
        };
      case 'Unavailable':
        return {
          bg: 'bg-amber-500/10 dark:bg-amber-500/15 border-amber-500/25 text-amber-500',
          label: 'Unavailable',
          icon: AlertCircle
        };
      case 'Not Requested':
      default:
        return {
          bg: 'bg-zinc-500/10 dark:bg-zinc-500/15 border-zinc-500/20 text-zinc-500 dark:text-zinc-400',
          label: 'Not Requested',
          icon: HelpCircle
        };
    }
  };

  return (
    <div className="space-y-8 h-full flex flex-col min-h-0 text-[var(--color-text-primary)]">
      {/* Title block */}
      <div className="shrink-0">
        <h2 className="text-xl font-black uppercase tracking-tight text-[var(--color-text-primary)] mb-1">
          Device & App Permissions
        </h2>
        <p className="text-xs text-[var(--color-text-tertiary)]">
          Manage hardware hardware permissions and recover app access settings dynamically.
        </p>
      </div>

      {/* Permissions List */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 pr-1 pb-16">
        
        {/* MICROPHONE CARD */}
        <div className="p-5 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 text-[var(--color-accent)] flex items-center justify-center shrink-0">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wider">Microphone</p>
                <p className="text-[10px] text-[var(--color-text-tertiary)]">Required for voice typing and multi-agent synthesis feedback loop.</p>
              </div>
            </div>
            
            {/* Status box */}
            <span className={`px-2.5 py-1 text-[10px] uppercase font-black tracking-widest border rounded-full ${getStatusAttributes(micStatus).bg}`}>
              {getStatusAttributes(micStatus).label}
            </span>
          </div>

          {micStatus === 'Blocked' && (
            <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/15 flex items-start gap-3">
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-black text-rose-500 uppercase tracking-wide">Permission Blocked</p>
                <p className="text-[10px] text-[var(--color-text-secondary)]">To enable access, allow microphone permission in your browser or device settings.</p>
                <button 
                  onClick={() => {
                    setHelpSelectedPlatform('desktop');
                    setShowHelpModal(true);
                  }}
                  className="text-[10px] uppercase font-black text-[var(--color-accent)] hover:underline inline-block pt-1 cursor-pointer"
                >
                  Permission Help
                </button>
              </div>
            </div>
          )}

          {/* Test and help triggers block */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--color-border-dim)]/30">
            {micStatus !== 'Blocked' && micStatus !== 'Unavailable' && (
              <button
                onClick={startMicTest}
                className={`mbtn text-xs px-3.5 py-2 font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                  activeMicTest ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-[var(--color-accent)]/10 text-[var(--color-accent)] hover:bg-[var(--color-accent)]/15 border border-[var(--color-accent)]/20'
                }`}
              >
                {activeMicTest ? (
                  <>
                    <Square className="w-3.5 h-3.5" /> Stop Test
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Test Microphone
                  </>
                )}
              </button>
            )}

            <button
              onClick={() => {
                setHelpSelectedPlatform('desktop');
                setShowHelpModal(true);
              }}
              className="mbtn ghost text-[10px] px-3 py-2 font-black uppercase tracking-wider rounded-xl hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border-dim)] flex items-center gap-1 cursor-pointer"
            >
              Permission Help
            </button>

            {/* Live visual micro meter */}
            {activeMicTest && (
              <div className="flex-1 min-w-[120px] max-w-[200px] h-6 px-3 bg-[var(--color-bg-primary)] rounded-lg border border-[var(--color-border-dim)] flex items-center gap-2">
                <span className="text-[9px] font-mono font-black text-[var(--color-text-tertiary)] shrink-0">LEVEL:</span>
                <div className="flex-1 h-2 bg-[var(--color-bg-secondary)] rounded-full overflow-hidden relative">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-75"
                    style={{ width: `${micVolume}%` }}
                  />
                </div>
                <span className="text-[9px] font-mono font-black text-emerald-500 w-6 text-right shrink-0">{micVolume}%</span>
              </div>
            )}
          </div>
        </div>

        {/* CAMERA CARD */}
        <div className="p-5 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 text-[var(--color-accent)] flex items-center justify-center shrink-0">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wider">Camera</p>
                <p className="text-[10px] text-[var(--color-text-tertiary)]">Required for snapshot documentation and mobile device scans.</p>
              </div>
            </div>
            
            <span className={`px-2.5 py-1 text-[10px] uppercase font-black tracking-widest border rounded-full ${getStatusAttributes(cameraStatus).bg}`}>
              {getStatusAttributes(cameraStatus).label}
            </span>
          </div>

          {cameraStatus === 'Blocked' && (
            <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/15 flex items-start gap-3">
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-black text-rose-500 uppercase tracking-wide">Permission Blocked</p>
                <p className="text-[10px] text-[var(--color-text-secondary)]">To enable access, allow camera permission in your browser or device settings.</p>
                <button 
                  onClick={() => {
                    setHelpSelectedPlatform('desktop');
                    setShowHelpModal(true);
                  }}
                  className="text-[10px] uppercase font-black text-[var(--color-accent)] hover:underline inline-block pt-1 cursor-pointer"
                >
                  Permission Help
                </button>
              </div>
            </div>
          )}

          {/* Camera test video frame output */}
          {activeCameraTest && (
            <div className="relative aspect-video w-full max-w-[320px] bg-black border border-[var(--color-border-strong)] rounded-xl overflow-hidden shadow-md animate-in fade-in duration-200">
              <video 
                ref={videoRef} 
                className="w-full h-full object-cover scale-x-[-1]" 
                playsInline 
                muted 
              />
              <span className="absolute top-2 left-2 px-2 py-0.5 bg-emerald-500 text-white font-mono text-[9px] font-black uppercase rounded tracking-wider shadow-sm animate-pulse">
                LIVE COMPOSITE FEED
              </span>
            </div>
          )}

          {/* Dynamic action strip */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--color-border-dim)]/30">
            {cameraStatus !== 'Blocked' && cameraStatus !== 'Unavailable' && (
              <button
                onClick={startCameraTest}
                className={`mbtn text-xs px-3.5 py-2 font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                  activeCameraTest ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-[var(--color-accent)]/10 text-[var(--color-accent)] hover:bg-[var(--color-accent)]/15 border border-[var(--color-accent)]/20'
                }`}
              >
                {activeCameraTest ? (
                  <>
                    <Square className="w-3.5 h-3.5" /> Stop Feed
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Test Camera
                  </>
                )}
              </button>
            )}

            <button
              onClick={() => {
                setHelpSelectedPlatform('desktop');
                setShowHelpModal(true);
              }}
              className="mbtn ghost text-[10px] px-3 py-2 font-black uppercase tracking-wider rounded-xl hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border-dim)] flex items-center gap-1 cursor-pointer"
            >
              Permission Help
            </button>
          </div>
        </div>

        {/* PHOTOS / GALLERY CARD */}
        <div className="p-5 rounded-2xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 text-[var(--color-accent)] flex items-center justify-center shrink-0">
                <Image className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wider">Photos & Library</p>
                <p className="text-[10px] text-[var(--color-text-tertiary)]">Allows choosing local image screenshots and files directly from your gallery stream.</p>
              </div>
            </div>
            
            <span className={`px-2.5 py-1 text-[10px] uppercase font-black tracking-widest border rounded-full ${getStatusAttributes(photosStatus).bg}`}>
              {getStatusAttributes(photosStatus).label}
            </span>
          </div>

          {photosStatus === 'Blocked' && (
            <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/15 flex items-start gap-3">
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-black text-rose-500 uppercase tracking-wide">Permission Blocked</p>
                <p className="text-[10px] text-[var(--color-text-secondary)]">To enable access, allow photo library access in your mobile device or browser settings.</p>
                <button 
                  onClick={() => {
                    setHelpSelectedPlatform('desktop');
                    setShowHelpModal(true);
                  }}
                  className="text-[10px] uppercase font-black text-[var(--color-accent)] hover:underline inline-block pt-1 cursor-pointer"
                >
                  Permission Help
                </button>
              </div>
            </div>
          )}

          {/* Action trigger row */}
          <div className="flex items-center gap-2 pt-2 border-t border-[var(--color-border-dim)]/30">
            <button
              onClick={() => {
                setHelpSelectedPlatform('desktop');
                setShowHelpModal(true);
              }}
              className="mbtn ghost text-[10px] px-3 py-2 font-black uppercase tracking-wider rounded-xl hover:bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border-dim)] flex items-center gap-1 cursor-pointer"
            >
              Permission Help
            </button>
          </div>
        </div>

      </div>

      {/* DETAILED PERMISSION HELP OVERLAY MODAL */}
      {showHelpModal && (
        <div className="fixed inset-0 bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm z-[1000] flex items-center justify-center p-4 text-[var(--color-text-primary)]">
          <div 
            className="bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] rounded-2xl w-full max-w-[550px] shadow-2xl flex flex-col overflow-hidden max-h-[85vh] animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
            id="permissions-help-modal"
          >
            {/* Header bar */}
            <div className="px-5 py-4 border-b border-[var(--color-border-dim)] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[var(--color-accent)]" />
                <h3 className="text-xs font-black uppercase tracking-widest text-[var(--color-text-primary)]">
                  Device Permissions Help
                </h3>
              </div>
              <button 
                onClick={() => setShowHelpModal(false)}
                className="p-1 hover:bg-[var(--color-bg-secondary)] rounded-lg transition-colors cursor-pointer"
                title="Close help Guide"
              >
                <X className="w-4 h-4 text-[var(--color-text-tertiary)]" />
              </button>
            </div>

            {/* Platform toggle rails */}
            <div className="flex border-b border-[var(--color-border-dim)] shrink-0 bg-[var(--color-bg-secondary)]">
              {[
                { id: 'desktop', label: 'Desktop Browser', icon: Laptop },
                { id: 'ios', label: 'iPhone / iPad', icon: Tablet },
                { id: 'android', label: 'Android Device', icon: Smartphone }
              ].map(plat => (
                <button
                  key={plat.id}
                  onClick={() => setHelpSelectedPlatform(plat.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
                    helpSelectedPlatform === plat.id 
                      ? 'border-[var(--color-accent)] text-[var(--color-accent)] bg-[var(--color-bg-primary)]' 
                      : 'border-transparent text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <plat.icon className="w-3.5 h-3.5" />
                  {plat.label}
                </button>
              ))}
            </div>

            {/* Step Guides Content */}
            <div className="flex-1 p-5 overflow-y-auto no-scrollbar space-y-4 text-xs">
              
              {helpSelectedPlatform === 'desktop' && (
                <div className="space-y-4">
                  {/* Chrome desktop */}
                  <div>
                    <h4 className="font-bold text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-1 mb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]"></span>
                      External Chrome / Microsoft Edge
                    </h4>
                    <ol className="list-decimal list-inside space-y-1 text-[var(--color-text-secondary)] pl-1 leading-relaxed">
                      <li>Look at the address bar at the top of the browser window.</li>
                      <li>Click the <strong className="text-[var(--color-text-primary)]">Controls Lock icon (🔒)</strong> on the far left side of the web address.</li>
                      <li>Find <strong className="text-[var(--color-text-primary)]">Microphone</strong> and <strong className="text-[var(--color-text-primary)]">Camera</strong> in the dropdown menu.</li>
                      <li>Toggle each permission selector to <strong className="text-emerald-500 font-bold">Allow</strong>.</li>
                      <li>Click the <strong className="text-[var(--color-text-primary)]">Reload</strong> banner warning or refresh (<kbd className="px-1 border rounded text-[10px] font-mono shadow-xs">F5</kbd>) the browser tab to load fresh device access.</li>
                    </ol>
                  </div>

                  {/* Safari desktop */}
                  <div>
                    <h4 className="font-bold text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-1 mb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]"></span>
                      Apple Safari (macOS)
                    </h4>
                    <ol className="list-decimal list-inside space-y-1 text-[var(--color-text-secondary)] pl-1 leading-relaxed">
                      <li>Go to the main top Mac menu bar and choose <strong className="text-[var(--color-text-primary)]">Safari ➔ Settings for This Website...</strong></li>
                      <li>Under the popup options list, check the <strong className="text-[var(--color-text-primary)]">Camera</strong> and <strong className="text-[var(--color-text-primary)]">Microphone</strong> parameters.</li>
                      <li>Change their status selector values to <strong className="text-emerald-500 font-bold">Allow</strong>.</li>
                      <li>Alternatively, navigate to <strong className="text-[var(--color-text-primary)]">Safari ➔ Settings ➔ Websites</strong> to review and override blocked states globally.</li>
                    </ol>
                  </div>

                  {/* Firefox desktop */}
                  <div>
                    <h4 className="font-bold text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-1 mb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]"></span>
                      Mozilla Firefox
                    </h4>
                    <ol className="list-decimal list-inside space-y-1 text-[var(--color-text-secondary)] pl-1 leading-relaxed">
                      <li>Click the site permissions permissions icon next to the address input.</li>
                      <li>If any device icon lists an <strong className="text-rose-500 font-bold">"Allowed" blocked indicator x</strong>, click the remove button adjacent to it.</li>
                      <li>Refresh the page (<kbd className="px-1 border rounded text-[10px] font-mono shadow-xs">Ctrl+R</kbd>) to enable requests anew when calling Mic / Camera.</li>
                    </ol>
                  </div>
                </div>
              )}

              {helpSelectedPlatform === 'ios' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-1 mb-1.5 flex items-center gap-2">
                       <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]"></span>
                       Microphone & Camera Access (Safari / Chrome)
                    </h4>
                    <ol className="list-decimal list-inside space-y-1 text-[var(--color-text-secondary)] pl-1 leading-relaxed">
                      <li>Open your iOS device <strong className="text-[var(--color-text-primary)]">Settings</strong> app.</li>
                      <li>Scroll down and select <strong className="text-[var(--color-text-primary)]">Safari</strong> (or whichever browser app you use).</li>
                      <li>Scroll to the <strong className="text-[var(--color-text-primary)]">Settings for Websites</strong> subtitle grouping.</li>
                      <li>Tap on <strong className="text-[var(--color-text-primary)]">Camera</strong> or <strong className="text-[var(--color-text-primary)]">Microphone</strong>.</li>
                      <li>Change the selected option value to <strong className="text-emerald-500 font-bold">Allow</strong>.</li>
                    </ol>
                  </div>

                  <div>
                    <h4 className="font-bold text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-1 mb-1.5 flex items-center gap-2">
                       <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]"></span>
                       Photo Library Permissions
                    </h4>
                    <ol className="list-decimal list-inside space-y-1 text-[var(--color-text-secondary)] pl-1 leading-relaxed">
                      <li>Open your device <strong className="text-[var(--color-text-primary)]">Settings</strong> app.</li>
                      <li>Select <strong className="text-[var(--color-text-primary)]">Privacy & Security</strong>, then tap on <strong className="text-[var(--color-text-primary)]">Photos</strong>.</li>
                      <li>Locate your internet browser app (e.g., <strong className="text-[var(--color-text-primary)]">Safari</strong> or <strong className="text-[var(--color-text-primary)]">Chrome</strong>) in the application list.</li>
                      <li>Adjust the permission from "None" or "Selected Photos" to <strong className="text-emerald-500 font-bold">All Photos</strong>.</li>
                    </ol>
                  </div>
                </div>
              )}

              {helpSelectedPlatform === 'android' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-1 mb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]"></span>
                      Microphone & Camera Permissions (External Chrome)
                    </h4>
                    <ol className="list-decimal list-inside space-y-1 text-[var(--color-text-secondary)] pl-1 leading-relaxed">
                      <li>On your Android phone and tablet, tap the <strong className="text-[var(--color-text-primary)]">3 dots menu (⋮)</strong> to the right of your address field.</li>
                      <li>Choose <strong className="text-[var(--color-text-primary)]">Settings ➔ Site Settings</strong>.</li>
                      <li>Select <strong className="text-[var(--color-text-primary)]">Microphone</strong> or <strong className="text-[var(--color-text-primary)]">Camera</strong>.</li>
                      <li>Ensure that the toggle switches are active, and clear the site name if it resides under any blocked list.</li>
                    </ol>
                  </div>

                  <div>
                    <h4 className="font-bold text-[var(--color-text-primary)] border-b border-[var(--color-border-dim)] pb-1 mb-1.5 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]"></span>
                      System App Permissions
                    </h4>
                    <ol className="list-decimal list-inside space-y-1 text-[var(--color-text-secondary)] pl-1 leading-relaxed">
                      <li>Open your device's global <strong className="text-[var(--color-text-primary)]">Settings</strong> screen.</li>
                      <li>Navigate to <strong className="text-[var(--color-text-primary)]">Apps ➔ Chrome</strong> (or your browser name).</li>
                      <li>Tap on <strong className="text-[var(--color-text-primary)]">Permissions</strong>.</li>
                      <li>Set <strong className="text-[var(--color-text-primary)]">Media device parameters (Camera, Mic, Files & Photos)</strong> to <strong className="text-emerald-500 font-bold">Allowed only while using the app</strong>.</li>
                    </ol>
                  </div>
                </div>
              )}

              {/* Informative advice reminder */}
              <div className="p-3 bg-zinc-500/5 border border-zinc-500/10 rounded-xl text-[10px] text-[var(--color-text-tertiary)] flex flex-col gap-1">
                <span className="font-bold text-[var(--color-text-secondary)] uppercase tracking-wider text-[9px]">Security & Sandbox Rules:</span>
                <p>Website security sandbox constraints prevent applications from programmatically bypassing user security overrides. Hardware elements can only be accessed with explicit user confirmation in a browser-native UI prompt.</p>
              </div>
            </div>

            {/* Footer and dismiss tools */}
            <div className="px-5 py-3 border-t border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)] flex items-center justify-end shrink-0">
              <button
                onClick={() => setShowHelpModal(false)}
                className="mbtn text-xs px-4 py-2 bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-strong)] font-black uppercase tracking-wider rounded-xl cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
