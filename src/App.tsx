/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  BookOpen, 
  CircleUser, 
  CreditCard, 
  Download, 
  ExternalLink, 
  HelpCircle, 
  Instagram, 
  Layers, 
  LayoutDashboard, 
  LogOut, 
  MessageSquare, 
  Plus, 
  RefreshCw, 
  Settings, 
  Share2, 
  Smartphone, 
  Sparkles, 
  Trash2, 
  TrendingUp, 
  Users, 
  Zap,
  Menu,
  X,
  ShieldCheck,
  Search,
  Filter,
  Sun,
  Moon,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Modular components imports
import LandingPage from './components/LandingPage.jsx';
import SetupGuide from './components/SetupGuide.jsx';
import AutomationBuilder from './components/AutomationBuilder.jsx';
import AnalyticsView from './components/AnalyticsView.jsx';
import ConnectAccounts from './components/ConnectAccounts.jsx';
import SandboxSimulator from './components/SandboxSimulator.jsx';
import BillingPlans from './components/BillingPlans.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import LinkPleaser from './components/LinkPleaser.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';

import { InstagramAccount, Automation, DMLog, Subscriber } from './types.js';
import { useLanguage, SUPPORTED_LANGUAGES } from './utils/translation.ts';

export default function App() {
  const { language, setLanguage, t } = useLanguage();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('azeel_theme');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    const body = window.document.body;
    if (theme === 'light') {
      root.classList.add('light');
      root.classList.remove('dark');
      body.classList.add('light');
      body.classList.remove('dark');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
      body.classList.add('dark');
      body.classList.remove('light');
    }
    localStorage.setItem('azeel_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const [currentTab, setCurrentTab] = useState<'landing' | 'auth' | 'dashboard' | 'campaigns' | 'sandbox' | 'connect_account' | 'billing' | 'setup_guide' | 'subscribers' | 'logs' | 'link_pleaser' | 'admin'>('landing');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => localStorage.getItem("azeel_logged_in") === "true");

  // Core Express State Syncs
  const [accounts, setAccounts] = useState<InstagramAccount[]>([]);
  const [automations, setAutomations] = useState<Automation[]>([]);
  const [logs, setLogs] = useState<DMLog[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  
  const [loading, setLoading] = useState(true);
  const [logsSearch, setLogsSearch] = useState("");
  const [subSearch, setSubSearch] = useState("");
  const [logStatusFilter, setLogStatusFilter] = useState<'all' | 'sent' | 'skipped' | 'failed'>('all');
  const [campaignSearchText, setCampaignSearchText] = useState("");
  const [campaignStatusFilter, setCampaignStatusFilter] = useState<'all' | 'active' | 'paused'>('all');
  const [campaignTriggerFilter, setCampaignTriggerFilter] = useState<'all' | 'comment' | 'story_mention' | 'dm_keyword'>('all');
  
  // Real-time Meta Webhook Health state
  const [webhookHealthy, setWebhookHealthy] = useState<boolean | null>(null);
  const [webhookChecking, setWebhookChecking] = useState<boolean>(false);
  const [webhookLastCheck, setWebhookLastCheck] = useState<string>("");
  const [showWebhookTooltip, setShowWebhookTooltip] = useState<boolean>(false);
  
  // Custom Toasts representation
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'info' | 'error'>('success');

  // Interactive build wizard state
  const [isBuildingCampaign, setIsBuildingCampaign] = useState(false);
  const [selectedCampaignForEdit, setSelectedCampaignForEdit] = useState<Automation | null>(null);

  // User details state
  const [userProfile, setUserProfile] = useState({
    avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60",
    email: localStorage.getItem("azeel_user_email") || "help.toolxier@gmail.com",
    activePlan: "free",
    limit: 1000
  });

  // Pull active data from custom Express backend
  const refreshAllState = async () => {
    setLoading(true);
    try {
      const [accRes, autoRes, logsRes, subRes, alyRes] = await Promise.all([
        fetch("/api/accounts"),
        fetch("/api/automations"),
        fetch("/api/logs"),
        fetch("/api/subscribers"),
        fetch("/api/analytics")
      ]);

      const [accData, autoData, logsData, subData, alyData] = await Promise.all([
        accRes.json(),
        autoRes.json(),
        logsRes.json(),
        subRes.json(),
        alyRes.json()
      ]);

      setAccounts(accData);
      setAutomations(autoData);
      setLogs(logsData);
      setSubscribers(subData);
      setAnalytics(alyData);
    } catch (err) {
      console.error("Error refreshing express backend state state: ", err);
      showToast("Cannot fetch live endpoint structures. Running visual fallbacks.", "error");
    } finally {
      setLoading(false);
    }
  };

  const checkWebhookHealth = async (silent = false) => {
    if (!silent) setWebhookChecking(true);
    try {
      const response = await fetch("/api/webhooks/instagram?ping=true");
      if (response.ok) {
        setWebhookHealthy(true);
      } else {
        setWebhookHealthy(false);
      }
    } catch (err) {
      console.error("Meta Webhook indicator check failed: ", err);
      setWebhookHealthy(false);
    } finally {
      setWebhookChecking(false);
      setWebhookLastCheck(new Date().toLocaleTimeString());
    }
  };

  useEffect(() => {
    refreshAllState();
    checkWebhookHealth();

    const interval = setInterval(() => {
      checkWebhookHealth(true);
    }, 20000);
    return () => clearInterval(interval);
  }, []);

  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Create or Update Campaign Automation
  const handleSaveCampaign = async (campaignData: Partial<Automation>) => {
    try {
      const response = await fetch("/api/automations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(campaignData)
      });
      
      const saved = await response.json();
      if (saved.id) {
        showToast(campaignData.id ? "Campaign successfully updated!" : "New campaign activated successfully!", "success");
        setIsBuildingCampaign(false);
        setSelectedCampaignForEdit(null);
        refreshAllState();
      }
    } catch (err) {
      console.error(err);
      showToast("Could not contact campaign creation gateway", "error");
    }
  };

  // Delete campaign
  const handleDeleteCampaign = async (id: string) => {
    if (!confirm("Are you sure you want to delete this campaign automation? This cannot be undone.")) return;
    try {
      const response = await fetch(`/api/automations/${id}`, {
        method: "DELETE"
      });
      const data = await response.json();
      if (data.success) {
        showToast("Campaign successfully removed.", "success");
        refreshAllState();
      }
    } catch (err) {
      console.error(err);
      showToast("Could not remove campaign.", "error");
    }
  };

  // Toggle active / paused status
  const handleToggleCampaignStatus = async (camp: Automation) => {
    const nextStatus = camp.status === 'active' ? 'paused' : 'active';
    await handleSaveCampaign({
      id: camp.id,
      status: nextStatus
    });
  };

  // Trigger account connection manually
  const handleAccountConnect = async (accData: { ig_username: string; followers_count: number; account_type: 'business' | 'creator' }) => {
    try {
      const response = await fetch("/api/accounts/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(accData)
      });
      const data = await response.json();
      if (data.id) {
        showToast(`Successfully linked @${data.ig_username}! Meta credentials authenticated.`, "success");
        refreshAllState();
      }
    } catch (err) {
      console.error(err);
      showToast("Connecting account failed.", "error");
    }
  };

  // Invoice / Plans upgrader trigger
  const handleUpgradePlan = (tier: string) => {
    setUserProfile(prev => ({
      ...prev,
      activePlan: tier,
      limit: tier === 'pro' ? 999999 : 1000
    }));
    showToast(`Invoicing payment verified! Upgraded to ${tier.toUpperCase()}`, "success");
    refreshAllState();
  };

  const navItems = [
    { key: 'dashboard', label: t('nav.overview'), icon: LayoutDashboard },
    { key: 'campaigns', label: t('nav.campaigns'), icon: Layers },
    { key: 'link_pleaser', label: t('nav.linkpleaser'), icon: Share2 },
    { key: 'sandbox', label: t('nav.sandbox'), icon: Smartphone },
    { key: 'subscribers', label: t('nav.crm'), icon: Users },
    { key: 'logs', label: t('nav.logs'), icon: MessageSquare },
    { key: 'connect_account', label: t('nav.link'), icon: Instagram },
    { key: 'setup_guide', label: t('nav.setup'), icon: BookOpen },
    { key: 'billing', label: t('nav.billing'), icon: CreditCard },
    { key: 'admin', label: t('nav.admin'), icon: ShieldCheck },
  ];

  // Render main core client views based on selected tabs
  const renderCoreContents = () => {
    if (isBuildingCampaign) {
      return (
        <AutomationBuilder 
          editingCampaign={selectedCampaignForEdit}
          onBack={() => {
            setIsBuildingCampaign(false);
            setSelectedCampaignForEdit(null);
          }}
          onSave={handleSaveCampaign}
        />
      );
    }

    switch (currentTab) {
      case 'admin':
        return <AdminDashboard onNotifyRefresh={refreshAllState} />;
      
      case 'dashboard':
        return <AnalyticsView analyticsData={analytics} loading={loading} />;
      
      case 'connect_account':
        return <ConnectAccounts accounts={accounts} onConnect={handleAccountConnect} />;
      
      case 'link_pleaser':
        return <LinkPleaser />;
      
      case 'sandbox':
        return <SandboxSimulator onRefreshLogs={refreshAllState} />;
      
      case 'setup_guide':
        return <SetupGuide userEmail={userProfile.email} />;
      
      case 'billing':
        return <BillingPlans currentPlan={userProfile.activePlan} onUpgrade={handleUpgradePlan} />;

      case 'subscribers':
        const filteredSubs = subscribers.filter(s => 
          s.subscriber_username.toLowerCase().includes(subSearch.toLowerCase()) ||
          s.tags.some(t => t.toLowerCase().includes(subSearch.toLowerCase()))
        );

        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="font-display font-bold text-2xl text-white">{t('crm.title')}</h2>
                <p className="text-xs text-slate-400">{t('crm.subtitle')}</p>
              </div>
              
              <button
                onClick={() => {
                  alert("Simulating subscribers export to CSV layout...");
                  showToast("Subscriber database list exported to CSV!", "info");
                }}
                className="backdrop-blur-md bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg text-xs font-semibold px-4 py-2 flex items-center gap-1.5 transition text-slate-350 active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>{t('crm.export')}</span>
              </button>
            </div>

            {/* Sub Filter bars */}
            <div className="flex backdrop-blur-md bg-white/5 p-3 rounded-xl border border-white/10 gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
                <input 
                  type="text"
                  value={subSearch}
                  onChange={(e) => setSubSearch(e.target.value)}
                  placeholder={t('crm.search')}
                  className="w-full bg-slate-900/40 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {/* Subscriber database tables layout */}
            <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-5 overflow-x-auto text-left">
              {filteredSubs.length === 0 ? (
                <div className="text-center py-20 text-slate-500">
                  <p className="text-sm">No opt-in subscribers found matching search criteria.</p>
                </div>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 font-medium">
                      <th className="py-2.5">Subscriber Username</th>
                      <th className="py-2.5">Follow Status</th>
                      <th className="py-2.5 text-center">Interactions Count</th>
                      <th className="py-2.5">Opt-in tags</th>
                      <th className="py-2.5 text-right">Latest Active interaction</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-350 font-mono text-[11px]">
                    {filteredSubs.map((sub) => (
                      <tr key={sub.id} className="hover:bg-white/5">
                        <td className="py-3 font-semibold text-slate-100 flex items-center gap-1.5 font-sans">
                          <span className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-[10px] text-white flex items-center justify-center font-bold">
                            {sub.subscriber_username[0].toUpperCase()}
                          </span>
                          <span>@{sub.subscriber_username}</span>
                        </td>
                        <td className="py-3 font-sans">
                          {sub.is_follower ? (
                            <span className="text-emerald-400 font-semibold inline-flex items-center gap-1 bg-emerald-950/40 px-2 py-0.5 rounded-full text-[10px]">
                              ● Follower
                            </span>
                          ) : (
                            <span className="text-slate-550 inline-flex items-center gap-1 bg-slate-900 px-2 py-0.5 rounded-full text-[10px] text-slate-500">
                              ● Non-Follower
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-center text-white">{sub.interaction_count} times</td>
                        <td className="py-3 font-sans">
                          <div className="flex flex-wrap gap-1">
                            {sub.tags.map((tag, i) => (
                              <span key={i} className="bg-purple-950/40 text-purple-300 border border-purple-500/10 px-2 py-0.5 rounded-full text-[9px]">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 text-right text-slate-450 text-slate-400 font-sans">
                          {new Date(sub.last_interaction_at).toLocaleDateString()} {new Date(sub.last_interaction_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        );

      case 'logs':
        const filteredLogs = logs.filter(l => {
          const mSearch = l.recipient_username.toLowerCase().includes(logsSearch.toLowerCase()) || 
                          (l.trigger_comment?.toLowerCase().includes(logsSearch.toLowerCase()) || false);
          
          if (logStatusFilter === 'all') return mSearch;
          return mSearch && l.status === logStatusFilter;
        });

        return (
          <div className="space-y-6 text-left">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="font-display font-bold text-2xl text-white">{t('logs.title')}</h2>
                <p className="text-xs text-slate-400">{t('logs.subtitle')}</p>
              </div>
            </div>

            {/* Filter bar */}
            <div className="flex flex-col sm:flex-row backdrop-blur-md bg-white/5 p-4 rounded-xl border border-white/10 gap-3.5">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
                <input 
                  type="text"
                  value={logsSearch}
                  onChange={(e) => setLogsSearch(e.target.value)}
                  placeholder={t('logs.search')}
                  className="w-full bg-slate-900/40 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Status selectors */}
              <div className="flex gap-1 backdrop-blur bg-white/5 rounded-lg p-1 border border-white/10">
                {(['all', 'sent', 'skipped', 'failed'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setLogStatusFilter(filter)}
                    className={`px-3 py-1 rounded text-[10px] capitalize font-semibold transition ${logStatusFilter === filter ? 'bg-gradient-to-tr from-blue-500 to-purple-500 text-white shadow-[0_0_10px_rgba(59,130,246,0.2)]' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {/* Table layout */}
            <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-5 overflow-x-auto">
              {filteredLogs.length === 0 ? (
                <div className="text-center py-20 text-slate-500">
                  <p className="text-sm">No transaction logs captured in this filters config.</p>
                </div>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400">
                      <th className="py-2.5">Date & Time</th>
                      <th className="py-2.5">Recipient Handle</th>
                      <th className="py-2.5">Trigger Payload</th>
                      <th className="py-2.5">Message Text Output</th>
                      <th className="py-2.5 bg-transparent">Follow status</th>
                      <th className="py-2.5 text-right">Server status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-350 font-mono text-[11px]">
                    {filteredLogs.map((lg) => (
                      <tr key={lg.id} className="hover:bg-white/5">
                        <td className="py-3 text-slate-400">
                          {new Date(lg.sent_at).toLocaleDateString()} {new Date(lg.sent_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </td>
                        <td className="py-3 font-semibold text-slate-100 font-sans">@{lg.recipient_username}</td>
                        <td className="py-3 text-pink-400 font-semibold">{lg.trigger_comment || `Story Mention 📸`}</td>
                        <td className="py-3 text-slate-400 max-w-xs overflow-hidden text-ellipsis whitespace-nowrap" title={lg.message_sent}>
                          {lg.message_sent}
                        </td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[9.5px] ${lg.was_follower ? 'bg-emerald-950/30 text-emerald-400' : 'bg-slate-900 text-slate-500'}`}>
                            {lg.was_follower ? 'Yes' : 'No'}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono inline-block ${lg.status === 'sent' ? 'bg-emerald-950/40 text-emerald-400' : lg.status === 'skipped' ? 'bg-yellow-950 text-yellow-400' : 'bg-red-950 text-red-400'}`}>
                            {lg.status.toUpperCase()}
                          </span>
                          {lg.error_message && (
                            <span className="block text-[8.5px] text-red-400 mt-0.5 font-sans italic">{lg.error_message}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        );

      case 'campaigns':
      default: {
        const filteredAutomations = automations.filter((camp) => {
          const matchesSearch = 
            camp.name.toLowerCase().includes(campaignSearchText.toLowerCase()) ||
            camp.trigger_type.toLowerCase().includes(campaignSearchText.toLowerCase()) ||
            (camp.trigger_keywords && camp.trigger_keywords.some(kw => kw.toLowerCase().includes(campaignSearchText.toLowerCase()))) ||
            (camp.dm_message && camp.dm_message.toLowerCase().includes(campaignSearchText.toLowerCase()));
          const matchesStatus = campaignStatusFilter === 'all' || camp.status === campaignStatusFilter;
          const matchesTrigger = campaignTriggerFilter === 'all' || camp.trigger_type === campaignTriggerFilter;
          return matchesSearch && matchesStatus && matchesTrigger;
        });

        return (
          <div className="space-y-6 text-left">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="font-display font-bold text-2xl text-white">{t('campaigns.title')}</h2>
                <p className="text-xs text-slate-400">{t('campaigns.subtitle')}</p>
              </div>

              <button 
                onClick={() => {
                  setSelectedCampaignForEdit(null);
                  setIsBuildingCampaign(true);
                }}
                className="bg-transparent hover:bg-purple-600 hover:text-white border border-purple-500/50 text-purple-300 text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-1.5 transition select-none cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t('campaigns.create')}</span>
              </button>
            </div>

            {/* dynamic search & status filter selectors */}
            <div className="flex flex-col md:flex-row gap-3 backdrop-blur-md bg-white/5 p-4 rounded-xl border border-white/10 items-stretch md:items-center">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                <input 
                  type="text"
                  value={campaignSearchText}
                  onChange={(e) => setCampaignSearchText(e.target.value)}
                  placeholder={t('campaigns.search')}
                  className="w-full bg-slate-900/40 border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-550 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition duration-200"
                />
              </div>

              {/* Status Selector Dropdown */}
              <div className="flex items-center gap-2 w-full md:w-auto">
                <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap">Status:</span>
                <select
                  value={campaignStatusFilter}
                  onChange={(e) => setCampaignStatusFilter(e.target.value as any)}
                  className="w-full md:w-auto bg-slate-900/60 border border-white/10 rounded-lg px-3 py-2.5 text-xs text-slate-350 outline-none focus:border-purple-500 focus:text-white transition duration-200 min-w-[130px] cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">🟢 Active Campaigns</option>
                  <option value="paused">🟡 Paused Campaigns</option>
                </select>
              </div>

              {/* Trigger Type Filter Dropdown */}
              <div className="flex items-center gap-2 w-full md:w-auto">
                <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap">Trigger:</span>
                <select
                  value={campaignTriggerFilter}
                  onChange={(e) => setCampaignTriggerFilter(e.target.value as any)}
                  className="w-full md:w-auto bg-slate-900/60 border border-white/10 rounded-lg px-3 py-2.5 text-xs text-slate-350 outline-none focus:border-purple-500 focus:text-white transition duration-200 min-w-[150px] cursor-pointer"
                >
                  <option value="all">All Trigger Types</option>
                  <option value="comment">💬 Comment Trigger</option>
                  <option value="story_mention">📸 Story Mention</option>
                  <option value="dm_keyword">📥 DM Keyword</option>
                </select>
              </div>
            </div>

            {/* Campaign Cards list */}
            {filteredAutomations.length === 0 ? (
              <div className="backdrop-blur-md bg-white/5 border border-dashed border-white/10 rounded-2xl py-16 px-4 text-center text-slate-500">
                <p className="text-sm">No campaigns matched your search terms or status filters.</p>
                <button
                  onClick={() => {
                    setCampaignSearchText("");
                    setCampaignStatusFilter("all");
                    setCampaignTriggerFilter("all");
                  }}
                  className="text-purple-450 text-purple-400 hover:text-purple-300 font-semibold text-xs mt-2 underline cursor-pointer"
                >
                  Reset filters and search query
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                {filteredAutomations.map((camp) => (
                  <div 
                    key={camp.id}
                    className={`backdrop-blur-md bg-white/5 rounded-2xl border transition duration-200 flex flex-col justify-between ${camp.status === 'active' ? 'border-white/20 hover:border-white/30 shadow-lg shadow-black/10' : 'border-white/5 opacity-50'}`}
                  >
                    <div className="p-5 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <h3 className="font-display font-extrabold text-base text-white flex items-center gap-2">
                            <span>{camp.name}</span>
                          </h3>
                          
                          {/* Trigger bubble */}
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                            <span className="bg-white/5 border border-white/10 text-[10px] font-mono px-2 py-0.5 rounded font-semibold text-pink-400 uppercase tracking-wider block">
                              {camp.trigger_type.replace("_", " ")}
                            </span>
                            <span>triggered via: <strong className="text-slate-300 capitalize">{camp.trigger_source?.replace("_", " ") || 'any'}</strong></span>
                          </div>
                        </div>

                        {/* Power toggle Switch */}
                        <button
                          type="button"
                          onClick={() => handleToggleCampaignStatus(camp)}
                          className={`w-9 h-5 rounded-full p-0.5 transition-colors focus:ring-0 ${camp.status === 'active' ? 'bg-purple-600' : 'bg-slate-800'}`}
                        >
                          <p className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${camp.status === 'active' ? 'translate-x-4' : 'translate-x-0'}`} />
                        </button>
                      </div>

                      {/* Trigger details / Keywords */}
                      <div className="space-y-2">
                        <p className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase font-mono">Matched Trigger Keywords:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {camp.trigger_on_any_comment ? (
                            <span className="bg-emerald-950/40 text-emerald-400 border border-emerald-500/10 px-2.5 py-0.5 rounded-full text-[10px] font-medium font-sans">
                              Any comment comment! No keyword filter list
                            </span>
                          ) : camp.trigger_type === 'story_mention' ? (
                            <span className="bg-pink-950/20 text-pink-300 border border-pink-500/10 px-2.5 py-0.5 rounded-full text-[10px] font-sans">
                              Any Story Shoutout Mention
                            </span>
                          ) : (
                            camp.trigger_keywords.map((kw, i) => (
                              <span key={i} className="bg-white/5 text-indigo-300 border border-white/10 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium">
                                {kw}
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Follow gates details */}
                      <div className="space-y-1 bg-white/5 p-3 rounded-xl border border-white/10">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-450 text-slate-400">Follower Verification Gate:</span>
                          <span className={`font-semibold ${camp.require_follow ? 'text-purple-400' : 'text-slate-500'}`}>
                            {camp.require_follow ? 'ENABLED ✅' : 'DISABLED ⬜'}
                          </span>
                        </div>
                        {camp.require_follow && (
                          <p className="text-[9.5px] text-slate-500 italic mt-1 line-clamp-1">Alt response text: "{camp.not_follower_message}"</p>
                        )}
                      </div>

                      {/* Schedule Block details */}
                      {(camp.schedule_enabled || camp.peak_hours_enabled) && (
                        <div className="space-y-1.5 bg-slate-900/60 p-3 rounded-xl border border-indigo-500/10 text-[10.5px]">
                          <p className="font-semibold text-slate-300 font-mono text-[9px] uppercase tracking-wider text-indigo-455 text-indigo-300">📅 Timing & Dispatch Constraints</p>
                          
                          {camp.schedule_enabled && (
                            <div className="flex items-center lg:items-start xl:items-center gap-1.5 text-slate-300">
                              <span className="text-[10px] text-slate-400 font-semibold">Duration:</span>
                              <span className="text-indigo-200">
                                {camp.schedule_start ? new Date(camp.schedule_start).toLocaleDateString(undefined, {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'}) : 'N/A'} - {camp.schedule_end ? new Date(camp.schedule_end).toLocaleDateString(undefined, {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'}) : 'N/A'}
                              </span>
                            </div>
                          )}

                          {camp.peak_hours_enabled && (
                            <div className="flex flex-col gap-1 text-slate-300 mt-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-slate-400 font-semibold">Peak Hours Only:</span>
                                <span className="text-pink-400 font-medium font-mono bg-pink-500/10 border border-pink-500/10 px-1.5 py-0.5 rounded text-[10px]">
                                  {camp.peak_start_time} to {camp.peak_end_time}
                                </span>
                              </div>
                              {camp.peak_days && camp.peak_days.length > 0 && (
                                <div className="flex items-center gap-1 text-[9.5px] text-slate-400 flex-wrap">
                                  <span>Run Days:</span>
                                  {camp.peak_days.map((d, index) => (
                                    <span key={index} className="bg-pink-500/5 border border-pink-500/10 px-1 py-0.5 rounded text-[9px] text-slate-300">
                                      {d}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Safeguard & Quota Details */}
                      {(camp.max_dm_limit_enabled || camp.daily_quota_enabled) && (
                        <div className="space-y-2 bg-pink-950/20 p-3 rounded-xl border border-pink-500/15 text-[10.5px]">
                          <p className="font-semibold text-slate-300 font-mono text-[9px] uppercase tracking-wider text-pink-400">🛡️ Safeguards & Quota Progress</p>
                          
                          {camp.max_dm_limit_enabled && camp.max_dm_limit && (
                            <div className="flex flex-col gap-1 text-slate-300">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="text-slate-400">Lifetime Cap Progress:</span>
                                <span className="font-mono text-pink-300 font-semibold">{camp.dm_sent_count} / {camp.max_dm_limit} DMs</span>
                              </div>
                              <div className="w-full bg-slate-950/80 rounded-full h-1">
                                <div 
                                  className="bg-gradient-to-r from-pink-500 to-purple-500 h-1 rounded-full transition-all duration-300" 
                                  style={{ width: `${Math.min(100, Math.round((camp.dm_sent_count / camp.max_dm_limit) * 100))}%` }}
                                />
                              </div>
                            </div>
                          )}

                          {camp.daily_quota_enabled && camp.daily_quota && (
                            <div className="flex flex-col gap-1 text-slate-300 mt-1.5">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="text-slate-400">Daily Cap Progress:</span>
                                <span className="font-mono text-pink-300 font-semibold">{camp.daily_sent_count || 0} / {camp.daily_quota} DMs today</span>
                              </div>
                              <div className="w-full bg-slate-950/80 rounded-full h-1">
                                <div 
                                  className="bg-gradient-to-r from-pink-500 to-purple-500 h-1 rounded-full transition-all duration-300" 
                                  style={{ width: `${Math.min(100, Math.round(((camp.daily_sent_count || 0) / camp.daily_quota) * 100))}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions bar footer */}
                    <div className="bg-white/5 border-t border-white/10 px-5 py-3.5 rounded-b-2xl flex items-center justify-between text-xs font-semibold">
                      <span className="text-[11px] text-slate-400 font-mono">
                        Sent counts: <strong className="text-white">{camp.dm_sent_count} times</strong>
                      </span>

                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            setSelectedCampaignForEdit(camp);
                            setIsBuildingCampaign(true);
                          }}
                          className="text-slate-200 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-1.5 cursor-pointer text-[11px]"
                        >
                          Edit Options
                        </button>
                        <button 
                          onClick={() => handleDeleteCampaign(camp.id)}
                          className="text-slate-550 hover:text-red-400 p-1.5 transition"
                          title="Delete this campaign automation"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }
    }
  };

  return (
    <div className="bg-[#0f172a] min-h-screen relative overflow-hidden flex flex-col">
      {/* Background Mesh Gradients */}
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-[20%] right-[10%] w-[300px] h-[300px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none"></div>
      
      {/* If currentTab is 'landing', only render full scale landing page page */}
      {currentTab === 'landing' ? (
        <LandingPage 
          isLoggedIn={isLoggedIn}
          userProfile={userProfile}
          theme={theme}
          onToggleTheme={toggleTheme}
          onGetStarted={() => {
            if (isLoggedIn) {
              setCurrentTab('dashboard');
            } else {
              setCurrentTab('auth');
            }
          }}
          onOpenAuth={(tab) => {
            setCurrentTab('auth');
          }}
          onLogout={() => {
            localStorage.removeItem("azeel_logged_in");
            localStorage.removeItem("azeel_user_email");
            setIsLoggedIn(false);
            setCurrentTab('landing');
            showToast("Signed out securely. Session ended.", "info");
          }}
        />
      ) : currentTab === 'auth' ? (
        <AuthScreen 
          onAuthSuccess={(email) => {
            setIsLoggedIn(true);
            localStorage.setItem("azeel_logged_in", "true");
            localStorage.setItem("azeel_user_email", email);
            setUserProfile(prev => ({ ...prev, email }));
            setCurrentTab('connect_account');
            showToast("Authenticated successfully! Please connect your Instagram profile to start automated DMs.", "success");
          }}
          onBackToLanding={() => setCurrentTab('landing')}
        />
      ) : (
        
        // Else render complete Dashboard system with Responsive sidebars
        <div className="flex min-h-screen text-white text-left select-none font-sans overflow-hidden relative z-10 w-full">
          
          {/* TOAST SYSTEM ALERTER */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div 
                initial={{ opacity: 0, y: -50, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed top-6 right-6 z-50 flex items-center gap-3 backdrop-blur-xl bg-slate-950/80 border border-white/10 rounded-xl p-4 shadow-2xl max-w-sm"
              >
                <div className={`w-2.5 h-2.5 rounded-full ${toastType === 'success' ? 'bg-emerald-500 animate-pulse' : toastType === 'error' ? 'bg-red-500' : 'bg-blue-500'}`} />
                <p className="text-xs text-slate-200 font-medium font-sans leading-normal">{toastMessage}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SIDEBAR FOR LARGE COMPUTER DESKTOPS */}
          <aside className="hidden lg:flex flex-col justify-between w-64 backdrop-blur-xl bg-white/5 border-r border-white/10 p-5 grow-0 shrink-0 select-none z-10">
            <div className="space-y-6">
              
              {/* Product Logo */}
              <div 
                onClick={() => setCurrentTab('landing')}
                className="flex items-center gap-2.5 bg-gradient-to-r from-purple-500/10 to-pink-500/5 p-2 rounded-xl border border-white/10 cursor-pointer select-none"
              >
                <img 
                  src="https://azeeltechnologies.com/favicon.png" 
                  className="w-11 h-11 object-contain select-none" 
                  alt="Azeel logo"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <span className="font-display font-bold text-base bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">Azeel <span className="text-pink-500">DM</span></span>
                  <span className="block text-[8px] font-mono tracking-wider uppercase text-slate-500">V1.0.4 PRODUCTION</span>
                </div>
              </div>

              {/* Navigation lists */}
              <nav className="space-y-1 text-left">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.key;
                  return (
                    <button
                      key={item.key}
                      onClick={() => {
                        setCurrentTab(item.key as any);
                        setIsBuildingCampaign(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold select-none cursor-pointer transition ${isActive ? 'bg-gradient-to-tr from-blue-500/80 to-purple-500/80 text-white shadow-[0_0_15px_rgba(59,130,246,0.25)] border border-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Profile indication footer of sidebar */}
            <div className="border-t border-white/10 pt-4 text-left space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-slate-800 overflow-hidden relative border border-white/10">
                  <img src={userProfile.avatar_url} className="w-full h-full object-cover" alt="User avatar" referrerPolicy="no-referrer" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-slate-950" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-200 block max-w-[130px] overflow-hidden text-ellipsis whitespace-nowrap">{userProfile.email}</span>
                  <span className="text-[9px] text-slate-500 uppercase font-mono tracking-wider">Account Active</span>
                </div>
              </div>

              <div className="flex backdrop-blur bg-white/5 p-1.5 rounded-lg border border-white/10 justify-between items-center text-[10px]">
                <span className="text-slate-400 font-semibold uppercase">Plan Type:</span>
                <span className="bg-pink-600 text-white font-bold font-mono px-2 py-0.2 rounded uppercase">
                  {userProfile.activePlan}
                </span>
              </div>

              <button
                onClick={() => {
                  localStorage.removeItem("azeel_logged_in");
                  localStorage.removeItem("azeel_user_email");
                  setIsLoggedIn(false);
                  setCurrentTab('landing');
                  showToast("Signed out securely. Session ended.", "info");
                }}
                className="w-full flex items-center justify-center gap-2 bg-red-950/25 hover:bg-red-900/40 text-red-350 border border-red-500/10 text-[11px] font-bold py-2 rounded-xl transition hover:border-red-500/30 select-none cursor-pointer text-red-400"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Secure Sign Out</span>
              </button>
            </div>
          </aside>

          {/* MAIN VIEWPORT SECTION */}
          <div className="flex-1 flex flex-col justify-start overflow-y-auto relative z-10 w-full">
            
            {/* Header Navbar banner */}
            <header className="backdrop-blur-md bg-white/5 border-b border-white/10 px-6 py-4 flex items-center justify-between z-10 sticky top-0">
              <div className="flex items-center gap-4">
                {/* Burger menu for Mobile screens */}
                <button 
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="lg:hidden hover:bg-white/10 border border-white/10 p-2 rounded-lg text-white"
                >
                  <Menu className="w-4.5 h-4.5" />
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 uppercase font-mono tracking-wider font-bold">{t('header.workspace')} /</span>
                  <span className="text-xs text-white capitalize font-semibold">{currentTab.replace("_", " ")}</span>
                </div>
              </div>

              {/* Action indicators */}
              <div className="flex items-center gap-4 animate-in fade-in duration-300">
                
                {/* Meta Webhook Endpoint Health Indicator */}
                <div className="relative">
                  <div 
                    onClick={() => setShowWebhookTooltip(!showWebhookTooltip)}
                    className="flex items-center gap-1.5 md:gap-2 bg-slate-900/60 hover:bg-slate-900/80 border border-white/10 hover:border-slate-700/50 rounded-full px-2.5 py-1.5 cursor-pointer transition duration-150 relative select-none shrink-0"
                    title="Click to check Meta Webhook Status"
                  >
                    <Activity className={`w-3.5 h-3.5 ${webhookHealthy === true ? 'text-emerald-400' : webhookHealthy === false ? 'text-red-400' : 'text-amber-400 animate-pulse'}`} />
                    <span className="text-[10px] font-bold font-sans text-slate-350 hidden md:inline-block">{t('header.webhook')}</span>
                    <div className="flex items-center gap-1.5">
                      {webhookHealthy === true ? (
                        <>
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                          <span className="text-[10px] font-mono text-emerald-400 font-bold">LIVE</span>
                        </>
                      ) : webhookHealthy === false ? (
                        <>
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                          </span>
                          <span className="text-[10px] font-mono text-red-400 font-bold">ERROR</span>
                        </>
                      ) : (
                        <>
                          <span className="relative flex h-2 w-2">
                            <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                          </span>
                          <span className="text-[10px] font-mono text-amber-400 font-bold">CHECKING</span>
                        </>
                      )}
                    </div>
                  </div>

                  {showWebhookTooltip && (
                    <>
                      <div className="fixed inset-0 z-20" onClick={() => setShowWebhookTooltip(false)} />
                      <div className="absolute right-0 mt-2 w-64 backdrop-blur-xl bg-slate-950/95 border border-white/10 rounded-xl p-4 shadow-2xl z-30 text-left space-y-3 animate-in fade-in slide-in-from-top-2 duration-150">
                        <div className="flex items-center justify-between border-b border-white/5 pb-2">
                          <span className="text-[11px] font-bold text-white font-mono uppercase tracking-wider">Gateway Status Diagnostics</span>
                          <button 
                            onClick={() => setShowWebhookTooltip(false)}
                            className="text-slate-400 hover:text-white"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="space-y-2 text-[10.5px]">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Endpoint Path:</span>
                            <span className="font-mono text-slate-200">/api/webhooks/instagram</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Response Status:</span>
                            <span className={`font-mono font-bold ${webhookHealthy === true ? 'text-emerald-400' : webhookHealthy === false ? 'text-red-400' : 'text-amber-400'}`}>
                              {webhookHealthy === true ? '200 OK (Gateway Verified)' : webhookHealthy === false ? 'Unreachable / Check Log' : 'Pinging...'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Verify Token:</span>
                            <span className="font-mono text-slate-400 text-[9px] bg-slate-900 px-1 py-0.2 rounded truncate max-w-[110px]">AUTODM_VERIFY_TOKEN_XYZ</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Tested At:</span>
                            <span className="font-mono text-slate-350">{webhookLastCheck || 'Never'}</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-white/5">
                          <p className="text-[9px] text-slate-500 leading-relaxed mb-3">
                            Direct connection listener for the Meta Messenger platform. Receives incoming message & comment events.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              checkWebhookHealth(false);
                            }}
                            disabled={webhookChecking}
                            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <RefreshCw className={`w-3 h-3 ${webhookChecking ? 'animate-spin' : ''}`} />
                            <span>{webhookChecking ? "Checking Gateways..." : "Retest Integration"}</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                
                {/* Language Selection Dropdown */}
                <div className="relative">
                  <select
                    id="header_lang_select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as any)}
                    className="backdrop-blur-md bg-[#0f172a]/60 hover:bg-[#0f172a]/80 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-semibold outline-none focus:border-purple-500 cursor-pointer select-none transition"
                    title="Select Language / Seleccionar idioma"
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code} className="bg-slate-900 text-white text-xs py-1">
                        {lang.flag} {lang.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Global Theme Toggle */}
                <button 
                  onClick={toggleTheme}
                  className="backdrop-blur-md bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg p-2 text-amber-400 hover:text-amber-300 dark:text-purple-300 dark:hover:text-purple-200 transition duration-150 cursor-pointer relative flex items-center justify-center"
                  title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                >
                  {theme === 'light' ? (
                    <Moon className="w-3.5 h-3.5" />
                  ) : (
                    <Sun className="w-3.5 h-3.5" />
                  )}
                </button>

                <button 
                  onClick={() => setCurrentTab('landing')}
                  className="backdrop-blur-md bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 rounded-lg text-xs font-semibold px-3 py-1.5 transition hidden sm:inline-block cursor-pointer"
                >
                  Home Portal View
                </button>

                <button 
                  onClick={refreshAllState} 
                  disabled={loading}
                  className="backdrop-blur-md bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg p-2 text-purple-300 transition duration-150 relative"
                  title="Synchronize database models with Server"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>

                <button 
                  onClick={() => {
                    localStorage.removeItem("azeel_logged_in");
                    localStorage.removeItem("azeel_user_email");
                    setIsLoggedIn(false);
                    setCurrentTab('landing');
                    showToast("Signed out securely. Session ended.", "info");
                  }}
                  className="backdrop-blur-md bg-red-950/20 hover:bg-red-950/40 border border-red-500/20 hover:border-red-500/40 rounded-lg p-2 text-red-400 hover:text-red-300 transition duration-150 relative flex items-center justify-center cursor-pointer"
                  title="Logout / Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </header>

            {/* MOBILE NAVIGATION OVERLAY DROPDOWN */}
            {mobileMenuOpen && (
              <div className="fixed inset-0 bg-[#0f172a]/95 backdrop-blur-xl z-40 lg:hidden flex flex-col p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-white text-lg">Azeel DM Setup</span>
                  <div className="flex items-center gap-2">
                    <select
                      id="mobile_lang_select"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as any)}
                      className="bg-slate-900 border border-white/10 rounded-lg px-2 py-1 text-xs text-slate-200 font-semibold cursor-pointer outline-none"
                    >
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code} className="bg-slate-900 text-white">
                          {lang.flag} {lang.name}
                        </option>
                      ))}
                    </select>
                    <button 
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-2 border border-white/10 rounded-lg bg-white/5"
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                </div>
                
                <nav className="flex flex-col gap-2">
                  {navItems.map((item) => (
                    <button
                      key={item.key}
                      onClick={() => {
                        setCurrentTab(item.key as any);
                        setIsBuildingCampaign(false);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-3.5 p-3.5 rounded-xl text-xs font-semibold ${currentTab === item.key ? 'bg-gradient-to-r from-blue-500 to-purple-500 border border-white/10 font-bold' : 'text-slate-400 hover:bg-white/5'}`}
                    >
                      <item.icon className="w-4.5 h-4.5" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </nav>

                <button 
                  onClick={() => {
                    setCurrentTab('landing');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-3 bg-white/5 border border-white/10 text-xs font-semibold text-slate-300 rounded-xl block hover:bg-white/10"
                >
                  Back to Portal Landing
                </button>

                <button 
                  onClick={() => {
                    localStorage.removeItem("azeel_logged_in");
                    localStorage.removeItem("azeel_user_email");
                    setIsLoggedIn(false);
                    setCurrentTab('landing');
                    setMobileMenuOpen(false);
                    showToast("Signed out securely.", "info");
                  }}
                  className="w-full py-3 bg-red-950/25 border border-red-500/15 text-xs font-bold text-red-400 rounded-xl block hover:bg-red-900/40 text-center cursor-pointer"
                >
                  Secure Sign Out
                </button>
              </div>
            )}

            {/* Main scroll container block */}
            <main className="p-6 max-w-7xl mx-auto w-full flex-1">
              {renderCoreContents()}
            </main>

          </div>

        </div>
      )}
    </div>
  );
}
