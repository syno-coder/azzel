/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Terminal, 
  Send, 
  User, 
  ShieldAlert, 
  Sparkles, 
  CheckCircle, 
  Info, 
  PlayCircle,
  Smartphone,
  Check,
  XCircle,
  HelpCircle,
  ArrowRight,
  History,
  Trash2,
  Download
} from 'lucide-react';

interface SandboxSimulatorProps {
  onRefreshLogs: () => void;
}

export interface SimHistoryItem {
  id: string;
  timestamp: string;
  username: string;
  triggerType: 'comment' | 'dm_keyword' | 'story_mention';
  inputText: string;
  isFollower: boolean;
  success: boolean;
  status: 'sent' | 'failed' | 'skipped' | string;
  message_sent: string;
  error_message?: string;
  campaign_name?: string;
}

export default function SandboxSimulator({ onRefreshLogs }: SandboxSimulatorProps) {
  const [username, setUsername] = useState("sharon_food_love");
  const [triggerType, setTriggerType] = useState<'comment' | 'dm_keyword' | 'story_mention'>('comment');
  const [inputText, setInputText] = useState("Awesome Menu! Send RECIPE cookbook!");
  const [isFollower, setIsFollower] = useState(true);
  
  // Simulator output States
  const [simOutcome, setSimOutcome] = useState<any>(null);
  const [trace, setTrace] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // persisted simulation history state
  const [history, setHistory] = useState<SimHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('azeel_sandbox_simulation_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.warn("Could not load simulation history", e);
      return [];
    }
  });

  // visual log filters
  const [statusFilter, setStatusFilter] = useState<'all' | 'sent' | 'skipped' | 'failed'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleRunSimulation = async () => {
    setLoading(true);
    setSimOutcome(null);
    setTrace([]);

    try {
      const response = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          triggerType,
          inputText,
          isFollower
        })
      });

      const data = await response.json();
      
      // Simulate sequential output typing in dev console terminal
      if (data.trace) {
        let i = 0;
        const interval = setInterval(() => {
          if (i < data.trace.length) {
            setTrace(prev => [...prev, data.trace[i]]);
            i++;
          } else {
            clearInterval(interval);
            setSimOutcome(data);
            setLoading(false);
            onRefreshLogs(); // Refresh the parent app logs in case the user inspects recent triggers!

            // Add results to local history log list
            const historyItem: SimHistoryItem = {
              id: "sim_hist_" + Date.now(),
              timestamp: new Date().toISOString(),
              username: username.replace(/@/g, "").trim(),
              triggerType,
              inputText,
              isFollower,
              success: data.success,
              status: data.log?.status || (data.success ? 'sent' : 'failed'),
              message_sent: data.log?.message_sent || "No message dispatched",
              error_message: data.log?.error_message || data.error,
              campaign_name: data.trace?.find((line: string) => line.includes("Evaluating Automation campaign:"))
                ?.replace("Evaluating Automation campaign:", "")
                ?.replace(/"/g, "")
                ?.trim() || "Default Trigger Matching"
            };

            setHistory(prev => {
              const updated = [historyItem, ...prev].slice(0, 30);
              try {
                localStorage.setItem('azeel_sandbox_simulation_history', JSON.stringify(updated));
              } catch (e) {
                console.warn("Could not save simulation log history", e);
              }
              return updated;
            });
          }
        }, 180);
      } else {
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setTrace(["[ERROR] Failed to post simulated webhook event to server.ts! Check dev logs."]);
      setLoading(false);
    }
  };

  const handleExportLogs = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `azeel_sandbox_logs_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (err) {
      console.warn("Could not export simulation history", err);
    }
  };

  const loadPreset = (comment: string, type: 'comment' | 'dm_keyword', follow: boolean) => {
    setInputText(comment);
    setTriggerType(type);
    setIsFollower(follow);
  };

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white">Trigger Testing Sandbox</h2>
          <p className="text-xs text-slate-400">Simulate Meta webhook callback actions and test follower restrictions instantly.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Column Form inputs */}
        <div className="lg:col-span-5 backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-5 flex flex-col justify-between text-left space-y-5">
          <div className="space-y-4">
            <span className="text-[10px] font-mono text-pink-400 uppercase tracking-widest block">Simulation Parameters:</span>
            
            {/* Username Input */}
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Simulated Prospect Username:</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs text-slate-500">@</span>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-7 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {/* Trigger event selection */}
            <div>
              <span className="text-[10px] text-slate-400 block mb-1">Simulated Action Category:</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['comment', 'dm_keyword', 'story_mention'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTriggerType(t);
                      if (t === 'story_mention') setInputText("@creative_chef loved your latest Reel video!");
                      else if (t === 'dm_keyword') setInputText("VIPCODE");
                      else setInputText("Recipe cookbook please!");
                    }}
                    className={`py-1.5 rounded text-[10px] capitalize font-semibold border transition ${triggerType === t ? 'bg-gradient-to-tr from-blue-500 to-purple-500 border-white/20 text-white shadow-[0_0_10px_rgba(59,130,246,0.2)]' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'}`}
                  >
                    {t.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Input payload text */}
            {triggerType !== 'story_mention' && (
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">
                  {triggerType === 'comment' ? 'Comment Phrase Text:' : 'DM Message Content:'}
                </label>
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-xs text-indigo-300 font-mono rounded-xl px-3.5 py-2 outline-none focus:border-purple-500"
                  placeholder="Type event payload..."
                />
              </div>
            )}

            {/* Follower condition */}
            <div className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-xl mt-2 select-none">
              <div>
                <span className="text-xs font-semibold text-slate-300 block">Prospect Already Follows Feed</span>
                <span className="text-[9.5px] text-slate-500 block">Toggles follower-gating outcomes.</span>
              </div>
              <button
                type="button"
                onClick={() => setIsFollower(!isFollower)}
                className={`w-9 h-5 rounded-full p-0.5 transition ${isFollower ? 'bg-emerald-600' : 'bg-slate-800'}`}
              >
                <p className={`w-4 h-4 bg-white rounded-full shadow transition ${isFollower ? 'translate-x-4' : 'translate-x-0'}`} />
              </button>
            </div>

            {/* Quick Presets list */}
            <div className="pt-3 border-t border-white/10">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block mb-2">Simulation Test Cases:</span>
              <div className="space-y-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => loadPreset("Send me the RECIPE BOOKBOOK", "comment", true)}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded px-2.5 py-1 text-left text-slate-300 transition block overflow-hidden text-ellipsis whitespace-nowrap"
                >
                  🟢 Case A: Follower comments "RECIPE BOOK" (Expect: Success)
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset("give me book recipe", "comment", false)}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded px-2.5 py-1 text-left text-slate-300 transition block overflow-hidden text-ellipsis whitespace-nowrap"
                >
                  🟡 Case B: Non-follower comments "recipe" (Expect: Follow gate alt DM)
                </button>
                <button
                  type="button"
                  onClick={() => loadPreset("VIPCODE discount", "dm_keyword", true)}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded px-2.5 py-1 text-left text-slate-300 transition block overflow-hidden text-ellipsis whitespace-nowrap"
                >
                  🔵 Case C: Follower private messages "VIPCODE" (Expect: Success DM)
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleRunSimulation}
            disabled={loading}
            className="w-full py-3 mt-4 bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-500 hover:to-pink-400 text-white font-bold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <PlayCircle className="w-4 h-4" />
            )}
            <span>Shoot Callback Webhook Payload</span>
          </button>
        </div>

        {/* Right Column Terminal tracer outputs */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          
          {/* Diagnostic Console Terminal */}
          <div className="backdrop-blur-md bg-[#020617]/40 rounded-2xl border border-white/10 p-4 font-mono text-xs text-left h-[330px] overflow-y-auto flex-1 flex flex-col justify-between shadow-inner">
            <div className="space-y-1.5 text-[11px] leading-relaxed">
              <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2 text-slate-500">
                <span className="flex items-center gap-1.5"><Terminal className="w-4 h-4 text-emerald-400" /> SYSTEM DIAGNOSTIC WORKFLOW TRACER</span>
                <span>v1.0.2</span>
              </div>

              {trace.map((line, idx) => {
                let colorClass = "text-slate-400";
                if (line.includes("MATCH_SUCCEEDED") || line.includes("success")) colorClass = "text-emerald-400 font-semibold";
                else if (line.includes("Gate active") || line.includes("alternative")) colorClass = "text-yellow-400";
                else if (line.includes(" m") || line.includes("Incoming")) colorClass = "text-purple-300 font-medium";
                else if (line.includes("No match") || line.includes("cancelled")) colorClass = "text-red-400";
                
                return (
                  <p key={idx} className={`${colorClass} transition duration-150`}>
                    <span className="text-slate-650 mr-1.5">&gt;</span>
                    {line}
                  </p>
                );
              })}

              {loading && (
                <p className="text-purple-400 animate-pulse mt-1">
                  <span className="mr-1.5">&gt;</span> Processing payload packets...
                </p>
              )}

              {trace.length === 0 && !loading && (
                <div className="text-center py-20 text-slate-600 space-y-2">
                  <Terminal className="w-10 h-10 mx-auto opacity-20" />
                  <p className="text-[10px]">Adjust settings and trigger Webhook Simulation to run live packet diagnostics.</p>
                </div>
              )}
            </div>

            {/* Simulated server logs indicator footer */}
            {trace.length > 0 && simOutcome && (
              <div className="border-t border-white/10 pt-3 mt-3 flex items-center justify-between text-[10px] text-slate-500">
                <span>Memory DB updated successfully.</span>
                <span className={`font-semibold ${simOutcome.success ? 'text-emerald-400' : 'text-yellow-400'}`}>
                  {simOutcome.success ? '✓ DISPATCH_OK' : '⚠ FLOW_ALT_DISPATCH'}
                </span>
              </div>
            )}
          </div>

          {/* Mini Smartphone preview showing results of simulation */}
          {simOutcome?.log && (
            <div className="backdrop-blur-md bg-white/5 border border-white/10 p-4 rounded-xl text-left space-y-3 shadow shadow-purple-950/5">
              <div className="flex items-center justify-between shrink-0">
                <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest block font-bold">Processed Campaign Message outcome</span>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${simOutcome.log.status === 'sent' ? 'bg-emerald-950 text-emerald-400' : 'bg-yellow-950 text-yellow-400'}`}>
                  STATUS: {simOutcome.log.status.toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4 space-y-1">
                  <span className="text-[10px] text-slate-500 block">Recipient Handle:</span>
                  <span className="text-xs font-semibold text-white block">@{simOutcome.log.recipient_username}</span>
                </div>
                <div className="md:col-span-8 space-y-1">
                  <span className="text-[10px] text-slate-500 block">Instagram DM Content Sent:</span>
                  <span className="text-xs text-indigo-300 block bg-white/5 p-2 rounded border border-white/10">
                    {simOutcome.log.message_sent}
                  </span>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Persistence Log History Panel */}
      <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-6 text-left space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0 border border-purple-500/20">
              <History className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                Simulated Run History Log
                <span className="text-[10.5px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full font-mono font-semibold">
                  {history.length} Saved
                </span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Persisted simulation outcomes for comparison. Click "Re-load" on any entry to restore mock values.</p>
            </div>
          </div>
          {history.length > 0 && (
            <div className="flex items-center flex-wrap gap-2 self-start sm:self-center">
              <button
                type="button"
                onClick={handleExportLogs}
                className="px-3.5 py-1.5 bg-purple-500/10 hover:bg-purple-500/25 text-purple-300 text-xs font-semibold border border-purple-500/20 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Backup Export (JSON)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm("Are you sure you want to clear your local simulation run history?")) {
                    setHistory([]);
                    try {
                      localStorage.removeItem('azeel_sandbox_simulation_history');
                    } catch (e) {
                      console.warn("Could not wipe simulation history", e);
                    }
                  }
                }}
                className="px-3.5 py-1.5 bg-red-950/35 hover:bg-red-950/50 text-red-400 text-xs font-semibold border border-red-500/10 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            </div>
          )}
        </div>

        {/* Filters and search block */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          {/* Search bar */}
          <div className="sm:col-span-5 relative">
            <input 
              type="text"
              placeholder="Search user, campaign, or message text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl pl-4 pr-10 py-1.5 text-xs text-white placeholder-slate-650 outline-none focus:border-purple-500 font-sans"
            />
          </div>

          {/* Status filters toggles */}
          <div className="sm:col-span-7 flex flex-wrap gap-1 md:justify-end">
            {(['all', 'sent', 'skipped', 'failed'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-[10.5px] font-semibold border transition capitalize ${
                  statusFilter === status 
                    ? 'bg-purple-600/90 border-purple-500 text-white' 
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* History List list */}
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-slate-950/40">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-[10px] uppercase font-mono tracking-wider text-slate-400">
                <th className="py-2.5 px-4 font-semibold font-mono text-[9px]">User</th>
                <th className="py-2.5 px-4 font-semibold font-mono text-[9px]">Trigger Payload</th>
                <th className="py-2.5 px-4 font-semibold font-mono text-[9px]">Campaign Run Scope</th>
                <th className="py-2.5 px-4 font-semibold font-mono text-[9px]">Dispatch Logs</th>
                <th className="py-2.5 px-4 font-semibold font-mono text-[9px]">Status</th>
                <th className="py-2.5 px-4 text-right pr-5 font-semibold font-mono text-[9px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(() => {
                const filtered = history.filter((item) => {
                  // Search filter check
                  const matchesSearch = searchQuery.trim() === "" || 
                    item.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    item.inputText.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    item.message_sent.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (item.campaign_name && item.campaign_name.toLowerCase().includes(searchQuery.toLowerCase()));

                  // Status filter check
                  const matchesStatus = statusFilter === 'all' || item.status === statusFilter;

                  return matchesSearch && matchesStatus;
                });

                if (filtered.length === 0) {
                  return (
                    <tr>
                      <td colSpan={6} className="text-center py-10 text-slate-600">
                        <History className="w-8 h-8 mx-auto opacity-10 mb-2" />
                        <p className="text-[10.5px]">No matching simulation run records found.</p>
                      </td>
                    </tr>
                  );
                }

                return filtered.map((item) => {
                  let badgeColor = "bg-yellow-950 text-yellow-400 border-yellow-500/10";
                  if (item.status === 'sent') badgeColor = "bg-emerald-950 text-emerald-400 border-emerald-500/10";
                  else if (item.status === 'failed') badgeColor = "bg-red-950 text-red-400 border-red-500/10";

                  let triggerBadgeColor = "bg-blue-500/10 text-blue-300 border-blue-500/10";
                  if (item.triggerType === 'dm_keyword') triggerBadgeColor = "bg-purple-500/10 text-purple-300 border-purple-500/10";
                  else if (item.triggerType === 'story_mention') triggerBadgeColor = "bg-pink-500/10 text-pink-300 border-pink-500/10";

                  return (
                    <tr key={item.id} className="hover:bg-white/5 transition duration-150">
                      {/* User Column */}
                      <td className="py-3 px-4 align-top">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-200">@{item.username}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-full border self-start mt-1 font-mono leading-none ${
                            item.isFollower ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/10' : 'bg-amber-500/10 text-amber-500 border-amber-500/10'
                          }`}>
                            {item.isFollower ? 'Follower' : 'Non-Follower'}
                          </span>
                        </div>
                      </td>

                      {/* Trigger Column */}
                      <td className="py-3 px-4 align-top max-w-[180px]">
                        <div className="flex flex-col gap-1.5">
                          <span className={`text-[9.5px] font-mono uppercase px-1.5 py-0.5 rounded border self-start ${triggerBadgeColor}`}>
                            {item.triggerType.replace("_", " ")}
                          </span>
                          <span className="text-[11px] text-slate-300 font-sans italic line-clamp-2">
                            "{item.inputText}"
                          </span>
                        </div>
                      </td>

                      {/* Campaign Column */}
                      <td className="py-3 px-4 align-top">
                        <div className="flex flex-col gap-0.5 justify-center max-w-[160px]">
                          <span className="font-bold text-indigo-300 text-[11px] line-clamp-1">{item.campaign_name || "Match Evaluating"}</span>
                          <span className="text-[9px] text-slate-500 font-mono">
                            {new Date(item.timestamp).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>
                      </td>

                      {/* Msg Sent Column */}
                      <td className="py-3 px-4 align-top max-w-[240px]">
                        <div className="space-y-1">
                          <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wide block">DM Text:</span>
                          <p className="text-[10.5px] text-slate-300 bg-white/5 border border-white/5 p-1.5 rounded line-clamp-2 leading-relaxed" title={item.message_sent}>
                            {item.message_sent}
                          </p>
                          {item.error_message && (
                            <span className="text-[9.5px] text-red-400 block font-semibold">⚠ {item.error_message}</span>
                          )}
                        </div>
                      </td>

                      {/* Status Column */}
                      <td className="py-3 px-4 align-top">
                        <div className="pt-0.5">
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase font-semibold ${badgeColor}`}>
                            {item.status}
                          </span>
                        </div>
                      </td>

                      {/* Actions Column */}
                      <td className="py-3 px-4 align-top text-right pr-5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setUsername(item.username);
                            setTriggerType(item.triggerType);
                            setInputText(item.inputText);
                            setIsFollower(item.isFollower);
                          }}
                          className="px-2.5 py-1 bg-purple-500/10 hover:bg-purple-650 hover:text-white border border-purple-500/20 text-purple-400 text-[10px] font-bold rounded-lg transition-all active:scale-95 cursor-pointer inline-flex items-center gap-1"
                        >
                          <ArrowRight className="w-3 h-3 group-hover:translate-x-1" />
                          <span>Re-load</span>
                        </button>
                      </td>
                    </tr>
                  );
                });
              })()}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
