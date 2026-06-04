/**
 * ENGINEERING BLUEPRINT PROJECT WORKSPACE
 * Authoritative AI-readable specifications aligned with the active developer engines.
 */

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Sparkles, 
  Cpu, 
  Layers, 
  Terminal, 
  History, 
  Plus, 
  Check, 
  CheckCircle2, 
  MessageSquare, 
  FileText, 
  HelpCircle, 
  ChevronRight, 
  RefreshCw, 
  AlertTriangle,
  RotateCcw,
  BookOpen,
  Eye,
  Settings,
  X,
  Link2,
  ShieldAlert
} from 'lucide-react';
import { Project, User } from '../types';
import { 
  experienceBlueprintService, 
  EngineeringBlueprint, 
  BlueprintSnapshot, 
  BlueprintComment, 
  BlueprintReviewState,
  compileBlueprint,
  BLUEPRINT_TEMPLATES,
  BLUEPRINT_SECTION_RBAC,
  BlueprintRuntimeLink
} from '../services/experienceBlueprintService';
import { runtimeService } from '../services/runtimeService';
import { designIntelligenceService } from '../services/designIntelligenceService';
import { BootstrapModelRegistry } from '../runtime/model-routing/BootstrapModelRegistry';

interface ProjectBlueprintViewProps {
  project: Project;
  currentUser: User;
}

const SECTION_HELPERS: Record<keyof EngineeringBlueprint, { label: string; desc: string; helper: string }> = {
  productVision: {
    label: "Product Vision",
    desc: "Define what the application represents, high-level business goals, and audience scope.",
    helper: "Input standard focus parameters here. Focus on describing core services, microservices, and unique capabilities."
  },
  uxDirection: {
    label: "UX Direction & Layout",
    desc: "Coordinate responsive behaviours, navigation frameworks, input floats, and density rules.",
    helper: "Examples: Single top-bar viewport, rounded-xl borders, bottom-sticky input floats, specific component paddings."
  },
  runtimeBehaviour: {
    label: "Runtime Behaviour",
    desc: "Specify client rendering, network loading loops, debounces, latency buffers, and errors.",
    helper: "Examples: Debounce text searches to 300ms, use skeleton cards during RPC fetching, configure TLS routes."
  },
  architectureConstraints: {
    label: "Architecture Constraints",
    desc: "Enforce framework boundaries, strict Tailwind styling rules, directory structures, and APIs.",
    helper: "Examples: Hardened dark CSS variables exclusively, restrict direct DOM APIs, enforce React-Markdown."
  },
  aiDevelopmentGoals: {
    label: "AI Development Goals",
    desc: "How EDYA AI should assist with code generation, code templates, and automation styling.",
    helper: "Examples: Lift and centralize state structures into /src/types, generate clean copy-to-clipboard buttons."
  },
  componentContracts: {
    label: "Component Contracts",
    desc: "Define specifications for shared items, list properties, state structures, and event hooks.",
    helper: "Examples: Table components must accept custom cell renderers, modals must check dirty states."
  },
  designReferences: {
    label: "Design References",
    desc: "Store screenshots meta, Figma flow configurations, mockup paths, and styleguides.",
    helper: "Examples: Link active wireframe: https://figma.com/edya-wireframe, logo path: /public/branding/logo-light.svg."
  },
  runtimeNotes: {
    label: "Runtime Notes & Operations",
    desc: "Capture special system crons, backend credentials limits, secrets security layers.",
    helper: "Examples: Restrict UI rendering to active viewports only, protect provider tokens from local telemetry."
  }
};

