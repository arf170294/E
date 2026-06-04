import React from 'react';
import { 
  AlignLeft, 
  Monitor,
  Zap,
  Save
} from 'lucide-react';
import { EditorSettings, UserRole } from '../types';

interface EditorSettingsPanelProps {
  settings: EditorSettings;
  onUpdate: (settings: EditorSettings) => void;
  userRole?: UserRole;
}

export const EditorSettingsPanel: React.FC<EditorSettingsPanelProps> = ({ settings, onUpdate, userRole }) => {
  const handleChange = (key: keyof EditorSettings, value: any) => {
    onUpdate({ ...settings, [key]: value });
  };

  const isPublic = userRole === 'public_user';

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-black uppercase tracking-tight text-[var(--color-text-primary)] mb-1">Editor Customisation</h2>
        <p className="text-sm text-[var(--color-text-tertiary)]">
          {isPublic 
            ? "Personalise your editing experience for better readability." 
            : "Adjust your operational coding environment for maximum efficiency."}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Appearance */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Monitor className="w-4 h-4 text-[var(--color-accent)]" />
            <span className="text-xs font-black uppercase tracking-widest text-[var(--color-text-secondary)]">Visual Profile</span>
          </div>
          
          <div className="space-y-4 p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)]">
             <div className="flex items-center justify-between">
                <div>
                   <p className="text-xs font-bold text-[var(--color-text-primary)]">Base Theme</p>
                   <p className="text-[10px] text-[var(--color-text-tertiary)]">{isPublic ? "Overall colour scheme" : "Visual palette for the workspace"}</p>
                </div>
                <select 
                  value={settings.theme}
                  onChange={(e) => handleChange('theme', e.target.value)}
                  className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-lg px-3 py-1.5 text-xs font-bold outline-none focus:border-[var(--color-accent)]"
                >
                  <option value="vs-dark">{isPublic ? "Dark Theme" : "Operational Dark"}</option>
                  <option value="vs-light">{isPublic ? "Light Theme" : "Clinical Light"}</option>
                </select>
             </div>

             <div className="flex items-center justify-between">
                <div>
                   <p className="text-xs font-bold text-[var(--color-text-primary)]">Font Size</p>
                   <p className="text-[10px] text-[var(--color-text-tertiary)]">Adjust text scale for readability</p>
                </div>
                <div className="flex items-center gap-2">
                  <input 
                    type="range"
                    min="10"
                    max="24"
                    value={settings.fontSize}
                    onChange={(e) => handleChange('fontSize', parseInt(e.target.value))}
                    className="w-24 accent-[var(--color-accent)]"
                  />
                  <span className="text-[11px] font-black w-6">{settings.fontSize}</span>
                </div>
             </div>
          </div>
        </section>

        {/* Behaviour */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-black uppercase tracking-widest text-[var(--color-text-secondary)]">
              {isPublic ? "Editor Behaviour" : "Intelligent Behaviour"}
            </span>
          </div>
          
          <div className="space-y-4 p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)]">
             {!isPublic && (
               <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-[var(--color-text-primary)]">Format on Save</p>
                    <p className="text-[10px] text-[var(--color-text-tertiary)]">Automatically tidy code structure</p>
                  </div>
                  <button 
                    onClick={() => handleChange('formatOnSave', !settings.formatOnSave)}
                    className={`w-10 h-5 rounded-full transition-all relative ${settings.formatOnSave ? 'bg-[var(--color-accent)]' : 'bg-gray-400 dark:bg-gray-600'}`}
                  >
                    <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${settings.formatOnSave ? 'right-1' : 'left-1'}`} />
                  </button>
               </div>
             )}

             <div className="flex items-center justify-between">
                <div>
                   <p className="text-xs font-bold text-[var(--color-text-primary)]">Minimap</p>
                   <p className="text-[10px] text-[var(--color-text-tertiary)]">Overview of file structure</p>
                </div>
                <button 
                  onClick={() => handleChange('minimap', !settings.minimap)}
                  className={`w-10 h-5 rounded-full transition-all relative ${settings.minimap ? 'bg-[var(--color-accent)]' : 'bg-gray-400 dark:bg-gray-600'}`}
                >
                  <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${settings.minimap ? 'right-1' : 'left-1'}`} />
                </button>
             </div>
          </div>
        </section>

        {/* Layout */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <AlignLeft className="w-4 h-4 text-emerald-500" />
            <span className="text-xs font-black uppercase tracking-widest text-[var(--color-text-secondary)]">Document Layout</span>
          </div>
          
          <div className="space-y-4 p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-dim)]">
             <div className="flex items-center justify-between">
                <div>
                   <p className="text-xs font-bold text-[var(--color-text-primary)]">Line Numbers</p>
                   <p className="text-[10px] text-[var(--color-text-tertiary)]">{isPublic ? "Show numbers for each line" : "Toggle vertical indexing"}</p>
                </div>
                <div className="flex bg-[var(--color-bg-primary)] p-0.5 rounded-lg border border-[var(--color-border-dim)]">
                   <button 
                    onClick={() => handleChange('lineNumbers', 'on')}
                    className={`px-3 py-1 text-[10px] font-black uppercase rounded-md transition-all ${settings.lineNumbers === 'on' ? 'bg-[var(--color-accent)] text-white shadow-sm' : 'text-[var(--color-text-tertiary)]'}`}
                   >On</button>
                   <button 
                    onClick={() => handleChange('lineNumbers', 'off')}
                    className={`px-3 py-1 text-[10px] font-black uppercase rounded-md transition-all ${settings.lineNumbers === 'off' ? 'bg-[var(--color-accent)] text-white shadow-sm' : 'text-[var(--color-text-tertiary)]'}`}
                   >Off</button>
                </div>
             </div>

             <div className="flex items-center justify-between">
                <div>
                   <p className="text-xs font-bold text-[var(--color-text-primary)]">Word Wrap</p>
                   <p className="text-[10px] text-[var(--color-text-tertiary)]">Constrain text within viewer width</p>
                </div>
                <div className="flex bg-[var(--color-bg-primary)] p-0.5 rounded-lg border border-[var(--color-border-dim)]">
                   <button 
                    onClick={() => handleChange('wordWrap', 'on')}
                    className={`px-3 py-1 text-[10px] font-black uppercase rounded-md transition-all ${settings.wordWrap === 'on' ? 'bg-[var(--color-accent)] text-white shadow-sm' : 'text-[var(--color-text-tertiary)]'}`}
                   >On</button>
                   <button 
                    onClick={() => handleChange('wordWrap', 'off')}
                    className={`px-3 py-1 text-[10px] font-black uppercase rounded-md transition-all ${settings.wordWrap === 'off' ? 'bg-[var(--color-accent)] text-white shadow-sm' : 'text-[var(--color-text-tertiary)]'}`}
                   >Off</button>
                </div>
             </div>
          </div>
        </section>

        {/* Global Persistence */}
        <div className="md:col-span-1 p-6 bg-[var(--color-accent)]/5 rounded-3xl border border-[var(--color-accent)]/20 flex flex-col justify-center gap-4">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[var(--color-accent)] flex items-center justify-center text-white shadow-lg shadow-[var(--color-accent)]/20">
                 <Save className="w-5 h-5" />
              </div>
              <div>
                 <p className="text-sm font-black uppercase tracking-widest text-[var(--color-accent)]">Autosave Active</p>
                 <p className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                   {isPublic 
                     ? "Your settings are automatically saved." 
                     : "Your settings are synced to the Operational Cloud."}
                 </p>
              </div>
           </div>
           <p className="text-[10px] text-[var(--color-text-tertiary)] leading-relaxed">
             {isPublic 
               ? "Your preferences are preserved across browser sessions." 
               : "The IDE recovery system ensures your customisations persist across browser sessions and collaborative builds."}
           </p>
        </div>
      </div>
    </div>
  );
};
