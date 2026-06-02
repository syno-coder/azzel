/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Settings, 
  Sliders, 
  Play, 
  RefreshCw, 
  Check, 
  AlertTriangle, 
  Activity, 
  Database,
  Trash2,
  TrendingDown,
  Sparkles,
  Smartphone,
  Layers,
  Heart,
  Cpu
} from 'lucide-react';

interface SystemUser {
  email: string;
  name: string;
  plan: string;
  dm_sent: number;
  registered_at: string;
}

interface AdminSettings {
  followGateBypass: boolean;
  hookDelayMs: number;
  rateLimitThrottled: boolean;
  apiHealth: 'operational' | 'degraded' | 'maintenance';
}

interface AdminDashboardProps {
  onNotifyRefresh: () => void;
}

export default function AdminDashboard({ onNotifyRefresh }: AdminDashboardProps) {
  const [settings, setSettings] = useState<AdminSettings>({
    followGateBypass: false,
    hookDelayMs: 1200,
    rateLimitThrottled: false,
    apiHealth: 'operational'
  });

  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  // Webhook Spoofer states
  const [spoofUser, setSpoofUser] = useState("social_star");
  const [spoofText, setSpoofText] = useState("This is fantastic! Let me get the RECIPE please 🍳");
  const [spoofFollower, setSpoofFollower] = useState(true);
  const [spoofTrigger, setSpoofTrigger] = useState<'comment' | 'dm_keyword' | 'story_mention'>('comment');
  const [injectResult, setInjectResult] = useState<any>(null);
  const [injecting, setInjecting] = useState(false);

  // New user manual override states
  const [editingEmail, setEditingEmail] = useState("");
  const [editingPlan, setEditingPlan] = useState("free");
  const [editingSent, setEditingSent] = useState(0);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [settingsRes, usersRes] = await Promise.all([
        fetch('/api/admin/settings'),
        fetch('/api/admin/users')
      ]);
      const settingsData = await settingsRes.json();
      const usersData = await usersRes.json();
      
      setSettings(settingsData);
      setUsers(usersData);
    } catch (err) {
      console.error("Error loaded administrative settings: ", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleUpdateSettings = async (updates: Partial<AdminSettings>) => {
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      setSettings(data);
    } catch (err) {
      console.error("Failed to write global override: ", err);
    }
  };

  const handleUpdateUser = async (userEmail: string, plan: string, sentCount?: number) => {
    setUpdating(userEmail);
    try {
      const res = await fetch('/api/admin/users/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, plan, dm_sent: sentCount })
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminData();
        onNotifyRefresh();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(null);
    }
  };

  const handleApplyUserOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmail.trim()) return;
    handleUpdateUser(editingEmail.trim(), editingPlan, editingSent);
    setEditingEmail("");
  };

  const handleClearLogs = async () => {
    if (!confirm("Are you sure you want to purge all simulated direct message logs?")) return;
    try {
      const res = await fetch('/api/admin/logs/clear', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert("Logs wiped successfully!");
        onNotifyRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetCampaigns_dm_stats = async () => {
    if (!confirm("This will reset all campaign 'dm_sent_count' statistics globally to 0 for demo purposes. Continue?")) return;
    try {
      const res = await fetch('/api/admin/statistics/reset', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert("Statistics counters set back to baseline");
        onNotifyRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleInjectWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setInjecting(true);
    setInjectResult(null);

    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: spoofUser,
          triggerType: spoofTrigger,
          inputText: spoofText,
          isFollower: spoofFollower
        })
      });
      const result = await res.json();
      setInjectResult(result);
      onNotifyRefresh();
    } catch (err) {
      console.error(err);
      setInjectResult({ success: false, trace: ["Failed connecting to simulation listener."] });
    } finally {
      setInjecting(false);
    }
  };

  return (
    <div className="space-y-6 text-white text-left select-none pb-12">
      
      {/* Active Header banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-red-500 text-white rounded-md text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 font-bold">Admin Privileges Authorized</span>
            <span className="text-[11px] font-mono text-slate-500">● PG_Crypto Session Linked</span>
          </div>
          <h2 className="font-display font-black text-2xl text-white mt-1">SaaS Administrative Command Core</h2>
          <p className="text-xs text-slate-400">Deep-system analytics, sandbox payload injection, API overrides, and database user limit modifiers.</p>
        </div>
        
        <button 
          onClick={fetchAdminData}
          disabled={loading}
          className="backdrop-blur-md bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 rounded-lg text-xs font-semibold px-4.5 py-2.5 flex items-center gap-2 transition active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Synchronize Admin States</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-24 text-slate-400">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-purple-400 mb-2" />
          <p className="text-xs font-semibold uppercase tracking-wider font-mono">Syncing system states with express...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Main system controls and overrides (2/3 scale) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* 1. Global System Overrides Panel */}
            <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-purple-600/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex items-center gap-2.5 mb-5 border-b border-white/5 pb-4">
                <Sliders className="w-5 h-5 text-purple-400" />
                <h3 className="font-display font-bold text-sm">Meta API Global Overrides & Gatekeeping</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Follow Gate Bypass toggles */}
                <div className="bg-slate-900/40 p-4 rounded-xl border border-white/5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-display font-semibold text-slate-200 block">System followGateBypass Override</span>
                    <span className="text-[10.5px] text-slate-400 block leading-normal">
                      When active, subscriber trigger checking ignores Meta's standard follower API lookup, automatically passing follower gating checks. Useful for offline workflow demonstrations.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleUpdateSettings({ followGateBypass: !settings.followGateBypass })}
                    className={`w-10 h-6 shrink-0 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${settings.followGateBypass ? 'bg-emerald-500' : 'bg-slate-800'}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 ${settings.followGateBypass ? 'translate-x-4' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* Simulated Throttling toggle */}
                <div className="bg-slate-900/40 p-4 rounded-xl border border-white/5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-display font-semibold text-slate-200 block">Simulate Webhook Throttling (Rate Limits)</span>
                    <span className="text-[10.5px] text-slate-400 block leading-normal">
                      Force webhooks to fail with "Meta Rate Limit Exceeded (Code: 429)" error states. Useful for debugging client resilience workflows and retry models.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleUpdateSettings({ rateLimitThrottled: !settings.rateLimitThrottled })}
                    className={`w-10 h-6 shrink-0 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${settings.rateLimitThrottled ? 'bg-red-500' : 'bg-slate-800'}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 ${settings.rateLimitThrottled ? 'translate-x-4' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* Simulated Delay slider */}
                <div className="bg-slate-900/40 p-4 rounded-xl border border-white/5 space-y-3 md:col-span-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-display font-semibold text-slate-200">Simulated Webhook Dispatch Delay</span>
                    <span className="text-purple-400 font-mono font-bold bg-purple-950/40 border border-purple-500/10 px-2 py-0.5 rounded">
                      {settings.hookDelayMs} ms
                    </span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="5000" 
                    step="100"
                    value={settings.hookDelayMs}
                    onChange={(e) => handleUpdateSettings({ hookDelayMs: Number(e.target.value) })}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500 focus:outline-none"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>Instant dispatch (0ms)</span>
                    <span>Realistic API Round-trip (~1000-1500ms)</span>
                    <span>Extreme latency throttled (5s)</span>
                  </div>
                </div>

                {/* API Health configurations */}
                <div className="md:col-span-2 bg-slate-900/40 p-4 rounded-xl border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-display font-semibold text-slate-200 block">Simulate System API Health</span>
                    <span className="text-[10.5px] text-slate-400 block leading-normal">
                      Update the system-wide health report. This propagates directly into the subscriber-dashboard notification banners.
                    </span>
                  </div>
                  
                  <div className="flex gap-2">
                    {(['operational', 'degraded', 'maintenance'] as const).map((health) => (
                      <button
                        key={health}
                        onClick={() => handleUpdateSettings({ apiHealth: health })}
                        className={`px-3 py-1.5 rounded-lg text-[10px] uppercase font-bold tracking-wider font-mono border transition select-none cursor-pointer ${settings.apiHealth === health ? 'bg-purple-600 border-purple-500 text-white shadow-md' : 'bg-slate-950/40 border-white/5 text-slate-500 hover:text-white'}`}
                      >
                        {health}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            {/* 2. Interactive Real-time Webhook Spoofer */}
            <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2.5 mb-2 border-b border-white/5 pb-4">
                <Smartphone className="w-5 h-5 text-pink-400" />
                <h3 className="font-display font-bold text-sm">Custom Webhook Injector & Flow Debugger</h3>
              </div>
              <p className="text-xs text-slate-400 mb-5 max-w-xl">
                Simulate standard Facebook Graph Webhost payloads with custom trigger strings. Great for executing instantaneous end-to-end follow gates, logs reporting, and database synchronization.
              </p>

              <form onSubmit={handleInjectWebhook} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  <div>
                    <label className="text-[10px] font-mono text-slate-400 block mb-1.5">MOCK SUB_USERNAME</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-500 text-xs font-mono">@</span>
                      <input 
                        type="text" 
                        required
                        value={spoofUser}
                        onChange={(e) => setSpoofUser(e.target.value.replace(/@/g, "").trim())}
                        placeholder="e.g. fashion_queen"
                        className="w-full bg-slate-950/50 border border-white/10 rounded-lg pl-6 pr-3.5 py-2 text-xs font-medium outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-slate-400 block mb-1.5">MOCK INTERACTION TRIGGER TYPE</label>
                    <select
                      value={spoofTrigger}
                      onChange={(e: any) => {
                        setSpoofTrigger(e.target.value);
                        if (e.target.value === 'story_mention') {
                          setSpoofText("");
                        } else if (spoofText === "") {
                          setSpoofText("This looks delicious! Give me the RECIPE prompt list 👩‍🍳");
                        }
                      }}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg px-3.5 py-2 text-xs font-medium outline-none focus:border-pink-500"
                    >
                      <option value="comment">Instagram Post Comment</option>
                      <option value="dm_keyword">Direct Message keyword inbox</option>
                      <option value="story_mention">Story Mention Shoutout 📸</option>
                    </select>
                  </div>

                  {spoofTrigger !== 'story_mention' && (
                    <div className="md:col-span-2">
                      <label className="text-[10px] font-mono text-slate-400 block mb-1.5">SIMULATED COMMENT / KEYWORD TEXT INPUT</label>
                      <input 
                        type="text" 
                        required
                        value={spoofText}
                        onChange={(e) => setSpoofText(e.target.value)}
                        placeholder="e.g. This is incredible! Send the RECIPE code please."
                        className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-3.5 py-2 text-xs font-medium outline-none focus:border-pink-500 font-mono"
                      />
                    </div>
                  )}

                  <div className="md:col-span-2 flex items-center justify-between bg-slate-950/30 p-3 rounded-lg border border-white/5">
                    <div className="space-y-0.5 text-left">
                      <span className="text-xs font-semibold text-slate-200 block">Simulate Active Instagram Follower</span>
                      <span className="text-[10px] text-slate-500 block">If toggled off, follow gates will trigger alternatives.</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSpoofFollower(!spoofFollower)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors focus:ring-0 ${spoofFollower ? 'bg-emerald-500' : 'bg-slate-800'}`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${spoofFollower ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>

                </div>

                <button
                  type="submit"
                  disabled={injecting}
                  className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 text-white font-black text-xs uppercase py-3 rounded-lg flex items-center justify-center gap-2 tracking-wider select-none active:scale-98 transition disabled:opacity-50 cursor-pointer shadow-lg shadow-purple-500/10"
                >
                  {injecting ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Injecting Webhook Event...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-white shrink-0" />
                      <span>Inject Simulated Webhook Event & Process Flows</span>
                    </>
                  )}
                </button>
              </form>

              {/* Spoofed processing log outputs */}
              {injectResult && (
                <div className="mt-5 border border-white/10 rounded-xl overflow-hidden bg-black/40 text-left font-mono">
                  <div className="bg-slate-950 border-b border-white/10 px-4 py-2.5 flex items-center justify-between text-[11px] font-semibold text-slate-400">
                    <span>ENGINE PROCESS LOG OUTPUT</span>
                    <span className={injectResult.success ? "text-emerald-400" : "text-amber-400"}>
                      {injectResult.success ? "● DISPATCH SUCCESS" : injectResult.skipped ? "● EVENT SKIPPED" : "● SYSTEM ERROR/FAILED"}
                    </span>
                  </div>
                  
                  <div className="p-4 space-y-2 max-h-[220px] overflow-y-auto text-[11px] leading-relaxed text-slate-350">
                    {injectResult.trace?.map((line: string, i: number) => (
                      <p key={i} className="whitespace-pre-wrap select-all font-mono">
                        <span className="text-slate-500">[{i+1}]</span> {line}
                      </p>
                    ))}

                    {injectResult.log && (
                      <div className="mt-3 pt-3 border-t border-white/5 bg-slate-900/50 p-2 rounded text-[10px] space-y-1 text-slate-400 font-sans">
                        <p className="text-white font-mono uppercase font-bold text-[9px] text-pink-400">Recorded Log JSON Schema:</p>
                        <p>● Recipient: @{injectResult.log.recipient_username}</p>
                        <p>● Status: <strong className="text-white uppercase font-mono">{injectResult.log.status}</strong></p>
                        <p>● Message Dispatched: "{injectResult.log.message_sent}"</p>
                        <p>● Follow Check: {injectResult.log.was_follower ? "Met" : "Not Met"}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>

          </div>

          {/* User management and database purgers (1/3 scale) */}
          <div className="space-y-6">
            
            {/* 3. Database Purge maintenance buttons */}
            <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2.5 mb-4 border-b border-white/5 pb-4">
                <Database className="w-5 h-5 text-amber-500" />
                <h3 className="font-display font-bold text-sm">System Database Maintenance</h3>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleClearLogs}
                  className="w-full bg-white/5 hover:bg-slate-900 border border-white/10 text-slate-300 hover:text-white font-semibold text-xs py-2.5 px-4 rounded-xl flex items-center justify-between transition cursor-pointer select-none"
                >
                  <span className="flex items-center gap-2">
                    <Trash2 className="w-4 h-4 text-red-400" />
                    <span>Clear Transaction Logs</span>
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">WIPE LOGS</span>
                </button>

                <button
                  onClick={handleResetCampaigns_dm_stats}
                  className="w-full bg-white/5 hover:bg-slate-900 border border-white/10 text-slate-300 hover:text-white font-semibold text-xs py-2.5 px-4 rounded-xl flex items-center justify-between transition cursor-pointer select-none"
                >
                  <span className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-amber-400" />
                    <span>Reset Campaign DMs to 0</span>
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">RESET COUNTS</span>
                </button>
              </div>
            </div>

            {/* 4. Plan CRM User Control Panel */}
            <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5-z border-b border-white/5 pb-4">
                <Users className="w-5 h-5 text-blue-400" />
                <h3 className="font-display font-bold text-sm">Workspace Accounts CRM</h3>
              </div>

              {/* Add Custom User Plan Overrides */}
              <form onSubmit={handleApplyUserOverride} className="bg-slate-950/20 p-3.5 rounded-xl border border-white/5 space-y-3">
                <span className="text-[10px] font-mono text-slate-400 block uppercase font-semibold">Authorized GCP Override / Create:</span>
                <div>
                  <input 
                    type="email" 
                    required
                    value={editingEmail}
                    onChange={(e) => setEditingEmail(e.target.value)}
                    placeholder="Enter user email (e.g. dev@me.com)"
                    className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <select
                      value={editingPlan}
                      onChange={(e) => setEditingPlan(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg px-2 py-1.5 text-xs font-medium outline-none focus:border-blue-500"
                    >
                      <option value="free">Free Option (1000)</option>
                      <option value="creator">Creator Option (5000)</option>
                      <option value="pro">Pro Option (15k)</option>
                      <option value="enterprise">Enterprise (Unlimited)</option>
                    </select>
                  </div>

                  <div>
                    <input 
                      type="number" 
                      value={editingSent}
                      onChange={(e) => setEditingSent(Number(e.target.value))}
                      placeholder="DM Sent count"
                      className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10.5px] py-2 rounded-lg cursor-pointer transition select-none flex items-center justify-center gap-1 uppercase"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Update Plan manually</span>
                </button>
              </form>

              {/* Preset list users */}
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {users.map((u) => (
                  <div key={u.email} className="bg-slate-900/40 p-3 rounded-xl border border-white/5 space-y-2">
                    <div className="flex justify-between items-start">
                      <div className="text-left">
                        <p className="text-xs font-semibold text-slate-100 font-sans truncate max-w-[130px]">{u.email}</p>
                        <p className="text-[9.5px] text-slate-500 mt-0.5">Joined: {new Date(u.registered_at).toLocaleDateString()}</p>
                      </div>

                      <span className={`text-[9.5px] font-bold font-mono px-2 py-0.5 rounded ${u.plan === 'enterprise' ? 'bg-purple-950 text-purple-300 border border-purple-500/10' : u.plan === 'pro' ? 'bg-pink-950 text-pink-300 border border-pink-500/10' : 'bg-slate-950 text-slate-400 border border-white/5'}`}>
                        {u.plan.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[11px] border-t border-white/5 pt-2">
                      <span className="text-slate-400">Simulated Dispatched DMs:</span>
                      <strong className="text-white font-mono">{u.dm_sent} / {u.plan === 'enterprise' ? '∞' : u.plan === 'pro' ? '15,000' : '1,000'}</strong>
                    </div>

                    {/* Fast switches for quick demo capabilities */}
                    <div className="flex gap-1 pt-1 border-t border-white/5 justify-end">
                      <button
                        onClick={() => handleUpdateUser(u.email, 'free', u.dm_sent)}
                        className={`px-1.5 py-0.5 text-[9px] rounded font-mono ${u.plan === 'free' ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-white'}`}
                      >
                        Free
                      </button>
                      <button
                        onClick={() => handleUpdateUser(u.email, 'pro', u.dm_sent)}
                        className={`px-1.5 py-0.5 text-[9px] rounded font-mono ${u.plan === 'pro' ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-white'}`}
                      >
                        Pro
                      </button>
                      <button
                        onClick={() => handleUpdateUser(u.email, 'enterprise', u.dm_sent)}
                        className={`px-1.5 py-0.5 text-[9px] rounded font-mono ${u.plan === 'enterprise' ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-white'}`}
                      >
                        Vip
                      </button>
                    </div>

                  </div>
                ))}
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
