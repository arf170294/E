import React, { useState, useEffect, useRef } from "react";
import { 
  Database, 
  Save, 
  RotateCcw, 
  Sparkles, 
  Smartphone, 
  Moon, 
  Type, 
  Check, 
  HelpCircle,
  Clock
} from "lucide-react";
import { experienceBlueprintService, PRESETS } from "../../services/experienceBlueprintService";

interface ProjectLite {
  id: string;
  name: string;
  description?: string;
}

export const ExperienceBlueprintRuntimePanel: React.FC = () => {
  const [scopes, setScopes] = useState<ProjectLite[]>([]);
  const [selectedScope, setSelectedScope] = useState<string>("global");
  const [blueprintText, setBlueprintText] = useState<string>("");
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<"clean" | "draft" | "saving" | "saved">("clean");
  const autosaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load scope projects list on mount
  useEffect(() => {
    // Attempt to load from localStorage
    const savedProjects = localStorage.getItem("workforceProjects") || localStorage.getItem("edya_ui_workforceProjects");
    if (savedProjects) {
       try {
         const parsed = JSON.parse(savedProjects);
         if (Array.isArray(parsed)) {
           setScopes(parsed.map(p => ({ id: p.id, name: p.name, description: p.description })));
         }
       } catch (e) {}
    } else {
       // Fallback default
       setScopes([
         { id: "proj-01", name: "Fintech Analytics Engine" }
       ]);
    }
  }, []);

  // Reload blueprint when scope changes
  useEffect(() => {
    const text = experienceBlueprintService.getBlueprint(selectedScope === "global" ? null : selectedScope);
    setBlueprintText(text);
    setSaveStatus("clean");
    setIsSaved(false);
  }, [selectedScope]);

  // Handle manual saving
  const handleSave = () => {
    setSaveStatus("saving");
    experienceBlueprintService.saveBlueprint(
      selectedScope === "global" ? null : selectedScope,
      blueprintText
    );
    setTimeout(() => {
      setSaveStatus("saved");
      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
      }, 2000);
    }, 600);
  };

  // Handle text typing change with autosave debouncer
  const handleChange = (val: string) => {
    setBlueprintText(val);
    setSaveStatus("draft");

    // Debounce autosave
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }
    autosaveTimerRef.current = setTimeout(() => {
      experienceBlueprintService.saveBlueprint(
        selectedScope === "global" ? null : selectedScope,
        val
      );
      setSaveStatus("saved");
    }, 1200);
  };

  // Handle resetting
  const handleReset = () => {
    if (confirm("Reset current blueprint constraints to default system rules? All local edits will be cleared.")) {
      const resetText = experienceBlueprintService.resetBlueprint(
        selectedScope === "global" ? null : selectedScope
      );
      setBlueprintText(resetText);
      setSaveStatus("clean");
    }
  };

  // Load predefined testing preset rules
  const handleLoadPreset = (presetKey: string) => {
    const preset = PRESETS[presetKey];
    if (preset) {
      handleChange(preset);
      // Explicitly trigger quick visual validation
      setSaveStatus("saving");
      setTimeout(() => {
         setSaveStatus("saved");
      }, 500);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      <div className="flex items-center justify-between border-b border-[var(--color-border-dim)] pb-4">
        <div>
          <h3 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-normal">
            Interface Memory Runtime Settings
          </h3>
          <p className="text-[11px] text-[var(--color-text-tertiary)] mt-1">
            Configure dynamic UI/UX rules. EDYA Engine orchestration automatically processes these rules in real-time.
          </p>
        </div>
        <span className="px-2.5 py-1 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[9px] font-black uppercase tracking-widest shrink-0">
          Orchestration Enabled
        </span>
      </div>

      {/* Scope Selector Row */}
      <div className="flex flex-col md:flex-row gap-4 p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)]">
        <div className="flex-1 space-y-1">
          <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] block">
            Interface Inheritance Scope
          </label>
          <p className="text-[11px] text-[var(--color-text-tertiary)]">
            Define rules globally or override for specific workspace environments.
          </p>
        </div>
        <div className="flex items-center shrink-0">
          <select
            value={selectedScope}
            onChange={(e) => setSelectedScope(e.target.value)}
            className="h-10 px-4 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-strong)] text-xs font-bold outline-none text-[var(--color-text-primary)] w-[260px] hover:border-[var(--color-accent)] focus:border-[var(--color-accent)] transition-all"
          >
            <option value="global">Global Platform Blueprint</option>
            {scopes.map(s => (
              <option key={s.id} value={s.id}>
                Project: {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Editor Block */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)]">
            Active Guidelines & Design Constraints
          </label>
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-[var(--color-text-tertiary)]">
            {saveStatus === "clean" && (
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-blue-400" /> Loaded</span>
            )}
            {saveStatus === "draft" && (
              <span className="flex items-center gap-1 animate-pulse"><Sparkles className="w-3.5 h-3.5 text-amber-400" /> Editing draft...</span>
            )}
            {saveStatus === "saving" && (
              <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-spin" /> Persisting ...</span>
            )}
            {saveStatus === "saved" && (
              <span className="flex items-center gap-1 text-emerald-400 font-bold"><Check className="w-3.5 h-3.5" /> Autosaved</span>
            )}
          </div>
        </div>

        <textarea
          value={blueprintText}
          onChange={(e) => handleChange(e.target.value)}
          spellCheck={false}
          className="font-mono bg-[var(--color-bg-secondary)] text-xs p-4 border border-[var(--color-border-dim)] rounded-2xl w-full h-[340px] outline-none hover:border-[var(--color-accent)] focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)] transition-all resize-none shadow-inner leading-relaxed text-[var(--color-text-primary)]"
          placeholder="[INTERFACE MEMORY BLUEPRINT]..."
        />

        {/* Buttons */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={handleReset}
            className="px-4 py-2.5 rounded-xl border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] hover:bg-[var(--color-bg-secondary)] text-xs font-black uppercase tracking-wider text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            title="Reset to default rules"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Default
          </button>

          <button
            onClick={handleSave}
            disabled={saveStatus === "saving"}
            className="px-5 py-2.5 rounded-xl bg-[var(--color-accent)] hover:opacity-95 text-white text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md active:scale-95 disabled:opacity-50"
          >
            {isSaved ? (
              <>
                <Check className="w-3.5 h-3.5" /> Saved!
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" /> Compile Rules
              </>
            )}
          </button>
        </div>
      </div>

      {/* Scenarios and Testing rules presets */}
      <div className="p-5 rounded-2xl bg-[var(--color-bg-secondary)]/50 border border-[var(--color-border-dim)] space-y-4">
        <div className="flex items-center gap-2.5">
          <Database className="w-4 h-4 text-[var(--color-accent)]" />
          <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wide">
            Validation & Simulation Scenarios
          </h4>
        </div>
        <p className="text-[11px] text-[var(--color-text-tertiary)] leading-relaxed">
          Inject temporary operational scenarios to test how well EDYA matches custom layouts without copy pasting during development sandbox simulations.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => handleLoadPreset("mobile_compact")}
            className="flex items-center gap-3 p-3 text-left rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:border-[var(--color-accent)] transition-all group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-400 flex items-center justify-center group-hover:bg-[var(--color-accent)]/10 group-hover:text-[var(--color-accent)] transition-colors shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h5 className="text-[10px] font-black text-[var(--color-text-primary)] uppercase">Mobile Top Bar</h5>
              <p className="text-[9px] text-[var(--color-text-tertiary)] truncate mt-0.5">Mobile compact rounding</p>
            </div>
          </button>

          <button
            onClick={() => handleLoadPreset("operational_dark")}
            className="flex items-center gap-3 p-3 text-left rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:border-[var(--color-accent)] transition-all group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:bg-[var(--color-accent)]/10 group-hover:text-[var(--color-accent)] transition-colors shrink-0">
              <Moon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h5 className="text-[10px] font-black text-[var(--color-text-primary)] uppercase">Dark Aesthetic</h5>
              <p className="text-[9px] text-[var(--color-text-tertiary)] truncate mt-0.5">High contrast deep slate</p>
            </div>
          </button>

          <button
            onClick={() => handleLoadPreset("compact_inputs")}
            className="flex items-center gap-3 p-3 text-left rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] hover:border-[var(--color-accent)] transition-all group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center group-hover:bg-[var(--color-accent)]/10 group-hover:text-[var(--color-accent)] transition-colors shrink-0">
              <Type className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h5 className="text-[10px] font-black text-[var(--color-text-primary)] uppercase">High Density</h5>
              <p className="text-[9px] text-[var(--color-text-tertiary)] truncate mt-0.5">Bottom sticky inputs</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
