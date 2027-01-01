// api/telegram.js — Serverless Telegram Webhook for @CSH_Tutorial_bot (Vercel)
// Zero extra dependencies: uses native fetch + @supabase/supabase-js.
// Required Vercel Environment Variables:
//   BOT_TOKEN, ADMIN_CHAT_ID, TELEBIRR_NUMBER, CBE_ACCOUNT, ACCOUNT_HOLDER_NAME,
//   PRIVATE_CHANNEL_ID, SUPABASE_URL, SUPABASE_SERVICE_KEY
import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

const BOT_TOKEN = process.env.BOT_TOKEN;
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || "";
const TELEBIRR_NUMBER = process.env.TELEBIRR_NUMBER || "";
const CBE_ACCOUNT = process.env.CBE_ACCOUNT || "";
const ACCOUNT_HOLDER_NAME = process.env.ACCOUNT_HOLDER_NAME || "";
const PRIVATE_CHANNEL_ID = process.env.PRIVATE_CHANNEL_ID || process.env.CHANNEL_SEM1_ID || "";
const ANNOUNCEMENTS_CHANNEL = process.env.ANNOUNCEMENTS_CHANNEL || "https://t.me/campus_study_hub";
const EXAM_PLATFORM_URL = process.env.EXAM_PLATFORM_URL || "https://csh-tutorial-web.vercel.app/exam";
const PRIVATE_INVITE_FALLBACK = "https://t.me/+HSB5m4EciHE4ZDg8";

const PRICING = { sem1: 399, sem2: 399, full: 699 };
const PLAN_LABELS = {
  sem1: "Semester 1",
  sem2: "Semester 2",
  full: "Full Year (Sem 1 + Sem 2)",
};
const MAX_OPEN_ORDERS = 3;
const ORDER_CODE_CHARSET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

const UNSUPPORTED_TYPES = [
  "photo",
  "sticker",
  "voice",
  "video",
  "document",
  "audio",
  "video_note",
  "animation",
];

let _sb = null;
function getSupabase() {
  if (_sb) return _sb;
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_KEY");
  }
  _sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, {
    auth: { persistSession: false },
  });
  return _sb;
}

// ── Telegram Bot API helpers ──────────────────────────────────
async function tg(method, payload = {}) {
  if (!BOT_TOKEN) throw new Error("Missing BOT_TOKEN");
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!json.ok) {
    console.warn(`[tg:${method}]`, json.description || res.status);
  }
  return json;
}

const sendMessage = (chat_id, text, extra = {}) =>
  tg("sendMessage", { chat_id, text, parse_mode: "HTML", ...extra });

const editMessageText = (chat_id, message_id, text, extra = {}) =>
  tg("editMessageText", { chat_id, message_id, text, parse_mode: "HTML", ...extra });

const answerCallbackQuery = (callback_query_id, text) =>
  tg("answerCallbackQuery", text ? { callback_query_id, text } : { callback_query_id });

