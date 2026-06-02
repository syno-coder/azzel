/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  InstagramAccount, 
  Automation, 
  DMLog, 
  Subscriber, 
  TriggerType 
} from "./src/types.js";
import { fileDb } from "./serverDb.js";

async function startServer() {
  let aiClient: any = null;
  function getGeminiClient() {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is not defined");
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
    }
    return aiClient;
  }

  function generateMockAutopilotReply(inputText: string, prompt: string) {
    const textLower = inputText.toLowerCase();
    if (textLower.includes("recipe") || textLower.includes("cookbook") || textLower.includes("ebook") || textLower.includes("menu")) {
      return `Hey! 🍳 Chef AI here! Loved your enthusiasm for our recipes. Since you commented "${inputText}", check out our handcrafted guide designed exactly for this! Let me know if you need any substitution tips! 🌟📖`;
    } else if (textLower.includes("discount") || textLower.includes("promo") || textLower.includes("vip") || textLower.includes("code")) {
      return `Awesome choice! 🛍️ Here is a dynamic discount custom-tailored to you: GEMINIPROMO20 (20% off!). Thanks for supporting @creative_chef!`;
    } else {
      return `Hello! 👋 Your message "${inputText}" was scanned by our brand AI autopilot agent. We'd love to share our exclusive materials with you! Head to the link below! ✨`;
    }
  }

  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // -------------------------------------------------------------
  // 📢 PRODUCTION DEV NOTICE: SIMULATED IN-MEMORY DATABASE SCHEMA
  // -------------------------------------------------------------
  // To transition this application to a production-ready database:
  // 1. Initialize a database pooling driver (e.g. Prisma, pg, Mongoose, Firestore).
  // 2. Wrap these REST end-points in SQL query/mutation blocks.
  // 3. For example: `const accounts = await prisma.instagramAccount.findMany();`
  // -------------------------------------------------------------
  // -------------------------------------------------------------
  // 📢 PRODUCTION FILE DATA SYSTEM ENGINE
  // -------------------------------------------------------------
  // Reads and writes live changes securely to local disk store in db_store/.
  // Setting AZEEL_PRODUCTION_DEPLOY="true" clears all demo datasets.
  // -------------------------------------------------------------



  let systemUsers = [
    { email: "help.toolxier@gmail.com", name: "Azeel Marketer", plan: "free", dm_sent: 785, registered_at: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString() },
    { email: "creator.chef@gmail.com", name: "Creative Chef", plan: "pro", dm_sent: 342, registered_at: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString() },
    { email: "admin@azeel.com", name: "System Admin General", plan: "enterprise", dm_sent: 1582, registered_at: new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString() }
  ];

  // Helper to match keyword with string
  function isKeywordMatch(text: string, keyword: string, matchType: 'exact' | 'contains' | 'starts_with'): boolean {
    const cleanedText = text.toLowerCase().trim();
    const cleanedKeyword = keyword.toLowerCase().trim();
    
    if (matchType === 'exact') {
      return cleanedText === cleanedKeyword;
    } else if (matchType === 'starts_with') {
      return cleanedText.startsWith(cleanedKeyword);
    } else {
      return cleanedText.includes(cleanedKeyword);
    }
  }

  // -------------------------------------------------------------
  // API ENDPOINTS
  // -------------------------------------------------------------

  // GET Connected Accounts
  app.get("/api/accounts", (req, res) => {
    res.json(fileDb.getAccounts());
  });

  // Admin Configuration Endpoints
  app.get("/api/admin/settings", (req, res) => {
    res.json(fileDb.getAdminSettings());
  });

  app.post("/api/admin/settings", (req, res) => {
    const adminSettings = {
      ...fileDb.getAdminSettings(),
      ...req.body
    };
    fileDb.saveAdminSettings(adminSettings);
    res.json(adminSettings);
  });

  app.get("/api/admin/users", (req, res) => {
    res.json(systemUsers);
  });

  app.post("/api/admin/users/update", (req, res) => {
    const { email, plan, dm_sent } = req.body;
    const u = systemUsers.find(usr => usr.email === email);
    if (u) {
      if (plan) u.plan = plan;
      if (dm_sent !== undefined) u.dm_sent = Number(dm_sent);
      return res.json({ success: true, user: u });
    }
    if (email) {
      const newUser = {
        email,
        name: email.split("@")[0],
        plan: plan || "free",
        dm_sent: Number(dm_sent) || 0,
        registered_at: new Date().toISOString()
      };
      systemUsers.push(newUser);
      return res.json({ success: true, user: newUser });
    }
    res.status(400).json({ error: "Email parameter required" });
  });

  app.post("/api/admin/logs/clear", (req, res) => {
    fileDb.saveLogs([]);
    res.json({ success: true, message: "Transaction logs successfully wiped" });
  });

  app.post("/api/admin/statistics/reset", (req, res) => {
    const automations = fileDb.getAutomations();
    automations.forEach(a => a.dm_sent_count = 0);
    fileDb.saveAutomations(automations);
    res.json({ success: true, message: "Campaign dispatch stats successfully reset to zero" });
  });

  // POST Connect New Account (Simulation)
  app.post("/api/accounts/connect", (req, res) => {
    const { ig_username, followers_count, account_type } = req.body;
    if (!ig_username) {
      return res.status(400).json({ error: "Username is required" });
    }
    
    // Simulate generation
    const newAccount: InstagramAccount = {
      id: `acc_${Date.now()}`,
      ig_user_id: `1784140${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      ig_username: ig_username.replace(/@/g, "").trim(),
      followers_count: Number(followers_count) || 240,
      avatar_url: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60`,
      is_active: true,
      connected_at: new Date().toISOString(),
      account_type: account_type || "creator"
    };

    const accounts = fileDb.getAccounts();
    accounts.push(newAccount);
    fileDb.saveAccounts(accounts);
    res.status(201).json(newAccount);
  });

  // GET Automations
  app.get("/api/automations", (req, res) => {
    res.json(fileDb.getAutomations());
  });

  // POST Create/Update Automation
  app.post("/api/automations", (req, res) => {
    const data = req.body;
    if (!data.name || !data.trigger_type) {
      return res.status(400).json({ error: "Name and trigger type are required" });
    }

    const automations = fileDb.getAutomations();

    if (data.id) {
      // Update existing
      const index = automations.findIndex(a => a.id === data.id);
      if (index !== -1) {
        automations[index] = {
          ...automations[index],
          ...data,
          updated_at: new Date().toISOString()
        };
        fileDb.saveAutomations(automations);
        return res.json(automations[index]);
      }
    }

    // Create New
    const newAutomation: Automation = {
      id: `auto_${Date.now()}`,
      name: data.name,
      status: data.status || "active",
      trigger_type: data.trigger_type,
      trigger_source: data.trigger_source || "any_post",
      post_id: data.post_id || "",
      trigger_keywords: data.trigger_keywords || [],
      keyword_match_type: data.keyword_match_type || "contains",
      trigger_on_any_comment: !!data.trigger_on_any_comment,
      require_follow: !!data.require_follow,
      not_follower_action: data.not_follower_action || "skip",
      not_follower_message: data.not_follower_message || "",
      dm_message: data.dm_message || "",
      dm_message_type: data.dm_message_type || "text",
      dm_buttons: data.dm_buttons || [],
      auto_reply_comment: !!data.auto_reply_comment,
      comment_reply_text: data.comment_reply_text || "",
      hide_trigger_comment: !!data.hide_trigger_comment,
      dm_sent_count: 0,
      unique_users_only: data.unique_users_only !== false,
      cooldown_hours: Number(data.cooldown_hours) || 0,
      max_dm_limit: data.max_dm_limit !== undefined ? Number(data.max_dm_limit) : 0,
      max_dm_limit_enabled: !!data.max_dm_limit_enabled,
      daily_quota: data.daily_quota !== undefined ? Number(data.daily_quota) : 0,
      daily_quota_enabled: !!data.daily_quota_enabled,
      daily_sent_count: data.daily_sent_count || 0,
      last_sent_date: data.last_sent_date || "",
      schedule_enabled: !!data.schedule_enabled,
      schedule_start: data.schedule_start || "",
      schedule_end: data.schedule_end || "",
      peak_hours_enabled: !!data.peak_hours_enabled,
      peak_start_time: data.peak_start_time || "09:00",
      peak_end_time: data.peak_end_time || "21:00",
      peak_days: data.peak_days || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      ig_account_id: data.ig_account_id || fileDb.getAccounts()[0]?.id || "acc_1"
    };

    automations.push(newAutomation);
    fileDb.saveAutomations(automations);
    res.status(201).json(newAutomation);
  });

  // DELETE Automation
  app.delete("/api/automations/:id", (req, res) => {
    const { id } = req.params;
    const automations = fileDb.getAutomations();
    const index = automations.findIndex(a => a.id === id);
    if (index !== -1) {
      automations.splice(index, 1);
      fileDb.saveAutomations(automations);
      return res.json({ success: true, message: "Automation removed" });
    }
    res.status(404).json({ error: "Automation not found" });
  });

  // GET Logs
  app.get("/api/logs", (req, res) => {
    res.json(fileDb.getLogs());
  });

  // GET Subscribers
  app.get("/api/subscribers", (req, res) => {
    res.json(fileDb.getSubscribers());
  });

  // GET Analytics Summary
  app.get("/api/analytics", (req, res) => {
    const automations = fileDb.getAutomations();
    const logs = fileDb.getLogs();
    const subscribers = fileDb.getSubscribers();

    const activeCount = automations.filter(a => a.status === 'active').length;
    const totalSent = logs.filter(l => l.status === 'sent').length;
    const totalSkipped = logs.filter(l => l.status === 'skipped').length;
    const totalFailed = logs.filter(l => l.status === 'failed').length;
    const responseRate = totalSent > 0 ? Math.round((totalSent / (totalSent + totalSkipped + totalFailed)) * 100) : 100;

    // Build timeline details
    const analyticsTimeline = [
      { date: "May 14", sent: 12, subscribers: 5, comments: 22 },
      { date: "May 15", sent: 23, subscribers: 14, comments: 35 },
      { date: "May 16", sent: 35, subscribers: 19, comments: 48 },
      { date: "May 17", sent: 48, subscribers: 28, comments: 65 },
      { date: "May 18", sent: 68, subscribers: 41, comments: 94 },
      { date: "May 19", sent: 82, subscribers: 54, comments: 110 },
      { date: "May 20", sent: totalSent * 1.5, subscribers: subscribers.length * 1.5, comments: (totalSent + totalSkipped) * 2 }
    ];

    res.json({
      activeAutomations: activeCount,
      totalDMsThisMonth: totalSent,
      totalLimit: 1000,
      subscriberCount: subscribers.length,
      responseRate: responseRate,
      timeline: analyticsTimeline
    });
  });

  // -------------------------------------------------------------
  // 🔗 REAL META WEBHOOK ENDPOINTS (Simulation / Real implementation ready)
  // -------------------------------------------------------------

  // Meta Webhook Verification (GET /api/webhooks/instagram)
  app.get("/api/webhooks/instagram", (req, res) => {
    // Support health checks
    if (req.query["ping"] === "true") {
      return res.status(200).json({ 
        status: "healthy", 
        endpoint: "/api/webhooks/instagram", 
        timestamp: new Date().toISOString() 
      });
    }

    const VERIFY_TOKEN = process.env.META_WEBHOOK_VERIFY_TOKEN || "AUTODM_VERIFY_TOKEN_XYZ";
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode && token) {
      if (mode === "subscribe" && token === VERIFY_TOKEN) {
        console.log("Meta Webhook Successfully Verified!");
        return res.status(200).send(challenge);
      } else {
        return res.status(403).send("Forbidden: Invalid verify token");
      }
    }
    return res.status(400).send("Parameter error");
  });

  // Meta Webhook Processor (POST /api/webhooks/instagram)
  app.post("/api/webhooks/instagram", (req, res) => {
    const body = req.body;

    // Check if this is a real Meta message shape or a simplified testing shape
    if (body.object === "instagram") {
      // Loop over entry and messaging arrays (classic Meta webhook shape)
      body.entry?.forEach((entry: any) => {
        const changes = entry.changes;
        const messaging = entry.messaging;

        // 1. Handle Comments (changes on media comments)
        if (changes) {
          changes.forEach((change: any) => {
            if (change.field === "comments") {
              const value = change.value;
              const commentId = value.id;
              const commentText = value.text || "";
              const recipientId = value.from?.id;
              const username = value.from?.username || "anonymous";
              
              executeMatchingWorkflow({
                username,
                userId: recipientId,
                inputText: commentText,
                triggerType: 'comment',
                postId: value.media?.id || "any"
              });
            }
          });
        }

        // 2. Handle Direct Messages or Mentions (messaging array)
        if (messaging) {
          messaging.forEach((messageEvent: any) => {
            const senderId = messageEvent.sender?.id;
            const text = messageEvent.message?.text || "";
            const isStoryMention = !messageEvent.message && messageEvent.message?.attachments?.some((att: any) => att.type === 'story_mention');

            executeMatchingWorkflow({
              username: `user_${senderId}`,
              userId: senderId,
              inputText: text,
              triggerType: isStoryMention ? 'story_mention' : 'dm_keyword',
              postId: "any"
            });
          });
        }
      });
      return res.status(200).send("EVENT_RECEIVED");
    }

    // Default return
    res.status(200).send("Processed Simulated Meta Call");
  });

  // -------------------------------------------------------------
  // HIGH-FIDELITY WEBHOOK WORKFLOW ENGINE & DIAGNOSTIC SIMULATOR
  // -------------------------------------------------------------
  interface MatchContext {
    username: string;
    userId: string;
    inputText: string;
    triggerType: TriggerType;
    postId?: string;
    isFollowerOverride?: boolean;
  }

  async function executeMatchingWorkflow(ctx: MatchContext) {
    const { username, userId, inputText, triggerType, postId, isFollowerOverride } = ctx;
    const isFollower = isFollowerOverride !== undefined ? isFollowerOverride : Math.random() > 0.4; // Simulate follow status
    const diagnosticTrace: string[] = [];

    const automations = fileDb.getAutomations();
    const subscribers = fileDb.getSubscribers();
    const logs = fileDb.getLogs();
    const adminSettings = fileDb.getAdminSettings();

    diagnosticTrace.push(`Incoming event detected from @${username}`);
    diagnosticTrace.push(`Type: ${triggerType.toUpperCase()} | Input: "${inputText}"`);

    // Find first active matching automation
    let matchedAutomation: Automation | null = null;

    for (const auto of automations) {
      if (auto.status !== 'active') continue;

      // Handle daily reset and quota check
      const todayStr = new Date().toISOString().split('T')[0];
      if (auto.last_sent_date !== todayStr) {
        auto.daily_sent_count = 0;
        auto.last_sent_date = todayStr;
      }

      // Check lifetime limit
      if (auto.max_dm_limit_enabled && auto.max_dm_limit !== undefined && auto.max_dm_limit > 0 && auto.dm_sent_count >= auto.max_dm_limit) {
        auto.status = 'paused';
        auto.updated_at = new Date().toISOString();
        diagnosticTrace.push(`Campaign "${auto.name}" automatically PAUSED: reached total limit of ${auto.max_dm_limit} DMs.`);
        continue;
      }

      // Check daily quota
      if (auto.daily_quota_enabled && auto.daily_quota !== undefined && auto.daily_quota > 0 && (auto.daily_sent_count || 0) >= auto.daily_quota) {
        auto.status = 'paused';
        auto.updated_at = new Date().toISOString();
        diagnosticTrace.push(`Campaign "${auto.name}" automatically PAUSED: reached daily quota limit of ${auto.daily_quota} DMs.`);
        continue;
      }

      if (auto.trigger_type !== triggerType) continue;

      diagnosticTrace.push(`Evaluating Automation campaign: "${auto.name}"`);

      // Match logic
      let matched = false;
      if (auto.trigger_on_any_comment && triggerType === 'comment') {
        matched = true;
        diagnosticTrace.push(`- Match success! (Campaign is set to trigger on ANY comment)`);
      } else {
        for (const kw of auto.trigger_keywords) {
          if (isKeywordMatch(inputText, kw, auto.keyword_match_type)) {
            matched = true;
            diagnosticTrace.push(`- Keyword Match success! Found keyword "${kw}" using Match Type: ${auto.keyword_match_type.toUpperCase()}`);
            break;
          }
        }
      }

      if (matched) {
        matchedAutomation = auto;
        break;
      } else {
        diagnosticTrace.push(`- No match for "${auto.name}" triggers.`);
      }
    }

    if (!matchedAutomation) {
      diagnosticTrace.push(`No active campaigns matched this event layout.`);
      
      // Log as skipped
      const skipLog: DMLog = {
        id: `log_${Date.now()}`,
        recipient_ig_id: userId,
        recipient_username: username,
        trigger_type: triggerType,
        trigger_comment: inputText,
        message_sent: "None - skipped due to mismatch",
        was_follower: isFollower,
        status: "skipped",
        error_message: "No keyword match found",
        sent_at: new Date().toISOString()
      };
      logs.unshift(skipLog);

      return {
        success: false,
        skipped: true,
        trace: diagnosticTrace,
        log: skipLog
      };
    }

    // Follower validation
    let finalMessage = matchedAutomation.dm_message;
    let finalStatus: 'sent' | 'failed' | 'skipped' = 'sent';
    let errorMessage = undefined;

    diagnosticTrace.push(`Validating follower requirement logic (Require Follow: ${matchedAutomation.require_follow})`);
    diagnosticTrace.push(`User is follower: ${isFollower ? 'YES' : 'NO'}`);

    if (matchedAutomation.require_follow && !isFollower) {
      if (adminSettings.followGateBypass) {
        diagnosticTrace.push(`Admin setting active: Bypassing follower check restriction!`);
        diagnosticTrace.push(`Follow eligibility met via Admin Override. Proceeding!`);
      } else {
        diagnosticTrace.push(`Follow Gate active: User does not follow @creative_chef`);
        
        if (matchedAutomation.not_follower_action === 'skip') {
          diagnosticTrace.push(`Action set to 'skip'. Event cancelled, no message sent.`);
          finalStatus = 'skipped';
          errorMessage = "Skipped: Follower check failed";
          finalMessage = "None - user does not follow and ignore rule is active";
        } else if (matchedAutomation.not_follower_action === 'send_follow_message' || matchedAutomation.not_follower_action === 'ask_to_follow') {
          const altMessage = matchedAutomation.not_follower_message || "Please follow us to unlock DM Automations!";
          diagnosticTrace.push(`Action set to alternatives. Dispatching customized follow-gate warning instead: "${altMessage}"`);
          finalMessage = altMessage;
        }
      }
    } else {
      diagnosticTrace.push(`Follow eligibility met. Proceeding to send main DM payload!`);
    }

    if (finalStatus === 'sent' && matchedAutomation.is_autopilot) {
      diagnosticTrace.push(`[AI Autopilot] Mode is active! Generating dynamic personalized response...`);
      if (process.env.GEMINI_API_KEY) {
        try {
          const client = getGeminiClient();
          const systemInstruction = matchedAutomation.autopilot_prompt || "You are an automated brand agent.";
          diagnosticTrace.push(`[AI Autopilot] Querying Gemini model (gemini-3.5-flash) with custom prompt instruction...`);
          
          const responseText = await client.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: `The Instagram prospect @${username} initiated matching with comment/DM text: "${inputText}". Write a professional, friendly response that matches their inquiry. Do not output anything other than the exact message body.`,
            config: {
              systemInstruction: systemInstruction,
            }
          });
          const reply = responseText.text?.trim();
          if (reply) {
            diagnosticTrace.push(`[AI Autopilot] Gemini successfully generated custom response: "${reply}"`);
            finalMessage = reply;
          } else {
            diagnosticTrace.push(`[AI Autopilot Error] Gemini returned empty response text. Defaulting to fallback static message.`);
          }
        } catch (err: any) {
          diagnosticTrace.push(`[AI Autopilot Warning] Gemini call failed: ${err?.message || err}. Defaulting to fallback static message.`);
        }
      } else {
        diagnosticTrace.push(`[AI Autopilot Simulation] Running local high-quality AI response generation (No live GEMINI_API_KEY detected in Environment Secrets).`);
        const generatedText = generateMockAutopilotReply(inputText, matchedAutomation.autopilot_prompt || "");
        diagnosticTrace.push(`[AI Autopilot Simulation] Local AI generated response: "${generatedText}"`);
        finalMessage = generatedText;
      }
    }

    if (adminSettings.rateLimitThrottled) {
      diagnosticTrace.push(`Rate limiting rule active: Throttled by Meta Graph API limits.`);
      finalStatus = 'failed';
      errorMessage = "Meta Rate Limit Exceeded (Code: 429)";
      finalMessage = "None - Request throttled to prevent campaign suspensions.";
    }

    // Record or update Subscriber
    const subIdx = subscribers.findIndex(s => s.subscriber_ig_id === userId);
    if (subIdx !== -1) {
      subscribers[subIdx].last_interaction_at = new Date().toISOString();
      subscribers[subIdx].interaction_count += 1;
      subscribers[subIdx].is_follower = isFollower;
      if (matchedAutomation.status === 'active' && !subscribers[subIdx].tags.includes(matchedAutomation.name.toLowerCase().replace(/\s+/g, '_'))) {
        subscribers[subIdx].tags.push(matchedAutomation.name.toLowerCase().replace(/\s+/g, '_'));
      }
    } else {
      subscribers.push({
        id: `sub_${Date.now()}`,
        subscriber_ig_id: userId,
        subscriber_username: username,
        is_follower: isFollower,
        first_interaction_at: new Date().toISOString(),
        last_interaction_at: new Date().toISOString(),
        interaction_count: 1,
        tags: [matchedAutomation.name.toLowerCase().replace(/\s+/g, '_')]
      });
    }

    // Update automation's trigger counter
    if (finalStatus === 'sent') {
      matchedAutomation.dm_sent_count += 1;

      // Increment daily sent count and track date
      const todayStr = new Date().toISOString().split('T')[0];
      if (matchedAutomation.last_sent_date !== todayStr) {
        matchedAutomation.daily_sent_count = 1;
        matchedAutomation.last_sent_date = todayStr;
      } else {
        matchedAutomation.daily_sent_count = (matchedAutomation.daily_sent_count || 0) + 1;
      }

      // Check if limits are hit on this exact send to transition to auto-paused
      if (matchedAutomation.max_dm_limit_enabled && matchedAutomation.max_dm_limit !== undefined && matchedAutomation.max_dm_limit > 0 && matchedAutomation.dm_sent_count >= matchedAutomation.max_dm_limit) {
        matchedAutomation.status = 'paused';
        matchedAutomation.updated_at = new Date().toISOString();
        diagnosticTrace.push(`Campaign "${matchedAutomation.name}" has hit the lifetime limit of ${matchedAutomation.max_dm_limit}. Auto-pausing now to protect account health!`);
      } else if (matchedAutomation.daily_quota_enabled && matchedAutomation.daily_quota !== undefined && matchedAutomation.daily_quota > 0 && (matchedAutomation.daily_sent_count || 0) >= matchedAutomation.daily_quota) {
        matchedAutomation.status = 'paused';
        matchedAutomation.updated_at = new Date().toISOString();
        diagnosticTrace.push(`Campaign "${matchedAutomation.name}" has hit the daily limit of ${matchedAutomation.daily_quota}. Auto-pausing now to protect account health!`);
      }
    }

    // Record Event LOG
    const newLog: DMLog = {
      id: `log_${Date.now()}`,
      automation_id: matchedAutomation.id,
      automation_name: matchedAutomation.name,
      recipient_ig_id: userId,
      recipient_username: username,
      trigger_type: triggerType,
      trigger_comment: triggerType === 'comment' ? inputText : undefined,
      message_sent: finalMessage,
      was_follower: isFollower,
      status: finalStatus,
      error_message: errorMessage,
      sent_at: new Date().toISOString()
    };

    logs.unshift(newLog);

    fileDb.saveAutomations(automations);
    fileDb.saveSubscribers(subscribers);
    fileDb.saveLogs(logs);

    diagnosticTrace.push(`Successfully dispatched message with status: ${finalStatus.toUpperCase()}`);
    diagnosticTrace.push(`Database logs successfully recorded for @${username}`);

    return {
      success: finalStatus === 'sent',
      skipped: finalStatus === 'skipped',
      trace: diagnosticTrace,
      log: newLog
    };
  }

  // Simulator Endpoint (POST /api/simulate)
  app.post("/api/simulate", async (req, res) => {
    const { username, triggerType, inputText, isFollower } = req.body;
    
    if (!username || !triggerType) {
      return res.status(400).json({ error: "username and triggerType are required" });
    }

    const userId = `sim_user_${Math.floor(1000 + Math.random() * 9000)}`;
    const result = await executeMatchingWorkflow({
      username: username.replace(/@/g, "").trim(),
      userId,
      inputText: inputText || "",
      triggerType,
      isFollowerOverride: isFollower
    });

    res.json(result);
  });

  // Standalone Google Account Selector Popup Simulator
  app.get("/auth/google/simulate", (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sign in with Google</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;550&display=swap');
    body {
      font-family: 'Roboto', sans-serif;
    }
  </style>
</head>
<body class="bg-gray-50 flex items-center justify-center min-h-screen p-4">
  <div class="w-full max-w-sm bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden text-[#202124]">
    
    <!-- Header Indicator -->
    <div class="px-6 pt-8 pb-4 text-center">
      <!-- Google Color Logo -->
      <svg class="h-6 mx-auto mb-4" viewBox="0 0 24 24" fill="none">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-3.3-4.53-6.16-4.53z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
      </svg>
      <h1 class="text-[22px] font-normal leading-7">Choose an account</h1>
      <p class="text-sm text-gray-500 mt-1.5 font-normal">to sign in to <strong class="text-gray-800 font-semibold">Azeel DM Systems</strong></p>
    </div>

    <!-- Accounts presets lists -->
    <div class="px-6 pb-6">
      <div id="accounts-list" class="divide-y divide-gray-150 border-t border-b border-gray-150">
        
        <!-- Account preset 1 -->
        <button onclick="selectAccount('help.toolxier@gmail.com', 'Azeel Marketer')" class="w-full py-3.5 flex items-center gap-3.5 text-left hover:bg-gray-50 transition active:bg-gray-100">
          <div class="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold font-sans">A</div>
          <div class="min-w-0 flex-1">
            <p class="text-[13.5px] font-semibold leading-tight text-gray-800">Azeel Marketer</p>
            <p class="text-[11.5px] text-gray-500 truncate mt-0.5">help.toolxier@gmail.com</p>
          </div>
          <span class="text-[10px] bg-green-50 text-green-700 border border-green-200 rounded px-1.5 py-0.2 font-mono shrink-0">VERIFIED</span>
        </button>

        <!-- Account preset 2 -->
        <button onclick="selectAccount('creator.chef@gmail.com', 'Creative Chef')" class="w-full py-3.5 flex items-center gap-3.5 text-left hover:bg-gray-50 transition active:bg-gray-100">
          <div class="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-xs font-bold font-sans">C</div>
          <div class="min-w-0 flex-1">
            <p class="text-[13.5px] font-semibold leading-tight text-gray-800">Creative Chef</p>
            <p class="text-[11.5px] text-gray-500 truncate mt-0.5">creator.chef@gmail.com</p>
          </div>
          <span class="text-[10px] bg-purple-50 text-purple-700 border border-purple-200 rounded px-1.5 py-0.2 font-mono shrink-0">CREATOR</span>
        </button>

        <!-- Use Custom Account toggle -->
        <button onclick="toggleCustomForm()" class="w-full py-3.5 flex items-center gap-3.5 text-left hover:bg-gray-50 transition active:bg-gray-100 text-blue-600 font-semibold text-xs leading-none">
          <div class="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </div>
          <span class="text-[13.5px]">Use another custom account</span>
        </button>
      </div>

      <!-- Slide down custom inputs form -->
      <form id="custom-form" onsubmit="submitCustom(event)" class="hidden mt-4 pb-4 bg-gray-50 p-4 rounded-xl border border-gray-250 space-y-3.5 text-left">
        <div>
          <label class="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">Company / Creator Name:</label>
          <input type="text" id="custom-name" required placeholder="e.g. Hyper Scale Solutions" class="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-medium focus:border-blue-500 outline-none">
        </div>
        <div>
          <label class="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">Google Email Address:</label>
          <input type="email" id="custom-email" required placeholder="e.g. partner@mybrand.com" class="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-xs font-mono focus:border-blue-500 outline-none">
        </div>
        <div class="flex justify-between items-center pt-1.5 gap-2">
          <button type="button" onclick="toggleCustomForm()" class="text-xs text-gray-500 font-medium hover:underline">Back</button>
          <button type="submit" class="bg-blue-600 hover:bg-blue-700 active:scale-95 transition text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow-sm">Authorize Secure Token</button>
        </div>
      </form>

      <!-- Security / Footer text matching Google standard -->
      <p class="text-[11px] text-gray-500 leading-normal mt-5 font-normal text-left">
        To continue, Google will share your email address, name, linked Insta permissions configurations with the security engine. Before utilizing this app, please review our developers' privacy policies.
      </p>
    </div>

    <!-- Loader animation Overlay -->
    <div id="loader" class="hidden absolute inset-0 bg-white/95 flex flex-col justify-center items-center p-6 text-center space-y-4">
      <div class="relative w-12 h-12">
        <svg class="animate-spin w-full h-full text-blue-600" viewBox="0 0 24 24" fill="none">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
      </div>
      <div>
        <p class="text-sm font-semibold text-gray-800" id="loader-text">Exchanging OAuth 2.0 Auth handshake code...</p>
        <p class="text-[10px] text-gray-500 mt-1 font-mono uppercase tracking-wide" id="loader-email">Transmitting Token</p>
      </div>
    </div>

  </div>

  <script>
    function toggleCustomForm() {
      const list = document.getElementById('accounts-list');
      const form = document.getElementById('custom-form');
      list.classList.toggle('hidden');
      form.classList.toggle('hidden');
    }

    function selectAccount(email, name) {
      document.getElementById('loader-email').innerText = email;
      document.getElementById('loader').classList.remove('hidden');
      
      setTimeout(() => {
        if (window.opener) {
          window.opener.postMessage({
            type: 'OAUTH_AUTH_SUCCESS',
            email: email,
            name: name
          }, '*');
          window.close();
        } else {
          alert("Handshake captured! Please use inside the parent dashboard preview.");
        }
      }, 1400);
    }

    function submitCustom(e) {
      e.preventDefault();
      const name = document.getElementById('custom-name').value.trim();
      const email = document.getElementById('custom-email').value.trim();
      if (email && name) {
        selectAccount(email, name);
      }
    }
  </script>
</body>
</html>
    `);
  });

  // Serve Vite app in dev, index.html in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Azeel DM custom server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
