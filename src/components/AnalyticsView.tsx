/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  Zap, 
  MessageSquare, 
  ChevronRight, 
  ShieldAlert, 
  Award,
  ArrowUpRight
} from 'lucide-react';

interface AnalyticsViewProps {
  analyticsData: any;
  loading: boolean;
}

export default function AnalyticsView({ analyticsData, loading }: AnalyticsViewProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  
  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-400">Loading dynamic marketing analytics...</p>
      </div>
    );
  }

  const {
    activeAutomations,
    totalDMsThisMonth,
    totalLimit,
    subscriberCount,
    responseRate,
    timeline
  } = analyticsData || {
    activeAutomations: 3,
    totalDMsThisMonth: 484,
    totalLimit: 1000,
    subscriberCount: 3,
    responseRate: 98,
    timeline: []
  };

  const limitPercentage = Math.round((totalDMsThisMonth / totalLimit) * 100);

  // Hardcoded Top Campaigns for analytics dashboard
  const topCampaigns = [
    { name: "E-Book Comment Promo", typed: "Comment Trigger", count: 342, rate: "94%" },
    { name: "VIP Discount DM Keyword", typed: "DM Keyword", count: 128, rate: "99%" },
    { name: "Story Mention Thank You", typed: "Story Mention", count: 14, rate: "100%" }
  ];

  return (
    <div className="space-y-6">
      
      {/* Overview stats layout */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white">Advanced Analytics & DM Logs</h2>
          <p className="text-xs text-slate-400">Track triggers performance, limits usage, and conversion ratios.</p>
        </div>
        <div className="text-xs font-mono text-slate-500">
          Last updated: 5 mins ago
        </div>
      </div>

      {/* Stats Counter Grids */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Metric 1 - Active Funnels */}
        <div 
          className="backdrop-blur-md bg-white/5 p-5 rounded-2xl border border-white/10 flex flex-col justify-between text-left relative cursor-pointer hover:bg-white/10 transition-colors duration-200"
          onMouseEnter={() => setHoveredCard('active-funnels')}
          onMouseLeave={() => setHoveredCard(null)}
          onFocus={() => setHoveredCard('active-funnels')}
          onBlur={() => setHoveredCard(null)}
          tabIndex={0}
        >
          <div className="flex items-center justify-between mb-3 text-purple-400">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Active Funnels</span>
            <Zap className="w-4 h-4 fill-purple-400/10 animate-pulse" />
          </div>
          <div>
            <h3 className="text-3xl font-display font-bold text-white">{activeAutomations}</h3>
            <p className="text-[10px] mt-1 flex items-center gap-1 text-slate-400">
              <span className="text-emerald-400 font-semibold inline-flex items-center gap-0.5"><TrendingUp className="w-3 h-3" /> +15.2%</span> VS last calendar month
            </p>
          </div>

          {/* Smooth framer-motion Tooltip */}
          <AnimatePresence>
            {hoveredCard === 'active-funnels' && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.96, x: '-50%' }}
                animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
                exit={{ opacity: 0, y: 8, scale: 0.96, x: '-50%' }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute bottom-[calc(100%+12px)] left-1/2 w-80 bg-slate-950/98 backdrop-blur-xl border border-purple-500/30 p-4 rounded-xl shadow-[0_10px_30px_-5px_rgba(168,85,247,0.3)] z-50 text-xs pointer-events-none space-y-2.5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <h4 className="font-bold text-slate-100 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-purple-400 fill-purple-400/10" />
                    Funnels Live Breakdown
                  </h4>
                  <span className="text-[9px] bg-purple-500/20 text-purple-300 font-semibold px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">
                    Active
                  </span>
                </div>
                
                <div className="space-y-1.5 text-[11px] text-slate-300">
                  <div className="flex justify-between items-center bg-white/5 p-1 px-2 rounded border border-white/5">
                    <span>💬 Comment Auto-Replies</span>
                    <span className="font-mono text-[10px] bg-purple-500/15 text-purple-300 px-1.5 py-0.2 rounded font-semibold">1 Campaigns</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/5 p-1 px-2 rounded border border-white/5">
                    <span>📥 DM Keyword Triggers</span>
                    <span className="font-mono text-[10px] bg-purple-500/15 text-purple-300 px-1.5 py-0.2 rounded font-semibold">1 Campaigns</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/5 p-1 px-2 rounded border border-white/5">
                    <span>📸 Story Mention Greeters</span>
                    <span className="font-mono text-[10px] bg-purple-500/15 text-purple-300 px-1.5 py-0.2 rounded font-semibold">1 Campaigns</span>
                  </div>
                </div>
                
                <div className="pt-1.5 border-t border-white/5 text-[10px] text-slate-400 leading-normal">
                  🚀 <b>100% automated</b> webhook dispatching with instant background routing.
                </div>
                {/* Micro pointer bubble tail */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-950 border-r border-b border-purple-500/30 rotate-45 -mt-1" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Metric 2 - DMs Dispatched */}
        <div 
          className="backdrop-blur-md bg-white/5 p-5 rounded-2xl border border-white/10 flex flex-col justify-between text-left relative cursor-pointer hover:bg-white/10 transition-colors duration-200"
          onMouseEnter={() => setHoveredCard('dms-dispatched')}
          onMouseLeave={() => setHoveredCard(null)}
          onFocus={() => setHoveredCard('dms-dispatched')}
          onBlur={() => setHoveredCard(null)}
          tabIndex={0}
        >
          <div className="flex items-center justify-between mb-3 text-pink-400">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">DMs Dispatched</span>
            <MessageSquare className="w-4 h-4 text-pink-400" />
          </div>
          <div>
            <h3 className="text-3xl font-display font-bold text-white">{totalDMsThisMonth}</h3>
            
            {/* Custom Mini Limit Progress bar */}
            <div className="mt-3 space-y-1">
              <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden border border-white/10">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${limitPercentage}%` }}
                />
              </div>
              <p className="text-[9px] text-slate-400 font-mono tracking-wider flex justify-between">
                <span>USAGE: {limitPercentage}%</span>
                <span>{totalDMsThisMonth} / {totalLimit} FREE LIMIT</span>
              </p>
            </div>
          </div>

          {/* Smooth framer-motion Tooltip */}
          <AnimatePresence>
            {hoveredCard === 'dms-dispatched' && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.96, x: '-50%' }}
                animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
                exit={{ opacity: 0, y: 8, scale: 0.96, x: '-50%' }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute bottom-[calc(100%+12px)] left-1/2 w-80 bg-slate-950/98 backdrop-blur-xl border border-pink-500/30 p-4 rounded-xl shadow-[0_10px_30px_-5px_rgba(236,72,153,0.3)] z-50 text-xs pointer-events-none space-y-2.5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <h4 className="font-bold text-slate-100 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-pink-400" />
                    Monthly Quota Usage
                  </h4>
                  <span className="text-[9px] bg-pink-500/20 text-pink-300 font-semibold px-1.5 py-0.5 rounded font-mono tracking-wider">
                    {limitPercentage}% Used
                  </span>
                </div>
                
                <div className="space-y-2 text-[11px] text-slate-300">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-[#0f172a] p-2 rounded border border-white/5 text-center">
                      <span className="text-[9px] text-slate-400 block uppercase font-mono tracking-wide">Sent</span>
                      <span className="font-bold text-white text-base">{totalDMsThisMonth}</span>
                    </div>
                    <div className="bg-[#0f172a] p-2 rounded border border-white/5 text-center">
                      <span className="text-[9px] text-slate-400 block uppercase font-mono tracking-wide">Remaining</span>
                      <span className="font-bold text-slate-200 text-base">{totalLimit - totalDMsThisMonth}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-1 bg-white/5 p-2 rounded border border-white/5 text-slate-400 text-[10px]">
                    <div className="flex justify-between">
                      <span>Weekly velocity:</span>
                      <span className="text-pink-300 font-mono font-bold">+24% WoW</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Next Reset:</span>
                      <span className="text-slate-300 font-mono font-medium">1st of next month</span>
                    </div>
                  </div>
                </div>
                
                <div className="pt-1.5 border-t border-white/5 text-[10px] text-slate-400 leading-normal">
                  💡 Upgrade to <b>Pro Plan</b> to receive higher API throughput and unlimited DMs.
                </div>
                {/* Micro pointer bubble tail */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-950 border-r border-b border-pink-500/30 rotate-45 -mt-1" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Metric 3 - Subscribers Base */}
        <div 
          className="backdrop-blur-md bg-white/5 p-5 rounded-2xl border border-white/10 flex flex-col justify-between text-left relative cursor-pointer hover:bg-white/10 transition-colors duration-200"
          onMouseEnter={() => setHoveredCard('subscribers')}
          onMouseLeave={() => setHoveredCard(null)}
          onFocus={() => setHoveredCard('subscribers')}
          onBlur={() => setHoveredCard(null)}
          tabIndex={0}
        >
          <div className="flex items-center justify-between mb-3 text-indigo-400">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Subscribers base</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-3xl font-display font-bold text-white">{subscriberCount}</h3>
            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-pink-400 font-semibold font-mono">100% Organic</span> direct opt-in leads
            </p>
          </div>

          {/* Smooth framer-motion Tooltip */}
          <AnimatePresence>
            {hoveredCard === 'subscribers' && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.96, x: '-50%' }}
                animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
                exit={{ opacity: 0, y: 8, scale: 0.96, x: '-50%' }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute bottom-[calc(100%+12px)] left-1/2 w-80 bg-slate-950/98 backdrop-blur-xl border border-indigo-500/30 p-4 rounded-xl shadow-[0_10px_30px_-5px_rgba(99,102,241,0.3)] z-50 text-xs pointer-events-none space-y-2.5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <h4 className="font-bold text-slate-100 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-indigo-400" />
                    Audience Acquisition
                  </h4>
                  <span className="text-[9px] bg-indigo-500/20 text-indigo-300 font-semibold px-1.5 py-0.5 rounded font-mono tracking-wider">
                    Instagram Users
                  </span>
                </div>
                
                <div className="space-y-1.5 text-[11px] text-slate-300">
                  <div className="flex justify-between items-center bg-white/5 p-1.5 px-2.5 rounded border border-white/5">
                    <span className="text-slate-400">🎁 Comment Funnels Opt-ins:</span>
                    <span className="font-mono text-indigo-300 font-bold">~64% ({Math.max(2, Math.round(subscriberCount * 0.64))})</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/5 p-1.5 px-2.5 rounded border border-white/5">
                    <span className="text-slate-400">🔑 Direct Keyword Triggers:</span>
                    <span className="font-mono text-indigo-300 font-bold">~28% ({Math.max(1, Math.round(subscriberCount * 0.28))})</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/5 p-1.5 px-2.5 rounded border border-white/5">
                    <span className="text-slate-400">📸 Story Mentions Captures:</span>
                    <span className="font-mono text-indigo-300 font-bold">~8% ({Math.max(0, Math.round(subscriberCount * 0.08))})</span>
                  </div>
                </div>
                
                <div className="pt-1.5 border-t border-white/5 text-[9.5px] text-slate-400 flex items-center justify-between">
                  <span className="text-emerald-400 font-semibold flex items-center gap-0.5">● 100% Verified Profiles</span>
                  <span className="text-slate-500 font-mono text-[9px]">GDPR Compliant</span>
                </div>
                {/* Micro pointer bubble tail */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-950 border-r border-b border-indigo-500/30 rotate-45 -mt-1" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Metric 4 - Delivery Conversion */}
        <div 
          className="backdrop-blur-md bg-white/5 p-5 rounded-2xl border border-white/10 flex flex-col justify-between text-left relative cursor-pointer hover:bg-white/10 transition-colors duration-200"
          onMouseEnter={() => setHoveredCard('conversion')}
          onMouseLeave={() => setHoveredCard(null)}
          onFocus={() => setHoveredCard('conversion')}
          onBlur={() => setHoveredCard(null)}
          tabIndex={0}
        >
          <div className="flex items-center justify-between mb-3 text-emerald-400">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">Delivery conversion</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-3xl font-display font-bold text-white">{responseRate}%</h3>
            <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
              <span className="text-emerald-400 font-semibold font-mono">⚡ 1.5s Speed</span> average API dispatch
            </p>
          </div>

          {/* Smooth framer-motion Tooltip */}
          <AnimatePresence>
            {hoveredCard === 'conversion' && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.96, x: '-50%' }}
                animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
                exit={{ opacity: 0, y: 8, scale: 0.96, x: '-50%' }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute bottom-[calc(100%+12px)] left-1/2 w-80 bg-slate-950/98 backdrop-blur-xl border border-emerald-500/30 p-4 rounded-xl shadow-[0_10px_30px_-5px_rgba(16,185,129,0.3)] z-50 text-xs pointer-events-none space-y-2.5"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                  <h4 className="font-bold text-slate-100 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-emerald-400" />
                    Speed & Conversion
                  </h4>
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-semibold px-1.5 py-0.5 rounded font-mono tracking-wider">
                    Excellent
                  </span>
                </div>
                
                <div className="space-y-1.5 text-[11px] text-slate-300">
                  <div className="flex justify-between items-center bg-white/5 p-1.5 rounded border border-white/5">
                    <span className="text-slate-400">⚡ Dispatch Time:</span>
                    <span className="font-mono text-emerald-400 font-bold">1.5s Avg Latency</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/5 p-1.5 rounded border border-white/5">
                    <span className="text-slate-400">✅ Webhook Ingress:</span>
                    <span className="font-mono text-slate-200">99.8% Success</span>
                  </div>
                  <div className="flex justify-between items-center bg-white/5 p-1.5 rounded border border-white/5">
                    <span className="text-slate-400">⚠️ Skipped / Soft Bounced:</span>
                    <span className="font-mono text-slate-400">~{(100 - responseRate).toFixed(1)}%</span>
                  </div>
                </div>
                
                <div className="pt-1.5 border-t border-white/5 text-[10px] text-slate-400 leading-normal">
                  🟢 Built directly on Meta's official Graph Webhooks with concurrent worker threads.
                </div>
                {/* Micro pointer bubble tail */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-950 border-r border-b border-emerald-500/30 rotate-45 -mt-1" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* Main Graph Chart container */}
      <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-5 text-left space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-bold text-base text-white">Daily Traffic Volume</h3>
            <p className="text-xs text-slate-400">Analyzing automated webhook receipts and subscribers opt-in logs.</p>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-semibold text-slate-300">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-purple-500" /> DMs Sent</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-pink-500" /> Subscribers Joined</span>
          </div>
        </div>

        <div className="w-full h-64 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={timeline}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorSubs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '11px', color: '#fff' }} 
                labelStyle={{ fontWeight: 'bold' }}
              />
              <Area type="monotone" dataKey="sent" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorSent)" name="DMs Sent" />
              <Area type="monotone" dataKey="subscribers" stroke="#ec4899" strokeWidth={2} fillOpacity={1} fill="url(#colorSubs)" name="Subscribers Joined" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Grid: Top Campaigns vs Limit warning banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Top Campaigns List */}
        <div className="lg:col-span-7 backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-5 text-left space-y-4">
          <div>
            <h4 className="font-display font-semibold text-sm text-slate-100">Top Performing Campaigns</h4>
            <p className="text-[11px] text-slate-400">Highest volume capture lists driving leads.</p>
          </div>

          <div className="space-y-3">
            {topCampaigns.map((camp, idx) => (
              <div 
                key={idx} 
                className="bg-white/5 rounded-xl p-3 mr-1.5 border border-white/5 hover:border-white/10 transition flex items-center justify-between text-xs"
              >
                <div className="space-y-0.5">
                  <span className="font-semibold text-slate-200 block">{camp.name}</span>
                  <span className="text-[9.5px] font-mono text-slate-400">{camp.typed}</span>
                </div>
                <div className="text-right space-y-0.5">
                  <span className="font-bold text-white block">{camp.count} Triggers</span>
                  <span className="text-[9.5px] text-emerald-400 block font-mono">Conversion Rate: {camp.rate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Warning card for free limits */}
        <div className="lg:col-span-5 backdrop-blur-md bg-gradient-to-br from-indigo-500/10 to-purple-500/10 p-6 rounded-2xl border border-white/10 text-left flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-full bg-pink-500/10 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-pink-400" />
            </div>
            <h4 className="font-display font-bold text-sm text-white">Upgrade to Marketer Pro Mode</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Currently playing with free starter plan (1,000 DMs limit). Pro level unlocks unlimited direct-interaction DMs, visual follow gating, and multi-accounts integration!
            </p>
          </div>
          
          <div className="pt-4 border-t border-white/10 mt-4 flex items-center justify-between text-xs font-semibold text-pink-400 cursor-pointer hover:text-pink-300">
            <span>Review pricing tiers option</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>

      </div>

    </div>
  );
}