// ── Formatting & validation ───────────────────────────────────
function escapeHtml(text) {
  if (!text) return "";
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function normalizeOrderCode(code) {
  if (!code) return "";
  let c = String(code).trim().toUpperCase().replace(/\s+/g, "");
  if (!c.startsWith("NT-")) {
    c = c.startsWith("NT") ? "NT-" + c.slice(2) : "NT-" + c;
  }
  return c;
}

function isAdmin(userId, chatId) {
  if (!ADMIN_CHAT_ID) return false;
  return String(userId) === String(ADMIN_CHAT_ID) || String(chatId) === String(ADMIN_CHAT_ID);
}

const planKeyboard = () => ({
  inline_keyboard: [[{ text: `📘 Semester 1 — ${PRICING.sem1} ETB`, callback_data: "plan_sem1" }]],
});

const fieldKeyboard = () => ({
  inline_keyboard: [[
    { text: "📚 Social", callback_data: "field_social" },
    { text: "🔬 Natural", callback_data: "field_natural" },
  ]],
});

const usernameConfirmKeyboard = () => ({
  inline_keyboard: [[
    { text: "✅ Yes, continue", callback_data: "username_yes" },
    { text: "✏️ No, enter username", callback_data: "username_no" },
  ]],
});

const paymentMethodKeyboard = () => ({
  inline_keyboard: [[
    { text: "📱 TeleBirr", callback_data: "pay_telebirr" },
    { text: "🏦 CBE", callback_data: "pay_cbe" },
  ]],
});

const screenshotKeyboard = (orderCode) => ({
  inline_keyboard: [
    [{ text: "✅ I've sent the screenshot", callback_data: `screenshot_sent_${orderCode}` }],
    [{ text: "💬 Contact @Umeribnukedir", url: "https://t.me/Umeribnukedir" }],
  ],
});

const adminApproveRejectKeyboard = (orderCode) => ({
  inline_keyboard: [[
    { text: "✅ Approve", callback_data: `admin_approve_${orderCode}` },
    { text: "❌ Reject", callback_data: `admin_reject_${orderCode}` },
  ]],
});

function coursesForPlanHtml(field) {
  const isSocial = String(field).toLowerCase().includes("social");
  if (isSocial) {
    return (
      `✅ <b>Social Science Courses</b>\n\n` +
      `1. General Economics\n2. Mathematics for Social science\n3. Communicative English Language 1\n` +
      `4. Geography\n5. Logic and Critical thinking\n6. General psychology\n7. physical fitness`
    );
  }
  return (
    `✨ <b>Natural Science Courses</b>\n\n` +
    `1. General Physics\n2. Mathematics for Natural science\n3. Communicative English Language 1\n` +
    `4. Geography\n5. Logic and Critical thinking\n6. General psychology\n7. physical fitness`
  );
}

// ── Supabase-backed Session Store ─────────────────────────────
async function getSession(chatId) {
  const sb = getSupabase();
  const { data } = await sb
    .from("bot_sessions")
    .select("data")
    .eq("chat_id", String(chatId))
    .maybeSingle();
  return data?.data || {};
}

async function setSession(chatId, patch) {
  const sb = getSupabase();
  const current = await getSession(chatId);
  const merged = { ...current, ...patch };
  await sb.from("bot_sessions").upsert({
    chat_id: String(chatId),
    data: merged,
    updated_at: new Date().toISOString(),
  });
  return merged;
}

async function clearSession(chatId) {
  const sb = getSupabase();
  await sb.from("bot_sessions").delete().eq("chat_id", String(chatId));
}

// ── DB helpers ────────────────────────────────────────────────
function randomOrderCode(length = 6) {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += ORDER_CODE_CHARSET[bytes[i] % ORDER_CODE_CHARSET.length];
  return `NT-${out}`;
}

async function generateUniqueOrderCode() {
  const sb = getSupabase();
  for (let i = 0; i < 5; i++) {
    const code = randomOrderCode(6);
    const { data } = await sb.from("orders").select("id").eq("order_code", code).limit(1);
    if (!data || data.length === 0) return code;
  }
  return randomOrderCode(6);
}

async function getOrderByCode(code) {
  const sb = getSupabase();
  const { data } = await sb.from("orders").select("*").eq("order_code", code).maybeSingle();
  return data || null;
}

async function updateOrderStatus(code, status, extra = {}) {
  const sb = getSupabase();
  await sb.from("orders").update({ status, ...extra }).eq("order_code", code);
}

async function deliverAccess(order) {
  let inviteLink = PRIVATE_INVITE_FALLBACK;
  if (PRIVATE_CHANNEL_ID) {
    const res = await tg("createChatInviteLink", {
      chat_id: PRIVATE_CHANNEL_ID,
      member_limit: 1,
      name: "CSH Tutorial Access",
    });
    if (res?.ok && res?.result?.invite_link) {
      inviteLink = res.result.invite_link;
    }
  }

  const planLabel = PLAN_LABELS[order.plan] || order.plan;
  const examLink = `${EXAM_PLATFORM_URL}?order=${encodeURIComponent(order.order_code)}`;

  const accessMsg =
    `🎉 <b>Payment Approved &amp; Access Granted!</b>\n` +
    `👋 Welcome <b>${escapeHtml(order.name)}</b> to the CSH Tutorial family! 🚀\n\n` +
    `📦 Enrolled Plan: <b>${escapeHtml(planLabel)}</b>\n\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `📚 <b>1. Course Channel Access:</b>\n` +
    `🔗 <a href="${inviteLink}">Join Private Telegram Channel</a>\n` +
    `<i>(⚠️ This is your personal single-use link. Please tap and join immediately!)</i>\n\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `🎯 <b>2. Mock Exam Portal:</b>\n` +
    `Take your official university mock exams with real timed conditions and instant scoring!\n\n` +
    `🔑 <b>Order Verification Code:</b> <code>${escapeHtml(order.order_code)}</code>\n` +
    `<i>ℹ️ Use this order code on the exam portal to verify your access and begin your exams.</i>\n\n` +
    `🌐 <b>Exam Portal:</b> <a href="${examLink}">${EXAM_PLATFORM_URL}</a>\n\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `📢 Main Channel: <a href="${ANNOUNCEMENTS_CHANNEL}">CSH Announcements</a>\n\n` +
    `💬 Need assistance? Message @Umeribnukedir directly anytime.`;

  await sendMessage(order.telegram_id, accessMsg, {
    reply_markup: { inline_keyboard: [[{ text: "🎯 Open Mock Exam Portal", url: examLink }]] },
  });
}

// ── Admin action helpers ──────────────────────────────────────
async function handleApprove(chatId, code) {
  const order = await getOrderByCode(code);
  if (!order) return sendMessage(chatId, `❌ Order <code>${escapeHtml(code)}</code> not found.`);
  if (order.status === "approved") {
    return sendMessage(chatId, `ℹ️ Order <code>${escapeHtml(code)}</code> is already approved.`);
  }
  await updateOrderStatus(code, "approved");
  try {
    await deliverAccess(order);
    const safeUser = order.telegram_username
      ? `@${escapeHtml(order.telegram_username.replace(/^@/, ""))}`
      : `ID: ${order.telegram_id}`;
    await sendMessage(
      chatId,
      `✅ Order <code>${escapeHtml(code)}</code> approved and student notified!\n\n` +
        `👤 <b>Student details:</b>\n` +
        `• Name: <b>${escapeHtml(order.name)}</b>\n` +
        `• Field: ${escapeHtml(order.department || "N/A")}\n` +
        `• User: ${safeUser}\n` +
        `• Plan: <b>${escapeHtml(PLAN_LABELS[order.plan] || order.plan)}</b>`
    );
  } catch (err) {
    await sendMessage(
      chatId,
      `⚠️ Order marked approved but access delivery failed: ${escapeHtml(err.message)}\nUse /resend ${escapeHtml(code)} to retry.`
    );
  }
}

async function handleReject(chatId, code, reason) {
  const order = await getOrderByCode(code);
  if (!order) return sendMessage(chatId, `❌ Order <code>${escapeHtml(code)}</code> not found.`);
  if (order.status === "rejected") {
    return sendMessage(chatId, `ℹ️ Order <code>${escapeHtml(code)}</code> is already rejected.`);
  }
  await updateOrderStatus(code, "rejected", { reject_reason: reason });
  await sendMessage(
    order.telegram_id,
    `❌ <b>Payment Not Confirmed</b> — Order <code>${escapeHtml(code)}</code>\n\n` +
      `Reason: ${escapeHtml(reason)}\n\n` +
      `Please contact @Umeribnukedir for help or use /start to try again.`
  );
  await sendMessage(chatId, `✅ Order <code>${escapeHtml(code)}</code> rejected. Student notified.`);
}

// ── Update router ─────────────────────────────────────────────
async function handleMessage(msg) {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  const text = (msg.text || "").trim();

  if (text.startsWith("/")) {
    const [rawCmd, ...args] = text.split(/\s+/);
    const cmd = rawCmd.split("@")[0].toLowerCase();

    if (cmd === "/start") {
      await clearSession(chatId);
      const param = (args[0] || "").toLowerCase();
      if (param === "full" || param === "sem2") {
        await sendMessage(
          chatId,
          `ℹ️ <b>Notice:</b> We currently only offer registration for the <b>Semester 1</b> plan (${PRICING.sem1} ETB).\n\n` +
            `Second semester courses will be announced once ready! Tap below to register for Semester 1:`,
          { reply_markup: planKeyboard() }
        );
        return;
      }
      if (param === "sem1") await setSession(chatId, { preselectedPlan: "sem1" });
      await sendMessage(
        chatId,
        `📦 <b>Plans Available:</b>\n• Semester 1 — ${PRICING.sem1} ETB\n\n` +
          `Type /cancel at any time to restart.\n\nLet's get started — tap below to begin:`,
        { reply_markup: planKeyboard() }
      );
      return;
    }

    if (cmd === "/cancel") {
      await clearSession(chatId);
      await sendMessage(chatId, "❌ Flow cancelled. Type /start whenever you're ready.");
      return;
    }

    if (cmd === "/quiz" || cmd === "/quizzes") {
      await sendMessage(
        chatId,
        `ℹ️ <b>Notice:</b> Chapter quizzes are no longer active.\n\n` +
          `Please visit the official <b>Mock Exam Portal</b>:\n🌐 <a href="${EXAM_PLATFORM_URL}">CSH Mock Exam Portal</a>`,
        { reply_markup: { inline_keyboard: [[{ text: "🎯 Open Mock Exam Portal", url: EXAM_PLATFORM_URL }]] } }
      );
      return;
    }

    if (cmd === "/resetdevice") {
      const sb = getSupabase();
      if (isAdmin(userId, chatId) && args[0]) {
        const code = normalizeOrderCode(args[0]);
        await sb.from("orders").update({ device_id: null }).eq("order_code", code);
        await sendMessage(chatId, `✅ Device lock cleared for <code>${escapeHtml(code)}</code>.`);
        return;
      }
      const { data: orders } = await sb
        .from("orders")
        .select("order_code")
        .eq("telegram_id", String(userId))
        .eq("status", "approved");
      if (!orders || orders.length === 0) {
        await sendMessage(
          chatId,
          `⚠️ <b>No active subscription found.</b>\n\nOnly approved students can reset their device lock. Use /start to register or contact @Umeribnukedir.`
        );
        return;
      }
      const codes = orders.map((o) => o.order_code);
      await sb.from("orders").update({ device_id: null }).in("order_code", codes);
      await sendMessage(
        chatId,
        `✅ <b>Device Lock Cleared Successfully!</b>\n\nYour device binding for order <code>${escapeHtml(codes[0])}</code> has been reset.\n\n` +
          `🌐 <b>Exam Portal:</b> <a href="${EXAM_PLATFORM_URL}">${EXAM_PLATFORM_URL}</a>`
      );
      return;
    }

    // Admin-only commands
    const adminCmds = ["/pending", "/approve", "/reject", "/find", "/resend", "/stats", "/exams", "/lockexam", "/unlockexam", "/results"];
    if (adminCmds.includes(cmd)) {
      if (!isAdmin(userId, chatId)) {
        await sendMessage(chatId, "🚫 You are not authorized to use this command.");
        return;
      }
      const sb = getSupabase();

      if (cmd === "/pending") {
        const { data: orders } = await sb
          .from("orders")
          .select("*")
          .in("status", ["awaiting_payment", "screenshot_sent"])
          .order("created_at", { ascending: false })
          .limit(30);
        if (!orders?.length) return sendMessage(chatId, "✅ No pending orders right now.");
        const lines = orders.map(
          (o) => `🆔 <code>${escapeHtml(o.order_code)}</code> | ${escapeHtml(o.name)} | ${escapeHtml(PLAN_LABELS[o.plan] || o.plan)} | ${o.price} ETB | ${o.status}`
        );
        return sendMessage(chatId, `📋 <b>Pending Orders (${orders.length})</b>\n\n${lines.join("\n")}`);
      }

      if (cmd === "/approve") {
        const code = normalizeOrderCode(args[0]);
        if (!code) return sendMessage(chatId, "Usage: /approve NT-8K3P9Q");
        return handleApprove(chatId, code);
      }

      if (cmd === "/reject") {
        const code = normalizeOrderCode(args[0]);
        const reason = args.slice(1).join(" ") || "No reason provided.";
        if (!code) return sendMessage(chatId, "Usage: /reject NT-8K3P9Q reason");
        return handleReject(chatId, code, reason);
      }

      if (cmd === "/resend") {
        const code = normalizeOrderCode(args[0]);
        if (!code) return sendMessage(chatId, "Usage: /resend NT-8K3P9Q");
        const order = await getOrderByCode(code);
        if (!order || order.status !== "approved") {
          return sendMessage(chatId, `Order <code>${escapeHtml(code)}</code> not found or not approved.`);
        }
        await deliverAccess(order);
        return sendMessage(chatId, `✅ Access re-sent for <code>${escapeHtml(code)}</code>.`);
      }

      if (cmd === "/find") {
        const q = args.join(" ").trim();
        if (!q) return sendMessage(chatId, "Usage: /find <order code, phone, or name>");
        const { data: results } = await sb
          .from("orders")
          .select("*")
          .or(`order_code.ilike.%${q}%,name.ilike.%${q}%,phone.ilike.%${q}%`)
          .limit(10);
        if (!results?.length) return sendMessage(chatId, `No orders found matching "${escapeHtml(q)}".`);
        const lines = results.map(
          (o) => `🆔 <code>${escapeHtml(o.order_code)}</code> | <b>${escapeHtml(o.name)}</b> | ${escapeHtml(o.department || "N/A")} | ${escapeHtml(o.status)}`
        );
        return sendMessage(chatId, lines.join("\n"));
      }

      if (cmd === "/stats") {
        const { data: approved } = await sb.from("orders").select("plan, price").eq("status", "approved");
        const byPlan = {};
        let total = 0;
        for (const o of approved || []) {
          byPlan[o.plan] = (byPlan[o.plan] || 0) + 1;
          total += Number(o.price || 0);
        }
        const lines = Object.entries(byPlan).map(([p, c]) => `• ${PLAN_LABELS[p] || p}: ${c}`);
        return sendMessage(
          chatId,
          `📊 <b>CSH Tutorial Sales Stats</b>\n\n${lines.join("\n") || "No approved orders yet."}\n\n💰 Total Revenue: <b>${total} ETB</b>`
        );
      }

      if (cmd === "/exams") {
        const { data: subs } = await sb.from("exam_subjects").select("code, title, field, duration_minutes, question_count, is_active");
        if (!subs?.length) return sendMessage(chatId, "No exam subjects found.");
        const lines = subs.map(
          (s) => `${s.is_active === false ? "🔒" : "🟢"} <code>${escapeHtml(s.code)}</code> — ${escapeHtml(s.title)} (${s.field}) · ${s.question_count} Qs · ${s.duration_minutes}m`
        );
        return sendMessage(chatId, `📚 <b>Exam Subjects</b>\n\n${lines.join("\n")}`);
      }

      if (cmd === "/lockexam" || cmd === "/unlockexam") {
        const target = (args[0] || "").toUpperCase();
        const lock = cmd === "/lockexam";
        if (!target) return sendMessage(chatId, `Usage: ${cmd} <CODE|ALL>`);
        if (target === "ALL") {
          await sb.from("exam_subjects").update({ is_active: !lock }).neq("code", "");
        } else {
          await sb.from("exam_subjects").update({ is_active: !lock }).eq("code", target);
        }
        return sendMessage(chatId, `${lock ? "🔒 Locked" : "🔓 Unlocked"} <code>${escapeHtml(target)}</code>.`);
      }

      if (cmd === "/results") {
        const filterCode = (args[0] || "").toUpperCase();
        const { data: attempts } = await sb
          .from("exam_attempts")
          .select("student_name, student_id, score, correct_count, total, order_code, exam_subjects(code, title)")
          .not("submitted_at", "is", null)
          .order("submitted_at", { ascending: false })
          .limit(20);
        const filtered = filterCode
          ? (attempts || []).filter((a) => (a.exam_subjects?.code || "").toUpperCase().includes(filterCode))
          : attempts || [];
        if (!filtered.length) return sendMessage(chatId, "No submitted exam results found.");
        const lines = filtered.slice(0, 15).map(
          (a, i) => `${i + 1}. <b>${escapeHtml(a.student_name)}</b> (${escapeHtml(a.student_id)}) — ${escapeHtml(a.exam_subjects?.code || "Exam")}: <b>${a.score}/30</b> (${a.correct_count}/${a.total})`
        );
        return sendMessage(chatId, `📝 <b>Latest Exam Results</b>\n\n${lines.join("\n")}`);
      }
      return;
    }
  }

  // Registration wizard (non-command messages)
  const session = await getSession(chatId);
  const nonText = Object.keys(msg).find((k) => UNSUPPORTED_TYPES.includes(k));
  if (nonText) {
    if (["ask_name", "ask_username", "confirm_username"].includes(session.step)) {
      await sendMessage(chatId, "⚠️ I can only accept <b>text</b> at this step. Please type your response.");
    }
    return;
  }
  if (!text) return;

  if (session.step === "ask_name") {
    if (text.length < 3) {
      return sendMessage(chatId, "⚠️ Please enter your <b>full name</b> (at least 3 characters).");
    }
    const autoUsername = msg.from?.username ? msg.from.username.replace(/^@/, "") : "";
    if (autoUsername) {
      await setSession(chatId, { name: text, detected_username: autoUsername, step: "confirm_username" });
      return sendMessage(chatId, `✈️ Is this your Telegram username: <b>@${escapeHtml(autoUsername)}</b>?`, {
        reply_markup: usernameConfirmKeyboard(),
      });
    }
    await setSession(chatId, { name: text, step: "ask_username" });
    return sendMessage(chatId, "✈️ What is your <b>Telegram username</b>? (e.g. <code>@username</code>):");
  }

  if (session.step === "confirm_username") {
    const clean = text.replace(/^@/, "");
    if (clean.length >= 3) {
      await setSession(chatId, { telegram_username: clean, step: "ask_field" });
      return sendMessage(chatId, `✅ Username set to <b>@${escapeHtml(clean)}</b>.\n\n🎓 What is your field: <b>Social</b> or <b>Natural</b>?`, {
        reply_markup: fieldKeyboard(),
      });
    }
    return sendMessage(chatId, "Please tap <b>Yes, continue</b> above or type a valid Telegram username.", {
      reply_markup: usernameConfirmKeyboard(),
    });
  }

  if (session.step === "ask_username") {
    const clean = text.replace(/^@/, "");
    if (clean.length < 3) {
      return sendMessage(chatId, "⚠️ Please enter a valid <b>Telegram username</b> (e.g. <code>@your_username</code>).");
    }
    await setSession(chatId, { telegram_username: clean, step: "ask_field" });
    return sendMessage(chatId, "🎓 What is your field: <b>Social</b> or <b>Natural</b>?", {
      reply_markup: fieldKeyboard(),
    });
  }
}

