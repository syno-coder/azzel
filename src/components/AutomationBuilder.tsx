/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  HelpCircle, 
  MessageSquare, 
  Instagram, 
  MousePointer, 
  Plus, 
  Trash2, 
  X, 
  ShieldAlert,
  Shield,
  Smartphone,
  Sparkles,
  Link as LinkIcon,
  Calendar,
  Clock,
  Save,
  FileText,
  Edit2,
  Search,
  Copy,
  RotateCcw,
  Download,
  Upload,
  FileJson,
  Zap,
  Users,
  MessageCircle,
  Send,
  Lock,
  Unlock,
  GitFork,
  ArrowDown,
  GitPullRequest
} from 'lucide-react';
import { Automation, TriggerType, TriggerSource, KeywordMatchType, NotFollowerAction, DMButton } from '../types';
import { useLanguage, DEFAULT_RECIPE_MESSAGE, STANDARD_TEMPLATES_TRANSLATED, SUPPORTED_LANGUAGES, LanguageCode } from '../utils/translation.ts';

// Custom Hook to manage auto-save intervals for AutomationBuilder every 5 seconds
function useAutomationDraftAutoSave(getState: () => any, delayMs: number = 5000) {
  const getStateRef = React.useRef(getState);
  
  // Keep the ref updated with the latest state getter function
  useEffect(() => {
    getStateRef.current = getState;
  }, [getState]);

  useEffect(() => {
    const timer = setInterval(() => {
      try {
        const currentState = getStateRef.current();
        localStorage.setItem('azeel_automation_draft', JSON.stringify(currentState));
      } catch (err) {
        console.warn("Could not auto-save automation draft", err);
      }
    }, delayMs);

    return () => {
      clearInterval(timer);
    };
  }, [delayMs]);
}

interface PlaceholderTag {
  tag: string;
  label: string;
  description: string;
  example: string;
  category: 'profile' | 'context' | 'util';
}

const AVAILABLE_PLACEHOLDERS: PlaceholderTag[] = [
  { tag: "{{first_name}}", label: "First Name", description: "Recipient's first name", example: "Alex", category: 'profile' },
  { tag: "{{last_name}}", label: "Last Name", description: "Recipient's last name", example: "Smith", category: 'profile' },
  { tag: "{{username}}", label: "IG Username", description: "Recipient's Instagram handle @username", example: "alex_cooks", category: 'profile' },
  { tag: "{{post_url}}", label: "Trigger Post Link", description: "Direct URL of the commented post", example: "https://instagr.am/p/C9x8yZ20", category: 'context' },
  { tag: "{{comment_text}}", label: "User Comment Text", description: "Exact comment phrase submitted by the user", example: "RECIPE", category: 'context' },
  { tag: "{{post_caption}}", label: "Post Caption Text", description: "Truncated caption content of the post", example: "Try this direct 15m meal!", category: 'context' },
  { tag: "{{discount_code}}", label: "Unique Coupon", description: "Real-time auto-generated personalized code", example: "AZEEL-GIFT-8371", category: 'util' },
  { tag: "{{current_time}}", label: "Current Timestamp", description: "Local time of execution", example: "10:42 AM", category: 'util' },
];

interface AutomationBuilderProps {
  onBack: () => void;
  onSave: (campaign: Partial<Automation>) => void;
  editingCampaign?: Automation | null;
}

