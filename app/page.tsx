"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, ShieldCheck, AlertTriangle, ExternalLink, 
  Target, BarChart3, Smartphone, Globe, Briefcase, Zap, Info, ChevronRight, Database
} from "lucide-react";

// --- Helpers ---
const formatUrl = (url: string) => {
  if (!url) return "No URL";
  try {
    const { hostname } = new URL(url);
    return hostname.replace(/^www\./, '');
  } catch (e) {
    return url.length > 30 ? url.substring(0, 30) + '...' : url;
  }
};

// --- UI Components ---
const GlassCard = ({ children, className = "", delay = 0 }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay }}
    className={`bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl p-6 ${className}`}
  >
    {children}
  </motion.div>
);

const Badge = ({ children, type = "default" }: any) => {
  const colors: any = {
    direct: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    indirect: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    adjacent: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    default: "bg-white/10 text-white/80 border-white/10",
  };
  return (
    <span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase tracking-wider border ${colors[type] || colors.default}`}>
      {children}
    </span>
  );
};

const ScoreBar = ({ label, score }: { label: string, score: number }) => (
  <div className="flex flex-col gap-1.5 mb-4">
    <div className="flex justify-between text-xs text-white/70 font-medium">
      <span>{label}</span>
      <span className="text-white/90">{(score * 10).toFixed(1)} / 10</span>
    </div>
    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${score * 100}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="h-full bg-gradient-to-r from-blue-500 to-indigo-400 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"
      />
    </div>
  </div>
);

// --- Main App ---

export default function Dashboard() {
  const [runs, setRuns] = useState<any[]>([]);
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const [selectedCompetitor, setSelectedCompetitor] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/runs')
      .then(res => res.json())
      .then(data => {
        setRuns(data);
        if (data.length > 0) setActiveRunId(data[0].id);
        setLoading(false);
      });
  }, []);

  const activeRun = runs.find(r => r.id === activeRunId);

  if (loading) return (
    <div className="flex h-screen items-center justify-center text-white/50 animate-pulse bg-[#0f0c29]">
      <Zap className="animate-spin mr-3" /> Initializing intelligence dashboard...
    </div>
  );

  if (!runs.length) return (
    <div className="flex h-screen items-center justify-center text-white/50 bg-[#0f0c29]">
      No runs found. Run the Python agent first into the public/runs folder.
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden font-sans">
      
      {/* SIDEBAR */}
      <div className="w-72 border-r border-white/10 bg-[#0a0a14]/80 backdrop-blur-3xl p-5 flex flex-col h-full z-10 shrink-0">
        <div className="flex items-center gap-3 mb-10 text-white">
          <div className="p-2 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.3)]">
            <Target size={18} />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight">Intelligence</h1>
            <p className="text-[10px] uppercase tracking-widest text-white/40">Deep Competitor Agent</p>
          </div>
        </div>

        <h2 className="text-xs font-semibold tracking-widest text-white/30 uppercase mb-4">Recent Reports</h2>
        <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
          {runs.map((run) => (
            <button
              key={run.id}
              onClick={() => { setActiveRunId(run.id); setSelectedCompetitor(null); }}
              className={`w-full text-left p-3 rounded-lg transition-all duration-200 border ${
                activeRunId === run.id 
                  ? 'bg-white/10 border-white/20' 
                  : 'bg-transparent border-transparent hover:bg-white/5'
              }`}
            >
              <h3 className="font-medium text-sm text-white truncate">{run.meta.target}</h3>
              <div className="flex justify-between items-center mt-1 text-[11px] text-white/40">
                <span>{new Date(run.meta.generated_at).toLocaleDateString()}</span>
                <span>{run.meta.total_ranked} tracked</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 relative overflow-hidden h-full">
        {activeRun && (
          <div className="absolute inset-0 overflow-y-auto custom-scrollbar p-8 pb-32">
            
            {/* Header */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
              <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
                {activeRun.meta.target} <span className="text-white/30 font-light">Landscape</span>
              </h1>
              <p className="text-white/50 text-sm flex items-center gap-2">
                <Globe size={14} /> {activeRun.meta.market}
              </p>
            </motion.div>

            {/* Top Overview Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
              
              <GlassCard delay={0.1} className="flex flex-col max-h-48">
                <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-2 shrink-0">
                  <Briefcase size={12} /> Core Job-To-Be-Done
                </h3>
                <div className="overflow-y-auto custom-scrollbar pr-2">
                  <p className="text-white/90 text-sm leading-relaxed">{activeRun.market_frame.core_jtbd}</p>
                  {activeRun.market_frame.buyer_persona && (
                    <p className="text-white/50 text-xs mt-3 border-t border-white/10 pt-3">
                      <strong>Buyer:</strong> {activeRun.market_frame.buyer_persona}
                    </p>
                  )}
                </div>
              </GlassCard>
              
              <GlassCard delay={0.2} className="flex flex-col max-h-48">
                <h3 className="text-white/40 text-[10px] font-bold uppercase tracking-widest mb-3 flex items-center gap-2 shrink-0">
                  <BarChart3 size={12} /> Analyst Notes
                </h3>
                {/* Fully Scrollable Notes */}
                <div className="overflow-y-auto custom-scrollbar pr-2">
                  <p className="text-white/80 text-sm leading-relaxed whitespace-pre-wrap">
                    {activeRun.analyst_notes}
                  </p>
                </div>
              </GlassCard>

              <GlassCard delay={0.3} className="bg-indigo-500/5 border-indigo-500/20 max-h-48">
                <h3 className="text-indigo-400 text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Search size={12} /> Discovery Metrics
                </h3>
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-white/50">Candidates Scanned</span>
                    <span className="text-white font-mono bg-white/10 px-2 py-0.5 rounded-md">{activeRun.meta.total_candidates_surveyed}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-white/50">Excluded (Noise)</span>
                    <span className="text-white/70 font-mono bg-white/5 px-2 py-0.5 rounded-md">{activeRun.meta.total_excluded}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm pt-3 border-t border-white/10">
                    <span className="text-white/70 font-medium">Final Ranked</span>
                    <span className="text-emerald-400 font-mono font-bold text-lg bg-emerald-500/10 px-3 py-0.5 rounded-md shadow-[0_0_10px_rgba(16,185,129,0.2)]">{activeRun.meta.total_ranked}</span>
                  </div>
                </div>
              </GlassCard>
            </div>

            {/* LIST VIEW: Ranked Competitors */}
            <div className="flex items-center gap-2 mb-4 px-2">
              <ShieldCheck className="text-indigo-400" size={18} />
              <h2 className="text-lg font-semibold text-white">Ranked Competitors</h2>
            </div>
            
            <div className="flex flex-col gap-3">
              {activeRun.ranked_competitors.map((comp: any, i: number) => (
                <motion.div 
                  key={comp.name + i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.1 + (i * 0.02) }}
                  onClick={() => setSelectedCompetitor(comp)}
                  className="group flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.06] hover:border-white/10 transition-all cursor-pointer shadow-sm hover:shadow-xl"
                >
                  {/* Column 1: Rank */}
                  <div className="w-12 shrink-0 text-center md:text-right md:pr-4">
                    <span className="text-2xl font-black text-white/20 group-hover:text-white/50 transition-colors">
                      #{comp.rank}
                    </span>
                  </div>

                  {/* Column 2: Name & URL */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-base text-white truncate">{comp.name}</h3>
                      {comp.identity_verified ? (
                         <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
                      ) : (
                         <AlertTriangle size={14} className="text-amber-400 shrink-0"  />
                      )}
                    </div>
                    <a 
                      href={comp.url} 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 w-fit"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ExternalLink size={10} /> {formatUrl(comp.url)}
                    </a>
                  </div>

                  {/* Column 3: Badges & Excerpt */}
                  <div className="flex-[1.5] min-w-0 hidden lg:block">
                    <div className="flex gap-2 mb-1.5">
                      <Badge type={comp.competition_category}>{comp.competition_category}</Badge>
                      {comp.has_mobile_app && <Badge><Smartphone size={10} className="inline mr-1 mb-[1px]" />App</Badge>}
                    </div>
                    <p className="text-xs text-white/40 truncate pr-4">
                      {comp.competition_reason}
                    </p>
                  </div>

                  {/* Column 4: Score */}
                  <div className="w-24 shrink-0 text-right flex flex-col items-end justify-center">
                    <div className="text-2xl font-light text-white tracking-tight">
                      {(comp.composite_score * 10).toFixed(1)}
                    </div>
                    <div className="text-[9px] text-white/30 uppercase tracking-widest font-semibold mt-0.5">Score</div>
                  </div>

                  {/* Arrow Indicator */}
                  <div className="hidden md:flex items-center text-white/10 group-hover:text-white/60 transition-colors pl-2">
                    <ChevronRight size={20} />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* COMPETITOR DETAIL SLIDE-OVER */}
      <AnimatePresence>
        {selectedCompetitor && (
          <motion.div 
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="absolute right-0 top-0 bottom-0 w-full md:w-[500px] bg-[#0f0c29]/95 backdrop-blur-3xl border-l border-white/10 shadow-2xl z-50 overflow-y-auto custom-scrollbar"
          >
            <div className="p-8 pb-20">
              <button 
                onClick={() => setSelectedCompetitor(null)}
                className="text-white/40 hover:text-white mb-8 flex items-center gap-2 text-xs uppercase tracking-widest font-semibold transition-colors"
              >
                <ChevronRight size={14} className="rotate-180" /> Close Details
              </button>

              <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-3xl font-bold text-white">{selectedCompetitor.name}</h2>
                  <Badge type={selectedCompetitor.competition_category}>{selectedCompetitor.competition_category}</Badge>
                </div>
                <a href={selectedCompetitor.url} target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1 w-fit">
                  <ExternalLink size={12} /> {formatUrl(selectedCompetitor.url)}
                </a>
              </div>

              <div className="p-5 rounded-xl bg-white/[0.03] border border-white/5 mb-8">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-3">Why they compete</h4>
                <p className="text-white/80 text-sm leading-relaxed">
                  {selectedCompetitor.competition_reason}
                </p>
                {selectedCompetitor.competition_subtype && (
                   <p className="text-white/40 text-xs mt-3 pt-3 border-t border-white/10">
                     <strong className="text-white/60">Subtype:</strong> {selectedCompetitor.competition_subtype.replace('_', ' ')}
                   </p>
                )}
              </div>

              {/* NEW: Intelligence URLs (Pitchbook, Crunchbase, G2) */}
              {selectedCompetitor.intelligence_urls?.length > 0 && (
                <div className="mb-8">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-3 flex items-center gap-2">
                    <Database size={12} /> Market Intelligence
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCompetitor.intelligence_urls.map((url: string, i: number) => (
                      <a key={i} href={url} target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-indigo-300 hover:bg-indigo-500/20 hover:border-indigo-500/50 transition-all flex items-center gap-1.5">
                        {formatUrl(url)} <ExternalLink size={10} />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-4 flex items-center gap-2">
                 <BarChart3 size={12} /> Competitor Scoring
              </h4>
              <div className="space-y-4 mb-8 p-5 rounded-xl bg-black/30 border border-white/5 shadow-inner">
                {selectedCompetitor.scores && (
                  <>
                    <ScoreBar label="Shared Buyer Persona" score={selectedCompetitor.scores.same_buyer || 0} />
                    <ScoreBar label="Shared Job-To-Be-Done" score={selectedCompetitor.scores.same_job || 0} />
                    <ScoreBar label="Direct Substitute" score={selectedCompetitor.scores.direct_substitute || 0} />
                  </>
                )}
                <div className={`${selectedCompetitor.scores ? "pt-4 mt-4 border-t border-white/5" : ""} flex justify-between items-center`}>
                  <span className="text-xs font-medium text-white/60 uppercase tracking-widest">Composite Score</span>
                  <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">
                    {(selectedCompetitor.composite_score * 10).toFixed(2)}
                  </span>
                </div>
              </div>

              {selectedCompetitor.evidence_quotes?.length > 0 && (
                <div className="mb-8">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-white/30 mb-4 flex items-center gap-2">
                    <Info size={12} /> Extracted Evidence
                  </h4>
                  <div className="space-y-3">
                    {selectedCompetitor.evidence_quotes.map((quote: string, i: number) => (
                      <div key={i} className="p-4 rounded-lg bg-white/[0.02] border border-white/5 text-xs text-white/60 italic border-l-2 border-l-indigo-500/50 leading-relaxed">
                        "{quote}"
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-lg bg-white/[0.02] border border-white/5">
                  <span className="block text-[9px] uppercase tracking-widest text-white/30 mb-1">Pricing Tier</span>
                  <span className="text-sm text-white font-medium capitalize">{selectedCompetitor.pricing_tier}</span>
                </div>
                <div className="p-4 rounded-lg bg-white/[0.02] border border-white/5">
                  <span className="block text-[9px] uppercase tracking-widest text-white/30 mb-1">Geography</span>
                  <span className="text-sm text-white font-medium capitalize">{selectedCompetitor.geography}</span>
                </div>
                
                {/* App Store Links */}
                {selectedCompetitor.app_store_url && (
                  <a href={selectedCompetitor.app_store_url} target="_blank" rel="noreferrer" className="col-span-2 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 transition-colors flex justify-between items-center group">
                    <span className="text-sm text-blue-300 font-medium flex items-center gap-2"><Smartphone size={16}/> View in App Store</span>
                    <ExternalLink size={14} className="text-blue-400 group-hover:text-blue-300 transition-colors" />
                  </a>
                )}
                {selectedCompetitor.play_store_url && (
                  <a href={selectedCompetitor.play_store_url} target="_blank" rel="noreferrer" className="col-span-2 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors flex justify-between items-center group mt-1">
                    <span className="text-sm text-emerald-300 font-medium flex items-center gap-2"><Smartphone size={16}/> View in Play Store</span>
                    <ExternalLink size={14} className="text-emerald-400 group-hover:text-emerald-300 transition-colors" />
                  </a>
                )}
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}