async function handleCallbackQuery(cq) {
  const data = cq.data || "";
  const chatId = cq.message?.chat?.id;
  const msgId = cq.message?.message_id;
  const userId = cq.from?.id;
  if (!chatId) return;

  if (data === "plan_sem1") {
    await answerCallbackQuery(cq.id);
    await setSession(chatId, { step: "ask_name", plan: "sem1" });
    return editMessageText(chatId, msgId, `✅ <b>${escapeHtml(PLAN_LABELS.sem1)}</b> selected (${PRICING.sem1} ETB).\n\nPlease enter your <b>full name</b>:`);
  }

  if (data === "plan_full" || data === "plan_sem2") {
    await answerCallbackQuery(cq.id, "ℹ️ Only Semester 1 is currently active");
    return sendMessage(
      chatId,
      `ℹ️ <b>Notice:</b> We currently only offer registration for the <b>Semester 1</b> plan (${PRICING.sem1} ETB).\n\nTap below to register for Semester 1:`,
      { reply_markup: planKeyboard() }
    );
  }

  if (data === "username_yes") {
    await answerCallbackQuery(cq.id);
    const session = await getSession(chatId);
    const username = session.detected_username || cq.from?.username?.replace(/^@/, "") || "";
    if (!username) {
      await setSession(chatId, { step: "ask_username" });
      return editMessageText(chatId, msgId, "✈️ Please enter your <b>Telegram username</b> (e.g. <code>@username</code>):");
    }
    await setSession(chatId, { telegram_username: username, step: "ask_field" });
    return editMessageText(
      chatId,
      msgId,
      `✅ Username set to <b>@${escapeHtml(username)}</b>.\n\n🎓 What is your field: <b>Social</b> or <b>Natural</b>?`,
      { reply_markup: fieldKeyboard() }
    );
  }

  if (data === "username_no") {
    await answerCallbackQuery(cq.id);
    await setSession(chatId, { step: "ask_username" });
    return editMessageText(chatId, msgId, "✏️ Please enter your <b>Telegram username</b> (e.g. <code>@username</code>):");
  }

  if (data === "field_social" || data === "field_natural") {
    await answerCallbackQuery(cq.id);
    const field = data === "field_social" ? "Social" : "Natural";
    const session = await getSession(chatId);
    if (session.step !== "ask_field") {
      return sendMessage(chatId, "Please start from the beginning with /start.");
    }
    const sb = getSupabase();
    const { count } = await sb
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("telegram_id", String(chatId))
      .in("status", ["awaiting_payment", "screenshot_sent"]);
    if ((count || 0) >= MAX_OPEN_ORDERS) {
      await clearSession(chatId);
      return editMessageText(chatId, msgId, `🚫 You already have <b>${count}</b> open orders. Please contact @Umeribnukedir to resolve them before placing a new one.`);
    }
    const activePlan = "sem1";
    await setSession(chatId, { field, plan: activePlan, step: "choose_method" });
    const safeUser = session.telegram_username ? escapeHtml(session.telegram_username.replace(/^@/, "")) : "N/A";
    const summary =
      `📋 <b>Order Preview</b>\n━━━━━━━━━━━━━━━━━━\n` +
      `👤 Name: ${escapeHtml(session.name)}\n✈️ Username: @${safeUser}\n🎓 Field: ${escapeHtml(field)}\n` +
      `📦 Plan: <b>${escapeHtml(PLAN_LABELS[activePlan])}</b>\n💰 Price: <b>${PRICING[activePlan]} ETB</b>\n\n` +
      `${coursesForPlanHtml(field)}\n\nLooks good? Choose your payment method:`;
    return editMessageText(chatId, msgId, summary, { reply_markup: paymentMethodKeyboard() });
  }

  if (data === "pay_telebirr" || data === "pay_cbe") {
    await answerCallbackQuery(cq.id);
    const method = data === "pay_telebirr" ? "telebirr" : "cbe";
    const session = await getSession(chatId);
    if (session.step !== "choose_method") {
      return sendMessage(chatId, "Please start from the beginning with /start.");
    }
    const plan = session.plan || "sem1";
    const price = PRICING[plan];
    const orderCode = await generateUniqueOrderCode();
    const sb = getSupabase();
    await sb.from("orders").insert({
      order_code: orderCode,
      telegram_id: String(chatId),
      telegram_username: session.telegram_username || cq.from?.username || null,
      name: session.name,
      department: session.field || "CSH Student",
      phone: "N/A",
      plan,
      price,
      method,
      status: "awaiting_payment",
    });
    await setSession(chatId, { orderCode, step: "awaiting_screenshot" });

    const accountLine =
      method === "telebirr"
        ? `📱 <b>TeleBirr Number:</b> <code>${escapeHtml(TELEBIRR_NUMBER)}</code>`
        : `🏦 <b>CBE Account:</b> <code>${escapeHtml(CBE_ACCOUNT)}</code>`;
    const msg =
      `✅ <b>Registration Received!</b>\n\n━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `💳 <b>Payment Details</b>\n${accountLine}\n` +
      `👤 Account Holder: <b>${escapeHtml(ACCOUNT_HOLDER_NAME)}</b>\n` +
      `💰 Exact Amount: <b>${price} ETB</b>\n\n` +
      `⚠️ <b>Safety Notice:</b> Only pay to the account holder name shown above. Nobody else is authorized to collect payments for CSH Tutorial.\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━\n📸 <b>Next Step:</b>\n` +
      `Send your payment screenshot to <b>@Umeribnukedir</b> on Telegram along with your <b>full name: ${escapeHtml(session.name)}</b>.\n\n` +
      `⏳ Once your payment is confirmed, your access and verification code will be sent here automatically.`;
    return editMessageText(chatId, msgId, msg, { reply_markup: screenshotKeyboard(orderCode) });
  }

  if (data.startsWith("screenshot_sent_")) {
    await answerCallbackQuery(cq.id, "✅ Got it! Notifying admin...");
    const orderCode = data.slice("screenshot_sent_".length);
    const order = await getOrderByCode(orderCode);
    if (!order || String(order.telegram_id) !== String(chatId)) {
      return sendMessage(chatId, "❌ Could not find your order. Please use /start to try again.");
    }
    if (order.status !== "awaiting_payment") {
      return sendMessage(chatId, `ℹ️ Your order <code>${escapeHtml(orderCode)}</code> is already marked as <b>${escapeHtml(order.status)}</b>.`);
    }
    await updateOrderStatus(orderCode, "screenshot_sent");
    if (ADMIN_CHAT_ID) {
      const safeUser = order.telegram_username ? `@${escapeHtml(order.telegram_username.replace(/^@/, ""))}` : "N/A";
      await sendMessage(
        ADMIN_CHAT_ID,
        `🔔 <b>New Payment Screenshot Sent</b>\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
          `🆔 Order: <code>${escapeHtml(order.order_code)}</code>\n👤 Name: <b>${escapeHtml(order.name)}</b>\n` +
          `✈️ TG Username: ${safeUser}\n🎓 Field: ${escapeHtml(order.department || "N/A")}\n` +
          `📦 Plan: <b>${escapeHtml(PLAN_LABELS[order.plan] || order.plan)}</b>\n💰 Price: <b>${order.price} ETB</b>\n` +
          `💳 Method: ${order.method === "telebirr" ? "TeleBirr" : "CBE"}`,
        { reply_markup: adminApproveRejectKeyboard(orderCode) }
      );
    }
    await clearSession(chatId);
    return editMessageText(
      chatId,
      msgId,
      `📩 <b>Got it! Payment screenshot received.</b>\n\n` +
        `⏳ Your request is <b>pending approval</b>. Once your payment is verified, your access and verification code will be sent here automatically.\n\n` +
        `This usually takes <b>a few hours</b> on business days. If you have questions, message <b>@Umeribnukedir</b> directly.`
    );
  }

  if (data.startsWith("admin_approve_")) {
    if (!isAdmin(userId, chatId)) return answerCallbackQuery(cq.id, "Unauthorized");
    await answerCallbackQuery(cq.id, "Processing...");
    return handleApprove(chatId, data.slice("admin_approve_".length));
  }

  if (data.startsWith("admin_reject_")) {
    if (!isAdmin(userId, chatId)) return answerCallbackQuery(cq.id, "Unauthorized");
    await answerCallbackQuery(cq.id);
    const code = data.slice("admin_reject_".length);
    return sendMessage(chatId, `To reject order <code>${escapeHtml(code)}</code>, reply with:\n/reject ${escapeHtml(code)} &lt;your reason here&gt;`);
  }

  if (data.startsWith("tgquiz_")) {
    await answerCallbackQuery(cq.id, "Chapter quizzes are no longer active.");
    return sendMessage(
      chatId,
      `ℹ️ <b>Notice:</b> Chapter quizzes are no longer active.\n\nPlease visit the official <b>Mock Exam Portal</b>:`,
      { reply_markup: { inline_keyboard: [[{ text: "🎯 Open Mock Exam Portal", url: EXAM_PLATFORM_URL }]] } }
    );
  }
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({
      status: "ok",
      mode: "vercel-webhook",
      bot: "@CSH_Tutorial_bot",
      timestamp: new Date().toISOString(),
    });
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const update = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    if (update.message) {
      await handleMessage(update.message);
    } else if (update.callback_query) {
      await handleCallbackQuery(update.callback_query);
    }
  } catch (err) {
    console.error("[telegram webhook error]", err.message);
  }

  // Always return 200 to Telegram so failed updates don't loop forever
  return res.status(200).json({ ok: true });
}
