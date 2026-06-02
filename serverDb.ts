import fs from "fs";
import path from "path";
import { 
  InstagramAccount, 
  Automation, 
  DMLog, 
  Subscriber 
} from "./src/types.js";

const DEFAULT_ACCOUNTS: InstagramAccount[] = [
  {
    id: "acc_1",
    ig_user_id: "17841401234567890",
    ig_username: "creative_chef",
    followers_count: 5840,
    avatar_url: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=150&auto=format&fit=crop&q=60",
    is_active: true,
    connected_at: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
    account_type: "creator"
  }
];

const DEFAULT_AUTOMATIONS: Automation[] = [
  {
    id: "auto_1",
    name: "E-Book Comment Promo",
    status: "active",
    trigger_type: "comment",
    trigger_source: "any_post",
    trigger_keywords: ["RECIPE", "COOKBOOK", "EBOOK"],
    keyword_match_type: "contains",
    trigger_on_any_comment: false,
    require_follow: true,
    not_follower_action: "send_follow_message",
    not_follower_message: "Hey! 👨‍🍳 I’d love to send you the free Recipe Booklet, but it looks like you don't follow me yet. Tap follow and reply 'RECIPE' again to get it instantly!",
    dm_message: "Here is your exclusive Free Recipe Booklet! 📖 Inside you'll find 15 quick, restaurant-quality dinners that you can whip up in under 30 minutes. Let me know which one you make first!",
    dm_message_type: "button",
    dm_buttons: [
      {
        title: "Download PDF",
        url: "https://example.com/free-recipe-ebook.pdf",
        type: "web_url"
      },
      {
        title: "View Menu Online",
        url: "https://example.com/menu",
        type: "web_url"
      }
    ],
    auto_reply_comment: true,
    comment_reply_text: "Just sent you a DM with the download link! 📬 Check your messages!",
    hide_trigger_comment: false,
    dm_sent_count: 342,
    unique_users_only: true,
    cooldown_hours: 24,
    schedule_enabled: false,
    created_at: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString(),
    ig_account_id: "acc_1"
  },
  {
    id: "auto_2",
    name: "VIP Discount DM Keyword",
    status: "active",
    trigger_type: "dm_keyword",
    trigger_keywords: ["VIPCODE", "DISCOUNT"],
    keyword_match_type: "exact",
    trigger_on_any_comment: false,
    require_follow: false,
    not_follower_action: "skip",
    not_follower_message: "",
    dm_message: "Congratulations! 💖 Here is your VIP customer discount code for 20% off our cookbooks: SWEETVIP20. Code expires soon!",
    dm_message_type: "text",
    dm_buttons: [],
    auto_reply_comment: false,
    comment_reply_text: "",
    hide_trigger_comment: false,
    dm_sent_count: 145,
    unique_users_only: true,
    cooldown_hours: 48,
    schedule_enabled: false,
    created_at: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
    ig_account_id: "acc_1"
  },
  {
    id: "auto_3",
    name: "AI Autopilot Conversational Agent",
    status: "paused",
    trigger_type: "comment",
    trigger_source: "any_post",
    trigger_keywords: ["HELP", "ASK", "QUESTION"],
    keyword_match_type: "contains",
    trigger_on_any_comment: true,
    require_follow: true,
    not_follower_action: "skip",
    not_follower_message: "",
    dm_message: "AI_AUTOPILOT_PILOT",
    dm_message_type: "text",
    dm_buttons: [],
    auto_reply_comment: true,
    comment_reply_text: "Just sent you a personal DM to answer your query! Let me know if you need more tips! 🙌",
    hide_trigger_comment: false,
    dm_sent_count: 89,
    unique_users_only: false,
    cooldown_hours: 1,
    schedule_enabled: false,
    created_at: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    ig_account_id: "acc_1"
  }
];

const DEFAULT_LOGS: DMLog[] = [
  {
    id: "log_1",
    recipient_username: "foodie_sarah",
    recipient_ig_id: "user_a1",
    automation_id: "auto_1",
    automation_name: "E-Book Comment Promo",
    trigger_type: "comment",
    trigger_comment: "Delicious! Send RECIPE recipe please!",
    message_sent: "Here is your exclusive Free Recipe Booklet! 📖 Inside you'll find 15 quick, restaurant-quality dinners...",
    was_follower: true,
    status: "sent",
    sent_at: new Date(Date.now() - 5 * 60000).toISOString()
  },
  {
    id: "log_2",
    recipient_username: "bakes_and_cakes",
    recipient_ig_id: "user_b2",
    automation_id: "auto_1",
    automation_name: "E-Book Comment Promo",
    trigger_type: "comment",
    trigger_comment: "Perfect! recipe cookbook",
    message_sent: "Hey! 👨‍🍳 I’d love to send you the free Recipe Booklet, but it looks like you don't follow me yet. Tap follow...",
    was_follower: false,
    status: "skipped",
    error_message: "Follower gating alternate message dispatched",
    sent_at: new Date(Date.now() - 480 * 60000).toISOString()
  },
  {
    id: "log_3",
    recipient_username: "kitchen_adventures",
    recipient_ig_id: "user_c3",
    automation_id: "auto_2",
    automation_name: "VIP Discount DM Keyword",
    trigger_type: "dm_keyword",
    trigger_comment: "VIPCODE",
    message_sent: "Congratulations! 💖 Here is your VIP customer discount code for 20% off our cookbooks: SWEETVIP20. Code expires soon!",
    was_follower: true,
    status: "sent",
    sent_at: new Date(Date.now() - 3600 * 1000).toISOString()
  }
];

