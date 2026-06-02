/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Link2, 
  Plus, 
  Trash2, 
  Eye, 
  ExternalLink, 
  Sparkles, 
  Copy, 
  Check, 
  Smartphone, 
  TrendingUp, 
  MousePointerClick, 
  Palette,
  Layers,
  Heart,
  BookOpen,
  ShoppingBag,
  Share2,
  Tv
} from 'lucide-react';

interface PleaserLink {
  id: string;
  title: string;
  url: string;
  icon: string;
  clicks: number;
  isActive: boolean;
}

export default function LinkPleaser() {
  const [bioTitle, setBioTitle] = useState("Creative Chef Portfolio");
  const [bioText, setBioText] = useState("Professional pastry designer & recipe coach. DM me 'RECIPE' or click below to explore free items! 👨‍🍳✨");
  const [avatarUrl, setAvatarUrl] = useState("https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=150&auto=format&fit=crop&q=60");
  const [theme, setTheme] = useState<'midnight' | 'sunset' | 'cyberpunk' | 'retro'>('midnight');
  const [links, setLinks] = useState<PleaserLink[]>([
    {
      id: "link_1",
      title: "📖 Free Recipe Cookbook PDF (30-Min Dinners)",
      url: "https://example.com/free-recipe-ebook.pdf",
      icon: "book",
      clicks: 142,
      isActive: true
    },
    {
      id: "link_2",
      title: "🛍️ Shop My Culinary Knives & Platters (20% Off)",
      url: "https://example.com/shop",
      icon: "bag",
      clicks: 86,
      isActive: true
    },
    {
      id: "link_3",
      title: "🎥 Watch My Masterclass Video Series",
      url: "https://example.com/masterclass",
      icon: "video",
      clicks: 53,
      isActive: true
    }
  ]);

  const [copied, setCopied] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newIcon, setNewIcon] = useState("link");

  const [totalPageViews, setTotalPageViews] = useState(1280);

  const handleCopyLink = () => {
    navigator.clipboard.writeText("https://azeel.dm/pleaser/creative_chef");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const addLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newUrl.trim()) return;

    const newLinkItem: PleaserLink = {
      id: `link_${Date.now()}`,
      title: newTitle.trim(),
      url: newUrl.startsWith("http") ? newUrl.trim() : `https://${newUrl.trim()}`,
      icon: newIcon,
      clicks: 0,
      isActive: true
    };

    setLinks(prev => [...prev, newLinkItem]);
    setNewTitle("");
    setNewUrl("");
    setNewIcon("link");
  };

  const deleteLink = (id: string) => {
    setLinks(prev => prev.filter(l => l.id !== id));
  };

  const handleSimulateClick = (linkId: string) => {
    setLinks(prev => prev.map(l => {
      if (l.id === linkId) {
        return { ...l, clicks: l.clicks + 1 };
      }
      return l;
    }));
    setTotalPageViews(prev => prev + 1);
  };

  const totalClicks = links.reduce((acc, l) => acc + l.clicks, 0);
  const ctr = totalPageViews > 0 ? ((totalClicks / totalPageViews) * 100).toFixed(1) : "0.0";

  // Sleek styles based on chosen theme
  const getThemeStyles = () => {
    switch (theme) {
      case 'sunset':
        return {
          bg: "bg-gradient-to-b from-[#f97316]/90 to-[#b91c1c]/95",
          card: "bg-white/10 backdrop-blur border border-white/20 text-white hover:bg-white/15",
          textHeader: "text-amber-100",
          textMinor: "text-amber-200/80"
        };
      case 'cyberpunk':
        return {
          bg: "bg-gradient-to-b from-[#090d16] via-[#1e1145] to-[#4c0519]",
          card: "bg-[#020617]/80 hover:bg-purple-950/20 border border-fuchsia-500/30 text-fuchsia-300 shadow-[0_0_15px_rgba(217,70,239,0.1)]",
          textHeader: "text-yellow-400 font-mono tracking-tight",
          textMinor: "text-[#38bdf8] font-mono text-[10.5px]"
        };
      case 'retro':
        return {
          bg: "bg-gradient-to-b from-[#fef08a]/90 via-[#fde047] to-[#ca8a04]",
          card: "bg-slate-900 border-2 border-slate-950 text-yellow-300 py-3 shadow-[4px_4px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 transition-transform duration-100",
          textHeader: "text-slate-950 font-extrabold font-mono",
          textMinor: "text-slate-800 font-medium font-sans"
        };
      case 'midnight':
      default:
        return {
          bg: "bg-gradient-to-b from-slate-900 to-slate-950 border border-white/5",
          card: "bg-white/[0.04] border border-white/10 text-white hover:bg-white/[0.08] hover:border-white/20",
          textHeader: "text-slate-100",
          textMinor: "text-slate-400"
        };
    }
  };

  const themeConfig = getThemeStyles();

  const getIcon = (type: string) => {
    switch (type) {
      case 'book': return <BookOpen className="w-4.5 h-4.5" />;
      case 'bag': return <ShoppingBag className="w-4.5 h-4.5" />;
      case 'video': return <Tv className="w-4.5 h-4.5" />;
      case 'heart': return <Heart className="w-4.5 h-4.5" />;
      default: return <Link2 className="w-4.5 h-4.5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4 text-left">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-pink-900/40 text-pink-400 border border-pink-500/20 rounded px-2 py-0.5 font-mono font-bold uppercase">MANYCHAT COMPANION</span>
            <span className="text-[10px] bg-purple-900/40 text-purple-400 border border-purple-500/20 rounded px-2 py-0.5 font-mono font-bold uppercase">AZEEL PRO FEATURE</span>
          </div>
          <h2 className="font-display font-bold text-2xl text-white mt-1">Azeel LinkPleaser™ Bio-Builder</h2>
          <p className="text-xs text-slate-400">Design your high-conversion Instagram bio links catalog page, synchronized with automated DM triggers.</p>
        </div>

        {/* Copy Shareable Link */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-2 bg-purple-950/40 border border-purple-500/30 hover:border-purple-400 text-purple-300 text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer transition active:scale-95 shadow-md shadow-purple-950/5"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? "Copied bio URL! ✓" : "Copy Live LinkPleaser URL"}</span>
          </button>
        </div>
      </div>

      {/* Analytics Tickers Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
        <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-5 flex items-center justify-between shadow-xl">
          <div className="space-y-1">
            <span className="text-slate-400 text-[11px] font-medium block">Total Landing Views</span>
            <strong className="text-2xl text-white font-mono">{totalPageViews.toLocaleString()}</strong>
          </div>
          <div className="w-10 h-10 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center text-blue-400">
            <Eye className="w-5 h-5" />
          </div>
        </div>

        <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-5 flex items-center justify-between shadow-xl">
          <div className="space-y-1">
            <span className="text-slate-400 text-[11px] font-medium block">Total Resource Click-throughs</span>
            <strong className="text-2xl text-white font-mono">{totalClicks.toLocaleString()}</strong>
          </div>
          <div className="w-10 h-10 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center text-purple-400">
            <MousePointerClick className="w-5 h-5" />
          </div>
        </div>

        <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-5 flex items-center justify-between shadow-xl">
          <div className="space-y-1">
            <span className="text-slate-400 text-[11px] font-medium block">Average CTR Conversion Gate</span>
            <strong className="text-2xl text-emerald-400 font-mono">{ctr}%</strong>
          </div>
          <div className="w-10 h-10 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch text-left">
        {/* Left Side: Builder controls */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Profile Configuration Card */}
          <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Sparkles className="text-purple-400 w-4 h-4" />
              <h3 className="font-semibold text-white text-sm">Configure Core Profile Branding</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Upload Photo URL / Avatar:</label>
                <input 
                  type="text" 
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Catelog Page Title:</label>
                <input 
                  type="text" 
                  value={bioTitle}
                  onChange={(e) => setBioTitle(e.target.value)}
                  className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-650 focus:outline-none focus:border-purple-500 font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Company Description / Subtext Message:</label>
              <textarea
                value={bioText}
                onChange={(e) => setBioText(e.target.value)}
                rows={2}
                className="w-full bg-slate-950/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-605 outline-none focus:border-purple-500 leading-normal"
                placeholder="Give details about your resource links list"
              />
            </div>

            {/* Theme design preset select */}
            <div>
              <span className="text-[10px] text-slate-400 block mb-1.5 flex items-center gap-1">
                <Palette className="w-3.5 h-3.5 text-pink-400" />
                Select Instant Designer Themes:
              </span>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'midnight', name: 'Cosmic Slate', colors: 'from-slate-900 to-slate-950' },
                  { id: 'sunset', name: 'Sunset Amber', colors: 'from-orange-500 to-red-650' },
                  { id: 'cyberpunk', name: 'Neon Arcade', colors: 'from-[#1e1145] to-[#4c0519]' },
                  { id: 'retro', name: 'Vintage Bold', colors: 'from-yellow-400 to-amber-600' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id as any)}
                    className={`p-2 rounded-xl text-center border transition relative overflow-hidden flex flex-col justify-between items-center h-14 cursor-pointer hover:border-white/20 ${theme === t.id ? 'border-purple-500 bg-white/5' : 'border-white/5 bg-slate-950/30'}`}
                  >
                    <div className={`w-full h-1.5 rounded-full bg-gradient-to-r ${t.colors}`} />
                    <span className="text-[10.5px] font-medium text-slate-200 tracking-tight mt-1">{t.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Catalog Links Lists Management */}
          <div className="backdrop-blur-md bg-white/5 rounded-2xl border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="text-purple-400 w-4 h-4" />
                <h3 className="font-semibold text-white text-sm">Add / Update Call-To-Action Links</h3>
              </div>
              <span className="text-[10.5px] font-mono text-slate-450 text-slate-400">{links.length} Active Resources</span>
            </div>

            {/* List layout */}
            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              {links.map((link) => (
                <div key={link.id} className="bg-slate-950/40 p-3 rounded-xl border border-white/5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/15 flex items-center justify-center text-pink-400 shrink-0">
                      {getIcon(link.icon)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs text-slate-100 font-extrabold truncate">{link.title}</h4>
                      <p className="text-[10px] text-slate-500 font-mono truncate">{link.url}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="font-mono font-bold text-xs text-slate-200 block">{link.clicks}</span>
                      <span className="text-[8px] text-slate-500 uppercase tracking-widest font-mono block">Clicks</span>
                    </div>
                    <button 
                      onClick={() => deleteLink(link.id)}
                      className="p-1 hover:bg-red-950/50 rounded-lg hover:text-red-400 transition text-slate-500 cursor-pointer"
                      title="Remove link"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Link inline forms */}
            <form onSubmit={addLink} className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-3">
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 block font-bold">Launch New Link Item</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[9.5px] text-slate-400 block mb-1">Display Call-To-Action Text:</label>
                  <input 
                    type="text" 
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Free Dessert Cookbook Ebook"
                    className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] text-slate-400 block mb-1">Target URL link:</label>
                  <input 
                    type="text" 
                    required
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    placeholder="e.g. creativechef.com/cookbook.pdf"
                    className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-2.5 py-2 text-xs text-indigo-300 font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-3">
                  <span className="text-[9.5px] text-slate-400">Choose Icon:</span>
                  <div className="flex gap-1 bg-slate-950/40 p-0.5 rounded-lg border border-white/5">
                    {[
                      { id: 'link', icon: <Link2 className="w-3.5 h-3.5" /> },
                      { id: 'book', icon: <BookOpen className="w-3.5 h-3.5" /> },
                      { id: 'bag', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
                      { id: 'video', icon: <Tv className="w-3.5 h-3.5" /> },
                      { id: 'heart', icon: <Heart className="w-3.5 h-3.5" /> },
                    ].map((ic) => (
                      <button
                        key={ic.id}
                        type="button"
                        onClick={() => setNewIcon(ic.id)}
                        className={`p-1.5 rounded transition ${newIcon === ic.id ? 'bg-purple-600 text-white shadow' : 'text-slate-450 hover:text-white hover:bg-white/5 text-slate-400'}`}
                      >
                        {ic.icon}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-550 text-white font-semibold text-xs py-2 px-4 rounded-lg flex items-center gap-1 active:scale-95 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Insert Link Resource</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Side: High fidelity smartphone preview */}
        <div className="lg:col-span-5 flex flex-col justify-start">
          <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-slate-500 pb-2 border-b border-white/5 mb-3">
            <span className="flex items-center gap-1.5"><Smartphone className="w-4 h-4 text-pink-400" /> LIVE SIMULATED LINKPLEASER INTEGRATION</span>
            <span>IPHONE 16 PRO PREVIEW</span>
          </div>

          {/* The phone template */}
          <div className="relative w-full max-w-[310px] mx-auto bg-slate-950 p-2.5 rounded-[40px] border-[5.5px] border-slate-700 shadow-2xl overflow-hidden min-h-[510px] flex flex-col items-stretch self-start">
            {/* Dynamic island */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-4 bg-black rounded-full z-20 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-neutral-900 absolute right-4" />
            </div>

            {/* Inner display content area */}
            <div className={`flex-1 rounded-[32px] overflow-hidden p-5 flex flex-col justify-between relative ${themeConfig.bg} text-center min-h-[480px]`}>
              
              {/* Top info and header branding */}
              <div className="space-y-4 pt-5 select-none text-center">
                {/* User Avatar */}
                <div className="w-15 h-15 rounded-full overflow-hidden mx-auto border-2 border-white/20 bg-slate-900 shadow">
                  <img src={avatarUrl} className="w-full h-full object-cover" alt="Designer avatar" onError={() => setAvatarUrl("https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=150&auto=format&fit=crop&q=60")} referrerPolicy="no-referrer" />
                </div>

                {/* Profile Details */}
                <div className="space-y-1">
                  <h4 className={`text-sm font-extrabold flex items-center justify-center gap-1 ${themeConfig.textHeader}`}>
                    <span>{bioTitle}</span>
                    <span className="w-3 h-3 bg-blue-500 rounded-full flex items-center justify-center text-[7px] text-white p-0 text-center font-black">✓</span>
                  </h4>
                  <p className={`text-[10px] px-2 leading-relaxed ${themeConfig.textMinor}`}>
                    {bioText}
                  </p>
                </div>
              </div>

              {/* Middle Section: Active Links Container */}
              <div className="space-y-2.5 my-auto py-4 overflow-y-auto max-h-[220px] scrollbar-thin">
                {links.filter(l => l.isActive).map((link) => (
                  <button
                    key={link.id}
                    onClick={() => handleSimulateClick(link.id)}
                    className={`w-full py-2.5 px-3 rounded-xl flex items-center justify-between text-left text-[11px] font-bold active:scale-98 transition duration-150 relative cursor-pointer shadow-sm ${themeConfig.card}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="shrink-0">{getIcon(link.icon)}</span>
                      <span className="truncate pr-1">{link.title}</span>
                    </div>
                    {/* Small action link tag preview icon */}
                    <div className="p-0.5 bg-white/5 rounded">
                      <ExternalLink className="w-2.5 h-2.5 animate-pulse text-purple-300" />
                    </div>
                  </button>
                ))}

                {links.length === 0 && (
                  <div className="text-center text-[10.5px] italic text-slate-450 py-10 opacity-60">
                    No active CTA links added yet.
                  </div>
                )}
              </div>

              {/* Footer small brand watermark */}
              <div className="border-t border-white/5 pt-2 select-none">
                <div className="flex items-center justify-center gap-1 font-mono text-[8px] uppercase tracking-wider text-slate-550 text-slate-450 opacity-85">
                  <span>Powered by LinkPleaser™ & Azeel DM</span>
                </div>
              </div>

            </div>
          </div>

          <div className="mt-4 bg-purple-950/15 border border-purple-500/10 p-3 rounded-xl text-[10.5px] leading-relaxed text-slate-400 text-left">
            <span className="font-semibold text-purple-400 block mb-0.5">💡 CTR Simulator Handshake:</span>
            Tapping the links on the mock iPhone above interacts with the simulated state directly, counting click events into the metric tickers. Try out your active designs!
          </div>

        </div>
      </div>
    </div>
  );
}