export default function AutomationBuilder({ onBack, onSave, editingCampaign }: AutomationBuilderProps) {
  const { language } = useLanguage();

  const getTranslatedTemplate = (tpl: { id: string; name: string; content: string }) => {
    const standard = STANDARD_TEMPLATES_TRANSLATED.find(item => item.id === tpl.id);
    if (standard) {
      return {
        name: standard.name_translations[language] || tpl.name,
        content: standard.content_translations[language] || tpl.content
      };
    }
    return tpl;
  };

  // Check for auto-saved draft in localStorage
  const getSavedDraft = () => {
    try {
      const saved = localStorage.getItem('azeel_automation_draft');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure the draft corresponds to either the current editing ID or null (for new campaign)
        const currentId = editingCampaign?.id || null;
        if (parsed.editingCampaignId === currentId) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Could not read automation draft", e);
    }
    return null;
  };

  const draft = getSavedDraft();

  const [step, setStep] = useState(() => draft?.step ?? 1);
  const [name, setName] = useState(() => draft?.name ?? (editingCampaign?.name || "New E-Book Promo Campaign"));
  const [triggerType, setTriggerType] = useState<TriggerType>(() => draft?.trigger_type ?? (editingCampaign?.trigger_type || 'comment'));
  const [triggerSource, setTriggerSource] = useState<TriggerSource>(() => draft?.trigger_source ?? (editingCampaign?.trigger_source || 'any_post'));
  const [postId, setPostId] = useState(() => draft?.post_id ?? (editingCampaign?.post_id || ""));
  
  // Keywords
  const [keywordInput, setKeywordInput] = useState("");
  const [keywords, setKeywords] = useState<string[]>(() => draft?.trigger_keywords ?? (editingCampaign?.trigger_keywords || ["RECIPE"]));
  const [matchType, setMatchType] = useState<KeywordMatchType>(() => draft?.keyword_match_type ?? (editingCampaign?.keyword_match_type || 'contains'));
  const [triggerAnyComment, setTriggerAnyComment] = useState(() => draft?.trigger_on_any_comment ?? (editingCampaign?.trigger_on_any_comment || false));

  // Follower Gate config
  const [requireFollow, setRequireFollow] = useState(() => draft?.require_follow ?? (editingCampaign?.require_follow || false));
  const [notFollowerAction, setNotFollowerAction] = useState<NotFollowerAction>(() => draft?.not_follower_action ?? (editingCampaign?.not_follower_action || 'send_follow_message'));
  const [notFollowerMessage, setNotFollowerMessage] = useState(() => draft?.not_follower_message ?? (editingCampaign?.not_follower_message || "Hey! 👨‍🍳 I’d love to send you the free booklet, but it looks like you don't follow me yet. Tap follow on my profile and reply with the keyword again to get it instantly!"));

  // Main DM Message
  const [dmMessage, setDmMessage] = useState(() => draft?.dm_message ?? (editingCampaign?.dm_message || DEFAULT_RECIPE_MESSAGE[language] || "Here is your exclusive Free Recipe Booklet! 📖 Inside you'll find 15 quick dinner recipes under 30 minutes! Let me know what you think."));
  const [dmMessageType, setDmMessageType] = useState<'text' | 'button' | 'quick_reply'>(() => draft?.dm_message_type ?? (editingCampaign?.dm_message_type || 'button'));

  // Auto-update default dmMessage when language flips, if message is still unmodified standard recipe booklet
  useEffect(() => {
    const defaultTexts = Object.values(DEFAULT_RECIPE_MESSAGE);
    if (defaultTexts.includes(dmMessage)) {
      setDmMessage(DEFAULT_RECIPE_MESSAGE[language]);
    }
  }, [language]);

  const handleAutoTranslateMessage = () => {
    // Check if current message matches any of our known standard texts, and if so, map it perfectly!
    const foundStandard = STANDARD_TEMPLATES_TRANSLATED.find(item => 
      Object.values(item.content_translations).some(text => text.toLowerCase().trim() === dmMessage.toLowerCase().trim())
    );
    if (foundStandard) {
      const translated = foundStandard.content_translations[language];
      if (translated) {
        setDmMessage(translated);
        setTemplateSuccess(`Message translated to ${SUPPORTED_LANGUAGES.find(l => l.code === language)?.name || 'selected language'}!`);
        setTimeout(() => setTemplateSuccess(null), 3000);
        return;
      }
    }

    // Checking if current message matches default recipe message
    const isDefaultRecipe = Object.values(DEFAULT_RECIPE_MESSAGE).some(text => text.toLowerCase().trim() === dmMessage.toLowerCase().trim());
    if (isDefaultRecipe || dmMessage.includes("Free Recipe Booklet")) {
      const translated = DEFAULT_RECIPE_MESSAGE[language];
      if (translated) {
        setDmMessage(translated);
        setTemplateSuccess(`Message translated to ${SUPPORTED_LANGUAGES.find(l => l.code === language)?.name || 'selected language'}!`);
        setTimeout(() => setTemplateSuccess(null), 3000);
        return;
      }
    }

    // Fallback translation dictionary rule helper for custom inputs:
    const customTranslationMap: Record<string, string> = {
      "recipe": {
        es: "receta",
        pt: "receita",
        fr: "recette",
        de: "Rezept"
      }[language] || "recipe",
      "exclusive": {
        es: "exclusivo",
        pt: "exclusivo",
        fr: "exclusif",
        de: "exklusiv"
      }[language] || "exclusive",
      "free": {
        es: "gratis",
        pt: "grátis",
        fr: "gratuit",
        de: "kostenlos"
      }[language] || "free",
      "hey": {
        es: "hola",
        pt: "olá",
        fr: "salut",
        de: "hallo"
      }[language] || "hey",
      "thanks": {
        es: "gracias",
        pt: "obrigado",
        fr: "merci",
        de: "danke"
      }[language] || "thanks",
    };

    // Let's do a simple word-based mock replacement or add template prefix/suffix with premium translation wrapper
    let result = dmMessage;
    const languageHeaderPrefix: Record<string, string> = {
      en: "",
      es: "[Traducido]: ",
      pt: "[Traduzido]: ",
      fr: "[Traduit] : ",
      de: "[Übersetzt]: "
    };
    
    if (language !== 'en') {
      const isEnglish = !dmMessage.startsWith("[");
      if (isEnglish) {
        let translatedText = dmMessage
          .replace(/\bHey\b/gi, customTranslationMap["hey"])
          .replace(/\bHi\b/gi, customTranslationMap["hey"])
          .replace(/\bfree\b/gi, customTranslationMap["free"])
          .replace(/\brecipe\b/gi, customTranslationMap["recipe"])
          .replace(/\bthanks\b/gi, customTranslationMap["thanks"]);
        
        if (!translatedText.startsWith(languageHeaderPrefix[language])) {
          translatedText = languageHeaderPrefix[language] + translatedText;
        }
        setDmMessage(translatedText);
        setTemplateSuccess(`Applied custom vocabulary translation!`);
        setTimeout(() => setTemplateSuccess(null), 3000);
      }
    }
  };
  const [buttons, setButtons] = useState<DMButton[]>(() => draft?.dm_buttons ?? (editingCampaign?.dm_buttons || [
    { title: "Download PDF", url: "https://example.com/ebook.pdf", type: 'web_url' }
  ]));
  
  // AI Autopilot Mode states
  const [isAutopilot, setIsAutopilot] = useState<boolean>(() => draft?.is_autopilot ?? (editingCampaign?.is_autopilot || false));
  const [autopilotPrompt, setAutopilotPrompt] = useState<string>(() => draft?.autopilot_prompt ?? (editingCampaign?.autopilot_prompt || "You are an automated AI brand growth assistant for @creative_chef. Write an encouraging, highly personalized, and friendly reply DM. Mention their specific input, keep it under 3 sentences, and invite them to explore further. Write like a human, be polite, and include 1-2 relevant emojis!"));
  
  // Custom button creatorState
  const [btnTitle, setBtnTitle] = useState("");
  const [btnUrl, setBtnUrl] = useState("");

  // Auto-replies
  const [autoReplyComment, setAutoReplyComment] = useState(() => draft?.auto_reply_comment ?? (editingCampaign?.auto_reply_comment || false));
  const [commentReplyText, setCommentReplyText] = useState(() => draft?.comment_reply_text ?? (editingCampaign?.comment_reply_text || "Sent you a DM! Check your messages 📬"));
  const [hideTriggerComment, setHideTriggerComment] = useState(() => draft?.hide_trigger_comment ?? (editingCampaign?.hide_trigger_comment || false));

  // Scheduling & Peak Hours
  const [scheduleEnabled, setScheduleEnabled] = useState(() => draft?.schedule_enabled ?? (editingCampaign?.schedule_enabled || false));
  const [scheduleStart, setScheduleStart] = useState(() => draft?.schedule_start ?? (editingCampaign?.schedule_start || ""));
  const [scheduleEnd, setScheduleEnd] = useState(() => draft?.schedule_end ?? (editingCampaign?.schedule_end || ""));
  const [peakHoursEnabled, setPeakHoursEnabled] = useState(() => draft?.peak_hours_enabled ?? (editingCampaign?.peak_hours_enabled || false));
  const [peakStartTime, setPeakStartTime] = useState(() => draft?.peak_start_time ?? (editingCampaign?.peak_start_time || "09:00"));
  const [peakEndTime, setPeakEndTime] = useState(() => draft?.peak_end_time ?? (editingCampaign?.peak_end_time || "21:00"));
  const [peakDays, setPeakDays] = useState<string[]>(() => draft?.peak_days ?? (editingCampaign?.peak_days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']));

  // Quotas & Safeguard Limits
  const [maxDmLimitEnabled, setMaxDmLimitEnabled] = useState(() => draft?.max_dm_limit_enabled ?? (editingCampaign?.max_dm_limit_enabled || false));
  const [maxDmLimit, setMaxDmLimit] = useState<number>(() => draft?.max_dm_limit ?? (editingCampaign?.max_dm_limit || 100));
  const [dailyQuotaEnabled, setDailyQuotaEnabled] = useState(() => draft?.daily_quota_enabled ?? (editingCampaign?.daily_quota_enabled || false));
  const [dailyQuota, setDailyQuota] = useState<number>(() => draft?.daily_quota ?? (editingCampaign?.daily_quota || 50));

  // Error handling
  const [error, setError] = useState("");

  // State to track if draft was restored to show visual feedback
  const [hasRestoredDraft, setHasRestoredDraft] = useState(() => !!draft);

  // Quick Reply message templates
  const [templates, setTemplates] = useState<{ id: string; name: string; content: string; category?: string }[]>(() => {
    try {
      const saved = localStorage.getItem('azeel_quick_reply_templates');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn("Could not load templates", e);
    }
    return [
      {
        id: "tpl_lead_magnet",
        name: "🎁 Lead Magnet Delivery",
        content: "Hey {{username}}! Thanks for checking out our post. Here is your exclusive download link to the Guide: {{post_url}} 🚀 Let me know if you have any questions!",
        category: "lead_magnet"
      },
      {
        id: "tpl_discount",
        name: "🏷️ Promo Code Discount",
        content: "Woohoo! Here is your 15% discount code: EXTRA15. Use it at checkout to claim your deal! 🛍️ Click below to start shopping!",
        category: "promo"
      },
      {
        id: "tpl_booking",
        name: "📅 Booking consultation",
        content: "Hey {{first_name}}! Thanks for your interest. Let's get a call booked for us to chat. You can pick a slot that works best using our calendar!",
        category: "booking"
      },
      {
        id: "tpl_follow_greeting",
        name: "👋 VIP Welcome greeting",
        content: "Hi {{first_name}}! Thanks so much for following our profile and hanging out with us. Check out some of our recent content at {{post_url}}!",
        category: "engagement"
      }
    ];
  });

  const [newTemplateName, setNewTemplateName] = useState("");
  const [newTemplateCategory, setNewTemplateCategory] = useState("lead_magnet");
  const [templateSuccess, setTemplateSuccess] = useState<string | null>(null);

  // Template Management Panel States
  const [isTemplateManagerOpen, setIsTemplateManagerOpen] = useState(false);
  const [managingSearchQuery, setManagingSearchQuery] = useState("");
  const [managingCategoryFilter, setManagingCategoryFilter] = useState("all");
  const [editTplId, setEditTplId] = useState<string | null>(null);
  const [editTplName, setEditTplName] = useState("");
  const [editTplContent, setEditTplContent] = useState("");
  const [editTplCategory, setEditTplCategory] = useState("lead_magnet");
  const [managerError, setManagerError] = useState("");
  const [managerSuccess, setManagerSuccess] = useState<string | null>(null);

  // Active Category Filter Tab on Step 4
  const [activeStep4Category, setActiveStep4Category] = useState("all");

  // Dynamic tags helper states
  const [tagSearchQuery, setTagSearchQuery] = useState("");
  const [tagCategoryFilter, setTagCategoryFilter] = useState<"all" | "profile" | "context" | "util">("all");
  const [managerTagSearchQuery, setManagerTagSearchQuery] = useState("");
  const [managerTagCategoryFilter, setManagerTagCategoryFilter] = useState<"all" | "profile" | "context" | "util">("all");

  // Active right sidebar panel tab (Mobile Live View vs. Live Workflow Flow Chart)
  const [rightPanelTab, setRightPanelTab] = useState<'mockup' | 'flowchart'>('mockup');

  // Sync templates to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('azeel_quick_reply_templates', JSON.stringify(templates));
    } catch (e) {
      console.warn("Failed to synchronize quick reply templates", e);
    }
  }, [templates]);

  // Custom auto-save hook executing every 5 seconds to prevent data loss without causing key press performance overhead
  useAutomationDraftAutoSave(() => ({
    editingCampaignId: editingCampaign?.id || null,
    step,
    name,
    trigger_type: triggerType,
    trigger_source: triggerSource,
    post_id: postId,
    trigger_keywords: keywords,
    keyword_match_type: matchType,
    trigger_on_any_comment: triggerAnyComment,
    require_follow: requireFollow,
    not_follower_action: notFollowerAction,
    not_follower_message: notFollowerMessage,
    dm_message: dmMessage,
    dm_message_type: dmMessageType,
    dm_buttons: buttons,
    is_autopilot: isAutopilot,
    autopilot_prompt: autopilotPrompt,
    auto_reply_comment: autoReplyComment,
    comment_reply_text: commentReplyText,
    hide_trigger_comment: hideTriggerComment,
    schedule_enabled: scheduleEnabled,
    schedule_start: scheduleStart,
    schedule_end: scheduleEnd,
    peak_hours_enabled: peakHoursEnabled,
    peak_start_time: peakStartTime,
    peak_end_time: peakEndTime,
    peak_days: peakDays,
    max_dm_limit_enabled: maxDmLimitEnabled,
    max_dm_limit: maxDmLimit,
    daily_quota_enabled: dailyQuotaEnabled,
    daily_quota: dailyQuota
  }), 5000);

  const handleClearDraft = () => {
    try {
      localStorage.removeItem('azeel_automation_draft');
    } catch (e) {
      console.warn("Could not clear automation draft", e);
    }
    setHasRestoredDraft(false);
    
    // Reset back to original campaign or defaults
    setStep(1);
    setName(editingCampaign?.name || "New E-Book Promo Campaign");
    setTriggerType(editingCampaign?.trigger_type || 'comment');
    setTriggerSource(editingCampaign?.trigger_source || 'any_post');
    setPostId(editingCampaign?.post_id || "");
    setKeywords(editingCampaign?.trigger_keywords || ["RECIPE"]);
    setMatchType(editingCampaign?.keyword_match_type || 'contains');
    setTriggerAnyComment(editingCampaign?.trigger_on_any_comment || false);
    setRequireFollow(editingCampaign?.require_follow || false);
    setNotFollowerAction(editingCampaign?.not_follower_action || 'send_follow_message');
    setNotFollowerMessage(editingCampaign?.not_follower_message || "Hey! 👨‍🍳 I’d love to send you the free booklet, but it looks like you don't follow me yet. Tap follow on my profile and reply with the keyword again to get it instantly!");
    setDmMessage(editingCampaign?.dm_message || "Here is your exclusive Free Recipe Booklet! 📖 Inside you'll find 15 quick dinner recipes under 30 minutes! Let me know what you think.");
    setDmMessageType(editingCampaign?.dm_message_type || 'button');
    setButtons(editingCampaign?.dm_buttons || [
      { title: "Download PDF", url: "https://example.com/ebook.pdf", type: 'web_url' }
    ]);
    setIsAutopilot(editingCampaign?.is_autopilot || false);
    setAutopilotPrompt(editingCampaign?.autopilot_prompt || "You are an automated AI brand growth assistant for @creative_chef. Write an encouraging, highly personalized, and friendly reply DM. Mention their specific input, keep it under 3 sentences, and invite them to explore further. Write like a human, be polite, and include 1-2 relevant emojis!");
    setAutoReplyComment(editingCampaign?.auto_reply_comment || false);
    setCommentReplyText(editingCampaign?.comment_reply_text || "Sent you a DM! Check your messages 📬");
    setHideTriggerComment(editingCampaign?.hide_trigger_comment || false);
    setScheduleEnabled(editingCampaign?.schedule_enabled || false);
    setScheduleStart(editingCampaign?.schedule_start || "");
    setScheduleEnd(editingCampaign?.schedule_end || "");
    setPeakHoursEnabled(editingCampaign?.peak_hours_enabled || false);
    setPeakStartTime(editingCampaign?.peak_start_time || "09:00");
    setPeakEndTime(editingCampaign?.peak_end_time || "21:00");
    setPeakDays(editingCampaign?.peak_days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  };

  const handleAddKeyword = () => {
    const cleaned = keywordInput.trim().toUpperCase();
    if (cleaned && !keywords.includes(cleaned)) {
      setKeywords([...keywords, cleaned]);
      setKeywordInput("");
    }
  };

  const handleRemoveKeyword = (index: number) => {
    setKeywords(keywords.filter((_, idx) => idx !== index));
  };

  const handleAddButton = () => {
    if (!btnTitle.trim() || !btnUrl.trim()) return;
    setButtons([...buttons, { title: btnTitle.trim(), url: btnUrl.trim(), type: 'web_url' }]);
    setBtnTitle("");
    setBtnUrl("");
  };

  const handleRemoveButton = (index: number) => {
    setButtons(buttons.filter((_, idx) => idx !== index));
  };

  // References to support precise cursor tag injection
  const dmMessageTextareaRef = React.useRef<HTMLTextAreaElement>(null);
  const editTplContentTextareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Insert variable tag at active cursor selection of Main DM
  const handleInsertTag = (tag: string) => {
    const textarea = dmMessageTextareaRef.current;
    if (!textarea) {
      setDmMessage(prev => prev + ` ${tag}`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);

    const spaceBefore = before.endsWith(" ") || before.length === 0 ? "" : " ";
    const spaceAfter = after.startsWith(" ") || after.length === 0 ? "" : " ";

    const newText = before + spaceBefore + tag + spaceAfter + after;
    setDmMessage(newText);

    const newCursorPos = start + spaceBefore.length + tag.length + spaceAfter.length;
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  // Load Quick Reply message template
  const handleLoadTemplate = (content: string) => {
    setDmMessage(content);
    setTemplateSuccess("Quick Reply template loaded successfully!");
    setTimeout(() => setTemplateSuccess(null), 3000);
  };

  // Save current DM text as new Quick Reply template
  const handleSaveTemplate = () => {
    if (!newTemplateName.trim()) {
      setError("Please key in a name to save this template.");
      return;
    }
    if (!dmMessage.trim()) {
      setError("The message body is empty. Type some message content inside the editor first, then save.");
      return;
    }

    const isDuplicate = templates.some(t => t.name.toLowerCase() === newTemplateName.toLowerCase().trim());
    if (isDuplicate) {
      setError("A template with this name already exists. Please pick a separate name.");
      return;
    }

    const customTpl = {
      id: "tpl_custom_" + Date.now(),
      name: `✨ ${newTemplateName.trim()}`,
      content: dmMessage,
      category: newTemplateCategory
    };

    setTemplates(prev => [customTpl, ...prev]);
    setNewTemplateName("");
    setTemplateSuccess(`Successfully saved template: "${newTemplateName.trim()}"`);
    setTimeout(() => setTemplateSuccess(null), 3500);
    setError(""); // Clear error
  };

  const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTemplates(prev => prev.filter(t => t.id !== id));
    setTemplateSuccess("Template removed.");
    setTimeout(() => setTemplateSuccess(null), 2500);
  };

  // Manager-specific template editor insertion
  const handleInsertTagInManager = (tag: string) => {
    const textarea = editTplContentTextareaRef.current;
    if (!textarea) {
      setEditTplContent(prev => prev + ` ${tag}`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);

    const spaceBefore = before.endsWith(" ") || before.length === 0 ? "" : " ";
    const spaceAfter = after.startsWith(" ") || after.length === 0 ? "" : " ";

    const newText = before + spaceBefore + tag + spaceAfter + after;
    setEditTplContent(newText);

    const newCursorPos = start + spaceBefore.length + tag.length + spaceAfter.length;
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const handleManagerSave = () => {
    if (!editTplName.trim()) {
      setManagerError("Please enter a template name.");
      return;
    }
    if (!editTplContent.trim()) {
      setManagerError("Please enter template content text.");
      return;
    }

    if (editTplId) {
      // Editing existing
      setTemplates(prev => prev.map(t => {
        if (t.id === editTplId) {
          return { ...t, name: editTplName.trim(), content: editTplContent, category: editTplCategory };
        }
        return t;
      }));
      setManagerSuccess("Template updated successfully!");
    } else {
      // Creating new
      const isDuplicate = templates.some(t => t.name.toLowerCase() === editTplName.toLowerCase().trim());
      if (isDuplicate) {
        setManagerError("A template with this name already exists.");
        return;
      }

      const customTpl = {
        id: "tpl_custom_" + Date.now(),
        name: editTplName.trim().startsWith("✨") || editTplName.trim().startsWith("🎁") || editTplName.trim().startsWith("🏷️") || editTplName.trim().startsWith("📅") || editTplName.trim().startsWith("👋")
          ? editTplName.trim()
          : `✨ ${editTplName.trim()}`,
        content: editTplContent,
        category: editTplCategory
      };
      setTemplates(prev => [customTpl, ...prev]);
      setManagerSuccess("New Template created successfully!");
    }

    // Reset fields
    setEditTplId(null);
    setEditTplName("");
    setEditTplContent("");
    setEditTplCategory("lead_magnet");
    setManagerError("");
    setTimeout(() => setManagerSuccess(null), 3500);
  };

  const handleManagerEdit = (tpl: { id: string; name: string; content: string; category?: string }) => {
    setEditTplId(tpl.id);
    setEditTplName(tpl.name);
    setEditTplContent(tpl.content);
    setEditTplCategory(tpl.category || "other");
    setManagerError("");
    setManagerSuccess(null);
  };

  const handleManagerDelete = (id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
    if (editTplId === id) {
      setEditTplId(null);
      setEditTplName("");
      setEditTplContent("");
      setEditTplCategory("lead_magnet");
    }
    setManagerSuccess("Template deleted.");
    setTimeout(() => setManagerSuccess(null), 2500);
  };

  const handleRestoreDefaultTemplates = () => {
    const defaults = [
      {
        id: "tpl_lead_magnet",
        name: "🎁 Lead Magnet Delivery",
        content: "Hey {{username}}! Thanks for checking out our post. Here is your exclusive download link to the Guide: {{post_url}} 🚀 Let me know if you have any questions!",
        category: "lead_magnet"
      },
      {
        id: "tpl_discount",
        name: "🏷️ Promo Code Discount",
        content: "Woohoo! Here is your 15% discount code: EXTRA15. Use it at checkout to claim your deal! 🛍️ Click below to start shopping!",
        category: "promo"
      },
      {
        id: "tpl_booking",
        name: "📅 Booking consultation",
        content: "Hey {{first_name}}! Thanks for your interest. Let's get a call booked for us to chat. You can pick a slot that works best using our calendar!",
        category: "booking"
      },
      {
        id: "tpl_follow_greeting",
        name: "👋 VIP Welcome greeting",
        content: "Hi {{first_name}}! Thanks so much for following our profile and hanging out with us. Check out some of our recent content at {{post_url}}!",
        category: "engagement"
      }
    ];
    setTemplates(defaults);
    setManagerSuccess("Restored default templates!");
    setTimeout(() => setManagerSuccess(null), 3000);
  };

  const handleExportTemplates = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(templates, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `azeel_quick_reply_library_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setManagerSuccess("Template library exported successfully! Look for the downloaded JSON file.");
      setTimeout(() => setManagerSuccess(null), 4000);
    } catch (err: any) {
      setManagerError(`Export failed: ${err.message || err}`);
    }
  };

  const handleImportTemplates = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (!Array.isArray(parsed)) {
          throw new Error("JSON file must contain an array of template objects.");
        }

        const validTemplates = parsed.filter(item => {
          return item && typeof item === 'object' && typeof item.name === 'string' && typeof item.content === 'string';
        }).map(item => ({
          id: item.id || `tpl_imported_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          name: item.name,
          content: item.content,
          category: item.category || 'other'
        }));

        if (validTemplates.length === 0) {
          throw new Error("No valid quick reply templates found in the selected file.");
        }

        if (confirm(`Detected ${validTemplates.length} templates. Do you want to MERGE with existing templates? (Choose Cancel to completely OVERWRITE and REPLACE your library)`)) {
          setTemplates(prev => {
            const existingIds = new Set(prev.map(p => p.id));
            const existingNames = new Set(prev.map(p => p.name.toLowerCase()));
            const filteredNew = validTemplates.filter(t => !existingIds.has(t.id) && !existingNames.has(t.name.toLowerCase()));
            return [...filteredNew, ...prev];
          });
          setManagerSuccess(`Merged ${validTemplates.length} templates!`);
        } else {
          setTemplates(validTemplates);
          setManagerSuccess(`Replaced library with ${validTemplates.length} templates!`);
        }
        setTimeout(() => setManagerSuccess(null), 4000);
        if (e.target) e.target.value = "";
      } catch (err: any) {
        setManagerError(`Import failed: ${err.message || "Invalid JSON format"}`);
      }
    };
    reader.readAsText(file);
  };

  const handleSaveCampaign = () => {
    if (!name.trim()) {
      setError("Please specify a campaign name");
      return;
    }
    if (!triggerAnyComment && triggerType !== 'story_mention' && keywords.length === 0) {
      setError("Please add at least one trigger keyword, or toggle 'Trigger on any comment'.");
      return;
    }
    if (!dmMessage.trim()) {
      setError("Please enter your automated Instagram DM message contents");
      return;
    }

    const campaignData: Partial<Automation> = {
      ...(editingCampaign?.id ? { id: editingCampaign.id } : {}),
      name,
      status: editingCampaign?.status || 'active',
      trigger_type: triggerType,
      trigger_source: triggerSource,
      post_id: postId,
      trigger_keywords: keywords,
      keyword_match_type: matchType,
      trigger_on_any_comment: triggerAnyComment,
      require_follow: requireFollow,
      not_follower_action: notFollowerAction,
      not_follower_message: notFollowerMessage,
      dm_message: dmMessage,
      dm_message_type: dmMessageType,
      dm_buttons: buttons,
      is_autopilot: isAutopilot,
      autopilot_prompt: autopilotPrompt,
      auto_reply_comment: autoReplyComment,
      comment_reply_text: commentReplyText,
      hide_trigger_comment: hideTriggerComment,
      schedule_enabled: scheduleEnabled,
      schedule_start: scheduleStart,
      schedule_end: scheduleEnd,
      peak_hours_enabled: peakHoursEnabled,
      peak_start_time: peakStartTime,
      peak_end_time: peakEndTime,
      peak_days: peakDays,
      max_dm_limit_enabled: maxDmLimitEnabled,
      max_dm_limit: maxDmLimit,
      daily_quota_enabled: dailyQuotaEnabled,
      daily_quota: dailyQuota
    };

    try {
      localStorage.removeItem('azeel_automation_draft');
    } catch (e) {
      console.warn("Could not clear automation draft", e);
    }

    onSave(campaignData);
  };

  // Render Mobile Inbox bubble Preview
  const renderMockupDMs = () => {
    return (
      <div className="space-y-3.5">
        {/* If requireFollow gate is on, preview first */}
        {requireFollow && (
          <div className="self-start text-left max-w-[85%]">
            <div className="bg-slate-800 text-slate-400 text-[10px] px-2 py-0.5 rounded-full inline-block mb-1">Follower Verification Gate (Simulated Fail)</div>
            <div className="bg-slate-900 text-white p-3 rounded-2xl rounded-tl-sm text-xs border border-slate-800 shadow-sm leading-relaxed">
              {notFollowerAction === 'skip' ? (
                <em className="text-slate-500 font-serif italic">Silent Skip. (No message is sent if they do not follow)</em>
              ) : (
                notFollowerMessage
              )}
            </div>
          </div>
        )}

        {/* Regular DM bubble preview */}
        <div className="self-end text-left max-w-[85%] ml-auto">
          <div className="bg-rose-500/10 text-rose-300 text-[10px] px-2 py-0.5 rounded-full inline-block mb-1">Main Automation Response</div>
          <div className="bg-gradient-to-tr from-purple-600 to-indigo-600 text-white p-3.5 rounded-2xl rounded-tr-sm text-xs shadow-md leading-relaxed">
            {dmMessage || "Start composing your DM in step 4 to see real-time preview details!"}
          </div>
          
          {/* Action buttons list */}
          {buttons.length > 0 && (
            <div className="mt-1 space-y-1">
              {buttons.map((btn, idx) => (
                <div 
                  key={idx}
                  className="bg-slate-950/80 border border-slate-800 text-center py-2 rounded-xl text-[11px] font-semibold text-slate-200 flex items-center justify-center gap-1.5 hover:bg-slate-900 transition"
                >
                  <LinkIcon className="w-3 h-3 text-pink-400" />
                  <span>{btn.title || `Button ${idx + 1}`}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Comment Public Reply representation */}
        {autoReplyComment && (
          <div className="bg-purple-950/20 border border-purple-500/20 p-2.5 rounded-lg text-left text-[11px] mt-4 space-y-1 bg-slate-900 border border-slate-800">
            <span className="text-[9px] font-mono text-pink-400 font-bold uppercase tracking-wider block">💬 Simulated comment public reply</span>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-white">@creative_chef:</span>
              <span className="text-slate-300">{commentReplyText}</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderWorkflowChart = () => {
    return (
      <div className="w-full text-left bg-slate-950 rounded-2xl flex flex-col justify-start relative select-none">
        
        {/* Banner with general help instruction */}
        <div className="bg-[#111] border border-slate-850 p-3 rounded-xl flex items-start gap-2 text-left mb-4">
          <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <h4 className="text-[10.5px] font-bold text-slate-200">Interactive Logic Blueprint Board</h4>
            <p className="text-[9.5px] text-slate-500 leading-normal">
              This flowchart maps real-time user trigger events down to direct private message dispatches. 
              <span className="text-purple-400 font-semibold ml-0.5">Click any node block to jump and edit that step.</span>
            </p>
          </div>
        </div>

        {/* Graph rendering area */}
        <div className="flex flex-col items-center justify-start space-y-0 w-full relative">
          
          {/* Node 1: Webhook Trigger Event */}
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`w-full text-left rounded-xl border p-3 transition-all duration-200 cursor-pointer group active:scale-[0.98] ${
              step === 1 
                ? 'bg-purple-950/30 border-purple-500 shadow-md shadow-purple-500/10 scale-[1.01]' 
                : 'bg-slate-900/60 border-slate-850 hover:border-slate-700 hover:bg-slate-850'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[8px] uppercase font-mono tracking-widest font-bold px-1.5 py-0.5 rounded ${
                step === 1 ? 'bg-purple-500/25 text-purple-300 border border-purple-500/30' : 'bg-slate-950 border border-slate-850 text-slate-400'
              }`}>
                ⚡ Stage 1: Webhook Trigger
              </span>
              <span className="text-[8.5px] text-slate-500 group-hover:text-purple-400 transition">Jump to Edit</span>
            </div>
            
            <div className="flex items-start gap-2 mt-2">
              <div className={`p-1.5 rounded-lg shrink-0 ${
                step === 1 ? 'bg-purple-500/25 text-purple-300' : 'bg-slate-950 border border-slate-850 text-slate-400'
              }`}>
                {triggerType === 'comment' ? (
                  <MessageSquare className="w-3.5 h-3.5" />
                ) : triggerType === 'story_mention' ? (
                  <Instagram className="w-3.5 h-3.5 text-pink-400" />
                ) : (
                  <Zap className="w-3.5 h-3.5 text-yellow-400" />
                )}
              </div>
              <div className="space-y-0.5 min-w-0">
                <h4 className="text-[10.5px] font-bold text-slate-200 leading-tight truncate">
                  {triggerType === 'comment' ? 'Instagram Feed Comment' : triggerType === 'story_mention' ? 'Instagram Story Tag' : 'Instagram Private DM'}
                </h4>
                <p className="text-[9px] text-slate-450 leading-relaxed font-mono mt-0.5 block break-words">
                  {triggerType === 'comment' ? (
                    triggerAnyComment ? (
                      `Triggers on ANY comment (${triggerSource === 'any_post' ? 'all posts' : 'selected post'})`
                    ) : (
                      <span>Comment phrase: <strong className="text-pink-400 font-bold">"{keywords[0] || 'RECIPE'}"</strong> ({matchType})</span>
                    )
                  ) : triggerType === 'story_mention' ? (
                    'Any public story mention tagging @creative_chef'
                  ) : (
                    <span>DM phrase: <strong className="text-pink-400 font-bold">"{keywords[0] || 'VIPCODE'}"</strong> ({matchType})</span>
                  )}
                </p>
              </div>
            </div>
          </button>

          {/* Connector Line 1 */}
          <div className="w-8 h-8 flex flex-col items-center justify-center relative">
            <svg width="2" height="32" className="opacity-80">
              <line x1="1" y1="0" x2="1" y2="32" stroke="#a855f7" strokeWidth="2" strokeDasharray="3 3">
                <animate attributeName="stroke-dashoffset" values="30;0" dur="1s" repeatCount="indefinite" />
              </line>
            </svg>
            <div className="absolute top-1/2 -translate-y-1/2 bg-slate-950 border border-slate-850 rounded px-1.5 py-0.2 text-[7.5px] font-mono font-bold text-purple-400 uppercase tracking-widest leading-none">
              Inflow
            </div>
          </div>

          {/* Node 2: Relationship check */}
          <button
            type="button"
            onClick={() => setStep(2)}
            className={`w-full text-left rounded-xl border p-3 transition-all duration-200 cursor-pointer group active:scale-[0.98] ${
              step === 2 
                ? 'bg-blue-950/30 border-blue-500 shadow-md shadow-blue-500/10 scale-[1.01]' 
                : 'bg-slate-900/60 border-slate-850 hover:border-slate-700 hover:bg-slate-850'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[8px] uppercase font-mono tracking-widest font-bold px-1.5 py-0.5 rounded ${
                requireFollow ? 'bg-indigo-500/25 text-indigo-300 border border-indigo-500/30' : 'bg-slate-950 border border-slate-850 text-slate-400'
              }`}>
                👤 Stage 2: Relationship Filter
              </span>
              <span className="text-[8.5px] text-slate-500 group-hover:text-indigo-400 transition">Jump to Edit</span>
            </div>

            <div className="flex items-start gap-2 mt-2">
              <div className={`p-1.5 rounded-lg shrink-0 ${
                requireFollow ? 'bg-indigo-500/25 text-indigo-300' : 'bg-slate-950 border border-slate-850 text-slate-400'
              }`}>
                {requireFollow ? (
                  <Lock className="w-3.5 h-3.5 text-indigo-400" />
                ) : (
                  <Unlock className="w-3.5 h-3.5 text-slate-450" />
                )}
              </div>
              <div className="space-y-0.5">
                <h4 className="text-[10.5px] font-bold text-slate-200 leading-tight">
                  {requireFollow ? 'Follower Gate Verification Check' : 'By-Pass Follower Check'}
                </h4>
                <p className="text-[9px] text-slate-450 leading-relaxed font-sans mt-0.5">
                  {requireFollow ? (
                    notFollowerAction === 'skip' ? (
                      'Silently skips non-followers (no action taken)'
                    ) : (
                      'DM reminder instructions are sent to follow profile'
                    )
                  ) : (
                    'Dispatches rewards instantly to all eligible profile comments'
                  )}
                </p>
              </div>
            </div>
          </button>

          {/* Conditional Branching Splits */}
          {triggerType === 'comment' && autoReplyComment ? (
            <>
              {/* Branch Connecting curve */}
              <div className="w-full h-8 relative flex items-center justify-center">
                <svg width="220" height="32" className="absolute top-0 opacity-80" style={{ overflow: 'visible' }}>
                  <path d="M 110,0 C 110,12 35,8 35,32" stroke="#a855f7" strokeWidth="2" fill="none" strokeDasharray="3 3">
                    <animate attributeName="stroke-dashoffset" values="30;0" dur="1s" repeatCount="indefinite" />
                  </path>
                  <path d="M 110,0 C 110,12 185,8 185,32" stroke="#ec4899" strokeWidth="2" fill="none" strokeDasharray="3 3">
                    <animate attributeName="stroke-dashoffset" values="30;0" dur="1s" repeatCount="indefinite" />
                  </path>
                </svg>
                <div className="absolute top-1/2 -translate-y-1/2 bg-slate-950 border border-slate-850 rounded px-1.5 py-0.2 text-[7.5px] font-mono font-bold text-pink-400 uppercase tracking-widest leading-none">
                  Fork Output
                </div>
              </div>

              {/* Parallel Grid */}
              <div className="grid grid-cols-2 gap-2 w-full">
                {/* Public Reply comment */}
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className={`text-left rounded-xl border p-2 transition-all duration-200 cursor-pointer group active:scale-[0.98] flex flex-col justify-between ${
                    step === 3 
                      ? 'bg-purple-950/30 border-purple-500 shadow-md shadow-purple-500/10 scale-[1.01]' 
                      : 'bg-slate-900/60 border-slate-850 hover:border-slate-700 hover:bg-slate-850'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[7.5px] uppercase font-mono tracking-wide font-bold bg-purple-500/25 text-purple-300 px-1 py-0.2 rounded">
                        💬 Stage 3: Public Comment
                      </span>
                    </div>
                    <div className="flex items-start gap-1 w-full mt-1.5">
                      <MessageCircle className="w-3 h-3 text-purple-400 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <h4 className="text-[9.5px] font-bold text-slate-200 truncate">Immediate Reply</h4>
                        <p className="text-[8.5px] text-slate-450 truncate font-mono mt-0.5">
                          "{commentReplyText}"
                        </p>
                      </div>
                    </div>
                  </div>
                  {hideTriggerComment && (
                    <span className="text-[7.5px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded px-1.5 py-0.2 mt-2 inline-block">
                      Hide Comments Active
                    </span>
                  )}
                </button>

                {/* Inbox Private content */}
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className={`text-left rounded-xl border p-2 transition-all duration-200 cursor-pointer group active:scale-[0.98] flex flex-col justify-between ${
                    step === 4 
                      ? 'bg-pink-950/30 border-pink-500 shadow-md shadow-pink-500/10 scale-[1.01]' 
                      : 'bg-slate-900/60 border-slate-850 hover:border-slate-700 hover:bg-slate-850'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[7.5px] uppercase font-mono tracking-wide font-bold bg-pink-500/25 text-pink-300 px-1 py-0.2 rounded">
                        📬 Stage 4: Private DM
                      </span>
                    </div>
                    <div className="flex items-start gap-1 w-full mt-1.5">
                      {isAutopilot ? (
                        <Sparkles className="w-3 h-3 text-pink-450 shrink-0 mt-0.5" />
                      ) : (
                        <Send className="w-3 h-3 text-pink-450 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <h4 className="text-[9.5px] font-bold text-slate-200 truncate">
                          {isAutopilot ? 'AI Autopilot' : 'Custom Static'}
                        </h4>
                        <p className="text-[8.5px] text-slate-450 truncate font-mono mt-0.5">
                          {isAutopilot ? autopilotPrompt : dmMessage}
                        </p>
                      </div>
                    </div>
                  </div>
                  <span className="text-[7.5px] font-mono text-slate-500 bg-slate-950 border border-slate-850 px-1.5 py-0.2 rounded mt-2 inline-block self-start">
                    {dmMessageType === 'button' ? `${buttons.length} buttons` : 'text content'}
                  </span>
                </button>
              </div>

              {/* Split converging line */}
              <div className="w-full h-8 relative flex items-center justify-center">
                <svg width="220" height="32" className="absolute top-0 opacity-80" style={{ overflow: 'visible' }}>
                  <path d="M 35,0 C 35,16 110,12 110,32" stroke="#a855f7" strokeWidth="2" fill="none" strokeDasharray="3 3" />
                  <path d="M 185,0 C 185,16 110,12 110,32" stroke="#ec4899" strokeWidth="2" fill="none" strokeDasharray="3 3">
                    <animate attributeName="stroke-dashoffset" values="30;0" dur="1s" repeatCount="indefinite" />
                  </path>
                </svg>
              </div>
            </>
          ) : (
            <>
              {/* Standard single connector */}
              <div className="w-8 h-8 flex flex-col items-center justify-center relative">
                <svg width="2" height="32" className="opacity-80">
                  <line x1="1" y1="0" x2="1" y2="32" stroke="#a855f7" strokeWidth="2" strokeDasharray="3 3">
                    <animate attributeName="stroke-dashoffset" values="30;0" dur="1s" repeatCount="indefinite" />
                  </line>
                </svg>
                <div className="absolute top-1/2 -translate-y-1/2 bg-slate-950 border border-slate-850 rounded px-1.5 py-0.2 text-[7.5px] font-mono font-bold text-purple-400 uppercase tracking-widest leading-none">
                  Relay
                </div>
              </div>

              {/* Node 4: Private DM Dispatch */}
              <button
                type="button"
                onClick={() => setStep(4)}
                className={`w-full text-left rounded-xl border p-3 transition-all duration-200 cursor-pointer group active:scale-[0.98] ${
                  step === 4 
                    ? 'bg-pink-950/30 border-pink-500 shadow-md shadow-pink-500/10 scale-[1.01]' 
                    : 'bg-slate-900/60 border-slate-850 hover:border-slate-700 hover:bg-slate-850'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[8px] uppercase font-mono tracking-widest font-bold px-1.5 py-0.5 rounded ${
                    isAutopilot ? 'bg-pink-500/25 text-pink-300 border border-pink-500/30 font-bold' : 'bg-slate-950 border border-slate-855 text-slate-400'
                  }`}>
                    📬 Stage 4: Inbox Private DM Deliverer
                  </span>
                  <span className="text-[8.5px] text-slate-500 group-hover:text-pink-400 transition">Jump to Edit</span>
                </div>

                <div className="flex items-start gap-2 mt-2">
                  <div className={`p-1.5 rounded-lg shrink-0 ${
                    isAutopilot ? 'bg-pink-500/25 text-pink-300' : 'bg-slate-950 border border-slate-850 text-slate-400'
                  }`}>
                    {isAutopilot ? (
                      <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                    ) : (
                      <Send className="w-3.5 h-3.5 text-pink-400" />
                    )}
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <h4 className="text-[10.5px] font-bold text-slate-200 leading-tight">
                      {isAutopilot ? 'Gemini AI Autopilot Generator' : 'Standard Inbox Message template'}
                    </h4>
                    <p className="text-[9px] text-slate-450 leading-relaxed font-mono mt-0.5 max-w-full truncate block">
                      {isAutopilot ? autopilotPrompt : (dmMessage || 'Awaiting DM template configuration...')}
                    </p>
                  </div>
                </div>

                {!isAutopilot && buttons.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1 border-t border-slate-850/60 pt-2">
                    {buttons.map((btn, bIdx) => (
                      <span key={bIdx} className="text-[8px] font-mono bg-slate-950 border border-slate-850 text-slate-405 rounded-md px-1 py-0.2">
                        🔗 {btn.title || 'Action link button'}
                      </span>
                    ))}
                  </div>
                )}
              </button>

              <div className="w-8 h-8 flex flex-col items-center justify-center relative">
                <svg width="2" height="32" className="opacity-80">
                  <line x1="1" y1="0" x2="1" y2="32" stroke="#ec4899" strokeWidth="2" strokeDasharray="3 3">
                    <animate attributeName="stroke-dashoffset" values="30;0" dur="1s" repeatCount="indefinite" />
                  </line>
                </svg>
              </div>
            </>
          )}

          {/* Node 5: Lifecycle Scheduler & Safety Limit check */}
          <button
            type="button"
            onClick={() => setStep(5)}
            className={`w-full text-left rounded-xl border p-3 transition-all duration-200 cursor-pointer group active:scale-[0.98] ${
              step === 5 
                ? 'bg-amber-950/30 border-amber-500 shadow-md shadow-amber-500/10 scale-[1.01]' 
                : 'bg-slate-900/60 border-slate-850 hover:border-slate-700 hover:bg-slate-850'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[8px] uppercase font-mono tracking-widest font-bold px-1.5 py-0.5 rounded ${
                scheduleEnabled || peakHoursEnabled ? 'bg-amber-500/25 text-amber-300 border border-amber-500/30 font-bold' : 'bg-slate-950 border border-slate-855 text-slate-400'
              }`}>
                🛡️ Stage 5: Safety safeguards & runtime
              </span>
              <span className="text-[8.5px] text-slate-500 group-hover:text-amber-400 transition">Jump to Edit</span>
            </div>

            <div className="flex items-start gap-2 mt-2">
              <div className={`p-1.5 rounded-lg shrink-0 ${
                scheduleEnabled || peakHoursEnabled ? 'bg-amber-500/25 text-amber-300' : 'bg-slate-950 border border-slate-850 text-slate-450'
              }`}>
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="space-y-1.5 w-full min-w-0">
                <h4 className="text-[10.5px] font-bold text-slate-200 leading-tight">
                  Lifecycle Schedulers & Spammer Protection Caps
                </h4>
                
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[8.5px] text-slate-400 font-mono">
                  <div className="flex items-center gap-1">
                    <span className="text-slate-550">⏱️ Hours:</span>
                    <span className="text-slate-350 truncate">{peakHoursEnabled ? `${peakStartTime}-${peakEndTime}` : '24/7 routing'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-550">📅 Window:</span>
                    <span className="text-slate-350 truncate">{scheduleEnabled ? 'Active Schedule' : 'Continuous'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-555">🔒 Life-Limit:</span>
                    <span className="text-pink-400 font-bold truncate">{maxDmLimitEnabled ? `${maxDmLimit} DMs` : 'Unlimited'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-555">🛡️ Daily cap:</span>
                    <span className="text-amber-405 font-bold truncate">{dailyQuotaEnabled ? `${dailyQuota} DMs/d` : 'Unlimited'}</span>
                  </div>
                </div>
              </div>
            </div>
          </button>

          {/* Converge on success indicator */}
          <div className="w-8 h-8 flex flex-col items-center justify-center relative">
            <svg width="2" height="32" className="opacity-80">
              <line x1="1" y1="0" x2="1" y2="32" stroke="#475569" strokeWidth="2" strokeDasharray="3 3" />
            </svg>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-850 px-3 py-1 rounded-full shadow text-[8.5px] font-mono font-bold text-emerald-400 uppercase tracking-widest leading-none shrink-0 select-none">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Operational Campaign Blueprinted</span>
          </div>

        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="hover:bg-slate-900 border border-slate-800 p-2 rounded-lg transition"
          >
            <ArrowLeft className="w-4 h-4 text-slate-300" />
          </button>
          <div>
            <h2 className="font-display font-bold text-xl text-white">
              {editingCampaign ? "Edit Campaign Automation" : "Create New Campaign"}
            </h2>
            <p className="text-xs text-slate-400">Step-by-step visual DM funnel config wizard.</p>
          </div>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-850 px-3 py-1.5 rounded-xl">
          {[1, 2, 3, 4, 5].map((s) => (
            <div 
              key={s} 
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${step === s ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white scale-110' : step > s ? 'bg-slate-850 text-emerald-400' : 'bg-slate-900 text-slate-500'}`}
            >
              {step > s ? <Check className="w-3 h-3" /> : s}
            </div>
          ))}
        </div>
      </div>

      {hasRestoredDraft && (
        <div className="bg-gradient-to-r from-purple-950/40 to-indigo-950/40 border border-purple-500/20 rounded-xl p-4 text-xs text-slate-300 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-purple-400 shrink-0 animate-pulse" />
            <div>
              <p className="font-bold text-slate-200">Restored Draft Progress</p>
              <p className="text-[11px] text-slate-400 mt-0.5">We found an auto-saved session for this campaign. You can continue designing or clear and start fresh.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClearDraft}
            className="px-3 py-1.5 bg-red-950/35 hover:bg-red-950/50 text-red-400 hover:text-red-300 rounded-lg text-[11px] font-semibold border border-red-500/10 transition flex items-center gap-1 cursor-pointer whitespace-nowrap animate-pulse"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Draft</span>
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-950/40 border border-red-500/20 rounded-xl p-4 text-xs text-red-200 flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Main Grid: Config options on the Left, Live iPhone preview on the Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column Builder */}
        <div className="lg:col-span-7 bg-slate-950 rounded-2xl border border-slate-850 p-6 space-y-6 text-left">
          
          {/* Campaign Name Header (Constant across steps) */}
          <div>
            <label className="text-xs text-slate-400 block mb-1">Campaign Title Label:</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:border-purple-500/60 outline-none font-medium" 
              placeholder="e.g. VIP Chef eBook Giveaway"
            />
          </div>

          <hr className="border-slate-900" />

          {/* STEP 1: SELECT TRIGGER TYPE */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-200">Step 1: Choose Interaction Trigger Type</h3>
                <p className="text-xs text-slate-500">Pick how your Instagram prospect will initiate the campaign.</p>
              </div>

              <div className="grid grid-cols-1 gap-3.5">
                
                {/* Comment reply Trigger */}
                <button
                  onClick={() => {
                    setTriggerType('comment');
                    setError("");
                  }}
                  className={`p-4 rounded-xl border text-left transition ${triggerType === 'comment' ? 'bg-purple-950/20 border-purple-500/50' : 'bg-slate-900/40 border-slate-850 hover:border-slate-800'}`}
                >
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4.5 h-4.5 text-purple-400" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-200 block">Comments on Post or Reel</span>
                      <span className="text-[11px] text-slate-400 block mt-1">Triggers when a prospect comments specified keywords on Reels or picture posts. Boosts post engagement!</span>
                    </div>
                  </div>
                </button>

                {/* DM Keyword Trigger */}
                <button
                  onClick={() => {
                    setTriggerType('dm_keyword');
                    setError("");
                  }}
                  className={`p-4 rounded-xl border text-left transition ${triggerType === 'dm_keyword' ? 'bg-pink-950/20 border-pink-500/50' : 'bg-slate-900/40 border-slate-850 hover:border-slate-800'}`}
                >
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-pink-500/10 flex items-center justify-center shrink-0">
                      <Instagram className="w-4.5 h-4.5 text-pink-400" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-200 block">Direct Message (DM) Keywords</span>
                      <span className="text-[11px] text-slate-400 block mt-1">Triggers when prospects send a private message containing exact prompt triggers. Great for story CTA conversion.</span>
                    </div>
                  </div>
                </button>

                {/* Story Mention Trigger */}
                <button
                  onClick={() => {
                    setTriggerType('story_mention');
                    setError("");
                  }}
                  className={`p-4 rounded-xl border text-left transition ${triggerType === 'story_mention' ? 'bg-amber-950/20 border-amber-500/50' : 'bg-slate-900/40 border-slate-850 hover:border-slate-800'}`}
                >
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4.5 h-4.5 text-amber-400" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-200 block">Story Mention Shoutout</span>
                      <span className="text-[11px] text-slate-400 block mt-1">Triggers when prospects mention your @handle in their Stories. Instantly converts UGC shares with discount incentives.</span>
                    </div>
                  </div>
                </button>
              </div>

              {triggerType === 'comment' && (
                <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-850/80 space-y-3">
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-widest block">Comment Source Criteria:</span>
                  <div className="grid grid-cols-2 gap-3.5">
                    <button
                      type="button"
                      onClick={() => setTriggerSource('any_post')}
                      className={`py-2 px-3.5 rounded-lg border text-xs font-semibold hover:border-slate-700 transition ${triggerSource === 'any_post' ? 'bg-purple-600/15 border-purple-500/60 text-purple-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}
                    >
                      Any Post / Reel
                    </button>
                    <button
                      type="button"
                      onClick={() => setTriggerSource('specific_post')}
                      className={`py-2 px-3.5 rounded-lg border text-xs font-semibold hover:border-slate-700 transition ${triggerSource === 'specific_post' ? 'bg-purple-600/15 border-purple-500/60 text-purple-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}
                    >
                      Specific Post ID
                    </button>
                  </div>

                  {triggerSource === 'specific_post' && (
                    <div className="space-y-1 mt-3">
                      <label className="text-[10px] text-slate-400">Instagram Media URL or Media ID:</label>
                      <input 
                        type="text" 
                        value={postId}
                        onChange={(e) => setPostId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-purple-500"
                        placeholder="e.g. CgS78_Yt6P1"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: SET PAYLOAD KEYWORDS */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-200">Step 2: Add Trigger Keywords</h3>
                <p className="text-xs text-slate-500">Add key phrases that drive the automated reply payload.</p>
              </div>

              {triggerType === 'comment' && (
                <div className="flex items-center gap-2 bg-slate-900 border border-slate-800/60 p-3 rounded-lg">
                  <input 
                    type="checkbox" 
                    id="triggerAnyComment" 
                    checked={triggerAnyComment}
                    onChange={(e) => setTriggerAnyComment(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-800 text-purple-500 focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="triggerAnyComment" className="text-xs text-slate-300 hover:text-white cursor-pointer select-none">
                    Trigger on ANY comment (No keyword filters required!)
                  </label>
                </div>
              )}

              {!triggerAnyComment && triggerType !== 'story_mention' ? (
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-1">Trigger Match Configuration:</span>
                    <div className="grid grid-cols-3 gap-2">
                      {(['exact', 'contains', 'starts_with'] as KeywordMatchType[]).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setMatchType(type)}
                          className={`py-1.5 rounded text-[11px] font-mono uppercase tracking-wider border hover:border-slate-700 transition ${matchType === type ? 'bg-pink-600/10 border-pink-500/40 text-pink-400' : 'bg-slate-900 border-slate-850 text-slate-400'}`}
                        >
                          {type.replace("_", " ")}
                        </button>
                      ))}
                    </div>
                  </div>

                  <hr className="border-slate-900" />

                  <div className="space-y-2">
                    <label className="text-[11px] text-slate-400">Trigger Keywords List (Uppercase Recommended):</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={keywordInput}
                        onChange={(e) => setKeywordInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
                        className="bg-slate-905 border border-slate-850 rounded-lg px-3 py-2 text-xs text-indigo-300 font-mono outline-none flex-1 focus:border-purple-500"
                        placeholder="e.g. VIPCODE, DISCOUNTPDF, PRICE"
                      />
                      <button 
                        type="button"
                        onClick={handleAddKeyword}
                        className="bg-purple-600 hover:bg-purple-500 font-semibold text-white px-4 py-2 rounded-lg text-xs"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {keywords.length === 0 ? (
                        <span className="text-xs text-slate-500 italic">No keywords added yet. Add one above!</span>
                      ) : (
                        keywords.map((kw, idx) => (
                          <div key={idx} className="bg-purple-950/40 border border-purple-500/30 text-purple-300 px-3 py-1 rounded-full text-xs font-mono flex items-center gap-1.5">
                            <span>{kw}</span>
                            <button 
                              onClick={() => handleRemoveKeyword(idx)}
                              className="hover:text-pink-400 transition"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-850 text-center text-xs text-slate-400">
                  {triggerType === 'story_mention' ? (
                    <span>Story mentions automatically trigger on ANY shoutout tagging your profile handle. No keyword configurations required!</span>
                  ) : (
                    <span>Trigger Any Comment is enabled. This campaign will fire on every single comment registered on your target posts!</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 3: CONFIGURE FOLLOWER GAITING */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-200">Step 3: Establish Follow-Gate Check</h3>
                <p className="text-xs text-slate-500">Require automated DM targets to follow your feed prior to receipt.</p>
              </div>

              <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl">
                <div>
                  <span className="text-xs font-semibold text-slate-200 block">Require Audience Follow Check</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Increases organic follower metrics drastically.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setRequireFollow(!requireFollow)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors focus:ring-0 ${requireFollow ? 'bg-purple-600' : 'bg-slate-800'}`}
                >
                  <p className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${requireFollow ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>

              {requireFollow && (
                <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-850 space-y-4">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-2">Failure Action Strategy:</span>
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        onClick={() => setNotFollowerAction('skip')}
                        className={`py-2 px-3.5 rounded-lg border text-xs text-left transition ${notFollowerAction === 'skip' ? 'bg-purple-600/15 border-purple-500/60 text-purple-300' : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'}`}
                      >
                        <span className="font-semibold block">A. Skip Entire Workflow</span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">Ignore non-followers entirely. Do not send any warnings, comments, or DMs.</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setNotFollowerAction('send_follow_message')}
                        className={`py-2 px-3.5 rounded-lg border text-xs text-left transition ${notFollowerAction === 'send_follow_message' ? 'bg-purple-600/15 border-purple-500/60 text-purple-300' : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'}`}
                      >
                        <span className="font-semibold block">B. Send customized gate message</span>
                        <span className="text-[10px] text-slate-500 block mt-0.5">Prompt the prospect to follow you first to unlock the resource download.</span>
                      </button>
                    </div>
                  </div>

                  {notFollowerAction === 'send_follow_message' && (
                    <div className="space-y-1.5">
                      <label className="text-[10px] text-slate-400">Custom Gated Follow Call-to-Action:</label>
                      <textarea 
                        value={notFollowerMessage}
                        onChange={(e) => setNotFollowerMessage(e.target.value)}
                        className="w-full h-24 bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-purple-400 resize-none font-sans"
                        placeholder="Tell them to follow and reply again..."
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 4: COMPOSE AUTOMATED MESSAGE */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-200">Step 4: Compose Automated DM + Comments Reply</h3>
                <p className="text-xs text-slate-500">Edit the message bubble templates dispatched to eligible leads.</p>
              </div>

              {/* Quick Reply Template Section */}
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-1">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-purple-400" />
                      <span className="text-xs font-semibold text-slate-150">⚡ One-Click Quick Reply Templates</span>
                    </div>
                    <p className="text-[11px] text-slate-500">Pick from scripts to populate your automated flow instantly.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsTemplateManagerOpen(true);
                      setEditTplId(null);
                      setEditTplName("");
                      setEditTplContent("");
                      setManagerError("");
                      setManagerSuccess(null);
                    }}
                    className="px-3 py-1.5 bg-purple-600/15 hover:bg-purple-600/30 text-purple-300 hover:text-white border border-purple-500/20 hover:border-purple-500/40 rounded-lg text-[10.5px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Manage Templates System</span>
                  </button>
                </div>

                {/* Templates Selector List Filters & Tabs */}
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5 pb-1 border-b border-slate-850/50">
                    {[
                      { id: "all", name: "All Templates", emoji: "⚡" },
                      { id: "lead_magnet", name: "Lead Gen", emoji: "🎁" },
                      { id: "promo", name: "Discounts", emoji: "🏷️" },
                      { id: "booking", name: "Bookings", emoji: "📅" },
                      { id: "engagement", name: "Greetings", emoji: "👋" },
                      { id: "other", name: "Others", emoji: "💬" }
                    ].map((cat) => {
                      const count = templates.filter(t => cat.id === "all" || (t.category || "other") === cat.id).length;
                      const isActive = activeStep4Category === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setActiveStep4Category(cat.id)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold transition-all border active:scale-95 cursor-pointer ${
                            isActive
                              ? "bg-purple-600 border-purple-500 text-white shadow-md shadow-purple-500/10 scale-[1.02]"
                              : "bg-slate-950/80 hover:bg-slate-900 border-slate-850 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          <span>{cat.emoji}</span>
                          <span>{cat.name}</span>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono ${
                            isActive ? "bg-white/20 text-white" : "bg-slate-900 text-slate-500"
                          }`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Templates Selector List */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(() => {
                      const filtered = templates.filter(t => 
                        activeStep4Category === "all" || (t.category || "other") === activeStep4Category
                      );

                      if (filtered.length === 0) {
                        return (
                          <div className="col-span-full text-center py-6 bg-slate-950/40 rounded-xl border border-dashed border-slate-850/50">
                            <p className="text-[11px] text-slate-500 font-medium">No templates stored in this category category. Save one below!</p>
                          </div>
                        );
                      }

                      return filtered.map((tpl) => {
                        const translated = getTranslatedTemplate(tpl);
                        return (
                          <div 
                            key={tpl.id}
                            onClick={() => handleLoadTemplate(translated.content)}
                            className="group bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-purple-500/50 p-3 rounded-xl transition cursor-pointer text-left relative flex flex-col justify-between min-h-[76px]"
                            title="Click to load this template text"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-slate-200 group-hover:text-purple-300 transition line-clamp-1">{translated.name}</span>
                              <div className="flex items-center gap-1 shrink-0">
                                <span className="text-[8.5px] font-mono text-[9px] bg-slate-900 px-1 py-0.2 rounded uppercase tracking-wider text-slate-500">
                                  {tpl.category === "lead_magnet" && "Lead Gen"}
                                  {tpl.category === "promo" && "Discount"}
                                  {tpl.category === "booking" && "Booking"}
                                  {tpl.category === "engagement" && "Greeting"}
                                  {(!tpl.category || tpl.category === "other") && "Other"}
                                </span>
                                {tpl.id.startsWith("tpl_custom_") && (
                                  <button
                                    type="button"
                                    onClick={(e) => handleDeleteTemplate(tpl.id, e)}
                                    className="text-slate-500 hover:text-red-400 p-0.5 rounded transition"
                                    title="Delete template"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <p className="text-[10px] text-slate-400 line-clamp-2 mt-1 leading-relaxed font-sans">{tpl.content}</p>
                          </div>
                        </div>
                      );
                    });
                  })()}
                  </div>
                </div>

                {/* Save current draft as template */}
                <div className="bg-slate-905 p-3.5 rounded-xl border border-slate-950/80 space-y-3">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">💾 Save Current Write-Up to Global Library</span>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input 
                      type="text"
                      value={newTemplateName}
                      onChange={(e) => setNewTemplateName(e.target.value)}
                      placeholder="Template nickname (e.g. Coupon Drop)"
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-650 outline-none focus:border-purple-500 font-sans"
                    />
                    
                    <select
                      value={newTemplateCategory}
                      onChange={(e) => setNewTemplateCategory(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white outline-none focus:border-purple-500 font-sans font-medium"
                    >
                      <option value="lead_magnet">🎁 Lead Generation</option>
                      <option value="promo">🏷️ Discount & Promo</option>
                      <option value="booking">📅 Bookings & Consultation</option>
                      <option value="engagement">👋 Follower Greetings</option>
                      <option value="other">💬 General / Other</option>
                    </select>

                    <button
                      type="button"
                      onClick={handleSaveTemplate}
                      className="bg-purple-600 hover:bg-purple-500 font-bold text-xs text-white px-3.5 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer whitespace-nowrap"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save into Library</span>
                    </button>
                  </div>
                </div>

                {/* Templates status alert */}
                {templateSuccess && (
                  <div className="bg-emerald-950/40 border border-emerald-500/20 text-emerald-300 rounded-lg py-2 px-3 text-[10.5px] font-semibold flex items-center gap-2 animate-fade-in">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{templateSuccess}</span>
                  </div>
                )}
              </div>

              {/* Premium Searchable Categorized Dynamic Token Helper Menu */}
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-purple-300 uppercase tracking-widest block font-bold">⚡ Dynamic Token Injector Hub</span>
                    <p className="text-[11px] text-slate-400 font-sans leading-tight">Click any placeholder card to instantly insert it into your active cursor selection slot.</p>
                  </div>

                  {/* Search box for tags */}
                  <div className="relative max-w-xs w-full sm:w-48">
                    <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-500" />
                    <input 
                      type="text"
                      placeholder="Search tokens..."
                      value={tagSearchQuery}
                      onChange={(e) => setTagSearchQuery(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg pl-8 pr-2.5 py-1 text-[11px] text-white placeholder-slate-600 outline-none focus:border-purple-500 font-sans"
                    />
                  </div>
                </div>

                {/* Filter categories tabs */}
                <div className="flex flex-wrap gap-1 border-b border-slate-850/65 pb-2">
                  {[
                    { id: "all", label: "🌐 All Tokens" },
                    { id: "profile", label: "👤 User Profiles" },
                    { id: "context", label: "💬 Post Context" },
                    { id: "util", label: "⚡ Key Utilities" }
                  ].map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setTagCategoryFilter(category.id as any)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded transition-all cursor-pointer ${
                        tagCategoryFilter === category.id 
                          ? "bg-purple-600/15 border border-purple-500/30 text-purple-300 scale-[1.02]" 
                          : "bg-slate-950/20 text-slate-500 hover:text-slate-350"
                      }`}
                    >
                      {category.label}
                    </button>
                  ))}
                </div>

                {/* Clickable token selector grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {(() => {
                    const filtered = AVAILABLE_PLACEHOLDERS.filter(p => {
                      const matchesCategory = tagCategoryFilter === "all" || p.category === tagCategoryFilter;
                      const matchesSearch = p.tag.toLowerCase().includes(tagSearchQuery.toLowerCase()) || 
                        p.label.toLowerCase().includes(tagSearchQuery.toLowerCase()) ||
                        p.description.toLowerCase().includes(tagSearchQuery.toLowerCase());
                      return matchesCategory && matchesSearch;
                    });

                    if (filtered.length === 0) {
                      return (
                        <div className="col-span-full text-center py-4 text-slate-500 text-[10.5px]">
                          No token placeholders found matching "{tagSearchQuery}".
                        </div>
                      );
                    }

                    return filtered.map((item) => (
                      <button
                        key={item.tag}
                        type="button"
                        onClick={() => handleInsertTag(item.tag)}
                        className="flex flex-col text-left p-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-purple-500/50 transition duration-155 group cursor-pointer active:scale-[0.98]"
                        title={`Click to insert ${item.tag}`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <code className="text-[10.5px] font-mono text-pink-400 group-hover:text-pink-300 font-semibold">{item.tag}</code>
                          <span className="text-[8.5px] font-mono font-bold bg-white/5 border border-white/5 text-slate-500 group-hover:text-slate-400 uppercase tracking-widest px-1.5 py-0.2 rounded-md">
                            renders: "{item.example}"
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-200 mt-1">{item.label}</span>
                        <span className="text-[9px] text-slate-550 leading-normal line-clamp-1">{item.description}</span>
                      </button>
                    ));
                  })()}
                </div>
              </div>

              {/* AI Autopilot Mode Component */}
              <div className={`p-4 rounded-xl border transition-all ${isAutopilot ? 'bg-gradient-to-br from-indigo-950/40 to-purple-950/30 border-purple-500/40 shadow-lg shadow-purple-500/5' : 'bg-slate-900/40 border-slate-850'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${isAutopilot ? 'bg-purple-500/20 text-purple-300' : 'bg-slate-855 text-slate-400'}`}>
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-200">Azeel Smart AI Autopilot</span>
                        <span className="bg-purple-500/10 text-purple-300 text-[8px] font-bold px-1.5 py-0.2 rounded-full uppercase tracking-wider border border-purple-500/20">NEW</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block">Uses Gemini to draft personalized, dynamic comment or DM replies on-the-fly.</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAutopilot(!isAutopilot)}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors focus:ring-0 ${isAutopilot ? 'bg-purple-600' : 'bg-slate-800'}`}
                  >
                    <p className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${isAutopilot ? 'translate-x-4' : 'translate-x-0'}`} />
                  </button>
                </div>

                {isAutopilot && (
                  <div className="mt-3.5 space-y-2.5 pt-3.5 border-t border-purple-500/10 animate-fade-in">
                    <div className="space-y-1">
                      <label className="text-[10px] text-purple-300 font-bold uppercase tracking-wider block">AI Behavior Prompt & Instructions:</label>
                      <textarea
                        value={autopilotPrompt}
                        onChange={(e) => setAutopilotPrompt(e.target.value)}
                        className="w-full h-20 bg-slate-950/80 border border-purple-500/20 focus:border-purple-400/80 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none resize-none font-sans"
                        placeholder="Define how the AI will represent your brand when generating responses..."
                      />
                    </div>
                    <div className="bg-purple-500/5 rounded-lg p-2.5 border border-purple-500/10 text-[10px] text-purple-300 leading-normal">
                      💡 <strong>Smart Fallback:</strong> If the AI is busy or rate limits apply, Azeel automatically falls back to your static message written down below to guarantee 100% campaign message availability.
                    </div>
                  </div>
                )}
              </div>

              {/* Message Content */}
              <div className="space-y-1">
                <label className="text-xs text-slate-400">{isAutopilot ? "Automated Message Bubble Text (Fallback default / Base Prompt contextualizer):" : "Automated Message Bubble Text:"}</label>
                <textarea 
                  ref={dmMessageTextareaRef}
                  value={dmMessage}
                  onChange={(e) => setDmMessage(e.target.value)}
                  className="w-full h-28 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-purple-400 resize-none"
                  placeholder="Craft your ManyChat style response here..."
                />
                {/* Auto-Translate Action Bar */}
                <div className="flex items-center justify-between px-1 py-0.5 mt-1">
                  <span className="text-[10px] text-slate-500 font-mono">
                    Workspace language: <span className="text-purple-400 font-bold uppercase">{language}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleAutoTranslateMessage}
                    className="flex items-center gap-1 bg-purple-950/40 hover:bg-purple-950/70 border border-purple-500/20 hover:border-purple-500/40 text-purple-300 hover:text-purple-200 text-[10px] font-bold px-2.5 py-1 rounded-lg transition whitespace-nowrap cursor-pointer"
                    title="Translate current message draft matching selected language"
                  >
                    <Sparkles className="w-3 h-3 text-purple-400 animate-pulse" />
                    <span>Auto-Translate to {SUPPORTED_LANGUAGES.find(l => l.code === language)?.name}</span>
                  </button>
                </div>
              </div>

              {/* Configure DM Call to action buttons */}
              <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl space-y-3">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">Configure DM CTA Link Buttons ({buttons.length}/3 max):</span>
                
                {buttons.length > 0 && (
                  <div className="space-y-1.5">
                    {buttons.map((btn, idx) => (
                      <div key={idx} className="bg-slate-950 p-2.5 rounded-lg border border-slate-850 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <LinkIcon className="text-indigo-400 w-3.5 h-3.5" />
                          <span className="font-semibold text-white">{btn.title}</span>
                          <span className="text-[10px] font-mono text-slate-500">({btn.url})</span>
                        </div>
                        <button 
                          onClick={() => handleRemoveButton(idx)}
                          className="text-slate-500 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {buttons.length < 3 && (
                  <div className="space-y-2 mt-2 pt-2 border-t border-slate-900/60">
                    <div className="grid grid-cols-2 gap-2">
                      <input 
                        type="text" 
                        value={btnTitle}
                        onChange={(e) => setBtnTitle(e.target.value)}
                        placeholder="Button Title (e.g. Download PDF)" 
                        className="bg-slate-950 border border-slate-850 rounded px-2 py-1.5 text-xs text-white"
                      />
                      <input 
                        type="text" 
                        value={btnUrl}
                        onChange={(e) => setBtnUrl(e.target.value)}
                        placeholder="Link URL (e.g. https://...)" 
                        className="bg-slate-950 border border-slate-850 rounded px-2 py-1.5 text-xs text-white"
                      />
                    </div>
                    <button 
                      type="button"
                      onClick={handleAddButton}
                      className="text-[11px] font-semibold text-purple-400 flex items-center gap-1 active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Link Button
                    </button>
                  </div>
                )}
              </div>

              {/* Post comment Public Auto Reply Integration */}
              {triggerType === 'comment' && (
                <div className="bg-slate-900/60 border border-slate-850 p-4 rounded-xl space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-slate-200 block font-sans">Automatic Reply to Comment (Public)</span>
                      <span className="text-[10px] text-slate-500 block">Leaves a public reply on the commenter's thread.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAutoReplyComment(!autoReplyComment)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors focus:ring-0 ${autoReplyComment ? 'bg-pink-600' : 'bg-slate-800'}`}
                    >
                      <p className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${autoReplyComment ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>

                  {autoReplyComment && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400">Public Reply Text:</span>
                      <input 
                        type="text" 
                        value={commentReplyText}
                        onChange={(e) => setCommentReplyText(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:border-pink-500/50 outline-none"
                        placeholder="e.g. Sent you a DM! Check your requests bucket 📬"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="hideTriggerComment" 
                      checked={hideTriggerComment}
                      onChange={(e) => setHideTriggerComment(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-800 text-purple-500 focus:ring-0 cursor-pointer"
                    />
                    <label htmlFor="hideTriggerComment" className="text-[11px] text-slate-400 hover:text-white cursor-pointer select-none">
                      Hide original trigger comment (Keeps your post feed clean)
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: CALENDAR SCHEDULING & PEAK HOURS */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-bold text-slate-200">Step 5: Calendar Scheduling & Peak Traffic Constraints</h3>
                <p className="text-xs text-slate-500">Pick active dates and hours to prioritize high-engagement audience interactions.</p>
              </div>

              {/* Date Scheduling Option */}
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0">
                      <Calendar className="w-4.5 h-4.5 text-indigo-400" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-200 block">Date and Time Calendar Window</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Toggle date-based parameters for campaign duration lifecycle.</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setScheduleEnabled(!scheduleEnabled)}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors focus:ring-0 ${scheduleEnabled ? 'bg-indigo-600' : 'bg-slate-800'}`}
                  >
                    <p className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${scheduleEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                  </button>
                </div>

                {scheduleEnabled && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-950/60 transition-all">
                    <div>
                      <label className="text-[10px] text-slate-400 font-mono block mb-1.5 uppercase">Schedule Starts At:</label>
                      <input 
                        type="datetime-local"
                        value={scheduleStart}
                        onChange={(e) => setScheduleStart(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-indigo-300 focus:border-indigo-500 outline-none font-sans"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 font-mono block mb-1.5 uppercase">Schedule Ends At:</label>
                      <input 
                        type="datetime-local"
                        value={scheduleEnd}
                        onChange={(e) => setScheduleEnd(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-indigo-300 focus:border-indigo-500 outline-none font-sans"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Peak Hours Limit Option */}
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-pink-500/10 flex items-center justify-center shrink-0">
                      <Clock className="w-4.5 h-4.5 text-pink-400" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-200 block">High Engagement Hour Routing</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Dispatches responses only when your organic feed traffic peaks.</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPeakHoursEnabled(!peakHoursEnabled)}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors focus:ring-0 ${peakHoursEnabled ? 'bg-pink-600' : 'bg-slate-800'}`}
                  >
                    <p className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${peakHoursEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                  </button>
                </div>

                {peakHoursEnabled && (
                  <div className="space-y-4 pt-3 border-t border-slate-950/60 transition-all">
                    
                    {/* Visual Engagement Heatmap */}
                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-850/60">
                      <span className="text-[9px] font-mono text-pink-400 uppercase tracking-widest block font-semibold mb-1">🔥 Audience Heatmap Prediction</span>
                      <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden flex">
                        <div className="w-[30%] bg-slate-800" />
                        <div className="w-[10%] bg-amber-500/40" />
                        <div className="w-[45%] bg-gradient-to-r from-pink-500 to-purple-600" />
                        <div className="w-[15%] bg-slate-800" />
                      </div>
                      <div className="flex justify-between text-[8px] text-slate-500 mt-1">
                        <span>12:00 AM</span>
                        <span className="text-pink-400 font-semibold">Peak: 6:00 PM - 9:00 PM</span>
                        <span>11:59 PM</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label className="text-[10px] text-slate-400 font-mono block mb-1">Pick Start Hour:</label>
                        <select 
                          value={peakStartTime}
                          onChange={(e) => setPeakStartTime(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-2.5 py-2 text-xs text-white focus:border-pink-500 outline-none"
                        >
                          {Array.from({ length: 24 }).map((_, i) => {
                            const val = String(i).padStart(2, '0') + ":00";
                            const suffix = i >= 12 ? 'PM' : 'AM';
                            const ampm = i === 0 ? '12 AM' : i === 12 ? '12 PM' : i > 12 ? `${i - 12} ${suffix}` : `${i} ${suffix}`;
                            return <option key={val} value={val} className="bg-slate-950 text-slate-350">{ampm} ({val})</option>;
                          })}
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-400 font-mono block mb-1">Pick End Hour:</label>
                        <select 
                          value={peakEndTime}
                          onChange={(e) => setPeakEndTime(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-2.5 py-2 text-xs text-white focus:border-pink-500 outline-none"
                        >
                          {Array.from({ length: 24 }).map((_, i) => {
                            const val = String(i).padStart(2, '0') + ":00";
                            const suffix = i >= 12 ? 'PM' : 'AM';
                            const ampm = i === 0 ? '12 AM' : i === 12 ? '12 PM' : i > 12 ? `${i - 12} ${suffix}` : `${i} ${suffix}`;
                            return <option key={val} value={val} className="bg-slate-950 text-slate-350">{ampm} ({val})</option>;
                          })}
                        </select>
                      </div>
                    </div>

                    {/* Weekday toggle array */}
                    <div>
                      <span className="text-[10px] uppercase font-mono text-slate-400 block mb-1.5">Permitted Run Days:</span>
                      <div className="grid grid-cols-7 gap-1">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                          const isSelected = peakDays.includes(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => {
                                if (isSelected) {
                                  setPeakDays(peakDays.filter(d => d !== day));
                                } else {
                                  setPeakDays([...peakDays, day]);
                                }
                              }}
                              className={`py-2 rounded-lg text-[9px] font-bold transition-all text-center border cursor-pointer ${
                                isSelected 
                                  ? 'bg-gradient-to-tr from-purple-600 to-pink-500 border-purple-500 text-white shadow-md' 
                                  : 'bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-400'
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Instagram Account Health Safeguards and DM Quotas */}
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg bg-pink-500/10 flex items-center justify-center shrink-0">
                      <Shield className="w-4.5 h-4.5 text-pink-400" />
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-200 block">Instagram Health Safeguards &amp; Quotas</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Automatically pause your campaign if it reaches specified message limits, preventing suspicious activity flags.</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-950/60">
                  {/* Lifetime DM Limit Toggle & Input */}
                  <div className="bg-slate-950/50 p-3.5 rounded-lg border border-slate-850 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <label className="text-[11px] font-bold text-slate-200">Lifetime DM Limit</label>
                        <span className="text-[9px] text-slate-400 block">Pause once campaign sends X DMs in total</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMaxDmLimitEnabled(!maxDmLimitEnabled)}
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors focus:ring-0 ${maxDmLimitEnabled ? 'bg-pink-600' : 'bg-slate-800'}`}
                      >
                        <p className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${maxDmLimitEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    {maxDmLimitEnabled && (
                      <div className="space-y-3 pt-1 transition-all">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-slate-400">Total DMs Threshold:</span>
                          <span className="text-[10px] text-pink-400 font-mono font-bold bg-pink-500/10 px-2 py-0.5 rounded">{maxDmLimit} DMs</span>
                        </div>
                        <input
                          type="range"
                          min="10"
                          max="2000"
                          step="10"
                          value={maxDmLimit}
                          onChange={(e) => setMaxDmLimit(Number(e.target.value))}
                          className="w-full accent-pink-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="1"
                            value={maxDmLimit}
                            onChange={(e) => setMaxDmLimit(Math.max(1, Number(e.target.value)))}
                            className="w-20 bg-slate-950 border border-slate-850 rounded px-2 py-1 text-[10px] text-white focus:outline-none focus:border-pink-500"
                          />
                          <span className="text-[9px] text-slate-500 font-medium font-sans">Enter custom threshold limit</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Daily DM Quota Toggle & Input */}
                  <div className="bg-slate-950/50 p-3.5 rounded-lg border border-slate-850 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <label className="text-[11px] font-bold text-slate-200">Daily DM Quota Cap</label>
                        <span className="text-[9px] text-slate-400 block">Pause once campaign sends X DMs per day</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDailyQuotaEnabled(!dailyQuotaEnabled)}
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors focus:ring-0 ${dailyQuotaEnabled ? 'bg-pink-600' : 'bg-slate-800'}`}
                      >
                        <p className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${dailyQuotaEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    {dailyQuotaEnabled && (
                      <div className="space-y-3 pt-1 transition-all">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-slate-400">Daily Dispatch Cap:</span>
                          <span className="text-[10px] text-pink-400 font-mono font-bold bg-pink-500/10 px-2 py-0.5 rounded">{dailyQuota} DMs/day</span>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max="200"
                          step="5"
                          value={dailyQuota}
                          onChange={(e) => setDailyQuota(Number(e.target.value))}
                          className="w-full accent-pink-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="1"
                            value={dailyQuota}
                            onChange={(e) => setDailyQuota(Math.max(1, Number(e.target.value)))}
                            className="w-20 bg-slate-950 border border-slate-850 rounded px-2 py-1 text-[10px] text-white focus:outline-none focus:border-pink-500"
                          />
                          <span className="text-[9px] text-slate-500 font-medium font-sans">Enter custom daily cap</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-pink-950/10 border border-pink-500/10 rounded-lg flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                  <p className="text-[9.5px] leading-relaxed text-slate-400 text-left">
                    <strong>Proactive Account Safe-Switch:</strong> By setting conservative limits (e.g. 50-100 DMs standard daily cap), you bypass automated Meta spam-filters, keeping your sender account active and compliant. If any limits are hit, your campaign transitions to <span className="text-amber-400 font-semibold uppercase">paused</span> automatically.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-900">
            <button 
              type="button"
              disabled={step === 1}
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white rounded-lg text-xs font-semibold border border-slate-800 transition disabled:opacity-30 disabled:pointer-events-none"
            >
              Previous Step
            </button>

            {step < 5 ? (
              <button 
                type="button"
                onClick={() => setStep(step + 1)}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-semibold shadow flex items-center gap-1.5 cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button 
                type="button"
                onClick={handleSaveCampaign}
                className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-500 hover:to-pink-400 text-white rounded-lg text-xs font-bold shadow-lg shadow-purple-950/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Save & Activate Campaign</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Dynamic Live Visual Sandbox */}
        <div className="lg:col-span-5 bg-slate-950 rounded-2xl border border-slate-850 p-6 flex flex-col items-center select-none min-h-[500px]">
          
          {/* Advanced Premium Tab Selector */}
          <div className="flex items-center justify-between w-full mb-5 bg-slate-900/60 p-1 rounded-xl border border-slate-855 shrink-0">
            <button
              type="button"
              onClick={() => setRightPanelTab('mockup')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-bold font-display rounded-lg transition-all ${
                rightPanelTab === 'mockup'
                  ? 'bg-purple-600 text-white shadow shadow-purple-500/10'
                  : 'text-slate-400 hover:text-slate-200 cursor-pointer'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile Live View</span>
            </button>
            <button
              type="button"
              onClick={() => setRightPanelTab('flowchart')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-bold font-display rounded-lg transition-all ${
                rightPanelTab === 'flowchart'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow shadow-purple-500/10'
                  : 'text-slate-400 hover:text-slate-200 cursor-pointer'
              }`}
            >
              <GitPullRequest className="w-3.5 h-3.5" />
              <span>Live Logic Blueprint</span>
            </button>
          </div>

          {rightPanelTab === 'mockup' ? (
            <div className="flex flex-col items-center w-full animate-fade-in">
              {/* Outer phone layout card */}
              <div className="w-[276px] h-[550px] bg-black border-[5px] border-slate-850 rounded-[30px] p-2.5 relative shadow-2xl flex flex-col justify-between selection:bg-rose-500/30 overflow-hidden">
                
                {/* Camera notch notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-4 bg-black rounded-b-xl z-25 flex items-center justify-center">
                  <span className="w-2 h-2 rounded-full bg-slate-900/80 mr-4" />
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-950/80" />
                </div>

                {/* Inner Chat viewport */}
                <div className="bg-[#0b0c10] w-full h-full rounded-[22px] flex flex-col justify-between pt-5 pb-2 overflow-hidden text-[10px]">
                  
                  {/* Instagram header chat profile bar */}
                  <div className="p-2 border-b border-slate-900 bg-slate-950/80 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 p-0.5">
                        <img 
                          src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=150&auto=format&fit=crop&q=60" 
                          className="w-full h-full object-cover rounded-full" 
                          alt="Avatar"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="text-left">
                        <span className="font-bold text-slate-200 block text-[9px] leading-tight flex items-center gap-0.5">@creative_chef 
                          <span className="w-2.5 h-2.5 bg-blue-500 rounded-full text-[6px] text-white flex items-center justify-center font-extrabold font-mono">✓</span>
                        </span>
                        <span className="text-[7.5px] text-slate-500 block">Chef & Cookbook Author</span>
                      </div>
                    </div>
                    <Instagram className="w-3.5 h-3.5 text-pink-500" />
                  </div>

                  {/* Msg scroll Area */}
                  <div className="flex-1 p-2.5 space-y-3.5 overflow-y-auto flex flex-col justify-start">
                    
                    {/* Incoming trigger simulation bubble */}
                    <div className="self-start text-left max-w-[85%]">
                      <div className="bg-slate-800 text-white px-2.5 py-1.5 rounded-2xl rounded-tl-sm text-xs leading-normal">
                        {triggerType === 'comment' ? (
                          <span>💬 Commented on post: "{keywords[0] || "RECIPE"}"</span>
                        ) : triggerType === 'story_mention' ? (
                          <span>📸 Mentioned you in a Story!</span>
                        ) : (
                          <span>✉️ Sent DM message: "{keywords[0] || "VIPCODE"}"</span>
                        )}
                      </div>
                      <span className="text-[7.5px] text-slate-500 ml-1.5 mt-0.5 block">Delivered</span>
                    </div>

                    {/* Automation bubbles rendered */}
                    {renderMockupDMs()}
                  </div>

                  {/* Mock footer messaging box */}
                  <div className="p-2 border-t border-slate-900 bg-slate-950/80">
                    <div className="bg-[#111] rounded-full px-3 py-1.5 border border-slate-850 flex items-center justify-between text-slate-500">
                      <span>Start a conversation...</span>
                      <div className="flex gap-2">
                        <span className="text-xs">✉️</span>
                        <span className="text-xs">🎙️</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              <div className="mt-4 text-center max-w-xs">
                <p className="text-[10px] text-slate-500 leading-relaxed font-mono">
                  Live smartphone mockup updates instantly as you adjust messages, buttons, gates, and comment auto-replies.
                </p>
              </div>
            </div>
          ) : (
            <div className="w-full flex-1 animate-fade-in">
              {renderWorkflowChart()}
            </div>
          )}
        </div>

      </div>

      {/* QUICK REPLY TEMPLATES MANAGEMENT MODAL */}
      {isTemplateManagerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in text-left">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl relative">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0 border border-purple-500/20">
                  <MessageSquare className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    ⚡ Quick Reply Templates Board
                    <span className="text-[10.5px] bg-purple-500/20 text-purple-300 px-2.5 py-0.5 rounded-full font-mono font-semibold">
                      {templates.length} Stored
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Define, edit, and search reusable snippets for consistent DM workflow dispatch.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTemplateManagerOpen(false)}
                className="text-slate-400 hover:text-white bg-slate-950/40 p-1.5 rounded-lg border border-slate-800 hover:border-slate-700 transition cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Content Body */}
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0">
              
              {/* Left Form: Edit or Create Template */}
              <div className="md:col-span-5 bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col justify-between space-y-4">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider font-mono">
                      {editTplId ? "📝 Edit Reusable Template" : "✨ Create New Snippet"}
                    </span>
                    {editTplId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditTplId(null);
                          setEditTplName("");
                          setEditTplContent("");
                          setEditTplCategory("lead_magnet");
                          setManagerError("");
                        }}
                        className="text-[10px] text-slate-500 hover:text-white"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10.5px] text-slate-400 block font-semibold">Template Nickname:</label>
                    <input 
                      type="text"
                      value={editTplName}
                      onChange={(e) => setEditTplName(e.target.value)}
                      placeholder="e.g. VIP Promo Code Drop"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-650 outline-none focus:border-purple-500 font-sans"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10.5px] text-slate-400 block font-semibold">Category Classification:</label>
                    <select
                      value={editTplCategory}
                      onChange={(e) => setEditTplCategory(e.target.value)}
                      className="w-full bg-slate-905 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-purple-500 font-sans font-medium"
                    >
                      <option value="lead_magnet">Lead Generation 🎁</option>
                      <option value="promo">Discount & Promo 🏷️</option>
                      <option value="booking">Bookings & Consultation 📅</option>
                      <option value="engagement">Follower Greetings 👋</option>
                      <option value="other">General / Other 💬</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[10.5px] text-slate-400 block font-semibold">Template Text Content:</label>
                      <span className="text-[9px] font-mono text-slate-500">{editTplContent.length} chars</span>
                    </div>
                    <textarea 
                      ref={editTplContentTextareaRef}
                      value={editTplContent}
                      onChange={(e) => setEditTplContent(e.target.value)}
                      placeholder="Type standard reply message... Use token buttons below for variables!"
                      className="w-full h-32 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-650 outline-none focus:border-purple-500 resize-none font-sans"
                    />
                  </div>

                  {/* Upgraded Helper Inserter inside Template Creator */}
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-850 space-y-2 text-left">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[9.5px] font-mono text-purple-300 uppercase tracking-widest block font-bold">⚡ In-Builder Tag Injector</span>
                      
                      <input 
                        type="text"
                        placeholder="Filter..."
                        value={managerTagSearchQuery}
                        onChange={(e) => setManagerTagSearchQuery(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] text-white placeholder-slate-650 outline-none w-20 focus:w-28 transition-all font-sans"
                      />
                    </div>

                    <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar border-b border-slate-850/50">
                      {[
                        { id: "all", label: "All" },
                        { id: "profile", label: "Profiles" },
                        { id: "context", label: "Post" },
                        { id: "util", label: "Utils" }
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setManagerTagCategoryFilter(item.id as any)}
                          className={`text-[9px] font-bold px-2 py-0.5 rounded transition ${
                            managerTagCategoryFilter === item.id 
                              ? "bg-purple-600/20 text-purple-300 border border-purple-500/30" 
                              : "text-slate-500 hover:text-slate-400"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                      {(() => {
                        const filtered = AVAILABLE_PLACEHOLDERS.filter(p => {
                          const matchesCat = managerTagCategoryFilter === "all" || p.category === managerTagCategoryFilter;
                          const matchesQuery = p.tag.toLowerCase().includes(managerTagSearchQuery.toLowerCase()) || 
                            p.label.toLowerCase().includes(managerTagSearchQuery.toLowerCase());
                          return matchesCat && matchesQuery;
                        });

                        if (filtered.length === 0) {
                          return (
                            <span className="text-[9px] text-slate-500 italic block py-1">No tokens match filters</span>
                          );
                        }

                        return filtered.map((item) => (
                          <button
                            key={item.tag}
                            type="button"
                            onClick={() => handleInsertTagInManager(item.tag)}
                            className="bg-slate-950 border border-slate-850 hover:border-purple-500/40 text-[9.5px] font-mono text-pink-450 px-2 py-1 rounded transition flex items-center gap-1 cursor-pointer hover:bg-slate-900"
                            title={`${item.label}: ${item.description}`}
                          >
                            <span>+</span>
                            <span>{item.tag}</span>
                          </button>
                        ));
                      })()}
                    </div>
                  </div>
                </div>

                {/* Submit / Action Buttons */}
                <div className="space-y-3.5 pt-3 border-t border-slate-900">
                  <button
                    type="button"
                    onClick={handleManagerSave}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 font-bold text-xs text-white py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{editTplId ? "Save Template Updates" : "Create & Add Snippet"}</span>
                  </button>

                  {managerError && (
                    <p className="text-[10px] text-red-400 font-semibold animate-shake">⚠ {managerError}</p>
                  )}
                </div>
              </div>

              {/* Right Panel: View & Search templates database */}
              <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                <div className="space-y-3.5 flex-1 flex flex-col min-h-0">
                  
                  {/* Filter and Backup toolbar */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-950 pb-2">
                    <div className="relative flex-1">
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input 
                        type="text"
                        placeholder="Search templates by name or tag..."
                        value={managingSearchQuery}
                        onChange={(e) => setManagingSearchQuery(e.target.value)}
                        className="w-full bg-[#0d0e12] border border-slate-805 rounded-lg pl-8.5 pr-3 py-1.5 text-xs text-white placeholder-slate-650 outline-none focus:border-purple-500 font-sans"
                      />
                    </div>

                    <select
                      value={managingCategoryFilter}
                      onChange={(e) => setManagingCategoryFilter(e.target.value)}
                      className="bg-[#0d0e12] border border-slate-805 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-purple-500 font-sans cursor-pointer h-8"
                    >
                      <option value="all">⚡ All Categories</option>
                      <option value="lead_magnet">🎁 Lead Generation</option>
                      <option value="promo">🏷️ Discount & Promo</option>
                      <option value="booking">📅 Bookings & Consultation</option>
                      <option value="engagement">👋 Follower Greetings</option>
                      <option value="other">💬 General / Others</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("Restore to default templates? This resets internal templates list.")) {
                          handleRestoreDefaultTemplates();
                        }
                      }}
                      className="px-2.5 py-1.5 bg-slate-950/60 hover:bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 cursor-pointer h-8"
                      title="Reset system presets"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Defaults</span>
                    </button>
                  </div>

                  {/* Backup & Restore Action Center */}
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                        <FileJson className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <h4 className="text-[10.5px] font-bold text-slate-200">Library Backup Vault</h4>
                        <span className="text-[9px] text-slate-400 block leading-none">Download current snippets as a `.json` backup file or import existing ones.</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
                      {/* Hidden File Input for Import */}
                      <label className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-800 text-slate-300 rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 cursor-pointer select-none active:scale-95 h-7">
                        <Upload className="w-3 h-3" />
                        <span>Restore Backup</span>
                        <input
                          type="file"
                          accept=".json"
                          onChange={handleImportTemplates}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleExportTemplates}
                        className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 cursor-pointer active:scale-95 h-7"
                      >
                        <Download className="w-3 h-3" />
                        <span>Export JSON Library</span>
                      </button>
                    </div>
                  </div>

                  {/* Scrolling template listing */}
                  <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[360px] pr-1.5">
                    {(() => {
                      const filtered = templates.filter(t => {
                        const matchesSearch = t.name.toLowerCase().includes(managingSearchQuery.toLowerCase()) ||
                                              t.content.toLowerCase().includes(managingSearchQuery.toLowerCase());
                        const matchesCategory = managingCategoryFilter === "all" || (t.category || "other") === managingCategoryFilter;
                        return matchesSearch && matchesCategory;
                      });

                      if (filtered.length === 0) {
                        return (
                          <div className="text-center py-12 bg-slate-950/30 rounded-xl border border-dashed border-slate-850">
                            <MessageSquare className="w-8 h-8 mx-auto text-slate-700 mb-2 opacity-30" />
                            <p className="text-xs text-slate-500">No matching snippets found inside your vault.</p>
                          </div>
                        );
                      }

                      return filtered.map((tpl) => {
                        const translated = getTranslatedTemplate(tpl);
                        return (
                          <div 
                            key={tpl.id}
                            className={`p-3.5 rounded-xl border transition ${
                              editTplId === tpl.id 
                                ? 'bg-indigo-950/30 border-indigo-500/50' 
                                : 'bg-[#0d0e12] hover:bg-slate-900 border-slate-850'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-1 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-slate-100">{translated.name}</span>
                                </div>
                                
                                <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                                  {tpl.id.startsWith("tpl_custom_") ? (
                                    <span className="text-[8.5px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.2 rounded border border-indigo-500/10 font-mono font-medium">Custom</span>
                                  ) : (
                                    <span className="text-[8.5px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded border border-slate-755 font-mono font-medium">System</span>
                                  )}
                                  <span className="text-[8.5px] bg-purple-500/10 text-purple-400 px-1.5 py-0.2 rounded border border-purple-500/10 font-semibold tracking-wide flex items-center gap-0.5">
                                    {tpl.category === "lead_magnet" && "Lead Gen 🎁"}
                                    {tpl.category === "promo" && "Discount 🏷️"}
                                    {tpl.category === "booking" && "Booking 📅"}
                                    {tpl.category === "engagement" && "Greeting 👋"}
                                    {(!tpl.category || tpl.category === "other") && "Other 💬"}
                                  </span>
                                </div>

                                <p className="text-[11px] text-slate-400 leading-relaxed font-sans mt-2">{translated.content}</p>
                              </div>

                              {/* Action buttons mapping */}
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleLoadTemplate(translated.content);
                                    setIsTemplateManagerOpen(false);
                                  }}
                                  className="px-2.5 py-1 bg-purple-655 hover:bg-purple-600 text-white font-bold text-[10px] rounded-md transition flex items-center gap-0.5 whitespace-nowrap"
                                  title="Load snippet into Step 4 DM composing text"
                                >
                                  <ArrowRight className="w-3 h-3" />
                                  <span>Use</span>
                                </button>
                              <button
                                type="button"
                                onClick={() => handleManagerEdit(tpl)}
                                className="p-1 bg-slate-950 hover:bg-slate-850 hover:text-white text-slate-400 border border-slate-800 rounded-md transition"
                                title="Edit Template Description & Text"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleManagerDelete(tpl.id)}
                                className="p-1 bg-slate-950 hover:bg-red-950/40 hover:text-red-400 text-slate-500 border border-slate-850 hover:border-red-500/10 rounded-md transition"
                                title="Delete Template permanently"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    });
                  })()}
                  </div>

                </div>

                {managerSuccess && (
                  <div className="bg-emerald-950/40 border border-emerald-500/20 text-emerald-300 rounded-lg py-2 px-3 text-[10.5px] font-semibold flex items-center gap-2 animate-fade-in shrink-0">
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{managerSuccess}</span>
                  </div>
                )}
              </div>

            </div>

            {/* Modal Footer hint */}
            <div className="px-5 py-3.5 bg-slate-950/60 border-t border-slate-800 text-slate-500 text-[10px] flex items-center justify-between">
              <span>Variables like <b>{"{{first_name}}"}</b> undergo runtime hydration during dispatch.</span>
              <button
                type="button"
                onClick={() => setIsTemplateManagerOpen(false)}
                className="text-slate-400 hover:text-slate-200 font-semibold"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