const DEFAULT_SUBSCRIBERS = [
  {
    id: "sub_1",
    subscriber_ig_id: "user_a1",
    subscriber_username: "foodie_sarah",
    is_follower: true,
    first_interaction_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    last_interaction_at: new Date(Date.now() - 12 * 60000).toISOString(),
    interaction_count: 3,
    tags: ["interested_in_ebook", "active_commenter"]
  },
  {
    id: "sub_2",
    subscriber_ig_id: "user_b2",
    subscriber_username: "bakes_and_cakes",
    is_follower: false,
    first_interaction_at: new Date(Date.now() - 48 * 60000).toISOString(),
    last_interaction_at: new Date(Date.now() - 48 * 60000).toISOString(),
    interaction_count: 1,
    tags: ["unfollowed", "lead_magnet_attempt"]
  },
  {
    id: "sub_3",
    subscriber_ig_id: "user_c3",
    subscriber_username: "kitchen_adventures",
    is_follower: true,
    first_interaction_at: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(),
    last_interaction_at: new Date(Date.now() - 3.5 * 3600 * 1000).toISOString(),
    interaction_count: 8,
    tags: ["coupon_user", "vip_customer"]
  }
];

const DEFAULT_ADMIN_SETTINGS = {
  followGateBypass: false,
  hookDelayMs: 1200,
  rateLimitThrottled: false,
  apiHealth: "operational"
};

const DB_DIR = path.join(process.cwd(), "db_store");

function ensureDirectoryExistence() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

function getFilePath(entity: string) {
  return path.join(DB_DIR, `${entity}.json`);
}

function readJSONFile<T>(entity: string, defaultValue: T): T {
  ensureDirectoryExistence();
  const filePath = getFilePath(entity);
  if (!fs.existsSync(filePath)) {
    // If production deploy state matches, clean all demo data elements
    const isProd = process.env.AZEEL_PRODUCTION_DEPLOY === "true";
    let dataToSave = defaultValue;
    if (isProd) {
      if (Array.isArray(defaultValue)) {
        dataToSave = [] as unknown as T;
      }
    }
    fs.writeFileSync(filePath, JSON.stringify(dataToSave, null, 2), "utf-8");
    return dataToSave;
  }
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content) as T;
  } catch (err) {
    console.error(`Error reading ${entity} json state database:`, err);
    return defaultValue;
  }
}

function writeJSONFile<T>(entity: string, data: T) {
  ensureDirectoryExistence();
  const filePath = getFilePath(entity);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error(`Error writing to ${entity} json state database:`, err);
  }
}

// Global persistent API exports
export const fileDb = {
  getAccounts(): InstagramAccount[] {
    return readJSONFile<InstagramAccount[]>("accounts", DEFAULT_ACCOUNTS);
  },
  saveAccounts(data: InstagramAccount[]) {
    writeJSONFile<InstagramAccount[]>("accounts", data);
  },

  getAutomations(): Automation[] {
    return readJSONFile<Automation[]>("automations", DEFAULT_AUTOMATIONS);
  },
  saveAutomations(data: Automation[]) {
    writeJSONFile<Automation[]>("automations", data);
  },

  getLogs(): DMLog[] {
    return readJSONFile<DMLog[]>("logs", DEFAULT_LOGS);
  },
  saveLogs(data: DMLog[]) {
    writeJSONFile<DMLog[]>("logs", data);
  },

  getSubscribers(): Subscriber[] {
    return readJSONFile<Subscriber[]>("subscribers", DEFAULT_SUBSCRIBERS);
  },
  saveSubscribers(data: Subscriber[]) {
    writeJSONFile<Subscriber[]>("subscribers", data);
  },

  getAdminSettings() {
    return readJSONFile("adminSettings", DEFAULT_ADMIN_SETTINGS);
  },
  saveAdminSettings(data: any) {
    writeJSONFile("adminSettings", data);
  }
};