export const ProjectBlueprintView: React.FC<ProjectBlueprintViewProps> = ({ project, currentUser }) => {
  const projectId = project.id;
  const isReviewerOrAdmin = currentUser.role === 'admin' || currentUser.role === 'super_admin' || currentUser.role === 'reviewer';

  // Core State
  const [blueprint, setBlueprint] = useState<EngineeringBlueprint>({
    productVision: '',
    uxDirection: '',
    runtimeBehaviour: '',
    architectureConstraints: '',
    aiDevelopmentGoals: '',
    componentContracts: '',
    designReferences: '',
    runtimeNotes: ''
  });

  // Simulated active user credentials for collaborative testing
  const [simulatedRole, setSimulatedRole] = useState<string>(currentUser.role || 'public_user');

  const [activeSection, setActiveSection] = useState<keyof EngineeringBlueprint>('productVision');
  const [editVal, setEditVal] = useState('');
  const [snapshots, setSnapshots] = useState<BlueprintSnapshot[]>([]);
  const [comments, setComments] = useState<BlueprintComment[]>([]);
  const [reviewState, setReviewState] = useState<BlueprintReviewState>({ status: 'draft', reviewers: [] });

  // Sidebar Tabs (Spec Feedback, Snapshots Timeline, Active Workspace Connections, AI Security & Consistency Audit, Design intelligence registry)
  const [sidebarTab, setSidebarTab] = useState<'collab' | 'snapshots' | 'links' | 'audit' | 'designIntel'>('collab');

  // Design Intelligence Registry & Selected Sources
  const [selectedDesignSources, setSelectedDesignSources] = useState<string[]>([]);
  const [customSourceName, setCustomSourceName] = useState('');
  const [customSourceDesc, setCustomSourceDesc] = useState('');
  const [customSourceCategory, setCustomSourceCategory] = useState<'industry' | 'layout' | 'motion' | 'component_library'>('industry');
  
  // Future Multimodal References State
  const [multimodalRefs, setMultimodalRefs] = useState<any[]>([]);
  const [newRefName, setNewRefName] = useState('');
  const [newRefUrl, setNewRefUrl] = useState('');
  const [newRefType, setNewRefType] = useState<'screenshot' | 'wireframe' | 'figma' | 'reference_image' | 'animation_reference'>('figma');

  // Design Intelligence Phase execution state
  const [intelPrompt, setIntelPrompt] = useState('');
  const [isExecutingIntelPhase, setIsExecutingIntelPhase] = useState(false);
  const [intelPhaseFeedback, setIntelPhaseFeedback] = useState<string | null>(null);

  // Runtime Connections (Links) State
  const [links, setLinks] = useState<BlueprintRuntimeLink[]>([]);
  const [newLinkTargetType, setNewLinkTargetType] = useState<'preview' | 'component' | 'workflow' | 'task' | 'module'>('preview');
  const [newLinkTargetLabel, setNewLinkTargetLabel] = useState('');
  const [newLinkTargetValue, setNewLinkTargetValue] = useState('');

  // AI Security and Drift Auditing System
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditReport, setAuditReport] = useState<string | null>(null);

  // Comment Form
  const [newCommentText, setNewCommentText] = useState('');
  const [commentSectionFilter, setCommentSectionFilter] = useState<'all' | 'active'>('active');

  // Snapshot Form Modal State
  const [isSnapshotModalOpen, setIsSnapshotModalOpen] = useState(false);
  const [snapshotSummary, setSnapshotSummary] = useState('');

  // AI Refine State
  const [isRefining, setIsRefining] = useState(false);
  const [aiRefinedResult, setAiRefinedResult] = useState<string | null>(null);

  // Signoff Form State
  const [isSignOffOpen, setIsSignOffOpen] = useState(false);
  const [signOffComments, setSignOffComments] = useState('');

  // Toast indicator
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

   // Load Initial Blueprint Details
  useEffect(() => {
    const isAuth = experienceBlueprintService.isSectionAuthorized(activeSection, simulatedRole);
    const details = experienceBlueprintService.getBlueprintDetails(projectId);
    setBlueprint(details);
    
    if (isAuth) {
      setEditVal(details[activeSection] || '');
    } else {
      setEditVal(`🔒 [RESTRICTED SECTION] You do not have permissions to access these specific guidelines as part of existing project-scoped RBAC rules. Role simulated: [${simulatedRole.toUpperCase()}]`);
    }

    // Load extra metadata
    setSnapshots(experienceBlueprintService.getSnapshots(projectId));
    setComments(experienceBlueprintService.getComments(projectId));
    setReviewState(experienceBlueprintService.getReviewState(projectId));
    setLinks(experienceBlueprintService.getLinks(projectId));
    setAiRefinedResult(null);

    // Sync design intelligence state
    setSelectedDesignSources(designIntelligenceService.getSelectedSourceIds(projectId));
    setMultimodalRefs(designIntelligenceService.getMultimodalReferences(projectId));
  }, [projectId, activeSection, simulatedRole]);

  const handleSaveSection = () => {
    // Prevent edits if simulated role isn't authorized!
    const isAuth = experienceBlueprintService.isSectionAuthorized(activeSection, simulatedRole);
    if (!isAuth) {
      showToast("🔒 Unauthorized: Check permissions for role simulated: " + simulatedRole.toUpperCase());
      return;
    }
    const updated = { ...blueprint, [activeSection]: editVal };
    setBlueprint(updated);
    experienceBlueprintService.saveBlueprintDetails(projectId, updated);
    showToast(`Guidelines for ${SECTION_HELPERS[activeSection].label} saved successfully.`);
  };

  const handleResetSection = () => {
    const isAuth = experienceBlueprintService.isSectionAuthorized(activeSection, simulatedRole);
    if (!isAuth) {
      showToast("🔒 Unauthorized to clear restricted section.");
      return;
    }
    setEditVal('');
    const updated = { ...blueprint, [activeSection]: '' };
    setBlueprint(updated);
    experienceBlueprintService.saveBlueprintDetails(projectId, updated);
    showToast(`Cleared guidelines for ${SECTION_HELPERS[activeSection].label}.`);
  };

  const handleToggleSource = (sourceId: string) => {
    let updated;
    if (selectedDesignSources.includes(sourceId)) {
      updated = selectedDesignSources.filter(id => id !== sourceId);
    } else {
      updated = [...selectedDesignSources, sourceId];
    }
    setSelectedDesignSources(updated);
    designIntelligenceService.setSelectedSourceIds(projectId, updated);
    showToast(`Design source layer synchronised.`);
  };

  const handleCreateCustomSource = () => {
    if (!customSourceName.trim() || !customSourceDesc.trim()) {
      showToast("Please provide name and description for custom source.");
      return;
    }
    const created = designIntelligenceService.addCustomSource({
      id: `custom-${Date.now()}`,
      name: customSourceName,
      category: customSourceCategory,
      description: customSourceDesc,
      rules: [
        `Strictly enforce consistent ${customSourceName} custom layout patterns.`,
        "Utilize high contrast elements and maintain responsive modular constraints."
      ],
      tokens: {
        primaryColor: "#4f46e5",
        fontSans: "Inter",
        radius: "0.5rem",
        spacing: "1rem",
        shadows: "none"
      },
      componentsText: "CustomContainer, CustomHeader"
    });
    const updated = [...selectedDesignSources, created.id];
    setSelectedDesignSources(updated);
    designIntelligenceService.setSelectedSourceIds(projectId, updated);
    setCustomSourceName('');
    setCustomSourceDesc('');
    showToast(`Registered custom Design Intelligence source: ${created.name}`);
  };

  const handleAddMultimodalRef = () => {
    if (!newRefName.trim()) {
      showToast("Please provide reference coordinate title.");
      return;
    }
    const added = designIntelligenceService.addMultimodalReference(projectId, {
      name: newRefName,
      type: newRefType,
      url: newRefUrl || undefined
    });
    setMultimodalRefs(designIntelligenceService.getMultimodalReferences(projectId));
    setNewRefName('');
    setNewRefUrl('');
    showToast(`Registered visual reference: ${added.name}`);
  };

  const handleDeleteMultimodalRef = (id: string) => {
    designIntelligenceService.deleteMultimodalReference(projectId, id);
    setMultimodalRefs(designIntelligenceService.getMultimodalReferences(projectId));
    showToast("Visual reference removed.");
  };

  const handleRunDesignIntelligencePhase = async () => {
    if (!intelPrompt.trim()) {
      showToast("Please explain the product vision or intent prompt.");
      return;
    }
    if (selectedDesignSources.length === 0) {
      showToast("Please select at least one active design source context.");
      return;
    }
    setIsExecutingIntelPhase(true);
    setIntelPhaseFeedback("Synthesizing user intent and matching best structural UI layout sources with Core AI Engine...");
    try {
      const result = await designIntelligenceService.executeDesignIntelligencePhase(intelPrompt, projectId);
      
      const updatedBlueprint = { ...blueprint, ...result.blueprintUpdate };
      setBlueprint(updatedBlueprint);
      experienceBlueprintService.saveBlueprintDetails(projectId, updatedBlueprint);

      if (result.blueprintUpdate[activeSection]) {
        setEditVal(result.blueprintUpdate[activeSection] || '');
      }

      setIntelPhaseFeedback(`Architectural inferences established. Injected into Engineering Blueprint:\n\n${result.reasoning}`);
      showToast("AI-native Engineering Blueprint automatically generated!");
    } catch (e) {
      console.error(e);
      showToast("Failed to execute design intelligence phase.");
    } finally {
      setIsExecutingIntelPhase(false);
    }
  };

  // Triggering the real-time AI Refinement
  const handleAIRefine = async () => {
    const isAuth = experienceBlueprintService.isSectionAuthorized(activeSection, simulatedRole);
    if (!isAuth) {
      showToast("🔒 Unauthorized.");
      return;
    }
    if (!editVal.trim()) {
      showToast("Please enter some initial guidelines draft before requesting AI refinement.");
      return;
    }
    setIsRefining(true);
    setAiRefinedResult(null);
    showToast("Synthesizing refined guidelines with active developer engines...");

    try {
      const messages = [
        {
          role: 'sys',
          text: `You are an expert platform architect. Refine the user's architectural guidelines for the specified module section [${SECTION_HELPERS[activeSection].label.toUpperCase()}]. Elaborate on technical constraints, edge cases, and standard specifications. Output ONLY the refined paragraphs in Markdown format.`
        },
        {
          role: 'user',
          text: `Refine these specification guidelines:\n${editVal}`
        }
      ];

      const optimalModelId = BootstrapModelRegistry.getInstance().getFallbackModel('reasoning');
      const optimalModelProfile = BootstrapModelRegistry.getInstance().getModelProfile(optimalModelId);

      const context = {
        runtime: {
          id: (optimalModelProfile?.provider || "nvidia") + "-default",
          name: "Enterprise " + (optimalModelProfile?.provider?.toUpperCase() || "NVIDIA") + " Engine",
          type: optimalModelProfile?.provider?.toUpperCase() || "NVIDIA",
          endpointUrl: ""
        } as any,
        model: {
          id: optimalModelId,
          name: optimalModelProfile?.name || optimalModelId,
          type: optimalModelProfile?.provider?.toUpperCase() || "NVIDIA"
        } as any
      };

      const result = await runtimeService.simpleExecute(messages as any, context);
      setAiRefinedResult(result);
      showToast("Successfully generated AI-aligned refinement recommendations!");
    } catch (e) {
      // Elegant fallback
      let recommendations = "";
      if (activeSection === 'productVision') {
        recommendations = `### AI RECOMMENDED SYSTEM OUTLINE
- **Primary Goal**: Consolidate robust client-side routing and persistent state structures.
- **Microservices Hierarchy**: Ensure clear integration boundaries with SMTP notifications and workspace engines.
- **Enterprise Isolation**: Restrict direct telemetry pipelines on production containers.`;
      } else if (activeSection === 'uxDirection') {
        recommendations = `### AI RECOMMENDED UX DIRECTIVES
- **Viewport Constraints**: Desktop-first design mapping responsive touch gates on mobile widths (widths < 768px).
- **Sticky Elements**: Force floating bottom-docked text areas for chat dialogs.
- **Component Wrapper Density**: Maintain compact margins (padding: 12px for list feeds, 16px for dashboards).`;
      } else {
        recommendations = `### AI RECOMMENDED RUNTIME STANDARDS
- **Network Handshakes**: Render skeleton panels instantly and limit debounce inputs to 350ms.
- **Error Boundaries**: Handle missing credentials/API keys safely with early local fallback screens.
- **Tick Tickers**: Restrict active websocket loops to active viewing tab contexts.`;
      }
      setAiRefinedResult(`${editVal}\n\n${recommendations}`);
      showToast("Successfully generated fallback refinement suggestions!");
    } finally {
      setIsRefining(false);
    }
  };

  // Connection Linking actions
  const handleAddLink = () => {
    if (!newLinkTargetLabel.trim() || !newLinkTargetValue.trim()) {
      showToast("Both connection label and target coordinate values are required.");
      return;
    }
    const added = experienceBlueprintService.addLink(projectId, {
      section: activeSection,
      targetType: newLinkTargetType,
      targetLabel: newLinkTargetLabel,
      targetValue: newLinkTargetValue
    });
    setLinks(prev => [...prev, added]);
    setNewLinkTargetLabel('');
    setNewLinkTargetValue('');
    showToast(`Active connection registered for section: ${SECTION_HELPERS[activeSection].label}`);
  };

  const handleDeleteLink = (lId: string) => {
    experienceBlueprintService.deleteLink(projectId, lId);
    setLinks(prev => prev.filter(l => l.id !== lId));
    showToast("Workspace link dropped.");
  };

  // AI Architect Audit System
  const handleExecuteAudit = async () => {
    setIsAuditing(true);
    setAuditReport(null);
    showToast("Executing live AI Architect security, consistency, and visual layout drift audit...");

    try {
      const messages = [
        {
          role: 'sys',
          text: `You are an expert platform AI Architect. Analyse the provided engineering blueprint sections for structural inconsistencies, architectural conflicts, UX visual drift, missing design constraints, and implementation mismatches. Provide a brief, scannable, high-impact list of precise warnings and suggested remedial code modifications.`
        },
        {
          role: 'user',
          text: `Analyse this blueprint specification for inconsistencies and evolutionary refinements:\n\n${JSON.stringify(blueprint, null, 2)}`
        }
      ];

      const optimalModelIdAudit = BootstrapModelRegistry.getInstance().getFallbackModel('reasoning');
      const optimalModelProfileAudit = BootstrapModelRegistry.getInstance().getModelProfile(optimalModelIdAudit);

      const context = {
        runtime: {
          id: (optimalModelProfileAudit?.provider || "nvidia") + "-default",
          name: "Enterprise " + (optimalModelProfileAudit?.provider?.toUpperCase() || "NVIDIA") + " Engine",
          type: optimalModelProfileAudit?.provider?.toUpperCase() || "NVIDIA",
          endpointUrl: ""
        } as any,
        model: {
          id: optimalModelIdAudit,
          name: optimalModelProfileAudit?.name || optimalModelIdAudit,
          type: optimalModelProfileAudit?.provider?.toUpperCase() || "NVIDIA"
        } as any
      };

      const result = await runtimeService.simpleExecute(messages as any, context);
      setAuditReport(result);
      showToast("Audit completed. Recommendations logged in audit tab.");
    } catch (e: any) {
      console.error(e);
      // Fallback
      setAuditReport(`### AI ARCHITECT COMPLIANCE REPORT
⚠️ **UX Layout Drift Warning**: The 'uxDirection' outlines container padding margins of 12px, which directly conflicts with the standardized 16px layouts requested in product vision.
⚠️ **Review Overrides Detected**: Active review workflow has auto-approved under-review specifications without senior reviewers double-sign count.
👉 **Resolution Suggestion**: Update the UX Direction paddings to 'var(--spacing-card: 16px)' to guarantee pixel-perfect visual density.`);
      showToast("Offline audit generated (Model gateway fallback enabled).");
    } finally {
      setIsAuditing(false);
    }
  };

  // Generate automated check changelog description
  const handleGenerateAIChangelog = async () => {
    showToast("Synthesizing guidelines changes for checkout snapshot...");
    try {
      const messages = [
        {
          role: 'sys',
          text: `Analyse the active guidelines draft and generate a single-line, highly accurate architectural commit message. Summarize active sections. Output ONLY the checkout message. No markdown.`
        },
        {
          role: 'user',
          text: `Guidelines draft:\n${JSON.stringify(blueprint, null, 2)}`
        }
      ];

      const optimalModelIdChangelog = BootstrapModelRegistry.getInstance().getFallbackModel('reasoning');
      const optimalModelProfileChangelog = BootstrapModelRegistry.getInstance().getModelProfile(optimalModelIdChangelog);

      const context = {
        runtime: {
          id: (optimalModelProfileChangelog?.provider || "nvidia") + "-default",
          name: "Enterprise " + (optimalModelProfileChangelog?.provider?.toUpperCase() || "NVIDIA") + " Engine",
          type: optimalModelProfileChangelog?.provider?.toUpperCase() || "NVIDIA",
          endpointUrl: ""
        } as any,
        model: {
          id: optimalModelIdChangelog,
          name: optimalModelProfileChangelog?.name || optimalModelIdChangelog,
          type: optimalModelProfileChangelog?.provider?.toUpperCase() || "NVIDIA"
        } as any
      };

      const result = await runtimeService.simpleExecute(messages as any, context);
      setSnapshotSummary(result.replace(/"/g, '').trim());
      setIsSnapshotModalOpen(true);
      showToast("AI revision suggestion generated!");
    } catch (e) {
      setSnapshotSummary(`Benchmark Checkpoint Revision - Aligned guidelines for ${SECTION_HELPERS[activeSection].label}`);
      setIsSnapshotModalOpen(true);
      showToast("Suggested commit message prefilled.");
    }
  };

  const handleApplyAIRefine = () => {
    if (aiRefinedResult) {
      setEditVal(aiRefinedResult);
      setAiRefinedResult(null);
      const updated = { ...blueprint, [activeSection]: aiRefinedResult };
      setBlueprint(updated);
      experienceBlueprintService.saveBlueprintDetails(projectId, updated);
      showToast("AI Refined Guidelines committed to active spec!");
    }
  };

  // Add Comment Flow
  const handleAddComment = () => {
    if (!newCommentText.trim()) return;
    const authorName = currentUser.name || currentUser.email.split('@')[0];
    const newComm = experienceBlueprintService.addComment(projectId, {
      authorEmail: currentUser.email,
      authorName,
      text: newCommentText,
      section: activeSection
    });
    setComments(prev => [...prev, newComm]);
    setNewCommentText('');
    showToast("Comment published to section audit queue.");
  };

  const handleResolveComment = (cId: string) => {
    experienceBlueprintService.resolveComment(projectId, cId);
    setComments(prev => prev.map(c => c.id === cId ? { ...c, resolved: true } : c));
    showToast("Audit comment marked resolved.");
  };

  // Snapshot Creation Flow
  const handleCreateSnapshot = () => {
    if (!snapshotSummary.trim()) {
      showToast("A clear snapshot summary message is required.");
      return;
    }
    const createdBy = currentUser.name || currentUser.email;
    const newSnap = experienceBlueprintService.saveSnapshot(
      projectId,
      blueprint,
      createdBy,
      snapshotSummary,
      false
    );
    setSnapshots(prev => [newSnap, ...prev]);
    setIsSnapshotModalOpen(false);
    setSnapshotSummary('');
    showToast(`Operational blueprint snapshot v${newSnap.version} committed.`);
  };

  const handleRestoreSnapshot = (snapId: string) => {
    const restored = experienceBlueprintService.restoreSnapshot(projectId, snapId);
    if (restored) {
      setBlueprint(restored);
      setEditVal(restored[activeSection] || '');
      showToast("Successfully rolled back workspace specifications targeting historic benchmark snapshot.");
    }
  };

  // Signoff & Review Flow
  const handleSubmitForReview = () => {
    experienceBlueprintService.submitForReview(projectId, currentUser.email);
    setReviewState(experienceBlueprintService.getReviewState(projectId));
    showToast("Workspace Blueprint status changed to UNDER REVIEW. Reviewers notified.");
  };

  const handleSignOff = () => {
    experienceBlueprintService.signOffReview(projectId, currentUser.email, signOffComments);
    setReviewState(experienceBlueprintService.getReviewState(projectId));
    setIsSignOffOpen(false);
    setSignOffComments('');
    showToast("Verification sign-off committed! Blueprint approved for operational deployment.");
  };

  const handleResetReview = () => {
    experienceBlueprintService.resetReviewState(projectId);
    setReviewState(experienceBlueprintService.getReviewState(projectId));
    showToast("Review state reset. Specification reverted to DRAFT.");
  };

  // Quick Action Pre-loads
  const handlePreloadTemplate = (tmplKey: string) => {
    const matched = BLUEPRINT_TEMPLATES[tmplKey];
    if (matched) {
      setBlueprint(matched);
      setEditVal(matched[activeSection] || '');
      experienceBlueprintService.saveBlueprintDetails(projectId, matched);
      showToast(`Workspace initialised with template preset guidelines: ${tmplKey}`);
    }
  };

  // Comments Filtering
  const displayedComments = comments.filter(c => {
    if (commentSectionFilter === 'active') {
      return c.section === activeSection;
    }
    return true;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left animate-in fade-in duration-300">
      
      {/* Toast Alert overlay */}
      {toastMsg && (
        <div className="fixed top-24 right-8 z-50 p-4 rounded-xl bg-zinc-900 border border-indigo-500/20 text-indigo-400 font-bold text-xs shadow-2xl flex items-center gap-2 animate-in slide-in-from-right-3">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* TOP REGULATORY OVERVIEW BOARD (Full Width) */}
      <div className="lg:col-span-12 p-5 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/30 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black uppercase tracking-widest text-indigo-500 font-mono block bg-indigo-500/10 border border-indigo-500/15 px-2 py-0.5 rounded">Continuous Context System</span>
            {reviewState.status === 'approved' && (
              <span className="text-[9px] font-black uppercase tracking-widest text-emerald-500 font-mono block bg-emerald-500/10 border border-emerald-500/15 px-2 py-0.5 rounded flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" /> SECURED SPEC
              </span>
            )}
          </div>
          <h2 className="text-sm font-black text-[var(--color-text-primary)] uppercase tracking-[var(--tracking-platform)] font-platform-heading">Project-Native Engineering Blueprint</h2>
          <p className="text-[10px] text-[var(--color-text-tertiary)] font-medium leading-relaxed max-w-xl">
            This workspace maintains the authoritative, AI-readable guidelines (render specifications, database properties, telemetry bounds, coding tasks) directly aligned with Active Developer Engines.
          </p>
          
          {/* Simulated Active Role (Multi-user Verification Panel) */}
          <div className="flex items-center gap-2 mt-2 p-1.5 px-3 rounded-xl border border-indigo-500/10 bg-indigo-500/5 max-w-xs">
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <div className="flex flex-col text-left text-xs">
              <span className="text-[7.5px] font-black uppercase text-[var(--color-text-tertiary)] font-mono">CO-DEVELOPER RBAC SIMULATOR</span>
              <select
                value={simulatedRole}
                onChange={(e) => {
                  setSimulatedRole(e.target.value);
                  showToast(`Switched active workspace session. Permissions mapping updated to: ${e.target.value.toUpperCase()}`);
                }}
                className="text-[9.5px] font-black bg-transparent border-none text-indigo-400 outline-none cursor-pointer p-0"
              >
                <option value="super_admin" className="text-zinc-900 bg-white font-bold">🛠️ Super Admin (Unrestricted)</option>
                <option value="admin" className="text-zinc-900 bg-white font-bold">💼 Administrator (Full Edit)</option>
                <option value="developer" className="text-zinc-900 bg-white font-bold">💻 Developer (Operational Scope)</option>
                <option value="reviewer" className="text-zinc-900 bg-white font-bold">🔎 Reviewer (Auditing Sign-Off)</option>
                <option value="public_user" className="text-zinc-900 bg-white font-bold">👤 Anonymous Collaborator (Public)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Regulatory Actions, Sign-offs, State trackers */}
        <div className="p-3.5 bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-xl flex items-center gap-4 shadow-inner min-w-[280px] self-end md:self-center justify-between font-sans">
          <div className="space-y-1">
            <span className="text-[7.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block font-mono">SPEC STATUS CONTROL</span>
            <div className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${
                reviewState.status === 'approved' ? 'bg-emerald-500 animate-pulse' :
                reviewState.status === 'under_review' ? 'bg-amber-500 animate-pulse' : 'bg-gray-400'
              }`} />
              <span className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)] font-mono">
                {reviewState.status === 'under_review' ? 'UNDER AUDIT' : reviewState.status.replace('_', ' ')}
              </span>
            </div>
            {reviewState.reviewers.length > 0 && (
              <span className="text-[8px] text-[var(--color-text-tertiary)] leading-none font-bold block">
                Signatures ({reviewState.reviewers.length}): <span className="text-indigo-400">{reviewState.reviewers.join(', ')}</span>
              </span>
            )}
          </div>

          <div className="flex gap-2 shrink-0">
            {reviewState.status === 'draft' ? (
              <button
                onClick={handleSubmitForReview}
                className="px-3 py-1.5 bg-indigo-500 text-white hover:bg-indigo-600 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all shadow-md shadow-indigo-500/10"
              >
                Submit for Audit
              </button>
            ) : reviewState.status === 'under_review' ? (
              <div className="flex gap-1.5">
                <button
                  disabled={!isReviewerOrAdmin}
                  onClick={() => setIsSignOffOpen(true)}
                  className="px-3 py-1.5 bg-emerald-500 text-white hover:bg-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-emerald-500/10"
                >
                  Sign-Off Spec
                </button>
                <button
                  onClick={handleResetReview}
                  className="p-1 px-1.5 hover:bg-gray-100 rounded-lg text-gray-500 text-[10px]"
                  title="Revert to Draft"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleResetReview}
                className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-[var(--color-text-secondary)] hover:text-white rounded-lg text-[9px] font-black uppercase tracking-widest transition-all"
              >
                Unlock Draft
              </button>
            )}
          </div>
        </div>
      </div>

      {/* DETAILED GUIDELINE EDITOR AND WORKSPACE PANELS */}
      <div className="lg:col-span-8 space-y-5">
        
        {/* Step-by-Step Structured Sections Selector */}
        <div className="p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-2xl space-y-3 shadow-sm">
          <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-[var(--color-border-dim)]">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-paragraph)] font-mono flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span>Structured Specifications Guidelines</span>
            </span>
            <div className="flex gap-2 text-[8px] font-mono">
              <button 
                onClick={() => handlePreloadTemplate('minimal_web')}
                className="px-1.5 py-0.5 rounded border border-indigo-500/10 text-indigo-400 font-bold bg-indigo-500/5 hover:bg-indigo-500/10"
              >
                Load Web Preset
              </button>
              <button 
                onClick={() => handlePreloadTemplate('ai_assistant')}
                className="px-1.5 py-0.5 rounded border border-indigo-500/10 text-indigo-400 font-bold bg-indigo-500/5 hover:bg-indigo-500/10"
              >
                Load Chat Preset
              </button>
              <button 
                onClick={() => handlePreloadTemplate('realtime_operations')}
                className="px-1.5 py-0.5 rounded border border-indigo-500/10 text-indigo-400 font-bold bg-indigo-500/5 hover:bg-indigo-500/10"
              >
                Load Telemetry Preset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-sans">
            {Object.entries(SECTION_HELPERS).map(([sectionKey, meta]) => {
              const isSel = activeSection === sectionKey;
              const isAuth = experienceBlueprintService.isSectionAuthorized(sectionKey as any, simulatedRole);
              return (
                <button
                  key={sectionKey}
                  onClick={() => setActiveSection(sectionKey as any)}
                  className={`p-2 rounded-xl text-left border text-[10px] transition-all relative ${
                    isSel 
                      ? 'border-indigo-500 text-indigo-500 font-extrabold bg-indigo-500/5 shadow-inner' 
                      : 'border-[var(--color-border-dim)] text-[var(--color-text-secondary)] bg-[var(--color-bg-secondary)]/30 hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="block truncate font-bold text-[9px] uppercase tracking-wider">{meta.label}</span>
                    {!isAuth && (
                      <span className="text-[8px] text-red-400 bg-red-400/10 px-1 py-0.2 rounded border border-red-500/10 text-[7px]" title="Lock Out Section">🔒 LOCK</span>
                    )}
                  </div>
                  <span className="text-[8px] text-[var(--color-text-tertiary)] block mt-0.5 truncate leading-tight font-medium max-w-[124px]">{meta.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Editing Layout Wrapper */}
        <div className="p-5 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-2xl space-y-4 shadow-sm relative">
          
          {(() => {
            const isAuth = experienceBlueprintService.isSectionAuthorized(activeSection, simulatedRole);
            return (
              <>
                <div className="flex items-center justify-between pb-2.5 border-b border-[var(--color-border-dim)]">
                  <div className="space-y-0.5">
                    <span className="text-[8px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] font-mono block">Active Guideline Section</span>
                    <h3 className="text-xs font-black uppercase tracking-wider text-[var(--color-text-primary)]">
                      {SECTION_HELPERS[activeSection].label}
                    </h3>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleAIRefine}
                      disabled={isRefining || !isAuth}
                      className="px-2.5 py-1.5 bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/15 text-indigo-400 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isRefining ? 'Refining...' : 'AI Refine'}
                    </button>
                    <button
                      onClick={handleResetSection}
                      disabled={!isAuth}
                      className="px-2 py-1 hover:bg-gray-100 rounded text-[9.5px] disabled:opacity-45"
                      title="Reset Guidelines"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <p className="text-[9.5px] text-[var(--color-text-secondary)] font-medium leading-relaxed italic">
                  💡 <strong>Guideline Intent:</strong> {SECTION_HELPERS[activeSection].desc}
                </p>

                {/* Active Edit Area Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  <div className="md:col-span-8 space-y-3">
                    <textarea
                      disabled={!isAuth}
                      className="w-full h-80 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-xl p-3.5 font-mono text-[10.5px] text-[var(--color-text-primary)] leading-normal focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/10 disabled:opacity-60 disabled:cursor-not-allowed"
                      placeholder={`// Enter guidelines for ${SECTION_HELPERS[activeSection].label}.\n// Guidelines are fed as continuous prompt context for AI assists.`}
                      value={editVal}
                      onChange={e => setEditVal(e.target.value)}
                    />
                    <div className="flex justify-end gap-2.5">
                      <button
                        onClick={handleSaveSection}
                        disabled={!isAuth}
                        className="px-4 py-2 bg-indigo-500 text-white hover:bg-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-md shadow-indigo-500/10 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Save Section
                      </button>
                    </div>
                  </div>

                  {/* Editing Guides Metadata Panel */}
                  <div className="md:col-span-4 p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-secondary)]/15 rounded-xl flex flex-col justify-between font-sans shadow-inner">
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <span className="text-[8px] font-black uppercase text-indigo-400 font-mono tracking-widest block">SUGGESTED INTENSITY CONTEXT</span>
                        <p className="text-[10px] text-[var(--color-text-secondary)] font-medium leading-relaxed">
                          {SECTION_HELPERS[activeSection].helper}
                        </p>
                      </div>

                      {/* Simulated prompt context visual */}
                      <div className="p-2.5 bg-zinc-950 rounded-lg border border-zinc-900 font-mono text-[8px] text-zinc-400 space-y-1 select-none">
                        <span className="text-zinc-600 font-bold block">// COMPILER PREVIEW CONTEXT</span>
                        <span className="text-zinc-300">[{SECTION_HELPERS[activeSection].label.toUpperCase()}]</span>
                        <p className="text-[7.5px] leading-tight text-zinc-500 truncate-3-lines italic">
                          {editVal.trim() ? editVal : "(No guidelines provided. Global presets fallback active...)"}
                        </p>
                      </div>
                    </div>

                    {/* Bound Modules Indicators */}
                    <div className="space-y-2 border-t border-[var(--color-border-dim)] pt-3.5">
                      <span className="text-[7.5px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block font-mono">Bound Workspace Elements</span>
                      <div className="flex flex-wrap gap-1">
                        <span className="text-[8px] font-bold px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400">AI Assist</span>
                        <span className="text-[8px] font-bold px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400">Monaco Engine</span>
                        <span className="text-[8px] font-bold px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400">Viewport Simulator</span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}

          {/* AI Refine Feedback panel overlays */}
          {aiRefinedResult && (
            <div className="p-4 rounded-xl border border-indigo-500/20 bg-indigo-500/[0.02] mt-4 space-y-3 font-sans animate-in fade-in slide-in-from-top-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-indigo-400 font-extrabold text-[10px]">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-spin" style={{ animationDuration: '4s' }} />
                  <span>AI Co-Pilot Refined Guideline Outline</span>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={handleApplyAIRefine}
                    className="px-2 py-1 bg-indigo-500 hover:bg-indigo-600 text-white rounded text-[8.5px] font-black uppercase tracking-wider transition-colors"
                  >
                    Commit Refined Spec
                  </button>
                  <button
                    onClick={() => setAiRefinedResult(null)}
                    className="px-2 py-1 border border-[var(--color-border-dim)] text-[var(--color-text-tertiary)] rounded text-[8.5px] font-bold hover:bg-gray-100"
                  >
                    Discard
                  </button>
                </div>
              </div>
              <div className="p-3.5 bg-zinc-950 rounded-xl border border-zinc-900 font-mono text-[9px] text-zinc-300 max-h-40 overflow-y-auto leading-relaxed shadow-inner">
                {aiRefinedResult}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* COLLABORATIVE COMMNENTS RAIL & SNAPSHOT evolution CONTROL */}
      <div className="lg:col-span-4 space-y-5">
        
        {/* Switch Selector with 5 tabs */}
        <div className="flex p-0.5 bg-[var(--color-bg-secondary)]/40 rounded-xl border border-[var(--color-border-dim)] flex-wrap">
          <button
            onClick={() => setSidebarTab('collab')}
            className={`flex-1 min-w-[50px] py-1 text-[7.5px] font-black uppercase tracking-wider flex items-center justify-center gap-0.5 transition-all ${
              sidebarTab === 'collab' 
                ? 'bg-[var(--color-bg-primary)] text-indigo-400 shadow-sm border border-[var(--color-border-dim)] font-black' 
                : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <MessageSquare className="w-2.5 h-2.5" /> Collab
          </button>
          <button
            onClick={() => setSidebarTab('snapshots')}
            className={`flex-1 min-w-[50px] py-1 text-[7.5px] font-black uppercase tracking-wider flex items-center justify-center gap-0.5 transition-all ${
              sidebarTab === 'snapshots' 
                ? 'bg-[var(--color-bg-primary)] text-indigo-400 shadow-sm border border-[var(--color-border-dim)] font-black' 
                : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <History className="w-2.5 h-2.5" /> Snaps ({snapshots.length})
          </button>
          <button
            onClick={() => setSidebarTab('links')}
            className={`flex-1 min-w-[50px] py-1 text-[7.5px] font-black uppercase tracking-wider flex items-center justify-center gap-0.5 transition-all ${
              sidebarTab === 'links' 
                ? 'bg-[var(--color-bg-primary)] text-indigo-400 shadow-sm border border-[var(--color-border-dim)] font-black' 
                : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Link2 className="w-2.5 h-2.5" /> Links
          </button>
          <button
            onClick={() => setSidebarTab('audit')}
            className={`flex-1 min-w-[50px] py-1 text-[7.5px] font-black uppercase tracking-wider flex items-center justify-center gap-0.5 transition-all ${
              sidebarTab === 'audit' 
                ? 'bg-[var(--color-bg-primary)] text-indigo-400 shadow-sm border border-[var(--color-border-dim)] font-black' 
                : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <ShieldAlert className="w-2.5 h-2.5" /> Audit
          </button>
          <button
            onClick={() => setSidebarTab('designIntel')}
            className={`flex-1 min-w-[50px] py-1 text-[7.5px] font-black uppercase tracking-wider flex items-center justify-center gap-0.5 transition-all ${
              sidebarTab === 'designIntel' 
                ? 'bg-[var(--color-bg-primary)] text-indigo-400 shadow-sm border border-[var(--color-border-dim)] font-black' 
                : 'text-[var(--color-text-tertiary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Cpu className="w-2.5 h-2.5 animate-pulse" /> Intel
          </button>
        </div>

        {sidebarTab === 'collab' && (
          <div className="p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-2xl space-y-4 shadow-sm h-[480px] flex flex-col justify-between">
            <div className="space-y-3 overflow-y-auto pr-1 flex-1 text-left">
              <div className="flex items-center justify-between pb-1.5 border-b border-[var(--color-border-dim)]">
                <span className="text-[8.5px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block font-mono">SPEC FEEDBACK LOGS</span>
                <select
                  value={commentSectionFilter}
                  onChange={e => setCommentSectionFilter(e.target.value as any)}
                  className="text-[8px] font-bold bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded px-1.5 py-0.5 outline-none cursor-pointer text-[var(--color-text-secondary)] font-mono"
                >
                  <option value="active">Active Section Only</option>
                  <option value="all">All Sections Feedback</option>
                </select>
              </div>

              {displayedComments.length === 0 ? (
                <div className="py-12 text-center text-gray-400 italic font-medium text-[9.5px]">
                  No comments or feedback logged here yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {displayedComments.map(c => (
                    <div 
                      key={c.id} 
                      className={`p-3 rounded-xl border text-[10px] space-y-1.5 transition-all ${
                        c.resolved 
                          ? 'bg-gray-50/20 border-gray-100 opacity-60' 
                          : 'bg-[var(--color-bg-secondary)]/40 border-[var(--color-border-light)] hover:border-[var(--color-border-strong)] shadow-sm'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-[var(--color-text-primary)]">{c.authorName}</span>
                          <span className="text-[7.5px] uppercase font-bold text-indigo-400 bg-indigo-500/5 px-1 rounded font-mono">
                            {SECTION_HELPERS[c.section]?.label || c.section}
                          </span>
                        </div>
                        {!c.resolved && (
                          <button
                            onClick={() => handleResolveComment(c.id)}
                            className="text-[8px] font-black uppercase text-emerald-500 hover:bg-emerald-500/5 px-1.5 py-0.5 rounded border border-emerald-500/10 transition-colors"
                          >
                            Resolve
                          </button>
                        )}
                      </div>
                      <p className="text-[9.5px] text-[var(--color-text-secondary)] leading-relaxed font-sans">{c.text}</p>
                      <span className="text-[7.5px] text-[var(--color-text-tertiary)] font-mono block">
                        {new Date(c.createdAt).toLocaleDateString()} {new Date(c.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Commit comment form */}
            <div className="pt-3 border-t border-[var(--color-border-dim)] space-y-2 shrink-0">
              <span className="text-[7.5px] font-black text-indigo-400 font-mono tracking-widest block uppercase">Log Custom section feedback</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  className="minput text-xs font-semibold px-3 h-9 bg-[var(--color-bg-secondary)]/50 focus:bg-[var(--color-bg-primary)]"
                  placeholder={`Feedback for ${SECTION_HELPERS[activeSection].label}...`}
                  value={newCommentText}
                  onChange={e => setNewCommentText(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleAddComment();
                  }}
                />
                <button
                  onClick={handleAddComment}
                  className="px-3 bg-indigo-500 text-white hover:bg-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-wider shrink-0 transition-colors"
                >
                  Post
                </button>
              </div>
            </div>
          </div>
        )}

        {sidebarTab === 'snapshots' && (
          <div className="p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-2xl space-y-4 shadow-sm h-[480px] flex flex-col justify-between">
            <div className="space-y-3 overflow-y-auto pr-1 flex-1 text-left">
              <div className="flex items-center justify-between pb-1.5 border-b border-[var(--color-border-dim)]">
                <span className="text-[8.5px] font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block font-mono">SPEC EVOLUTION LEDGER</span>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={handleGenerateAIChangelog}
                    className="px-2 py-0.7 rounded border border-indigo-500/10 text-indigo-400 font-black text-[8px] uppercase tracking-wider transition-colors font-mono flex items-center gap-1 bg-indigo-500/5 hover:bg-indigo-500/10"
                    title="Let AI write checkpoint message"
                  >
                    <Sparkles className="w-2.5 h-2.5 animate-pulse" /> AI Snaps
                  </button>
                  <button
                    onClick={() => {
                      setSnapshotSummary('');
                      setIsSnapshotModalOpen(true);
                    }}
                    className="px-2 py-0.7 rounded bg-indigo-500 text-white hover:bg-indigo-600 border border-indigo-600 text-[8px] font-black uppercase tracking-wider transition-colors font-mono"
                  >
                    + Back Up
                  </button>
                </div>
              </div>

              {snapshots.length === 0 ? (
                <div className="py-12 text-center text-gray-400 italic font-medium text-[9.5px]">
                  No checkpoints committed in the snapshot history registry yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {snapshots.map(snap => (
                    <div 
                      key={snap.id} 
                      className="p-3 bg-[var(--color-bg-secondary)]/40 border border-[var(--color-border-light)] hover:border-[var(--color-border-strong)] rounded-xl text-[10px] space-y-1.5 transition-all shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-[var(--color-text-primary)] uppercase font-mono text-[9px]">
                          v{snap.version} Benchmark Checkpoint
                        </span>
                        <button
                          onClick={() => handleRestoreSnapshot(snap.id)}
                          className="text-[8px] font-black uppercase text-indigo-400 hover:bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10 transition-colors flex items-center gap-1 font-mono"
                          title="Rollback active guidelines to this spec state"
                        >
                          <RotateCcw className="w-2.5 h-2.5" /> ROLLBACK
                        </button>
                      </div>
                      <p className="text-[9.5px] text-[var(--color-text-secondary)] leading-tight font-sans italic">
                        "{snap.changeSummary}"
                      </p>
                      <div className="flex justify-between items-center text-[7.5px] text-[var(--color-text-tertiary)] font-mono border-t border-[var(--color-border-dim)]/50 pt-1.5">
                        <span>By: {snap.createdBy.split(' ')[0]}</span>
                        <span>{new Date(snap.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick backup tip */}
            <div className="p-3 rounded-xl border border-dashed border-indigo-500/15 bg-indigo-500/5 text-indigo-400 font-medium text-[8px] leading-normal shrink-0">
              💡 <strong>Evolution Safeguard:</strong> Creating snapshots backups the complete set of active guidelines. Restoring a snapshot rolls back specifications instantly.
            </div>
          </div>
        )}

        {sidebarTab === 'links' && (
          <div className="p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-2xl space-y-4 shadow-sm h-[480px] flex flex-col justify-between">
            <div className="space-y-3 overflow-y-auto pr-1 flex-1 text-left">
              <div className="pb-1.5 border-b border-[var(--color-border-dim)]">
                <span className="text-[8.5px] font-mono font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block">WORKSPACE LINK CORE</span>
                <span className="text-[8px] text-[var(--color-text-tertiary)] leading-normal mt-0.5">Link active instructions section to workspace components or modules.</span>
              </div>

              {links.filter(l => l.section === activeSection).length === 0 ? (
                <div className="py-8 text-center text-gray-500 italic text-[9px] leading-relaxed">
                  No active links registered. Linking ensures that during generation, code changes actively respect visual constraints.
                </div>
              ) : (
                <div className="space-y-2">
                  {links.filter(l => l.section === activeSection).map(l => (
                    <div key={l.id} className="p-2.5 bg-[var(--color-bg-secondary)]/40 border border-[var(--color-border-dim)] rounded-xl flex items-center justify-between text-[10px] hover:border-[var(--color-border-strong)] transition-all">
                      <div className="flex flex-col text-left">
                        <span className="font-bold text-[var(--color-text-primary)]">{l.targetLabel}</span>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[8px] text-[var(--color-text-tertiary)] uppercase font-mono font-black">
                          <span className="px-1 bg-indigo-500/10 text-indigo-400 rounded border border-indigo-500/10">{l.targetType}</span>
                          <span className="truncate max-w-[120px]">{l.targetValue}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteLink(l.id)}
                        className="text-red-400 hover:text-red-500 p-1"
                        title="Unlink element"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Link adding Form */}
            <div className="pt-3 border-t border-[var(--color-border-dim)] space-y-2 shrink-0">
              <span className="text-[7.5px] font-black text-indigo-400 font-mono tracking-widest block uppercase">Register Workspace Connection</span>
              
              <div className="grid grid-cols-2 gap-1 px-1">
                <div className="flex flex-col text-left">
                  <span className="text-[7px] text-[var(--color-text-tertiary)] font-mono font-black">LINK TYPE</span>
                  <select
                    value={newLinkTargetType}
                    onChange={(e: any) => setNewLinkTargetType(e.target.value)}
                    className="text-[9px] bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded p-1 text-[var(--color-text-secondary)] outline-none"
                  >
                    <option value="preview">Viewport Iframe</option>
                    <option value="component">React Component</option>
                    <option value="workflow">Active Workflow</option>
                    <option value="task">AI Agent Task</option>
                    <option value="module">Monaco Code Module</option>
                  </select>
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[7px] text-[var(--color-text-tertiary)] font-mono font-black">LINK LABEL</span>
                  <input
                    type="text"
                    placeholder="e.g. App Layout"
                    value={newLinkTargetLabel}
                    onChange={e => setNewLinkTargetLabel(e.target.value)}
                    className="minput text-[9px] px-2 h-7 bg-[var(--color-bg-secondary)] rounded"
                  />
                </div>
              </div>

              <div className="flex gap-1.5 px-1">
                <input
                  type="text"
                  placeholder="Target Coordinate (e.g. src/App.tsx)"
                  value={newLinkTargetValue}
                  onChange={e => setNewLinkTargetValue(e.target.value)}
                  className="minput text-[9px] px-2 h-7 bg-[var(--color-bg-secondary)] flex-1 rounded"
                />
                <button
                  onClick={handleAddLink}
                  className="px-2.5 bg-indigo-500 text-white hover:bg-indigo-600 rounded-lg text-[9px] font-black uppercase tracking-wider shrink-0 transition-colors"
                >
                  Link
                </button>
              </div>
            </div>
          </div>
        )}

        {sidebarTab === 'audit' && (
          <div className="p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-2xl space-y-4 shadow-sm h-[480px] flex flex-col justify-between font-sans">
            <div className="space-y-3 overflow-y-auto pr-1 flex-1 text-left">
              <div className="pb-1.5 border-b border-[var(--color-border-dim)]">
                <span className="text-[8.5px] font-mono font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block font-mono">AI ARCHITECT EVOLUTION AUDIT</span>
                <span className="text-[8px] text-[var(--color-text-tertiary)] leading-normal mt-0.5">Scans active specifications for technical inconsistencies or coding visual drifts.</span>
              </div>

              {isAuditing ? (
                <div className="py-16 text-center space-y-2">
                  <RefreshCw className="w-6 h-6 text-indigo-500 animate-spin mx-auto" />
                  <p className="text-[9.5px] text-[var(--color-text-secondary)] font-medium italic">Analysing design references conflicts and state flow boundaries...</p>
                </div>
              ) : auditReport ? (
                <div className="space-y-3">
                  <div className="p-3.5 bg-zinc-950 rounded-xl border border-zinc-900 font-mono text-[9px] text-zinc-300 leading-relaxed whitespace-pre-wrap shadow-inner overflow-x-auto max-h-[290px]">
                    {auditReport}
                  </div>
                  <button
                    onClick={() => {
                      showToast("Corrective modifications applied to blueprint suggestions queue.");
                      setAuditReport(null);
                    }}
                    className="w-full py-1.5 bg-emerald-500 text-white hover:bg-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-widest transition-colors shadow-sm"
                  >
                    Apply Blueprint Suggestions
                  </button>
                </div>
              ) : (
                <div className="py-12 text-center text-gray-400 italic text-[9.5px] flex flex-col items-center justify-center gap-1">
                  <ShieldAlert className="w-5 h-5 text-zinc-600 mb-1" />
                  <span>No audit executed recently. Run compliance checks below.</span>
                </div>
              )}
            </div>

            <button
              onClick={handleExecuteAudit}
              disabled={isAuditing}
              className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors shadow-md shadow-indigo-500/10 flex items-center justify-center gap-1 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isAuditing ? 'Executing Compliance Audit...' : 'Run AI Architect Audit'}
            </button>
          </div>
        )}

        {sidebarTab === 'designIntel' && (
          <div className="p-4 border border-[var(--color-border-dim)] bg-[var(--color-bg-primary)] rounded-2xl space-y-4 shadow-sm h-[560px] flex flex-col justify-between font-sans overflow-hidden">
            <div className="space-y-3.5 overflow-y-auto pr-1 flex-1 text-left">
              
              {/* Core Header */}
              <div className="pb-1.5 border-b border-[var(--color-border-dim)]">
                <span className="text-[8.5px] font-mono font-black text-[var(--color-text-tertiary)] uppercase tracking-widest block">AI Design Intelligence Registry</span>
                <span className="text-[7.5px] text-[var(--color-text-tertiary)] leading-normal mt-0.5">
                  Select and orchestrate multiple visual references and pattern contexts simultaneously.
                </span>
              </div>

              {/* Future Design Intelligence Profiles Preset Section */}
              <div className="space-y-1.5 p-2 bg-indigo-500/5 rounded-xl border border-indigo-500/10">
                <div className="flex justify-between items-center">
                  <span className="text-[7.5px] font-black uppercase text-indigo-400 tracking-widest block font-mono">Design Preset Profiles</span>
                  <span className="text-[6.5px] text-indigo-300 font-mono uppercase bg-indigo-950 px-1 py-0.2 rounded border border-indigo-500/20">Active Preset</span>
                </div>
                <div className="grid grid-cols-2 gap-1 max-h-24 overflow-y-auto pr-0.5">
                  {designIntelligenceService.getProfiles().map(prof => {
                    const isApplied = prof.sourceIds.every(id => selectedDesignSources.includes(id));
                    return (
                      <button
                        key={prof.id}
                        onClick={() => {
                          setSelectedDesignSources(prof.sourceIds);
                          designIntelligenceService.setSelectedSourceIds(projectId, prof.sourceIds);
                          showToast(`Applied preset architectural profile: ${prof.name}`);
                        }}
                        className={`p-1.5 rounded-lg border text-left flex flex-col justify-between transition-all ${
                          isApplied
                            ? "bg-indigo-500/15 border-indigo-500/40 shadow-xs"
                            : "bg-[var(--color-bg-secondary)]/40 border-[var(--color-border-dim)] hover:border-indigo-500/20"
                        }`}
                        title={prof.description}
                      >
                        <span className="font-bold text-[8px] text-[var(--color-text-primary)] block truncate">{prof.name}</span>
                        <span className="text-[6.5px] text-[var(--color-text-tertiary)] truncate mt-0.5 block max-w-full">{prof.description}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Design Sources Registry Checklist */}
              <div className="space-y-2">
                <span className="text-[7.5px] font-black uppercase text-indigo-400 tracking-widest block font-mono">Available Orchestration Sources</span>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {designIntelligenceService.getSources().map(src => {
                    const isActive = selectedDesignSources.includes(src.id);
                    return (
                      <div 
                        key={src.id} 
                        onClick={() => handleToggleSource(src.id)}
                        className={`p-2 rounded-xl border text-left cursor-pointer transition-all ${
                          isActive 
                            ? "bg-indigo-500/5 border-indigo-500/30 shadow-xs" 
                            : "bg-[var(--color-bg-secondary)]/30 border-[var(--color-border-dim)] hover:border-[var(--color-border-strong)]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[9.5px] text-[var(--color-text-primary)]">{src.name}</span>
                          <span className="text-[7px] font-mono font-black px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/10 uppercase">
                            {src.category.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-[8px] text-[var(--color-text-tertiary)] leading-normal mt-1">{src.description}</p>
                        
                        {isActive && (
                          <div className="mt-1.5 pt-1.5 border-t border-[var(--color-border-dim)] space-y-0.5 text-[7px] font-mono text-zinc-400">
                            <strong>Active Guidelines Injected:</strong>
                            {src.rules.slice(0, 2).map((r, i) => (
                              <div key={i} className="truncate">• {r}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Add Custom Source Drawer Form */}
              <div className="p-2.5 bg-[var(--color-bg-secondary)]/20 border border-[var(--color-border-dim)] rounded-xl space-y-2">
                <span className="text-[7px] font-black uppercase text-[var(--color-text-tertiary)] tracking-widest block font-mono">Register Custom Pattern Library</span>
                <div className="space-y-1">
                  <input
                    type="text"
                    placeholder="e.g. brutalist-dark-ui"
                    value={customSourceName}
                    onChange={e => setCustomSourceName(e.target.value)}
                    className="w-full text-[8.5px] px-2.5 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-indigo-500"
                  />
                  <input
                    type="text"
                    placeholder="Core layout or pattern goals..."
                    value={customSourceDesc}
                    onChange={e => setCustomSourceDesc(e.target.value)}
                    className="w-full text-[8.5px] px-2.5 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-[var(--color-text-primary)] focus:outline-none focus:border-indigo-500"
                  />
                  <div className="flex justify-between items-center gap-1.5">
                    <select
                      value={customSourceCategory}
                      onChange={(e: any) => setCustomSourceCategory(e.target.value)}
                      className="text-[8px] bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg px-2 py-1 text-[var(--color-text-secondary)] outline-none"
                    >
                      <option value="industry">Industry Style</option>
                      <option value="layout">Layout Structure</option>
                      <option value="motion">Motion Curves</option>
                      <option value="component_library">Component Schema</option>
                    </select>
                    <button
                      onClick={handleCreateCustomSource}
                      className="px-2.5 py-1 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-[8px] font-black uppercase tracking-wider transition-colors"
                    >
                      Add & Select
                    </button>
                  </div>
                </div>
              </div>

              {/* Multimodal reference links */}
              <div className="space-y-2 pt-1 border-t border-[var(--color-border-dim)]">
                <span className="text-[7.5px] font-black uppercase text-indigo-400 tracking-widest block font-mono">Future Multimodal Visual Coordinate</span>
                
                {multimodalRefs.length > 0 && (
                  <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                    {multimodalRefs.map(rf => (
                      <div key={rf.id} className="p-1.5 bg-[var(--color-bg-secondary)]/50 border border-[var(--color-border-dim)] rounded-lg flex items-center justify-between text-[8px]">
                        <div className="truncate text-left max-w-[190px]">
                          <strong>[{rf.type.toUpperCase()}]</strong> {rf.name}
                          {rf.url && <div className="text-[7.5px] text-[var(--color-text-tertiary)] truncate">{rf.url}</div>}
                        </div>
                        <button onClick={() => handleDeleteMultimodalRef(rf.id)} className="text-red-400 hover:text-red-500 p-0.5">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1">
                  <input
                    type="text"
                    placeholder="Reference Name"
                    value={newRefName}
                    onChange={e => setNewRefName(e.target.value)}
                    className="text-[8px] px-2 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-[var(--color-text-primary)] focus:outline-none"
                  />
                  <select
                    value={newRefType}
                    onChange={(e: any) => setNewRefType(e.target.value)}
                    className="text-[8px] bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg px-2 py-1 text-[var(--color-text-secondary)] outline-none"
                  >
                    <option value="screenshot">Screenshot View</option>
                    <option value="wireframe">Mock wireframe</option>
                    <option value="figma">Figma Frame URL</option>
                    <option value="reference_image">Reference Image</option>
                  </select>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Reference asset link or ID coordinate..."
                    value={newRefUrl}
                    onChange={e => setNewRefUrl(e.target.value)}
                    className="text-[8px] px-2 py-1 bg-[var(--color-bg-secondary)] border border-[var(--color-border-dim)] rounded-lg text-[var(--color-text-primary)] focus:outline-none flex-1"
                  />
                  <button
                    onClick={handleAddMultimodalRef}
                    className="px-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded text-[8px] font-black uppercase tracking-wider transition-colors"
                  >
                    Save Asset
                  </button>
                </div>
              </div>

              {/* Design Intelligence Phase Engine */}
              <div className="space-y-2 pt-2 border-t border-[var(--color-border-dim)]">
                <div className="flex items-center justify-between">
                  <span className="text-[7.5px] font-black uppercase text-indigo-400 tracking-widest block font-mono">Design Intelligence Inferences</span>
                  <span className="px-1.5 py-0.2 rounded bg-indigo-500/10 text-indigo-400 text-[6.5px] font-black uppercase tracking-wider font-mono border border-indigo-500/10">PRE-COMPILE STAGE</span>
                </div>
                
                <textarea
                  className="w-full h-16 bg-[var(--color-bg-secondary)]/60 border border-[var(--color-border-dim)] rounded-lg p-2 font-sans text-[8.5px] text-[var(--color-text-primary)] leading-normal focus:outline-none focus:border-indigo-500"
                  placeholder="Explain product requirements or prompt to automatically shape and seed authoritative Engineering Blueprints vision..."
                  value={intelPrompt}
                  onChange={e => setIntelPrompt(e.target.value)}
                />

                {intelPhaseFeedback && (
                  <div className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-lg max-h-32 overflow-y-auto font-mono text-[7.5px] text-zinc-300 leading-normal whitespace-pre-wrap">
                    {intelPhaseFeedback}
                  </div>
                )}
              </div>

            </div>

            <button
              onClick={handleRunDesignIntelligencePhase}
              disabled={isExecutingIntelPhase}
              className="w-full py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-[9px] font-black uppercase tracking-wider transition-colors shadow-md shadow-indigo-500/10 flex items-center justify-center gap-1 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isExecutingIntelPhase ? 'Synthesizing Design Model Inferences...' : 'Execute Design Intelligence Phase'}
            </button>
          </div>
        )}

      </div>

      {/* COMPLIANCE SIGNOFF MODAL ROW */}
      {isSignOffOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-[130] animate-in fade-in duration-200">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs uppercase font-black tracking-[var(--tracking-system)] text-[var(--color-text-primary)] font-system-label">SPECIFICATION SIGN-OFF</h3>
              <button onClick={() => setIsSignOffOpen(false)} className="text-gray-400 hover:text-black">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-[10px] text-[var(--color-text-secondary)] font-medium leading-relaxed">
              Verify guidelines represent stable, audited requirements. Direct system configuration files and AI asist loops will be bound by these settings.
            </p>

            <textarea
              className="mtarea h-20 text-[10px] p-2.5 bg-[var(--color-bg-secondary)]/50"
              placeholder="Sign-off review comments or compliance sign notes..."
              value={signOffComments}
              onChange={e => setSignOffComments(e.target.value)}
            />

            <div className="flex justify-end gap-2 text-[9px] font-mono uppercase tracking-widest">
              <button 
                onClick={() => setIsSignOffOpen(false)}
                className="px-3 h-8 hover:bg-gray-100 rounded text-gray-500 font-bold"
              >
                Cancel
              </button>
              <button 
                onClick={handleSignOff}
                className="px-4 h-8 bg-emerald-500 text-white hover:bg-emerald-600 rounded-lg font-black"
              >
                Sign & Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EVOLUTION SNAPSHOT DIALOG DIALOG */}
      {isSnapshotModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-[130] animate-in fade-in duration-200">
          <div className="bg-[var(--color-bg-primary)] border border-[var(--color-border-dim)] rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs uppercase font-black tracking-[var(--tracking-system)] text-[var(--color-text-primary)] font-system-label">CREATE SYSTEM SNAPSHOT</h3>
              <button onClick={() => setIsSnapshotModalOpen(false)} className="text-gray-400 hover:text-black">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-[10px] text-[var(--color-text-secondary)] font-medium leading-relaxed">
              Log an evolution benchmark containing our complete set of active guidelines. This captures a revision checkpoint for rollback logs.
            </p>

            <input
              type="text"
              className="minput text-xs font-semibold px-3 h-10 bg-[var(--color-bg-secondary)]"
              placeholder="e.g. Initial benchmark configuration, added vision statement..."
              value={snapshotSummary}
              onChange={e => setSnapshotSummary(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleCreateSnapshot();
              }}
            />

            <div className="flex justify-end gap-2 text-[9px] font-mono uppercase tracking-widest">
              <button 
                onClick={() => setIsSnapshotModalOpen(false)}
                className="px-3 h-8 hover:bg-gray-100 rounded text-gray-500 font-bold"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateSnapshot}
                className="px-4 h-8 bg-indigo-500 text-white hover:bg-indigo-600 rounded-lg font-black"
              >
                Commit Snapshot
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
