import React, { useEffect, useRef, useState, useCallback } from "react"
import { QuantumOrb3D } from "@/components/QuantumOrb3D"
import { useAuth } from "@/context/AuthContext"
import {
  Plus,
  Mic,
  Send,
  MoreHorizontal,
  Youtube,
  BookOpen,
  Zap,
  User,
  X,
  Sparkles,
  Bot,
  MessageSquare,
  Crown,
  Lock,
  CheckCircle2,
  Image,
  Upload,
  Brain,
  Infinity,
  MessageCircle,
  AlertCircle,
  Copy,
  Check,
  ImageIcon,
  Pencil,
  LogOut,
} from "lucide-react"

// ── Types & Constants ────────────────────────────────────────────────────────

type Message = { role: "user" | "ai"; text: string; id: number; streaming?: boolean; imageUrl?: string }
type Plan = "free" | "premium"
type SectionId =
  | "dashboard" | "interviews" | "jobs" | "cvs" | "candidates" | "attendance"
  | "calls" | "growth" | "email" | "sms" | "languages" | "aiagent"

const THEMES = {
  quantum: { name: "Quantum", primary: "#8b5cf6", secondary: "#6366f1", accent: "#06b6d4",
    userBubble: "linear-gradient(135deg,#6366f1,#8b5cf6)", aiBorder: "rgba(99,102,241,0.2)",
    inputGlow: "rgba(99,102,241,0.25)", bg: "#06060a" },
} as const

const FREE_MSG_LIMIT = 10
const FREE_IMG_LIMIT = 3
const FREE_FILE_LIMIT = 3
const PLAN_KEY = "qm_plan"
const DAILY_KEY = "qm_daily"

function getDailyCount(): number {
  try {
    const raw = localStorage.getItem(DAILY_KEY)
    if (!raw) return 0
    const { count, date } = JSON.parse(raw)
    return date === new Date().toDateString() ? count : 0
  } catch { return 0 }
}
function setDailyCount(n: number) {
  try { localStorage.setItem(DAILY_KEY, JSON.stringify({ count: n, date: new Date().toDateString() })) } catch {}
}
function getPlan(): Plan {
  try { return (localStorage.getItem(PLAN_KEY) as Plan) || "free" } catch { return "free" }
}

const SUGGESTION_PILLS = [
  { icon: <User size={13} />, label: "Any advice for me?" },
  { icon: <Youtube size={13} />, label: "Some youtube video idea" },
  { icon: <BookOpen size={13} />, label: "Life lessons from history" },
]

const AI_REPLIES = [
  "That's a great question! Let me think about that for you...",
  "Interesting! Here's what I know about that topic.",
  "I love exploring this kind of thing. Here's my perspective:",
  "Great choice! There are so many angles to consider here.",
  "Absolutely! Here's what I'd recommend based on what I know.",
]

const SECTION_TITLES: Record<SectionId, string> = {
  dashboard: "Dashboard Overview",
  interviews: "Interview Management",
  jobs: "Job Posting Management",
  cvs: "CV / Resume Filtering",
  candidates: "Candidate Communication",
  attendance: "Attendance & Leave Management",
  calls: "Calls Management",
  growth: "Sales Growth Engine",
  email: "Email Automation",
  sms: "SMS Automation",
  languages: "Multi-language Support",
  aiagent: "AI Agent Chat",
}

// ── Main Home Component ──────────────────────────────────────────────────────

export default function Home() {
  const { authState, signOut, setShowAuthModal, incrementGuestMessages, guestMsgLimit } = useAuth()
  const [activeSection, setActiveSection] = useState<SectionId>("dashboard")

  // Chat state
  const beatRef = useRef({ intensity: 0 })
  const [inputVal, setInputVal] = useState("")
  const [beatPulse, setBeatPulse] = useState(0)
  const [messages, setMessages] = useState<Message[]>([])
  const [isTyping, setIsTyping] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [msgId, setMsgId] = useState(0)
  const [editingMsgId, setEditingMsgId] = useState<number | null>(null)
  const [editingText, setEditingText] = useState("")
  const [voiceOrbOpen, setVoiceOrbOpen] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const [plan, setPlanState] = useState<Plan>(getPlan)
  const [dailyCount, setDailyCountState] = useState<number>(getDailyCount)
  const [showUpgrade, setShowUpgrade] = useState(false)

  const theme = THEMES.quantum

  const upgradePlan = useCallback((p: Plan) => {
    try { localStorage.setItem(PLAN_KEY, p) } catch {}
    setPlanState(p)
  }, [])

  const incrementDaily = useCallback(() => {
    const n = getDailyCount() + 1
    setDailyCount(n)
    setDailyCountState(n)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTyping])

  const triggerBeat = () => {
    beatRef.current.intensity = 1.0
    setBeatPulse(p => p + 1)
  }

  const sendMessage = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return

    if (authState.status === "guest") {
      if (authState.messagesUsed >= guestMsgLimit) return
      const canContinue = incrementGuestMessages()
      if (!canContinue) return
    } else {
      if (plan === "free" && dailyCount >= FREE_MSG_LIMIT) {
        setShowUpgrade(true)
        return
      }
      if (plan === "free") incrementDaily()
    }

    const userMsgId = msgId + 1
    setMsgId(userMsgId)
    setMessages(prev => [...prev, { role: "user", text: trimmed, id: userMsgId }])
    setChatOpen(true)
    triggerBeat()
    setInputVal("")
    setIsTyping(true)

    await new Promise(r => setTimeout(r, 900 + Math.random() * 900))

    const aiMsgId = userMsgId + 1
    setMsgId(aiMsgId)
    setIsTyping(false)
    const reply = AI_REPLIES[Math.floor(Math.random() * AI_REPLIES.length)]
    setMessages(prev => [...prev, { role: "ai", text: reply, id: aiMsgId }])
    triggerBeat()
  }

  const handleSend = () => sendMessage(inputVal)
  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSend()
  }
  const handlePill = (label: string) => sendMessage(label)

  const handleEditSave = (id: number) => {
    const trimmed = editingText.trim()
    if (!trimmed) { setEditingMsgId(null); return }
    setMessages(prev => {
      const idx = prev.findIndex(m => m.id === id)
      if (idx === -1) return prev
      return prev.slice(0, idx)
    })
    setEditingMsgId(null)
    setEditingText("")
    sendMessage(trimmed)
  }

  const handleEditCancel = () => { setEditingMsgId(null); setEditingText("") }

  const startNewChat = () => {
    setChatOpen(false)
    setMessages([])
  }

  return (
    <div style={{ display: "flex", height: "100vh", background: "#f8fafc", fontFamily: "'DM Sans', sans-serif", overflow: "hidden" }}>
      <style>{`
        .nexus-sidebar::-webkit-scrollbar { width: 3px; }
        .nexus-sidebar::-webkit-scrollbar-track { background: transparent; }
        .nexus-sidebar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 3px; }
        .nexus-content::-webkit-scrollbar { width: 4px; }
        .nexus-content::-webkit-scrollbar-track { background: transparent; }
        .nexus-content::-webkit-scrollbar-thumb { background: rgba(15,23,42,0.12); border-radius: 4px; }
        .qm-scroll::-webkit-scrollbar { width: 4px; }
        .qm-scroll::-webkit-scrollbar-track { background: transparent; }
        .qm-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
        @keyframes subtleFade { 0% { opacity:0; transform:translateY(8px); } 100% { opacity:1; transform:translateY(0); } }
        @keyframes orbFloat { 0% { transform:translateY(0px); } 50% { transform:translateY(-14px); } 100% { transform:translateY(0px); } }
        @keyframes orbRing { 0% { transform:scale(1); opacity:0.85; } 100% { transform:scale(1.9); opacity:0; } }
        @keyframes orbRing2 { 0% { transform:scale(1); opacity:0.5; } 100% { transform:scale(1.55); opacity:0; } }
        @keyframes typingDot { 0%,80%,100% { transform:scale(0.7); opacity:0.4; } 40% { transform:scale(1); opacity:1; } }
        @keyframes nexusPulse { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
        @keyframes premiumGoldPulse { 0%,100% { box-shadow:0 0 18px rgba(251,191,36,0.25),0 0 40px rgba(245,158,11,0.1); } 50% { box-shadow:0 0 30px rgba(251,191,36,0.5),0 0 70px rgba(245,158,11,0.25); } }
        @keyframes premiumCrownSpin { 0% { transform:rotate(-8deg) scale(1); } 50% { transform:rotate(8deg) scale(1.15); } 100% { transform:rotate(-8deg) scale(1); } }
        @keyframes premiumShimmer { 0% { background-position:-200% center; } 100% { background-position:200% center; } }
        @keyframes premiumBorderGold { 0% { transform:rotate(0deg); } 100% { transform:rotate(360deg); } }
        @keyframes premiumBorderGoldRev { 0% { transform:rotate(0deg); } 100% { transform:rotate(-360deg); } }
        @keyframes voiceOverlayIn { 0% { opacity:0; } 100% { opacity:1; } }
        @keyframes voiceOrbIn { 0% { opacity:0; transform:scale(0.7); } 100% { opacity:1; transform:scale(1); } }
        @keyframes voiceRing { 0% { transform:scale(0.85); opacity:0.7; } 60% { transform:scale(1.18); opacity:0; } 100% { transform:scale(1.18); opacity:0; } }
        @keyframes voiceRing2 { 0% { transform:scale(0.88); opacity:0.55; } 60% { transform:scale(1.22); opacity:0; } 100% { transform:scale(1.22); opacity:0; } }
        @keyframes voiceRing3 { 0% { transform:scale(0.92); opacity:0.4; } 60% { transform:scale(1.26); opacity:0; } 100% { transform:scale(1.26); opacity:0; } }
        @keyframes voiceRing4 { 0% { transform:scale(0.95); opacity:0.25; } 60% { transform:scale(1.3); opacity:0; } 100% { transform:scale(1.3); opacity:0; } }
        @keyframes waveBar { 0%,100% { transform:scaleY(0.25); opacity:0.4; } 50% { transform:scaleY(1); opacity:1; } }
        @keyframes orbVoicePulse { 0%,100% { transform:scale(1); filter:brightness(1); } 50% { transform:scale(1.04); filter:brightness(1.15); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        .fade-in { animation: subtleFade 0.6s ease forwards; }
        .fade-in-1 { animation: subtleFade 0.6s ease 0.1s forwards; opacity:0; }
        .fade-in-2 { animation: subtleFade 0.6s ease 0.2s forwards; opacity:0; }
        .fade-in-3 { animation: subtleFade 0.6s ease 0.35s forwards; opacity:0; }
        .fade-in-4 { animation: subtleFade 0.6s ease 0.5s forwards; opacity:0; }
        .msg-in { animation: subtleFade 0.35s ease forwards; }
        .typing-dot { animation: typingDot 1.2s infinite; }
        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }
        .voice-ring-1 { animation: voiceRing 2.4s ease-out infinite; }
        .voice-ring-2 { animation: voiceRing2 2.4s ease-out 0.5s infinite; }
        .voice-ring-3 { animation: voiceRing3 2.4s ease-out 1.0s infinite; }
        .voice-ring-4 { animation: voiceRing4 2.4s ease-out 1.5s infinite; }
        .orb-voice-pulse { animation: orbVoicePulse 1.8s ease-in-out infinite; }
        .status-pulse { animation: nexusPulse 2s infinite; }
        .premium-shimmer-text {
          background: linear-gradient(90deg, #fbbf24, #f59e0b, #fde68a, #f59e0b, #fbbf24);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: premiumShimmer 2.5s linear infinite;
        }
        .nexus-nav-item { transition: all 0.15s; }
        .nexus-nav-item:hover { background: rgba(255,255,255,0.06) !important; color: rgba(255,255,255,0.85) !important; }
        .filter-pill-btn { transition: all 0.15s; }
        .filter-pill-btn:hover { background: #e2e8f0 !important; }
        .kanban-card-hover:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.1); transform: translateY(-1px); }
        .play-btn-hover:hover { background: #6366f1 !important; color: white !important; border-color: #6366f1 !important; }
        .qm-send-btn:hover { background: rgba(255,255,255,0.1) !important; }
      `}</style>

      {/* ── NexusAI Sidebar ─────────────────────────────── */}
      <NexusSidebar activeSection={activeSection} onNavigate={setActiveSection} />

      {/* ── Main Area ───────────────────────────────────── */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>
        {/* Topbar */}
        <NexusTopbar
          title={SECTION_TITLES[activeSection]}
          plan={plan}
          authState={authState}
          onUpgrade={() => setShowUpgrade(true)}
          onSignIn={() => setShowAuthModal(true)}
          onSignOut={signOut}
        />

        {/* Content */}
        <div
          className={activeSection !== "aiagent" ? "nexus-content" : ""}
          style={{
            flex: 1,
            overflowY: activeSection === "aiagent" ? "hidden" : "auto",
            padding: activeSection === "aiagent" ? 0 : "24px 28px",
          }}
        >
          {activeSection === "dashboard" && <DashboardSection onNavigate={setActiveSection} />}
          {activeSection === "interviews" && <InterviewsSection />}
          {activeSection === "jobs" && <JobsSection />}
          {activeSection === "cvs" && <CVsSection />}
          {activeSection === "candidates" && <CandidatesSection />}
          {activeSection === "attendance" && <AttendanceSection />}
          {activeSection === "calls" && <CallsSection />}
          {activeSection === "growth" && <GrowthSection />}
          {activeSection === "email" && <EmailSection />}
          {activeSection === "sms" && <SMSSection />}
          {activeSection === "languages" && <LanguagesSection />}
          {activeSection === "aiagent" && (
            <AIChatSection
              theme={theme}
              plan={plan}
              beatRef={beatRef}
              beatPulse={beatPulse}
              messages={messages}
              isTyping={isTyping}
              chatOpen={chatOpen}
              inputVal={inputVal}
              setInputVal={setInputVal}
              editingMsgId={editingMsgId}
              editingText={editingText}
              setEditingText={setEditingText}
              bottomRef={bottomRef}
              authState={authState}
              dailyCount={dailyCount}
              guestMsgLimit={guestMsgLimit}
              onSend={handleSend}
              onKey={handleKey}
              onPill={handlePill}
              onEditSave={handleEditSave}
              onEditCancel={handleEditCancel}
              onEditStart={(id, text) => { setEditingMsgId(id); setEditingText(text) }}
              onNewChat={startNewChat}
              onVoiceOrb={() => setVoiceOrbOpen(true)}
              onUpgrade={() => setShowUpgrade(true)}
              onSignIn={() => setShowAuthModal(true)}
            />
          )}
        </div>
      </main>

      {/* ── Fixed full-screen overlays ───────────────────── */}
      {voiceOrbOpen && (
        <AIVoiceOrbOverlay
          beatRef={beatRef}
          beatPulse={beatPulse}
          plan={plan}
          onClose={() => setVoiceOrbOpen(false)}
        />
      )}
      {showUpgrade && (
        <UpgradeModal
          plan={plan}
          dailyCount={dailyCount}
          onClose={() => setShowUpgrade(false)}
          onUpgrade={() => { upgradePlan("premium"); setShowUpgrade(false) }}
          onDowngrade={() => { upgradePlan("free"); setShowUpgrade(false) }}
        />
      )}
    </div>
  )
}

// ── NexusAI Sidebar ──────────────────────────────────────────────────────────

function NexusSidebar({ activeSection, onNavigate }: { activeSection: SectionId; onNavigate: (s: SectionId) => void }) {
  return (
    <nav
      className="nexus-sidebar"
      style={{
        width: 260, background: "#0f172a", display: "flex", flexDirection: "column",
        flexShrink: 0, overflowY: "auto", position: "relative", zIndex: 10,
      }}
    >
      {/* Logo */}
      <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, background: "linear-gradient(135deg,#6366f1,#22d3ee)",
            borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, color: "white",
          }}>
            <i className="fas fa-robot" />
          </div>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 18, fontWeight: 700, color: "white", letterSpacing: "-0.3px" }}>NexusAI</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", letterSpacing: "1.5px", textTransform: "uppercase", marginTop: 1 }}>Intelligence Agent</div>
          </div>
        </div>
      </div>

      {/* Overview */}
      <NavSection label="Overview">
        <NavItem icon="fa-chart-line" iconBg="rgba(99,102,241,0.15)" iconColor="#6366f1" label="Dashboard" sectionId="dashboard" active={activeSection} onNavigate={onNavigate} />
      </NavSection>

      {/* HR Module */}
      <NavSection label="HR Module">
        <NavItem icon="fa-user-tie" iconBg="rgba(139,92,246,0.12)" iconColor="#8b5cf6" label="Interview Management" sectionId="interviews" active={activeSection} onNavigate={onNavigate} badge="5" />
        <NavItem icon="fa-briefcase" iconBg="rgba(139,92,246,0.12)" iconColor="#8b5cf6" label="Job Postings" sectionId="jobs" active={activeSection} onNavigate={onNavigate} />
        <NavItem icon="fa-file-alt" iconBg="rgba(139,92,246,0.12)" iconColor="#8b5cf6" label="CV Filtering" sectionId="cvs" active={activeSection} onNavigate={onNavigate} badge="12" badgeColor="#f59e0b" />
        <NavItem icon="fa-users" iconBg="rgba(139,92,246,0.12)" iconColor="#8b5cf6" label="Candidate Comms" sectionId="candidates" active={activeSection} onNavigate={onNavigate} />
        <NavItem icon="fa-calendar-check" iconBg="rgba(139,92,246,0.12)" iconColor="#8b5cf6" label="Attendance & Leave" sectionId="attendance" active={activeSection} onNavigate={onNavigate} />
      </NavSection>

      {/* Sales Module */}
      <NavSection label="Sales Module">
        <NavItem icon="fa-phone" iconBg="rgba(6,182,212,0.12)" iconColor="#06b6d4" label="Calls Management" sectionId="calls" active={activeSection} onNavigate={onNavigate} badge="3" badgeColor="#10b981" />
        <NavItem icon="fa-rocket" iconBg="rgba(6,182,212,0.12)" iconColor="#06b6d4" label="Sales Growth Engine" sectionId="growth" active={activeSection} onNavigate={onNavigate} />
      </NavSection>

      {/* Communication */}
      <NavSection label="Communication">
        <NavItem icon="fa-envelope" iconBg="rgba(16,185,129,0.12)" iconColor="#10b981" label="Email Automation" sectionId="email" active={activeSection} onNavigate={onNavigate} />
        <NavItem icon="fa-sms" iconBg="rgba(16,185,129,0.12)" iconColor="#10b981" label="SMS Automation" sectionId="sms" active={activeSection} onNavigate={onNavigate} />
      </NavSection>

      {/* AI Features */}
      <NavSection label="AI Features">
        <NavItem icon="fa-globe" iconBg="rgba(245,158,11,0.12)" iconColor="#f59e0b" label="Multi-language" sectionId="languages" active={activeSection} onNavigate={onNavigate} />
        <NavItem icon="fa-brain" iconBg="rgba(245,158,11,0.12)" iconColor="#f59e0b" label="AI Agent Chat" sectionId="aiagent" active={activeSection} onNavigate={onNavigate} />
      </NavSection>

      {/* Footer */}
      <div style={{ marginTop: "auto", padding: "16px 12px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: 10, background: "rgba(255,255,255,0.05)", borderRadius: 8 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, color: "white", fontWeight: 600, fontFamily: "'Syne',sans-serif", flexShrink: 0,
          }}>AI</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 500, color: "rgba(255,255,255,0.85)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>NexusAI Agent v2.4</div>
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
              <div className="status-pulse" style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", flexShrink: 0 }} />
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>All systems active</div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

function NavSection({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ padding: "16px 12px 8px" }}>
      <div style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.28)", letterSpacing: "1.8px", textTransform: "uppercase", padding: "0 8px", marginBottom: 6 }}>{label}</div>
      {children}
    </div>
  )
}

function NavItem({ icon, iconBg, iconColor, label, sectionId, active, onNavigate, badge, badgeColor }: {
  icon: string; iconBg: string; iconColor: string; label: string;
  sectionId: SectionId; active: SectionId; onNavigate: (s: SectionId) => void;
  badge?: string; badgeColor?: string;
}) {
  const isActive = active === sectionId
  return (
    <div
      className="nexus-nav-item"
      onClick={() => onNavigate(sectionId)}
      style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "9px 10px", borderRadius: 8, cursor: "pointer",
        color: isActive ? "white" : "rgba(255,255,255,0.55)",
        fontSize: 13.5, fontWeight: 400,
        background: isActive ? "rgba(99,102,241,0.18)" : "transparent",
        userSelect: "none",
      }}
    >
      <div style={{ width: 28, height: 28, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0, background: iconBg, color: iconColor }}>
        <i className={`fas ${icon}`} />
      </div>
      <span style={{ flex: 1 }}>{label}</span>
      {badge && (
        <span style={{
          background: badgeColor || "#6366f1", color: "white",
          fontSize: 10, fontWeight: 600, padding: "2px 6px",
          borderRadius: 20, minWidth: 18, textAlign: "center",
        }}>{badge}</span>
      )}
    </div>
  )
}

// ── NexusAI Topbar ───────────────────────────────────────────────────────────

function NexusTopbar({ title, plan, authState, onUpgrade, onSignIn, onSignOut }: {
  title: string; plan: Plan; authState: any;
  onUpgrade: () => void; onSignIn: () => void; onSignOut: () => void;
}) {
  return (
    <header style={{
      height: 64, background: "#ffffff", borderBottom: "1px solid rgba(15,23,42,0.08)",
      display: "flex", alignItems: "center", padding: "0 28px", gap: 16, flexShrink: 0,
    }}>
      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 17, fontWeight: 700, letterSpacing: "-0.2px", flex: 1 }}>{title}</div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#f1f5f9", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 8, padding: "7px 12px", width: 220 }}>
        <i className="fas fa-search" style={{ color: "#94a3b8", fontSize: 12 }} />
        <input type="text" placeholder="Search anything..." style={{ background: "none", border: "none", outline: "none", fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#0f172a", width: "100%" }} />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {plan === "free" ? (
          <button
            onClick={onUpgrade}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              background: "linear-gradient(135deg,rgba(245,158,11,0.15),rgba(234,88,12,0.12))",
              border: "1px solid rgba(245,158,11,0.3)", borderRadius: 8,
              padding: "6px 12px", cursor: "pointer", color: "#d97706",
              fontSize: 12.5, fontWeight: 600, fontFamily: "'DM Sans',sans-serif",
            }}
          >
            <i className="fas fa-crown" style={{ fontSize: 11 }} /> Upgrade
          </button>
        ) : (
          <div
            onClick={onUpgrade}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              background: "linear-gradient(135deg,rgba(251,191,36,0.15),rgba(245,158,11,0.1))",
              border: "1px solid rgba(251,191,36,0.4)", borderRadius: 8,
              padding: "6px 12px", cursor: "pointer", animation: "premiumGoldPulse 3s ease-in-out infinite",
            }}
          >
            <i className="fas fa-crown" style={{ fontSize: 11, color: "#f59e0b", animation: "premiumCrownSpin 3s ease-in-out infinite" }} />
            <span className="premium-shimmer-text" style={{ fontSize: 12.5, fontWeight: 700 }}>Premium</span>
          </div>
        )}

        <div style={{ width: 34, height: 34, borderRadius: 8, border: "1px solid rgba(15,23,42,0.08)", background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#475569", fontSize: 14, position: "relative" }}>
          <i className="fas fa-bell" />
          <div style={{ position: "absolute", top: 6, right: 6, width: 6, height: 6, borderRadius: "50%", background: "#ef4444", border: "1.5px solid white" }} />
        </div>
        <div style={{ width: 34, height: 34, borderRadius: 8, border: "1px solid rgba(15,23,42,0.08)", background: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#475569", fontSize: 14 }}>
          <i className="fas fa-cog" />
        </div>

        {authState.status === "guest" ? (
          <button
            onClick={onSignIn}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "6px 14px",
              background: "#6366f1", color: "white", borderRadius: 8, border: "none",
              fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, cursor: "pointer",
            }}
          >
            Sign In
          </button>
        ) : (
          <div
            onClick={onSignOut}
            style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "white", fontSize: 12, fontWeight: 700, cursor: "pointer",
              fontFamily: "'Syne',sans-serif",
            }}
            title={`Sign out (${authState.user?.name || "User"})`}
          >
            {(authState.user?.name || "U")[0].toUpperCase()}
          </div>
        )}
      </div>
    </header>
  )
}

// ── AI Chat Section ──────────────────────────────────────────────────────────

function AIChatSection({
  theme, plan, beatRef, beatPulse, messages, isTyping, chatOpen, inputVal, setInputVal,
  editingMsgId, editingText, setEditingText, bottomRef, authState, dailyCount, guestMsgLimit,
  onSend, onKey, onPill, onEditSave, onEditCancel, onEditStart, onNewChat, onVoiceOrb, onUpgrade, onSignIn,
}: {
  theme: typeof THEMES.quantum; plan: Plan; beatRef: React.MutableRefObject<{ intensity: number }>;
  beatPulse: number; messages: Message[]; isTyping: boolean; chatOpen: boolean;
  inputVal: string; setInputVal: (v: string) => void;
  editingMsgId: number | null; editingText: string; setEditingText: (v: string) => void;
  bottomRef: React.RefObject<HTMLDivElement>; authState: any;
  dailyCount: number; guestMsgLimit: number;
  onSend: () => void; onKey: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onPill: (label: string) => void; onEditSave: (id: number) => void; onEditCancel: () => void;
  onEditStart: (id: number, text: string) => void; onNewChat: () => void;
  onVoiceOrb: () => void; onUpgrade: () => void; onSignIn: () => void;
}) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", height: "100%",
      background: plan === "premium" ? "#050308" : "#0c0c0e",
      position: "relative", overflow: "hidden",
    }}>
      {plan === "premium" && <PremiumCanvas />}

      {/* Chat section inner topbar */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)",
        background: plan === "premium" ? "rgba(5,3,8,0.8)" : "rgba(12,12,14,0.8)",
        backdropFilter: "blur(10px)", flexShrink: 0, zIndex: 10,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#6366f1", boxShadow: "0 0 8px rgba(99,102,241,0.6)" }} />
          <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: "white", letterSpacing: "-0.1px" }}>QuantuMania AI</span>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: 1, textTransform: "uppercase" }}>· Powered by Gemini</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {authState.status === "guest" && (
            <button
              onClick={onSignIn}
              style={{
                padding: "5px 12px", borderRadius: 20, fontSize: 11.5, fontWeight: 500,
                background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)",
                color: "#a5b4fc", cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
              }}
            >Sign In</button>
          )}
          {chatOpen && (
            <button
              onClick={onNewChat}
              style={{
                display: "flex", alignItems: "center", gap: 5, padding: "5px 12px",
                borderRadius: 20, background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)", color: "#9ca3af",
                fontSize: 11.5, cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
              }}
            >
              <Plus size={11} /> New chat
            </button>
          )}
          {plan === "free" ? (
            <button
              onClick={onUpgrade}
              style={{
                display: "flex", alignItems: "center", gap: 5, padding: "5px 12px",
                borderRadius: 20, background: "linear-gradient(135deg,rgba(245,158,11,0.2),rgba(234,88,12,0.2))",
                border: "1px solid rgba(245,158,11,0.3)", color: "#fbbf24",
                fontSize: 11.5, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif",
              }}
            ><Crown size={10} /> Upgrade</button>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 20, background: "linear-gradient(135deg,rgba(251,191,36,0.15),rgba(245,158,11,0.1))", border: "1px solid rgba(251,191,36,0.4)", animation: "premiumGoldPulse 3s ease-in-out infinite", cursor: "default" }}>
              <i className="fas fa-crown" style={{ fontSize: 10, color: "#f59e0b", animation: "premiumCrownSpin 3s ease-in-out infinite" }} />
              <span className="premium-shimmer-text" style={{ fontSize: 11.5, fontWeight: 700 }}>Premium</span>
            </div>
          )}
        </div>
      </div>

      {/* Landing view */}
      {!chatOpen && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 24px", position: "relative" }}>
          <div style={{
            position: "absolute", width: 320, height: 320,
            background: "radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)",
            top: "50%", left: "50%", transform: "translate(-50%, -62%)", pointerEvents: "none", borderRadius: "50%",
          }} />

          <OrbWrapper beatPulse={beatPulse} beatRef={beatRef} size={140} floats />

          <div className="fade-in-1" style={{ textAlign: "center", marginBottom: 8 }}>
            <h2 style={{ fontSize: 26, fontWeight: 300, color: "#d1d5db", marginBottom: 4 }}>
              {authState.status === "authenticated" ? `Welcome back, ${authState.user.name.split(" ")[0]}!` : "Good to See You!"}
            </h2>
            <h3 style={{ fontSize: 26, fontWeight: 700, color: "white" }}>
              How Can I <em style={{ fontStyle: "italic" }}>Help</em> You Today?
            </h3>
          </div>

          <p className="fade-in-2" style={{ fontSize: 13.5, color: "#6b7280", marginBottom: 32, textAlign: "center" }}>
            I'm available 24/7 for you, ask me anything.
          </p>

          <div className="fade-in-3" style={{ width: "100%", maxWidth: 560 }}>
            <InputCard
              inputVal={inputVal}
              setInputVal={setInputVal}
              onSend={onSend}
              onKey={onKey}
              onMic={onVoiceOrb}
              isPremium={plan === "premium"}
            />
          </div>

          <div className="fade-in-4" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "center", maxWidth: 560, marginTop: 16 }}>
            {SUGGESTION_PILLS.map(p => (
              <SuggestionPill key={p.label} icon={p.icon} label={p.label} onClick={() => onPill(p.label)} />
            ))}
            <MoreGlowButton />
          </div>

          {plan === "free" && dailyCount >= FREE_MSG_LIMIT - 2 && dailyCount < FREE_MSG_LIMIT && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 16, padding: "8px 16px", borderRadius: 99, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", color: "#fbbf24", fontSize: 12 }}>
              <AlertCircle size={12} />
              {FREE_MSG_LIMIT - dailyCount} free message{FREE_MSG_LIMIT - dailyCount === 1 ? "" : "s"} remaining today
              <button onClick={onUpgrade} style={{ background: "none", border: "none", color: "#fbbf24", cursor: "pointer", textDecoration: "underline", fontSize: 12 }}>Upgrade</button>
            </div>
          )}
        </div>
      )}

      {/* Chat view */}
      {chatOpen && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "center", padding: "12px 0 8px", flexShrink: 0 }}>
            <OrbWrapper beatPulse={beatPulse} beatRef={beatRef} size={60} />
          </div>

          <div className="qm-scroll" style={{ flex: 1, overflowY: "auto", padding: "8px 24px 12px" }}>
            {messages.map(msg => (
              <div key={msg.id} className="msg-in" style={{ display: "flex", gap: 10, marginBottom: 16, flexDirection: msg.role === "user" ? "row-reverse" : "row" }}>
                {msg.role === "ai" && (
                  <div style={{ width: 30, height: 30, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2, background: `${theme.primary}22`, border: `1px solid ${theme.primary}44` }}>
                    <Sparkles size={13} style={{ color: theme.primary }} />
                  </div>
                )}
                <div style={{ display: "flex", flexDirection: "column", gap: 4, maxWidth: "80%", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
                  {msg.role === "user" ? (
                    <div style={{ position: "relative" }} className="group-user">
                      {editingMsgId === msg.id ? (
                        <div style={{ minWidth: 200, maxWidth: 340 }}>
                          <textarea
                            autoFocus
                            value={editingText}
                            onChange={e => setEditingText(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onEditSave(msg.id) }
                              if (e.key === "Escape") onEditCancel()
                            }}
                            rows={Math.min(6, editingText.split("\n").length + 1)}
                            style={{
                              width: "100%", padding: "10px 14px", borderRadius: "16px 16px 4px 16px",
                              fontSize: 13.5, color: "white", background: theme.userBubble,
                              border: `1.5px solid ${theme.primary}88`, boxShadow: `0 0 16px ${theme.primary}44`,
                              fontFamily: "'DM Sans',sans-serif", outline: "none", resize: "none",
                            }}
                          />
                          <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, marginTop: 4 }}>
                            <button onClick={onEditCancel} style={{ padding: "4px 10px", fontSize: 11.5, borderRadius: 6, background: "rgba(255,255,255,0.06)", border: "none", color: "#9ca3af", cursor: "pointer" }}>Cancel</button>
                            <button onClick={() => onEditSave(msg.id)} style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", fontSize: 11.5, borderRadius: 6, background: theme.primary, border: "none", color: "white", cursor: "pointer" }}>
                              <Send size={10} /> Send
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div style={{ padding: "10px 14px", borderRadius: "16px 16px 4px 16px", fontSize: 13.5, lineHeight: 1.6, color: "white", background: theme.userBubble, boxShadow: `0 2px 16px ${theme.primary}33` }}>
                            {msg.text}
                          </div>
                          <div style={{ display: "flex", justifyContent: "flex-end", gap: 4, marginTop: 2 }}>
                            <button
                              onClick={() => onEditStart(msg.id, msg.text)}
                              style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 8px", borderRadius: 6, fontSize: 10.5, color: "#6b7280", background: "rgba(255,255,255,0.04)", border: "none", cursor: "pointer" }}
                            ><Pencil size={9} /> Edit</button>
                            <UserCopyButton text={msg.text} />
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    <div style={{ borderRadius: "4px 16px 16px 16px", overflow: "hidden", background: "#ffffff", border: `1px solid ${theme.aiBorder}`, boxShadow: `0 4px 20px rgba(0,0,0,0.15)` }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", borderBottom: "1px solid rgba(0,0,0,0.07)", background: `${theme.primary}18` }}>
                        <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: theme.primary }}>✦ QuantuMania AI</span>
                        {msg.streaming && <span style={{ fontSize: 10, color: "rgba(0,0,0,0.3)" }}>● generating</span>}
                        <CopyButton text={msg.text} color={theme.primary} />
                      </div>
                      <div style={{ padding: "12px 14px", background: "#ffffff" }}>
                        <MarkdownMessage text={msg.text} accentColor={theme.primary} primaryColor={theme.primary} />
                      </div>
                      {msg.imageUrl && (
                        <div style={{ padding: "0 14px 14px" }}>
                          <img src={msg.imageUrl} alt="AI generated" style={{ width: "100%", borderRadius: 10, border: `1px solid ${theme.aiBorder}`, maxHeight: 360, objectFit: "cover" }} />
                          <a href={msg.imageUrl} download="quantumania-image.png" style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 5, fontSize: 11.5, color: theme.primary, textDecoration: "none" }}>
                            <ImageIcon size={10} /> Download image
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {msg.role === "user" && (
                  <div style={{ width: 30, height: 30, borderRadius: "50%", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
                    <User size={12} style={{ color: "#9ca3af" }} />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="msg-in" style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
                  <Bot size={12} style={{ color: "#818cf8" }} />
                </div>
                <div style={{ background: "#141418", border: "1px solid rgba(255,255,255,0.07)", padding: "10px 14px", borderRadius: "4px 16px 16px 16px", display: "flex", alignItems: "center", gap: 5 }}>
                  <span className="typing-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "#9ca3af", display: "inline-block" }} />
                  <span className="typing-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "#9ca3af", display: "inline-block" }} />
                  <span className="typing-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "#9ca3af", display: "inline-block" }} />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div style={{ flexShrink: 0, padding: "12px 24px 20px" }}>
            <InputCard
              inputVal={inputVal}
              setInputVal={setInputVal}
              onSend={onSend}
              onKey={onKey}
              onMic={onVoiceOrb}
              isPremium={plan === "premium"}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      {!chatOpen && (
        <div style={{ textAlign: "center", padding: "0 0 16px", fontSize: 11.5, color: "#374151" }}>
          Unlock new era with QuantuMania.{" "}
          <button style={{ background: "none", border: "none", color: "#818cf8", cursor: "pointer", textDecoration: "underline", fontSize: 11.5 }}>share us</button>
        </div>
      )}
    </div>
  )
}

// ── OrbWrapper ───────────────────────────────────────────────────────────────

function OrbWrapper({ beatPulse, beatRef, size, floats = false }: {
  beatPulse: number; beatRef: React.MutableRefObject<{ intensity: number }>; size: number; floats?: boolean;
}) {
  return (
    <div className="fade-in" style={{
      width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
      animation: floats ? "subtleFade 0.6s ease forwards, orbFloat 3.5s ease-in-out infinite" : "subtleFade 0.6s ease forwards",
    }}>
      {beatPulse > 0 && (
        <>
          <div key={`r1-${beatPulse}`} style={{ position: "absolute", width: size, height: size, borderRadius: "50%", border: "2px solid rgba(167,139,250,0.85)", pointerEvents: "none", animation: "orbRing 0.75s cubic-bezier(0.2,0.6,0.4,1) forwards" }} />
          <div key={`r2-${beatPulse}`} style={{ position: "absolute", width: size, height: size, borderRadius: "50%", border: "1.5px solid rgba(99,102,241,0.55)", pointerEvents: "none", animation: "orbRing2 0.6s cubic-bezier(0.2,0.6,0.4,1) 0.08s forwards" }} />
        </>
      )}
      <QuantumOrb3D size={size} beatRef={beatRef} />
    </div>
  )
}

// ── InputCard ────────────────────────────────────────────────────────────────

function InputCard({ inputVal, setInputVal, onSend, onKey, onMic, isPremium = false, className = "" }: {
  inputVal: string; setInputVal: (v: string) => void; onSend: () => void;
  onKey: (e: React.KeyboardEvent<HTMLInputElement>) => void; onMic?: () => void;
  isPremium?: boolean; className?: string;
}) {
  const [isVoiceListening, setIsVoiceListening] = useState(false)
  const voiceRecRef = useRef<any>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function toggleVoiceToText() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) return
    if (isVoiceListening) {
      if (voiceRecRef.current) { try { voiceRecRef.current.stop() } catch {}; voiceRecRef.current = null }
      setIsVoiceListening(false); return
    }
    try {
      const rec = new SR(); voiceRecRef.current = rec
      rec.continuous = true; rec.interimResults = true; rec.lang = "en-US"
      let finalText = inputVal
      rec.onresult = (e: any) => {
        let interim = "", newFinal = ""
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) newFinal += e.results[i][0].transcript
          else interim += e.results[i][0].transcript
        }
        if (newFinal) { finalText = (finalText + " " + newFinal).trim(); setInputVal(finalText) }
        else setInputVal((finalText + " " + interim).trim())
      }
      rec.onerror = () => { setIsVoiceListening(false); voiceRecRef.current = null }
      rec.onend = () => { setIsVoiceListening(false); voiceRecRef.current = null; inputRef.current?.focus() }
      rec.start(); setIsVoiceListening(true)
    } catch { setIsVoiceListening(false) }
  }

  return (
    <div className={className} style={{ width: "100%", maxWidth: 560, margin: "0 auto" }}>
      <div style={{ position: "relative", borderRadius: 16, padding: "1.5px" }}>
        {isPremium ? (
          <>
            <div style={{ position: "absolute", inset: 0, borderRadius: 16, overflow: "hidden", pointerEvents: "none" }}>
              <div style={{ position: "absolute", inset: "-80%", background: "conic-gradient(from 0deg, transparent 0deg, rgba(251,191,36,0.9) 40deg, rgba(245,158,11,1) 80deg, rgba(253,230,138,0.8) 120deg, transparent 160deg, transparent 200deg, rgba(245,158,11,0.7) 240deg, rgba(251,191,36,0.9) 280deg, transparent 320deg)", animation: "premiumBorderGold 3.5s linear infinite" }} />
            </div>
            <div style={{ position: "absolute", inset: 0, borderRadius: 16, overflow: "hidden", pointerEvents: "none" }}>
              <div style={{ position: "absolute", inset: "-80%", background: "conic-gradient(from 180deg, transparent 0deg, rgba(168,85,247,0.5) 50deg, rgba(251,191,36,0.4) 90deg, transparent 130deg)", animation: "premiumBorderGoldRev 5.5s linear infinite" }} />
            </div>
            <div style={{ position: "absolute", inset: 0, borderRadius: 16, pointerEvents: "none", boxShadow: "0 0 20px 3px rgba(251,191,36,0.3), 0 0 50px 6px rgba(245,158,11,0.15)", animation: "premiumGoldPulse 3s ease-in-out infinite" }} />
          </>
        ) : (
          <div style={{ position: "absolute", inset: 0, borderRadius: 16, pointerEvents: "none", border: "1.5px solid rgba(99,102,241,0.2)", boxShadow: "0 0 10px 1px rgba(99,102,241,0.06)" }} />
        )}
        <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", background: isPremium ? "#0a0812" : "#0c0c0e" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", background: isPremium ? "#0f0d14" : "#141418" }}>
            <PlusGlowButton onClick={() => {}} />
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={onKey}
              placeholder={isVoiceListening ? "Listening…" : "Ask anything…"}
              style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: "white", fontSize: 13.5, fontFamily: "'DM Sans',sans-serif" }}
            />
            <button
              onClick={toggleVoiceToText}
              title={isVoiceListening ? "Stop voice input" : "Speak to type"}
              style={{
                flexShrink: 0, padding: 6, borderRadius: 7, border: "none", cursor: "pointer",
                background: isVoiceListening ? "rgba(239,68,68,0.12)" : "transparent",
                color: isVoiceListening ? "#ef4444" : isPremium ? "rgba(251,191,36,0.6)" : "rgba(139,92,246,0.7)",
                animation: isVoiceListening ? "premiumGoldPulse 1s ease-in-out infinite" : "none",
              }}
            ><Mic size={16} /></button>
            <button
              className="qm-send-btn"
              onClick={inputVal.trim() ? onSend : (onMic ?? onSend)}
              title={inputVal.trim() ? "Send" : "Open voice chat"}
              style={{ flexShrink: 0, padding: 6, borderRadius: 7, border: "none", cursor: "pointer", background: "transparent", color: isPremium ? "#f59e0b" : "#818cf8", transition: "background 0.15s" }}
            >
              {inputVal.trim() ? <Send size={17} /> : <Bot size={17} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function PlusGlowButton({ onClick }: { onClick: () => void }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        flexShrink: 0, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center",
        borderRadius: 8, background: hovered ? "linear-gradient(135deg,rgba(124,58,237,0.4),rgba(59,130,246,0.35))" : "rgba(255,255,255,0.04)",
        border: hovered ? "1px solid rgba(167,139,250,0.8)" : "1px solid rgba(167,139,250,0.45)",
        color: hovered ? "#c4b5fd" : "#a78bfa", cursor: "pointer", transition: "all 0.25s ease",
        boxShadow: hovered ? "0 0 14px rgba(139,92,246,0.7),0 0 30px rgba(59,130,246,0.3)" : "0 0 8px rgba(139,92,246,0.4)",
      }}
    ><Plus size={13} /></button>
  )
}

function SuggestionPill({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick?: () => void }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 999,
        background: hovered ? "linear-gradient(135deg,#7c3aed,#3b82f6)" : "linear-gradient(135deg,rgba(124,58,237,0.55),rgba(59,130,246,0.55))",
        border: hovered ? "1px solid rgba(200,180,255,0.8)" : "1px solid rgba(167,139,250,0.55)",
        color: "#fff", fontSize: 12, fontWeight: 500, cursor: "pointer", transition: "all 0.25s ease",
        whiteSpace: "nowrap", fontFamily: "'DM Sans',sans-serif",
        boxShadow: hovered ? "0 0 18px rgba(139,92,246,0.75),0 0 40px rgba(59,130,246,0.4)" : "0 0 10px rgba(139,92,246,0.45)",
      }}
    >
      <span style={{ color: "rgba(255,255,255,0.85)" }}>{icon}</span>
      {label}
    </button>
  )
}

function MoreGlowButton() {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", alignItems: "center", justifyContent: "center", padding: "6px 12px", borderRadius: 999,
        background: hovered ? "linear-gradient(135deg,#7c3aed,#3b82f6)" : "linear-gradient(135deg,rgba(124,58,237,0.55),rgba(59,130,246,0.55))",
        border: hovered ? "1px solid rgba(200,180,255,0.8)" : "1px solid rgba(167,139,250,0.55)",
        color: "#fff", cursor: "pointer", transition: "all 0.25s ease",
        boxShadow: hovered ? "0 0 18px rgba(139,92,246,0.75)" : "0 0 10px rgba(139,92,246,0.45)",
      }}
    ><MoreHorizontal size={14} /></button>
  )
}

// ── Dashboard Section ────────────────────────────────────────────────────────

function DashboardSection({ onNavigate }: { onNavigate: (s: SectionId) => void }) {
  return (
    <div style={{ animation: "fadeUp 0.25s ease" }}>
      <div style={{
        background: "linear-gradient(135deg,#0f172a 0%,#1e1b4b 100%)", borderRadius: 12,
        padding: "28px 32px", color: "white", marginBottom: 24,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        overflow: "hidden", position: "relative",
      }}>
        <div style={{ position: "absolute", right: -40, top: -40, width: 200, height: 200, borderRadius: "50%", background: "rgba(99,102,241,0.15)" }} />
        <div style={{ position: "absolute", right: 60, bottom: -60, width: 160, height: 160, borderRadius: "50%", background: "rgba(34,211,238,0.1)" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Good morning, Admin 👋</h1>
          <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.55)", maxWidth: 400 }}>Your AI agent is running 9 active automations across HR, Sales, and Communications. Here's your daily summary.</p>
        </div>
        <div style={{ display: "flex", gap: 24, position: "relative", zIndex: 1 }}>
          {[{ num: "142", label: "Active Tasks", color: "#22d3ee" }, { num: "98%", label: "Uptime", color: "#f59e0b" }, { num: "9", label: "Automations", color: "#34d399" }].map(s => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, lineHeight: 1, marginBottom: 4, color: s.color }}>{s.num}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.8px" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { icon: "fa-user-tie", color: "#8b5cf6", bg: "rgba(139,92,246,0.1)", value: "24", label: "Active Candidates", change: "18% this week", accent: "#8b5cf6" },
          { icon: "fa-phone-volume", color: "#06b6d4", bg: "rgba(6,182,212,0.1)", value: "187", label: "Calls This Month", change: "32% vs last month", accent: "#06b6d4" },
          { icon: "fa-paper-plane", color: "#10b981", bg: "rgba(16,185,129,0.1)", value: "3.2k", label: "Messages Sent", change: "94% open rate", accent: "#10b981" },
          { icon: "fa-globe", color: "#f59e0b", bg: "rgba(245,158,11,0.1)", value: "8", label: "Languages Active", change: "3 new this month", accent: "#f59e0b" },
        ].map(m => (
          <div key={m.label} style={{ background: "white", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 12, padding: "18px 20px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, borderRadius: "12px 12px 0 0", background: m.accent }} />
            <div style={{ width: 36, height: 36, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, marginBottom: 12, background: m.bg, color: m.color }}>
              <i className={`fas ${m.icon}`} />
            </div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 26, fontWeight: 800, lineHeight: 1, marginBottom: 4, color: "#0f172a" }}>{m.value}</div>
            <div style={{ fontSize: 12.5, color: "#475569", marginBottom: 10 }}>{m.label}</div>
            <div style={{ fontSize: 11.5, fontWeight: 500, display: "flex", alignItems: "center", gap: 4, color: "#10b981" }}>
              <i className="fas fa-arrow-up" style={{ fontSize: 10 }} /> {m.change}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: "white", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.06)", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid rgba(15,23,42,0.08)" }}>
            <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700 }}>Hiring Pipeline</span>
            <span onClick={() => onNavigate("interviews")} style={{ fontSize: 12, color: "#6366f1", cursor: "pointer", fontWeight: 500 }}>View All →</span>
          </div>
          <div style={{ padding: "16px 20px" }}>
            {[
              { label: "Applied", pct: 88, count: 88, color: "#8b5cf6" },
              { label: "Screened", pct: 52, count: 52, color: "#6366f1" },
              { label: "Interviewed", pct: 30, count: 30, color: "#06b6d4" },
              { label: "Offered", pct: 12, count: 12, color: "#10b981" },
              { label: "Hired", pct: 7, count: 7, color: "#f59e0b" },
            ].map(s => (
              <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                <div style={{ width: 110, fontSize: 12.5, color: "#475569", flexShrink: 0 }}>{s.label}</div>
                <div style={{ flex: 1, height: 6, background: "#f1f5f9", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${s.pct}%`, background: s.color, borderRadius: 99 }} />
                </div>
                <div style={{ width: 30, textAlign: "right", fontSize: 12, fontWeight: 600, color: "#0f172a" }}>{s.count}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: "white", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.06)", overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid rgba(15,23,42,0.08)" }}>
            <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700 }}>Recent Activity</span>
            <span style={{ fontSize: 12, color: "#6366f1", cursor: "pointer", fontWeight: 500 }}>All activity →</span>
          </div>
          <div style={{ padding: "4px 20px" }}>
            {[
              { icon: "fa-file-alt", bg: "rgba(139,92,246,0.1)", color: "#8b5cf6", text: "12 CVs filtered by AI — Senior Dev role", time: "2 minutes ago" },
              { icon: "fa-phone", bg: "rgba(6,182,212,0.1)", color: "#06b6d4", text: "Outbound call logged — Acme Corp deal", time: "14 minutes ago" },
              { icon: "fa-envelope", bg: "rgba(16,185,129,0.1)", color: "#10b981", text: "Email campaign sent to 240 leads", time: "1 hour ago" },
              { icon: "fa-calendar", bg: "rgba(245,158,11,0.1)", color: "#f59e0b", text: "Interview scheduled — Layla Hassan (UI/UX)", time: "3 hours ago" },
              { icon: "fa-sms", bg: "rgba(99,102,241,0.1)", color: "#6366f1", text: "SMS follow-ups sent to 55 prospects", time: "5 hours ago" },
            ].map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "10px 0", borderBottom: i < 4 ? "1px solid rgba(15,23,42,0.06)" : "none" }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0, background: a.bg, color: a.color }}><i className={`fas ${a.icon}`} /></div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "#0f172a" }}>{a.text}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Interview Management ─────────────────────────────────────────────────────

function InterviewsSection() {
  return (
    <div style={{ animation: "fadeUp 0.25s ease" }}>
      <PageHeader title="Interview Management" subtitle="AI-scheduled interviews with auto-reminders and feedback collection">
        <NxButton primary><i className="fas fa-plus" /> Schedule Interview</NxButton>
      </PageHeader>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["All Stages", "Scheduled", "Completed", "Pending Feedback"].map((f, i) => (
          <button key={f} className="filter-pill-btn" style={{ padding: "5px 12px", borderRadius: 99, fontSize: 12, fontWeight: 500, border: "1px solid rgba(15,23,42,0.08)", cursor: "pointer", background: i === 0 ? "#6366f1" : "white", color: i === 0 ? "white" : "#475569", fontFamily: "'DM Sans',sans-serif" }}>{f}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
        {[
          { title: "Screening", color: "#8b5cf6", count: "8", countColor: "#4f46e5", cards: [{ name: "Ayesha Malik", role: "Frontend Developer", badge: "Phone Screen", badgeBg: "#f1f5f9", badgeColor: "#475569", time: "Today 2pm" }, { name: "Omar Farooq", role: "DevOps Engineer", badge: "AI Reviewed", badgeBg: "rgba(245,158,11,0.1)", badgeColor: "#d97706", time: "Tomorrow" }, { name: "Sara Ahmed", role: "Data Analyst", badge: "Pending", badgeBg: "#f1f5f9", badgeColor: "#475569", time: "May 22" }] },
          { title: "Technical", color: "#06b6d4", count: "5", countColor: "#0891b2", cards: [{ name: "Ali Raza", role: "Backend Engineer", badge: "In Progress", badgeBg: "rgba(99,102,241,0.1)", badgeColor: "#4f46e5", time: "Now" }, { name: "Fatima Zahra", role: "ML Engineer", badge: "Scheduled", badgeBg: "#f1f5f9", badgeColor: "#475569", time: "May 20" }] },
          { title: "Final Round", color: "#f59e0b", count: "3", countColor: "#d97706", cards: [{ name: "Hassan Noor", role: "Product Manager", badge: "C-Suite", badgeBg: "rgba(245,158,11,0.1)", badgeColor: "#d97706", time: "May 21" }, { name: "Layla Hassan", role: "UI/UX Designer", badge: "Portfolio", badgeBg: "rgba(245,158,11,0.1)", badgeColor: "#d97706", time: "May 22" }] },
          { title: "Offer", color: "#10b981", count: "2", countColor: "#059669", cards: [{ name: "Bilal Khan", role: "Senior Dev", badge: "Offer Sent", badgeBg: "rgba(16,185,129,0.1)", badgeColor: "#059669", time: "Awaiting" }] },
        ].map(col => (
          <div key={col.title} style={{ background: "#f1f5f9", borderRadius: 12, padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, fontWeight: 700 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: col.color }} />
                {col.title}
              </div>
              <span style={{ background: "rgba(99,102,241,0.1)", color: col.countColor, fontSize: 10, fontWeight: 600, padding: "2px 7px", borderRadius: 99 }}>{col.count}</span>
            </div>
            {col.cards.map(c => (
              <div key={c.name} className="kanban-card-hover" style={{ background: "white", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 8, padding: 12, marginBottom: 8, cursor: "pointer", transition: "all 0.15s", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>{c.name}</div>
                <div style={{ fontSize: 11.5, color: "#475569", marginBottom: 8 }}>{c.role}</div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ background: c.badgeBg, color: c.badgeColor, fontSize: 10.5, fontWeight: 600, padding: "2px 7px", borderRadius: 99, display: "inline-flex", alignItems: "center" }}>{c.badge}</span>
                  <span style={{ fontSize: 11, color: "#94a3b8" }}>{c.time}</span>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Job Postings ─────────────────────────────────────────────────────────────

function JobsSection() {
  return (
    <div style={{ animation: "fadeUp 0.25s ease" }}>
      <PageHeader title="Job Posting Management" subtitle="AI generates and distributes job descriptions across platforms">
        <NxButton primary><i className="fas fa-magic" /> AI Generate Post</NxButton>
      </PageHeader>
      <NxTable
        headers={["Position", "Department", "Posted", "Applicants", "Status", "AI Score"]}
        rows={[
          ["Senior Developer · Karachi · Full-time", "Engineering", "May 10", "88", { badge: "Active", color: "green" }, { score: "94%", color: "#10b981" }],
          ["Product Manager · Remote · Full-time", "Product", "May 8", "46", { badge: "Active", color: "green" }, { score: "87%", color: "#10b981" }],
          ["UI/UX Designer · Lahore · Hybrid", "Design", "May 5", "31", { badge: "Review", color: "amber" }, { score: "76%", color: "#f59e0b" }],
          ["Sales Associate · Karachi · On-site", "Sales", "Apr 28", "120", { badge: "Closed", color: "gray" }, { score: "—", color: "#94a3b8" }],
        ]}
      />
    </div>
  )
}

// ── CV Filtering ─────────────────────────────────────────────────────────────

function CVsSection() {
  return (
    <div style={{ animation: "fadeUp 0.25s ease" }}>
      <PageHeader title="CV / Resume Filtering" subtitle="AI analyzes and scores resumes against job requirements automatically">
        <NxButton primary><i className="fas fa-upload" /> Upload CVs</NxButton>
      </PageHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 20 }}>
        {[{ val: "247", label: "CVs Processed This Week", color: "#8b5cf6" }, { val: "38", label: "Shortlisted by AI", color: "#10b981" }, { val: "84%", label: "AI Accuracy Score", color: "#f59e0b" }].map(s => (
          <StatBox key={s.label} val={s.val} label={s.label} color={s.color} />
        ))}
      </div>
      <NxTable
        headers={["Candidate", "Applied For", "Experience", "AI Match", "Skills", "Action"]}
        rows={[
          ["Ahmer Mirza · 2h ago", "Senior Dev", "7 years", { score: "96%", color: "#10b981" }, ["React", "Node"], { btn: "Shortlist", primary: true }],
          ["Zara Khalid · 4h ago", "Senior Dev", "5 years", { score: "88%", color: "#10b981" }, ["Python", "Django"], { btn: "Shortlist", primary: true }],
          ["Raheel Baig · 6h ago", "PM Role", "3 years", { score: "62%", color: "#f59e0b" }, ["Scrum"], { btn: "Review", primary: false }],
          ["Nadia Iqbal · 1d ago", "Senior Dev", "1 year", { score: "24%", color: "#ef4444" }, ["HTML"], { btn: "Reject", primary: false, danger: true }],
        ]}
      />
    </div>
  )
}

// ── Candidates ───────────────────────────────────────────────────────────────

function CandidatesSection() {
  return (
    <div style={{ animation: "fadeUp 0.25s ease" }}>
      <PageHeader title="Candidate Communication" subtitle="Automated outreach, follow-ups and status updates via AI">
        <NxButton primary><i className="fas fa-robot" /> AI Draft Message</NxButton>
      </PageHeader>
      <NxTable
        headers={["Candidate", "Stage", "Last Contact", "Channel", "Response", "Next Action"]}
        rows={[
          ["Bilal Khan · bilal@email.com", { badge: "Offer Stage", color: "green" }, "Today", { badge: "Email", color: "blue" }, { badge: "Replied", color: "green" }, "Follow up in 2d"],
          ["Layla Hassan · layla@email.com", { badge: "Final Round", color: "amber" }, "Yesterday", { badge: "SMS", color: "cyan" }, { badge: "Pending", color: "amber" }, "Send reminder"],
          ["Hassan Noor · hassan@email.com", { badge: "Technical", color: "blue" }, "2 days ago", { badge: "Email", color: "blue" }, { badge: "Replied", color: "green" }, "Schedule final"],
          ["Fatima Zahra · fatima@email.com", { badge: "Technical", color: "blue" }, "3 days ago", { badge: "WhatsApp", color: "cyan" }, { badge: "No Reply", color: "red" }, "Auto-follow up"],
        ]}
      />
    </div>
  )
}

// ── Attendance ───────────────────────────────────────────────────────────────

function AttendanceSection() {
  const days = [
    ["present","present","present","leave","present","weekend","weekend"],
    ["present","present","half","present","present","weekend","weekend"],
    ["present","absent","present","present","present","weekend","weekend"],
  ]
  const dayColors: Record<string, { bg: string; color: string }> = {
    present: { bg: "rgba(16,185,129,0.12)", color: "#059669" },
    absent: { bg: "rgba(239,68,68,0.1)", color: "#dc2626" },
    leave: { bg: "rgba(245,158,11,0.1)", color: "#d97706" },
    half: { bg: "rgba(99,102,241,0.1)", color: "#4f46e5" },
    weekend: { bg: "#f1f5f9", color: "#94a3b8" },
  }
  let dayNum = 1
  return (
    <div style={{ animation: "fadeUp 0.25s ease" }}>
      <PageHeader title="Attendance & Leave Management" subtitle="Real-time tracking with AI-powered leave forecasting">
        <NxButton primary><i className="fas fa-plus" /> Apply Leave</NxButton>
      </PageHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 20 }}>
        {[{ val: "142", label: "Present Today", color: "#10b981" }, { val: "8", label: "On Leave", color: "#ef4444" }, { val: "4", label: "Half Day", color: "#f59e0b" }].map(s => (
          <StatBox key={s.label} val={s.val} label={s.label} color={s.color} />
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <NxCard title="May 2025 — Attendance Grid">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4, marginBottom: 10, textAlign: "center" }}>
            {["M","T","W","T","F","S","S"].map((d, i) => <div key={i} style={{ fontSize: 10, color: "#94a3b8", fontWeight: 600 }}>{d}</div>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 6, marginBottom: 12 }}>
            {days.flat().map((type, i) => {
              const dc = dayColors[type] || dayColors.weekend
              const n = type !== "weekend" ? dayNum++ : null
              return (
                <div key={i} style={{ height: 32, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, background: dc.bg, color: dc.color }}>
                  {n}
                </div>
              )
            })}
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {[["rgba(16,185,129,0.3)","Present"],["rgba(239,68,68,0.2)","Absent"],["rgba(245,158,11,0.2)","Leave"],["rgba(99,102,241,0.15)","Half Day"]].map(([bg,label]) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: bg as string }} />
                {label}
              </div>
            ))}
          </div>
        </NxCard>
        <NxCard title="Leave Requests" action="Approve All">
          {[
            { icon: "fa-umbrella-beach", bg: "rgba(139,92,246,0.1)", color: "#8b5cf6", name: "Ayesha Malik", type: "Annual Leave", dates: "May 25–27 · 3 days" },
            { icon: "fa-hospital", bg: "rgba(239,68,68,0.1)", color: "#ef4444", name: "Omar Farooq", type: "Sick Leave", dates: "May 20 · 1 day" },
            { icon: "fa-briefcase", bg: "rgba(245,158,11,0.1)", color: "#f59e0b", name: "Hassan Noor", type: "Work from Home", dates: "May 22–23 · 2 days" },
          ].map(r => (
            <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(15,23,42,0.06)" }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0, background: r.bg, color: r.color }}><i className={`fas ${r.icon}`} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{r.name} — {r.type}</div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{r.dates}</div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <NxButton primary small>Approve</NxButton>
                <NxButton small>Reject</NxButton>
              </div>
            </div>
          ))}
        </NxCard>
      </div>
    </div>
  )
}

// ── Calls ────────────────────────────────────────────────────────────────────

function CallsSection() {
  const calls = [
    { type: "inbound", icon: "fa-phone-volume", bg: "rgba(16,185,129,0.1)", color: "#10b981", name: "Tariq Industries — Ahmed Siddiqui", meta: "Inbound · Product Demo · Positive Sentiment 😊", duration: "6m 18s", time: "Today, 11:42 AM" },
    { type: "outbound", icon: "fa-phone", bg: "rgba(99,102,241,0.1)", color: "#6366f1", name: "Global Traders — Maria Chen", meta: "Outbound · Follow-up · Neutral Sentiment 😐", duration: "3m 05s", time: "Today, 10:15 AM" },
    { type: "missed", icon: "fa-phone-slash", bg: "rgba(239,68,68,0.1)", color: "#ef4444", name: "Skyline Corp — Missed Call", meta: "Outbound · AI auto-follow-up SMS sent", duration: "Missed", time: "Yesterday, 4:30 PM" },
    { type: "inbound", icon: "fa-phone-volume", bg: "rgba(16,185,129,0.1)", color: "#10b981", name: "Alpha Ventures — Pricing Discussion", meta: "Inbound · High Intent · Very Positive Sentiment 🔥", duration: "12m 44s", time: "Yesterday, 2:00 PM" },
  ]
  return (
    <div style={{ animation: "fadeUp 0.25s ease" }}>
      <PageHeader title="Calls Management" subtitle="AI-logged calls with transcription, sentiment analysis & follow-up automation">
        <NxButton primary><i className="fas fa-phone-alt" /> Log Call</NxButton>
      </PageHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 20 }}>
        {[{ val: "187", label: "Total Calls This Month", color: "#06b6d4" }, { val: "68%", label: "Conversion Rate", color: "#10b981" }, { val: "4m 32s", label: "Avg Call Duration", color: "#f59e0b" }].map(s => (
          <StatBox key={s.label} val={s.val} label={s.label} color={s.color} />
        ))}
      </div>
      {calls.map(c => (
        <div key={c.name} style={{ background: "white", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 12, padding: "14px 16px", marginBottom: 10, display: "flex", alignItems: "center", gap: 14, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0, background: c.bg, color: c.color }}><i className={`fas ${c.icon}`} /></div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600 }}>{c.name}</div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{c.meta}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#475569" }}>{c.duration}</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>{c.time}</div>
          </div>
          <button className="play-btn-hover" style={{ width: 30, height: 30, borderRadius: "50%", background: "#f1f5f9", border: "1px solid rgba(15,23,42,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, cursor: c.type === "missed" ? "not-allowed" : "pointer", color: "#475569", opacity: c.type === "missed" ? 0.3 : 1, transition: "all 0.15s", flexShrink: 0 }}>
            <i className="fas fa-play" />
          </button>
        </div>
      ))}
    </div>
  )
}

// ── Growth ───────────────────────────────────────────────────────────────────

function GrowthSection() {
  return (
    <div style={{ animation: "fadeUp 0.25s ease" }}>
      <PageHeader title="Sales Growth Engine" subtitle="AI-driven lead scoring, pipeline optimization and revenue forecasting">
        <NxButton primary><i className="fas fa-brain" /> AI Insights</NxButton>
      </PageHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
        {[
          { icon: "fa-dollar-sign", color: "#06b6d4", bg: "rgba(6,182,212,0.1)", value: "$284k", label: "Monthly Revenue", change: "+23% MoM" },
          { icon: "fa-funnel-dollar", color: "#06b6d4", bg: "rgba(6,182,212,0.1)", value: "$1.2M", label: "Pipeline Value", change: "+41% this quarter" },
          { icon: "fa-crosshairs", color: "#06b6d4", bg: "rgba(6,182,212,0.1)", value: "68", label: "Qualified Leads", change: "+14 new this week" },
          { icon: "fa-percentage", color: "#06b6d4", bg: "rgba(6,182,212,0.1)", value: "34%", label: "Win Rate", change: "+6% improvement" },
        ].map(m => (
          <div key={m.label} style={{ background: "white", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 12, padding: "18px 20px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, borderRadius: "12px 12px 0 0", background: "#06b6d4" }} />
            <div style={{ width: 36, height: 36, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, marginBottom: 12, background: m.bg, color: m.color }}><i className={`fas ${m.icon}`} /></div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 26, fontWeight: 800, lineHeight: 1, marginBottom: 4 }}>{m.value}</div>
            <div style={{ fontSize: 12.5, color: "#475569", marginBottom: 10 }}>{m.label}</div>
            <div style={{ fontSize: 11.5, fontWeight: 500, display: "flex", alignItems: "center", gap: 4, color: "#10b981" }}><i className="fas fa-arrow-up" style={{ fontSize: 10 }} /> {m.change}</div>
          </div>
        ))}
      </div>
      <NxTable
        headers={["Company", "Deal Value", "AI Score", "Stage", "Close Probability", "Next Step"]}
        rows={[
          ["Alpha Traders · Enterprise", "$85,000", { score: "97/100 🔥", color: "#10b981" }, { badge: "Negotiation", color: "green" }, "82%", "Send contract"],
          ["Tariq Industries · Mid-market", "$42,000", { score: "88/100", color: "#10b981" }, { badge: "Demo Done", color: "cyan" }, "67%", "Follow-up call"],
          ["Skyline Corp · SMB", "$18,500", { score: "71/100", color: "#f59e0b" }, { badge: "Proposal", color: "blue" }, "44%", "Price revision"],
        ]}
      />
    </div>
  )
}

// ── Email ────────────────────────────────────────────────────────────────────

function EmailSection() {
  return (
    <div style={{ animation: "fadeUp 0.25s ease" }}>
      <PageHeader title="Email Automation" subtitle="AI drafts, personalizes and schedules email campaigns at scale">
        <NxButton primary><i className="fas fa-robot" /> AI Compose</NxButton>
      </PageHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 20 }}>
        {[{ val: "3,240", label: "Emails Sent This Month", color: "#10b981" }, { val: "68%", label: "Open Rate", color: "#6366f1" }, { val: "24%", label: "Click-Through Rate", color: "#f59e0b" }].map(s => (
          <StatBox key={s.label} val={s.val} label={s.label} color={s.color} />
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: "white", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 12, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
          <div style={{ padding: "12px 16px", background: "#f8fafc", borderBottom: "1px solid rgba(15,23,42,0.08)", fontSize: 12.5, fontWeight: 600, color: "#475569", display: "flex", alignItems: "center", gap: 8 }}>
            <i className="fas fa-robot" style={{ color: "#6366f1" }} /> AI Email Composer
          </div>
          {[{ label: "To:", val: "enterprise-leads@list.com" }, { label: "CC:", val: "" }, { label: "Subj:", val: "Exclusive Demo Invite — NexusAI for Your Team" }].map(f => (
            <div key={f.label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px", borderBottom: "1px solid rgba(15,23,42,0.06)", fontSize: 13 }}>
              <label style={{ color: "#94a3b8", fontWeight: 500, width: 40, flexShrink: 0 }}>{f.label}</label>
              <input defaultValue={f.val} placeholder={f.label === "CC:" ? "Add CC..." : ""} style={{ flex: 1, border: "none", outline: "none", fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#0f172a", background: "none" }} />
            </div>
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "8px 16px", borderBottom: "1px solid rgba(15,23,42,0.06)", flexWrap: "wrap" }}>
            {["fa-bold","fa-italic","fa-underline","fa-link","fa-image"].map(icon => (
              <button key={icon} style={{ padding: "5px 8px", border: "none", background: "none", borderRadius: 5, fontSize: 12, color: "#475569", cursor: "pointer" }}><i className={`fas ${icon}`} /></button>
            ))}
            <div style={{ width: 1, height: 18, background: "rgba(15,23,42,0.08)", margin: "0 4px" }} />
            <button style={{ padding: "5px 8px", border: "none", background: "none", borderRadius: 5, fontSize: 12, color: "#6366f1", cursor: "pointer", fontWeight: 600 }}><i className="fas fa-magic" /> AI Improve</button>
          </div>
          <div style={{ padding: 16, minHeight: 140, fontSize: 13.5, lineHeight: 1.7, color: "#0f172a", outline: "none" }} contentEditable suppressContentEditableWarning>
            Hi [First Name],<br /><br />
            I hope this message finds you well. I wanted to personally reach out to invite you to an exclusive demo of <strong>NexusAI</strong> — our AI-powered company agent that automates HR, Sales, and Communications for your entire organization.<br /><br />
            <em>Book your 20-minute demo this week and get 3 months free.</em><br /><br />
            Best regards,<br />The NexusAI Team
          </div>
          <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(15,23,42,0.08)", display: "flex", gap: 8, alignItems: "center" }}>
            <NxButton primary><i className="fas fa-paper-plane" /> Send Now</NxButton>
            <NxButton><i className="fas fa-clock" /> Schedule</NxButton>
            <NxButton><i className="fas fa-magic" /> AI Optimize</NxButton>
          </div>
        </div>
        <NxCard title="Campaign Performance">
          {[
            { icon: "fa-envelope-open", bg: "rgba(16,185,129,0.1)", color: "#10b981", name: "Product Launch Campaign", meta: "1,200 sent · 68% open · 22% click", badge: "Live", badgeColor: "green" },
            { icon: "fa-envelope", bg: "rgba(99,102,241,0.1)", color: "#6366f1", name: "Lead Nurture Sequence", meta: "840 sent · 54% open · 18% click", badge: "Active", badgeColor: "blue" },
            { icon: "fa-redo", bg: "rgba(245,158,11,0.1)", color: "#f59e0b", name: "Win-Back Campaign", meta: "Scheduled for May 25", badge: "Scheduled", badgeColor: "amber" },
          ].map(a => (
            <div key={a.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(15,23,42,0.06)" }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0, background: a.bg, color: a.color }}><i className={`fas ${a.icon}`} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{a.name}</div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{a.meta}</div>
              </div>
              <Badge color={a.badgeColor}>{a.badge}</Badge>
            </div>
          ))}
        </NxCard>
      </div>
    </div>
  )
}

// ── SMS ──────────────────────────────────────────────────────────────────────

function SMSSection() {
  return (
    <div style={{ animation: "fadeUp 0.25s ease" }}>
      <PageHeader title="SMS Automation" subtitle="Intelligent SMS sequences with AI personalization and two-way messaging">
        <NxButton primary><i className="fas fa-sms" /> New Campaign</NxButton>
      </PageHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 20 }}>
        {[{ val: "5,880", label: "SMS Sent", color: "#10b981" }, { val: "94%", label: "Delivery Rate", color: "#6366f1" }, { val: "38%", label: "Response Rate", color: "#f59e0b" }].map(s => (
          <StatBox key={s.label} val={s.val} label={s.label} color={s.color} />
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <NxCard title="SMS Inbox — Two-Way">
          {[
            { from: "+92-300-1234567", time: "2m ago", msg: "Yes, I'm interested in the demo. When can we..." },
            { from: "+92-321-9876543", time: "1h ago", msg: "Please remove me from this list" },
            { from: "Ahmed Mirza", time: "3h ago", msg: "Got your message. Will call tomorrow." },
          ].map(m => (
            <div key={m.from} style={{ padding: "12px 0", borderBottom: "1px solid rgba(15,23,42,0.06)", cursor: "pointer" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <strong style={{ fontSize: 13 }}>{m.from}</strong>
                <span style={{ fontSize: 11, color: "#94a3b8" }}>{m.time}</span>
              </div>
              <div style={{ fontSize: 12.5, color: "#475569" }}>{m.msg}</div>
            </div>
          ))}
        </NxCard>
        <NxCard title="Active SMS Sequences">
          {[
            { icon: "fa-play", bg: "rgba(16,185,129,0.1)", color: "#10b981", name: "Interview Reminder Flow", meta: "24 active recipients · 3 steps", badge: "Running", badgeColor: "green" },
            { icon: "fa-play", bg: "rgba(99,102,241,0.1)", color: "#6366f1", name: "Lead Follow-up Sequence", meta: "55 active recipients · 5 steps", badge: "Running", badgeColor: "blue" },
            { icon: "fa-pause", bg: "rgba(245,158,11,0.1)", color: "#f59e0b", name: "Onboarding Welcome SMS", meta: "Paused · 7 recipients waiting", badge: "Paused", badgeColor: "amber" },
          ].map(a => (
            <div key={a.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(15,23,42,0.06)" }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0, background: a.bg, color: a.color }}><i className={`fas ${a.icon}`} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{a.name}</div>
                <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{a.meta}</div>
              </div>
              <Badge color={a.badgeColor}>{a.badge}</Badge>
            </div>
          ))}
        </NxCard>
      </div>
    </div>
  )
}

// ── Languages ────────────────────────────────────────────────────────────────

function LanguagesSection() {
  const [selected, setSelected] = useState<string[]>(["en", "ar", "zh", "es", "de", "fr", "ur"])
  const langs = [
    { code: "en", flag: "🇺🇸", name: "English", native: "English" },
    { code: "ar", flag: "🇸🇦", name: "Arabic", native: "العربية" },
    { code: "zh", flag: "🇨🇳", name: "Chinese", native: "中文" },
    { code: "es", flag: "🇪🇸", name: "Spanish", native: "Español" },
    { code: "de", flag: "🇩🇪", name: "German", native: "Deutsch" },
    { code: "fr", flag: "🇫🇷", name: "French", native: "Français" },
    { code: "ur", flag: "🇵🇰", name: "Urdu", native: "اردو" },
    { code: "pt", flag: "🇧🇷", name: "Portuguese", native: "Português" },
  ]
  const toggle = (code: string) => setSelected(s => s.includes(code) ? s.filter(x => x !== code) : [...s, code])
  return (
    <div style={{ animation: "fadeUp 0.25s ease" }}>
      <PageHeader title="Multi-language Support" subtitle="AI communicates with candidates and leads in their native language">
        <NxButton primary><i className="fas fa-plus" /> Add Language</NxButton>
      </PageHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
        {langs.map(lang => (
          <div
            key={lang.code}
            onClick={() => toggle(lang.code)}
            style={{
              background: selected.includes(lang.code) ? "rgba(99,102,241,0.04)" : "white",
              border: `1px solid ${selected.includes(lang.code) ? "#6366f1" : "rgba(15,23,42,0.08)"}`,
              borderRadius: 12, padding: 16, display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
              cursor: "pointer", transition: "all 0.2s", boxShadow: selected.includes(lang.code) ? "0 0 0 3px rgba(99,102,241,0.08)" : "0 1px 3px rgba(0,0,0,0.06)",
            }}
          >
            <div style={{ fontSize: 28, lineHeight: 1 }}>{lang.flag}</div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{lang.name}</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>{lang.native}</div>
            <div
              style={{
                width: 36, height: 20, borderRadius: 10, position: "relative", cursor: "pointer", transition: "all 0.2s", marginTop: 4,
                background: selected.includes(lang.code) ? "#6366f1" : "#f1f5f9",
                border: `1px solid ${selected.includes(lang.code) ? "#6366f1" : "rgba(15,23,42,0.08)"}`,
              }}
            >
              <div style={{
                position: "absolute", top: 2, width: 14, height: 14, borderRadius: "50%", background: "white", transition: "all 0.2s", boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
                left: selected.includes(lang.code) ? "calc(100% - 16px)" : 2,
              }} />
            </div>
          </div>
        ))}
      </div>
      <div style={{ background: "white", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 12, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Active Languages: {selected.length}/8</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {langs.filter(l => selected.includes(l.code)).map(l => (
            <span key={l.code} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 99, background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", fontSize: 12.5, fontWeight: 500, color: "#4f46e5" }}>
              {l.flag} {l.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Shared UI Components ─────────────────────────────────────────────────────

function PageHeader({ title, subtitle, children }: { title: string; subtitle: string; children?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
      <div>
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 20, fontWeight: 700, letterSpacing: "-0.3px" }}>{title}</h2>
        <p style={{ fontSize: 13, color: "#475569", marginTop: 2 }}>{subtitle}</p>
      </div>
      {children && <div style={{ display: "flex", gap: 8 }}>{children}</div>}
    </div>
  )
}

function NxButton({ primary, small, children, onClick }: { primary?: boolean; small?: boolean; children: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "inline-flex", alignItems: "center", gap: 7,
        padding: small ? "4px 10px" : "8px 16px",
        borderRadius: 8, fontFamily: "'DM Sans',sans-serif", fontSize: small ? 11 : 13, fontWeight: 500,
        cursor: "pointer", border: primary ? "none" : "1px solid rgba(15,23,42,0.12)",
        background: primary ? "#6366f1" : "#f1f5f9",
        color: primary ? "white" : "#0f172a", transition: "all 0.15s",
      }}
    >{children}</button>
  )
}

function NxCard({ title, action, children }: { title: string; action?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "white", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 12, boxShadow: "0 1px 3px rgba(0,0,0,0.06)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid rgba(15,23,42,0.08)" }}>
        <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700 }}>{title}</span>
        {action && <span style={{ fontSize: 12, color: "#6366f1", cursor: "pointer", fontWeight: 500 }}>{action}</span>}
      </div>
      <div style={{ padding: "4px 20px 12px" }}>{children}</div>
    </div>
  )
}

function StatBox({ val, label, color }: { val: string; label: string; color: string }) {
  return (
    <div style={{ background: "white", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 12, padding: "16px 20px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 28, fontWeight: 800, lineHeight: 1, marginBottom: 4, color }}>{val}</div>
      <div style={{ fontSize: 12.5, color: "#475569" }}>{label}</div>
    </div>
  )
}

function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  const styles: Record<string, { bg: string; color: string }> = {
    green: { bg: "rgba(16,185,129,0.1)", color: "#059669" },
    blue: { bg: "rgba(99,102,241,0.1)", color: "#4f46e5" },
    amber: { bg: "rgba(245,158,11,0.1)", color: "#d97706" },
    red: { bg: "rgba(239,68,68,0.1)", color: "#dc2626" },
    gray: { bg: "#f1f5f9", color: "#475569" },
    cyan: { bg: "rgba(6,182,212,0.1)", color: "#0891b2" },
  }
  const s = styles[color] || styles.gray
  return (
    <span style={{ display: "inline-flex", alignItems: "center", padding: "3px 8px", borderRadius: 99, fontSize: 11, fontWeight: 600, background: s.bg, color: s.color }}>
      {children}
    </span>
  )
}

function NxTable({ headers, rows }: { headers: string[]; rows: any[][] }) {
  return (
    <div style={{ background: "white", border: "1px solid rgba(15,23,42,0.08)", borderRadius: 12, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {headers.map(h => (
              <th key={h} style={{ background: "#f8fafc", fontSize: 11.5, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.6px", padding: "11px 16px", textAlign: "left", borderBottom: "1px solid rgba(15,23,42,0.08)" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => (
            <tr key={ri} style={{ cursor: "pointer" }} onMouseEnter={e => (e.currentTarget.style.background = "#f8fafc")} onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
              {row.map((cell, ci) => (
                <td key={ci} style={{ padding: "12px 16px", fontSize: 13.5, borderBottom: ri < rows.length - 1 ? "1px solid rgba(15,23,42,0.06)" : "none", color: "#0f172a" }}>
                  {typeof cell === "string" ? cell :
                    cell?.badge ? <Badge color={cell.color}>{cell.badge}</Badge> :
                    cell?.score ? <span style={{ color: cell.color, fontWeight: 700, fontSize: 14 }}>{cell.score}</span> :
                    cell?.btn ? <NxButton primary={cell.primary} small>{cell.btn}</NxButton> :
                    Array.isArray(cell) ? <div style={{ display: "flex", gap: 4 }}>{cell.map((t: string) => <Badge key={t} color="blue">{t}</Badge>)}</div> :
                    null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Premium Canvas ───────────────────────────────────────────────────────────

function PremiumCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return
    const ctx = canvas.getContext("2d"); if (!ctx) return
    let animId: number
    let W = canvas.offsetWidth; let H = canvas.offsetHeight
    canvas.width = W; canvas.height = H
    const COLORS = [{ hex: "#8b5cf6", rgb: "139,92,246" }, { hex: "#6366f1", rgb: "99,102,241" }, { hex: "#a78bfa", rgb: "167,139,250" }, { hex: "#f59e0b", rgb: "245,158,11" }]
    const nodes = Array.from({ length: 60 }, () => ({ x: Math.random()*W, y: Math.random()*H, vx: (Math.random()-0.5)*0.4, vy: (Math.random()-0.5)*0.4, r: Math.random()*1.5+0.7, colorIdx: Math.floor(Math.random()*COLORS.length), phase: Math.random()*Math.PI*2, phaseSpeed: 0.012+Math.random()*0.018 }))
    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      for (const n of nodes) { n.x += n.vx; n.y += n.vy; n.phase += n.phaseSpeed; if (n.x < 0 || n.x > W) n.vx *= -1; if (n.y < 0 || n.y > H) n.vy *= -1 }
      for (let i = 0; i < nodes.length; i++) for (let j = i+1; j < nodes.length; j++) {
        const dx = nodes[i].x-nodes[j].x; const dy = nodes[i].y-nodes[j].y; const dist = Math.sqrt(dx*dx+dy*dy)
        if (dist < 150) { const alpha = (1-dist/150)*0.3; ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.strokeStyle = `rgba(139,92,246,${alpha})`; ctx.lineWidth = 0.7; ctx.stroke() }
      }
      for (const n of nodes) {
        const pulse = Math.sin(n.phase)*0.5+0.5; const r = n.r+pulse*2; const alpha = 0.5+pulse*0.5; const { hex, rgb } = COLORS[n.colorIdx]
        const glow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r*5)
        glow.addColorStop(0, `rgba(${rgb},${alpha*0.45})`); glow.addColorStop(1, "rgba(0,0,0,0)")
        ctx.beginPath(); ctx.arc(n.x, n.y, r*5, 0, Math.PI*2); ctx.fillStyle = glow; ctx.fill()
        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI*2); ctx.globalAlpha = alpha; ctx.fillStyle = hex; ctx.fill(); ctx.globalAlpha = 1
      }
      animId = requestAnimationFrame(draw)
    }
    draw()
    const onResize = () => { W = canvas.offsetWidth; H = canvas.offsetHeight; canvas.width = W; canvas.height = H }
    window.addEventListener("resize", onResize)
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", onResize) }
  }, [])
  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 0, pointerEvents: "none", opacity: 0.65 }} />
}

// ── Copy Buttons ─────────────────────────────────────────────────────────────

function UserCopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button onClick={() => { navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }) }} style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 8px", borderRadius: 6, fontSize: 10.5, color: "#6b7280", background: "rgba(255,255,255,0.04)", border: "none", cursor: "pointer" }} title="Copy message">
      {copied ? <Check size={9} /> : <Copy size={9} />} {copied ? "Copied" : "Copy"}
    </button>
  )
}

function CopyButton({ text, color }: { text: string; color: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button onClick={() => { navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }) }} style={{ padding: 4, borderRadius: 6, border: "none", background: "none", cursor: "pointer", color: copied ? color : "#6b7280" }} title="Copy">
      {copied ? <Check size={10} /> : <Copy size={10} />}
    </button>
  )
}

// ── Markdown Message ─────────────────────────────────────────────────────────

function MarkdownMessage({ text, accentColor, primaryColor }: { text: string; accentColor: string; primaryColor: string }) {
  if (!text) return null
  const renderInline = (raw: string): React.ReactNode => {
    const parts: React.ReactNode[] = []; let rest = raw; let k = 0
    while (rest.length > 0) {
      const bold = rest.match(/^([\s\S]*?)\*\*(.+?)\*\*([\s\S]*)$/)
      if (bold && bold[1].length < rest.length) { if (bold[1]) parts.push(<span key={k++}>{bold[1]}</span>); parts.push(<strong key={k++} style={{ color: "#111", fontWeight: 700 }}>{bold[2]}</strong>); rest = bold[3]; continue }
      const inlineCode = rest.match(/^([\s\S]*?)`([^`]+)`([\s\S]*)$/)
      if (inlineCode && inlineCode[1].length < rest.length) { if (inlineCode[1]) parts.push(<span key={k++}>{inlineCode[1]}</span>); parts.push(<code key={k++} style={{ background: `${accentColor}18`, border: `1px solid ${accentColor}44`, borderRadius: 4, padding: "1px 6px", fontFamily: "monospace", fontSize: "0.82em", color: accentColor }}>{inlineCode[2]}</code>); rest = inlineCode[3]; continue }
      parts.push(<span key={k++}>{rest}</span>); break
    }
    return parts.length > 0 ? <>{parts}</> : <>{raw}</>
  }
  const blocks = text.split(/\n{2,}/)
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {blocks.map((block, bi) => {
        const trimmed = block.trim(); if (!trimmed) return null
        if (/^[-*_]{3,}$/.test(trimmed)) return <hr key={bi} style={{ border: "none", borderTop: `1px solid rgba(139,92,246,0.25)`, margin: "4px 0" }} />
        const cbMatch = trimmed.match(/^```(\w*)\n?([\s\S]*?)```$/)
        if (cbMatch) return (
          <div key={bi} style={{ position: "relative" }}>
            {cbMatch[1] && <div style={{ display: "flex", alignItems: "center", gap: 6, background: `rgba(139,92,246,0.15)`, borderRadius: "8px 8px 0 0", padding: "4px 12px", borderBottom: "1px solid rgba(139,92,246,0.2)" }}><span style={{ fontSize: 10, fontWeight: 600, color: primaryColor, letterSpacing: "0.08em", textTransform: "uppercase" }}>{cbMatch[1]}</span></div>}
            <pre style={{ background: "#050508", borderRadius: cbMatch[1] ? "0 0 8px 8px" : 8, padding: "12px 14px", overflowX: "auto", border: "1px solid rgba(139,92,246,0.2)", borderTop: cbMatch[1] ? "none" : undefined, fontFamily: "'Fira Code',monospace", fontSize: 12.5, color: "#e2e8f0", lineHeight: 1.65, margin: 0 }}><code>{cbMatch[2].replace(/\n$/, "")}</code></pre>
          </div>
        )
        const lines = trimmed.split("\n")
        const h1 = trimmed.match(/^# (.+)/); if (h1) return <div key={bi}><h1 style={{ fontSize: 20, fontWeight: 800, color: "#111", margin: "4px 0 6px", lineHeight: 1.2 }}>{renderInline(h1[1])}</h1><div style={{ height: 2, background: `linear-gradient(to right, ${primaryColor}, transparent)`, borderRadius: 2 }} /></div>
        const h2 = trimmed.match(/^## (.+)/); if (h2) return <div key={bi}><h2 style={{ fontSize: 16, fontWeight: 700, color: "#222", margin: "2px 0 4px", lineHeight: 1.3 }}>{renderInline(h2[1])}</h2><div style={{ height: 1, background: `linear-gradient(to right, ${primaryColor}88, transparent)` }} /></div>
        const h3 = trimmed.match(/^### (.+)/); if (h3) return <h3 key={bi} style={{ fontSize: 14, fontWeight: 700, color: primaryColor, margin: "2px 0" }}>{renderInline(h3[1])}</h3>
        if (lines.length > 0 && lines.every(l => /^[-*•]\s/.test(l.trim()))) return <ul key={bi} style={{ padding: 0, margin: 0, listStyleType: "none", display: "flex", flexDirection: "column", gap: 5 }}>{lines.map((l, li) => <li key={li} style={{ display: "flex", alignItems: "flex-start", gap: 9 }}><span style={{ color: primaryColor, flexShrink: 0, marginTop: 1, fontSize: 14 }}>▸</span><span style={{ color: "#222", lineHeight: 1.65 }}>{renderInline(l.trim().replace(/^[-*•]\s/, ""))}</span></li>)}</ul>
        if (lines.length > 0 && lines.every(l => /^\d+\.\s/.test(l.trim()))) return <ol key={bi} style={{ padding: 0, margin: 0, listStyleType: "none", display: "flex", flexDirection: "column", gap: 5 }}>{lines.map((l, li) => <li key={li} style={{ display: "flex", alignItems: "flex-start", gap: 9 }}><span style={{ color: primaryColor, flexShrink: 0, fontWeight: 700, fontSize: 13, minWidth: 22, marginTop: 1 }}>{li+1}.</span><span style={{ color: "#222", lineHeight: 1.65 }}>{renderInline(l.trim().replace(/^\d+\.\s/, ""))}</span></li>)}</ol>
        return <p key={bi} style={{ margin: 0, lineHeight: 1.8, color: "#1a1a1a", fontSize: 13.5 }}>{lines.map((l, li) => <React.Fragment key={li}>{renderInline(l)}{li < lines.length-1 && <br />}</React.Fragment>)}</p>
      })}
    </div>
  )
}

// ── Voice & Speech ───────────────────────────────────────────────────────────

const FEMALE_VOICES = ["Samantha","Karen","Victoria","Moira","Fiona","Google UK English Female","Microsoft Aria Online (Natural)","Microsoft Jenny Online (Natural)","Microsoft Zira","Google US English"]
const MALE_VOICES = ["Google UK English Male","Microsoft Guy Online (Natural)","Microsoft Mark Online (Natural)","Daniel","Oliver","Thomas","Alex","Fred"]

function cleanForSpeech(text: string): string {
  text = text.replace(/[\u{1F000}-\u{1FFFF}]/gu, "").replace(/[\u{2300}-\u{27BF}]/gu, "").replace(/[\u{2B00}-\u{2BFF}]/gu, "")
  text = text.replace(/^#{1,6}\s+/gm, "").replace(/\*{1,3}([^*\n]*)\*{1,3}/g, "$1").replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "")
  text = text.replace(/^\s*[-*+>]\s+/gm, "").replace(/^\s*\d+[.)]\s+/gm, "").replace(/[♂♀✦★☆⚡◆▸▶→←↑↓•·–—|\\/<>[\]{}@#$%^&]/g, " ")
  text = text.replace(/[*#_~]/g, "").replace(/\n{2,}/g, ". ").replace(/\n/g, " ").replace(/\s{2,}/g, " ")
  return text.trim()
}

function AIVoiceOrbOverlay({ beatRef, beatPulse, onClose, plan }: {
  beatRef: React.MutableRefObject<{ intensity: number }>; beatPulse: number; onClose: () => void; plan: Plan;
}) {
  const isPremium = plan === "premium"
  const WAVE_BARS = 28
  const [voiceGender, setVoiceGender] = useState<"male" | "female" | null>(null)
  const [showVoiceSwitcher, setShowVoiceSwitcher] = useState(false)
  const [localStatus, setLocalStatus] = useState<"listening" | "thinking" | "speaking">("listening")
  const [userText, setUserText] = useState("")
  const [aiText, setAiText] = useState("")
  const isActiveRef = useRef(true)

  useEffect(() => {
    if (!voiceGender) return
    isActiveRef.current = true
    let recognition: any = null

    function pickVoice(voices: SpeechSynthesisVoice[]) {
      const preferred = voiceGender === "female" ? FEMALE_VOICES : MALE_VOICES
      for (const name of preferred) { const v = voices.find(vv => vv.name.includes(name)); if (v) return v }
      return voices.find(vv => vv.lang.startsWith("en")) ?? voices[0] ?? null
    }

    function speakResponse(text: string) {
      if (!isActiveRef.current) return
      setLocalStatus("speaking"); setAiText(text)
      if (!window.speechSynthesis) { setTimeout(listen, 300); return }
      window.speechSynthesis.cancel()
      const utt = new SpeechSynthesisUtterance(cleanForSpeech(text))
      const trySpeak = () => {
        const voices = window.speechSynthesis.getVoices(); const picked = pickVoice(voices); if (picked) utt.voice = picked
        if (voiceGender === "male") { utt.rate = 0.90; utt.pitch = 0.85 } else { utt.rate = 0.88; utt.pitch = 1.08 }
        utt.onend = () => { if (isActiveRef.current) setTimeout(listen, 600) }
        utt.onerror = () => { if (isActiveRef.current) setTimeout(listen, 600) }
        window.speechSynthesis.speak(utt)
      }
      const voices = window.speechSynthesis.getVoices()
      if (voices.length > 0) trySpeak(); else { window.speechSynthesis.onvoiceschanged = () => { window.speechSynthesis.onvoiceschanged = null; trySpeak() } }
    }

    async function sendQuery(text: string) {
      if (!isActiveRef.current) return
      setLocalStatus("thinking"); setUserText(text); setAiText("")
      await new Promise(r => setTimeout(r, 900 + Math.random() * 700))
      if (!isActiveRef.current) return
      speakResponse(AI_REPLIES[Math.floor(Math.random() * AI_REPLIES.length)])
    }

    function listen() {
      if (!isActiveRef.current) return
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (!SR) { setLocalStatus("listening"); return }
      if (recognition) { try { recognition.abort() } catch {} recognition = null }
      let transcriptText = ""; setLocalStatus("listening"); setUserText("")
      const rec = new SR(); recognition = rec
      rec.continuous = false; rec.interimResults = true; rec.lang = "en-US"
      rec.onresult = (e: any) => { let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; transcriptText = t; setUserText(t) }
      rec.onend = () => { if (!isActiveRef.current) return; if (transcriptText.trim()) setTimeout(() => { if (isActiveRef.current) sendQuery(transcriptText) }, 900); else setTimeout(listen, 600) }
      rec.onerror = (e: any) => { if (!isActiveRef.current || e.error === "not-allowed") return; setTimeout(() => { if (isActiveRef.current) listen() }, 800) }
      try { rec.start() } catch {}
    }
    listen()
    return () => { isActiveRef.current = false; if (recognition) { try { recognition.abort() } catch {} }; window.speechSynthesis?.cancel() }
  }, [voiceGender])

  const statusConfig = isPremium ? {
    listening: { label: "Listening", ringColor: "rgba(251,191,36,", textColor: "#fbbf24", dotClass: "bg-amber-400", ringDur: "2.4s" },
    thinking: { label: "Thinking", ringColor: "rgba(251,146,60,", textColor: "#fb923c", dotClass: "bg-orange-400", ringDur: "3.5s" },
    speaking: { label: "Speaking", ringColor: "rgba(234,179,8,", textColor: "#eab308", dotClass: "bg-yellow-400", ringDur: "1.4s" },
  } : {
    listening: { label: "Listening", ringColor: "rgba(139,92,246,", textColor: "#a78bfa", dotClass: "bg-indigo-400", ringDur: "2.4s" },
    thinking: { label: "Thinking", ringColor: "rgba(251,191,36,", textColor: "#fbbf24", dotClass: "bg-amber-400", ringDur: "3.5s" },
    speaking: { label: "Speaking", ringColor: "rgba(52,211,153,", textColor: "#34d399", dotClass: "bg-emerald-400", ringDur: "1.4s" },
  }
  const sc = statusConfig[localStatus]
  const waveDelays = Array.from({ length: WAVE_BARS }, (_, i) => { const center = (WAVE_BARS-1)/2; return 0.05 + Math.abs(i-center)/center*0.55 })

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      background: isPremium ? "linear-gradient(160deg,rgba(10,8,4,0.97) 0%,rgba(20,14,4,0.96) 50%,rgba(6,6,10,0.97) 100%)" : "rgba(6,6,10,0.93)",
      backdropFilter: "blur(28px)", WebkitBackdropFilter: "blur(28px)", animation: "voiceOverlayIn 0.35s ease forwards",
    }}>
      <button onClick={onClose} style={{ position: "absolute", top: 20, right: 20, padding: 8, borderRadius: "50%", border: isPremium ? "1px solid rgba(251,191,36,0.2)" : "1px solid rgba(255,255,255,0.1)", background: isPremium ? "rgba(251,191,36,0.06)" : "rgba(255,255,255,0.06)", color: "#9ca3af", cursor: "pointer" }}>
        <X size={18} />
      </button>

      <div style={{ position: "absolute", top: 20, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        {isPremium ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 99, background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.25)", boxShadow: "0 0 20px rgba(251,191,36,0.1)" }}>
            <span style={{ color: "#fbbf24", fontSize: 12 }}>♛</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#fbbf24", letterSpacing: 1 }}>QuantuMania Premium Voice</span>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 99, background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
            <i className="fas fa-microchip" style={{ fontSize: 11, color: "#818cf8" }} />
            <span style={{ fontSize: 12, fontWeight: 500, color: "#a5b4fc", letterSpacing: 1 }}>QuantuMania Voice</span>
          </div>
        )}
      </div>

      {!voiceGender ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, padding: "0 24px", animation: "voiceOrbIn 0.4s cubic-bezier(0.22,1,0.36,1) forwards" }}>
          <div style={{ textAlign: "center" }}>
            {isPremium && <div style={{ fontSize: 24, marginBottom: 8, color: "#fbbf24" }}>♛</div>}
            <p style={{ color: "white", fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Choose a voice</p>
            <p style={{ color: "#6b7280", fontSize: 14 }}>Select the voice you'd like to talk with</p>
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            {[{ gender: "female" as const, icon: "♀", label: "Female", bg: isPremium ? "rgba(251,191,36,0.06)" : "rgba(236,72,153,0.08)", border: isPremium ? "rgba(251,191,36,0.2)" : "rgba(236,72,153,0.25)", iconBg: isPremium ? "rgba(251,191,36,0.15)" : "rgba(236,72,153,0.15)", iconBorder: isPremium ? "rgba(251,191,36,0.3)" : "rgba(236,72,153,0.3)", color: isPremium ? "#fbbf24" : "#f9a8d4" },
               { gender: "male" as const, icon: "♂", label: "Male", bg: isPremium ? "rgba(251,191,36,0.06)" : "rgba(59,130,246,0.08)", border: isPremium ? "rgba(251,191,36,0.2)" : "rgba(59,130,246,0.25)", iconBg: isPremium ? "rgba(251,191,36,0.15)" : "rgba(59,130,246,0.15)", iconBorder: isPremium ? "rgba(251,191,36,0.3)" : "rgba(59,130,246,0.3)", color: isPremium ? "#fbbf24" : "#93c5fd" }].map(v => (
              <button key={v.gender} onClick={() => setVoiceGender(v.gender)} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "28px 40px", borderRadius: 16, border: `1px solid ${v.border}`, background: v.bg, cursor: "pointer" }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, background: v.iconBg, border: `1px solid ${v.iconBorder}`, color: v.color }}>{v.icon}</div>
                <span style={{ fontWeight: 600, fontSize: 14, color: v.color }}>{v.label}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div style={{ position: "absolute", top: 56, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <button onClick={() => setShowVoiceSwitcher(v => !v)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 99, fontSize: 12, fontWeight: 500, border: `1px solid ${isPremium ? "rgba(251,191,36,0.3)" : voiceGender === "female" ? "rgba(236,72,153,0.25)" : "rgba(59,130,246,0.25)"}`, background: `${isPremium ? "rgba(251,191,36,0.1)" : voiceGender === "female" ? "rgba(236,72,153,0.1)" : "rgba(59,130,246,0.1)"}`, color: isPremium ? "#fbbf24" : voiceGender === "female" ? "#f9a8d4" : "#93c5fd", cursor: "pointer" }}>
              {isPremium && <span>♛</span>}{voiceGender === "female" ? "♀ Female voice" : "♂ Male voice"}<span style={{ opacity: 0.6 }}>⇅</span>
            </button>
          </div>

          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", animation: "voiceOrbIn 0.4s cubic-bezier(0.22,1,0.36,1) forwards" }}>
            {["voice-ring-1","voice-ring-2","voice-ring-3","voice-ring-4"].map((cls, i) => (
              <div key={cls} className={cls} style={{ position: "absolute", width: 300, height: 300, borderRadius: "50%", border: `1.5px solid ${sc.ringColor}${0.55-i*0.1})`, animationDuration: sc.ringDur, pointerEvents: "none" }} />
            ))}
            <div style={{ position: "absolute", width: 340, height: 340, borderRadius: "50%", background: isPremium ? "radial-gradient(circle,rgba(251,191,36,0.18) 0%,transparent 70%)" : "radial-gradient(circle,rgba(99,102,241,0.18) 0%,transparent 70%)", pointerEvents: "none" }} />
            <div className="orb-voice-pulse"><OrbWrapper beatPulse={beatPulse} beatRef={beatRef} size={200} floats /></div>
          </div>

          <div style={{ marginTop: 20, padding: "0 40px", textAlign: "center", minHeight: 44 }}>
            {localStatus === "listening" && !userText && <p style={{ fontSize: 12, color: "#4b5563", letterSpacing: 1 }}>Say anything to start…</p>}
            {localStatus === "listening" && userText && <p style={{ fontSize: 14, color: "#d1d5db", fontStyle: "italic" }}>"{userText}"</p>}
            {localStatus === "thinking" && userText && <p style={{ fontSize: 14, color: "#9ca3af" }}>"{userText}"</p>}
            {localStatus === "speaking" && aiText && <p style={{ fontSize: 14, color: "#e5e7eb", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" } as any}>{aiText}</p>}
          </div>

          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 14, fontWeight: 300, letterSpacing: "0.2em", color: sc.textColor }}>{sc.label}</span>
              <div style={{ display: "flex", gap: 4 }}>
                {[0,1,2].map(i => <span key={i} className="typing-dot" style={{ width: 4, height: 4, borderRadius: "50%", background: sc.textColor, display: "inline-block", animationDelay: `${i*0.2}s` }} />)}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 32 }}>
              {waveDelays.map((delay, i) => {
                const colors = localStatus === "thinking" ? `rgba(251,191,36,${0.2+(i/WAVE_BARS)*0.35})` : localStatus === "speaking" ? `rgba(${i%3===0?"52,211,153":i%3===1?"99,102,241":"139,92,246"},0.9)` : `rgba(${i%3===0?"139,92,246":i%3===1?"99,102,241":"6,182,212"},0.8)`
                const dur = localStatus === "speaking" ? 0.38+(i%5)*0.07 : 0.7+(i%5)*0.12
                return <div key={i} style={{ width: 3, height: 28, borderRadius: 4, background: colors, transformOrigin: "bottom", animation: `waveBar ${dur}s ease-in-out ${delay}s infinite`, opacity: localStatus === "thinking" ? 0.45 : 1 }} />
              })}
            </div>
          </div>

          <div style={{ marginTop: 20, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            {showVoiceSwitcher ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 8, borderRadius: 16, border: isPremium ? "1px solid rgba(251,191,36,0.2)" : "1px solid rgba(255,255,255,0.1)", background: isPremium ? "rgba(20,14,4,0.8)" : "rgba(255,255,255,0.04)", backdropFilter: "blur(12px)" }}>
                {[{ id: "female" as const, icon: "♀", label: "Female" }, { id: "male" as const, icon: "♂", label: "Male" }].map(v => (
                  <button key={v.id} onClick={() => { setVoiceGender(v.id); setShowVoiceSwitcher(false) }} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "10px 24px", borderRadius: 12, cursor: "pointer", transition: "all 0.15s", background: voiceGender === v.id ? (isPremium ? "rgba(251,191,36,0.2)" : "rgba(139,92,246,0.2)") : "transparent", border: voiceGender === v.id ? `1px solid ${isPremium ? "rgba(251,191,36,0.5)" : "rgba(139,92,246,0.5)"}` : "1px solid transparent", color: voiceGender === v.id ? (isPremium ? "#fbbf24" : "#a78bfa") : "#4b5563" }}>
                    <span style={{ fontSize: 18 }}>{v.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: 500 }}>{v.label}</span>
                  </button>
                ))}
                <button onClick={() => setShowVoiceSwitcher(false)} style={{ width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", background: "rgba(255,255,255,0.05)", border: "none", color: "#6b7280", fontSize: 12 }}>✕</button>
              </div>
            ) : (
              <button onClick={() => setShowVoiceSwitcher(true)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 99, border: isPremium ? "1px solid rgba(251,191,36,0.2)" : "1px solid rgba(255,255,255,0.1)", background: isPremium ? "rgba(251,191,36,0.06)" : "rgba(255,255,255,0.04)", color: isPremium ? "#d97706" : "#6b7280", fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2h8v2H4zm-2 4h12v2H2zm2 4h8v2H4z"/></svg>
                Switch voice
              </button>
            )}
            <button onClick={onClose} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 28px", borderRadius: 99, border: isPremium ? "1px solid rgba(251,191,36,0.25)" : "1px solid rgba(99,102,241,0.3)", background: isPremium ? "rgba(251,191,36,0.1)" : "rgba(99,102,241,0.15)", color: isPremium ? "#d97706" : "#c7d2fe", fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: isPremium ? "#d97706" : "#818cf8" }} />
              End voice chat
            </button>
          </div>
        </>
      )}
    </div>
  )
}

// ── Upgrade Modal ────────────────────────────────────────────────────────────

function UpgradeModal({ plan, dailyCount, onClose, onUpgrade, onDowngrade }: {
  plan: Plan; dailyCount: number; onClose: () => void; onUpgrade: () => void; onDowngrade: () => void;
}) {
  const freeFeatures = [
    { icon: <MessageCircle size={13} />, text: `${FREE_MSG_LIMIT} messages per day`, sub: `${dailyCount}/${FREE_MSG_LIMIT} used today` },
    { icon: <Zap size={13} />, text: "Basic AI model", sub: "Standard" },
    { icon: <Image size={13} />, text: `${FREE_IMG_LIMIT} photo generations/day`, sub: "Limited" },
    { icon: <Upload size={13} />, text: `${FREE_FILE_LIMIT} file uploads/day`, sub: "Limited" },
    { icon: <MessageSquare size={13} />, text: "Short responses", sub: "Concise answers" },
  ]
  const premiumFeatures = [
    { icon: <Infinity size={13} />, text: "Unlimited messages", sub: "No daily cap" },
    { icon: <Brain size={13} />, text: "Advanced AI model", sub: "Premium" },
    { icon: <Image size={13} />, text: "Unlimited photo generation", sub: "No limits" },
    { icon: <Upload size={13} />, text: "Unlimited file uploads", sub: "All formats" },
    { icon: <Sparkles size={13} />, text: "Detailed long answers", sub: "In-depth responses" },
    { icon: <Zap size={13} />, text: "Priority fast response", sub: "No waiting" },
    { icon: <Crown size={13} />, text: "Memory & context", sub: "Remembers you" },
  ]

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, background: "rgba(4,4,8,0.88)", backdropFilter: "blur(24px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{ position: "relative", width: "100%", maxWidth: 640, borderRadius: 24, overflow: "hidden", background: "#0d0d12", border: "1px solid rgba(255,255,255,0.07)" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, padding: 8, borderRadius: "50%", background: "rgba(255,255,255,0.06)", border: "none", color: "#6b7280", cursor: "pointer", zIndex: 10 }}><X size={16} /></button>

        <div style={{ padding: "32px 32px 24px", textAlign: "center", background: "linear-gradient(135deg,rgba(99,102,241,0.08),rgba(139,92,246,0.05))" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 99, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", marginBottom: 16 }}>
            <Crown size={12} style={{ color: "#fbbf24" }} /><span style={{ fontSize: 11, fontWeight: 600, color: "#fbbf24" }}>UPGRADE TO PREMIUM</span>
          </div>
          {plan === "free" ? (
            <>
              <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 800, color: "white", marginBottom: 8 }}>Unlock Premium Power</h2>
              <p style={{ fontSize: 13.5, color: "#6b7280" }}>Remove limits and unlock the full QuantuMania AI experience</p>
            </>
          ) : (
            <>
              <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 800, color: "#fbbf24", marginBottom: 8 }}>✦ You're on Premium!</h2>
              <p style={{ fontSize: 13.5, color: "#9ca3af" }}>Enjoying unlimited access to all QuantuMania features</p>
            </>
          )}
        </div>

        <div style={{ padding: "24px 32px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {/* Free Plan */}
          <div style={{ padding: "20px", borderRadius: 16, background: plan === "free" ? "rgba(99,102,241,0.06)" : "rgba(255,255,255,0.02)", border: `1px solid ${plan === "free" ? "rgba(99,102,241,0.25)" : "rgba(255,255,255,0.06)"}` }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <p style={{ fontSize: 15, fontWeight: 700, color: "white" }}>Free Plan</p>
                <p style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>Basic access</p>
              </div>
              {plan === "free" && <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 99, background: "rgba(99,102,241,0.15)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.25)" }}>CURRENT</span>}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {freeFeatures.map(f => (
                <div key={f.text} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <div style={{ width: 22, height: 22, borderRadius: 6, background: "rgba(99,102,241,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1, color: "#818cf8" }}>{f.icon}</div>
                  <div>
                    <p style={{ fontSize: 12.5, fontWeight: 500, color: "#d1d5db" }}>{f.text}</p>
                    <p style={{ fontSize: 11, color: "#6b7280", marginTop: 1 }}>{f.sub}</p>
                  </div>
                </div>
              ))}
            </div>
            {plan === "premium" && (
              <button onClick={onDowngrade} style={{ width: "100%", marginTop: 16, padding: "9px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", color: "#6b7280", fontSize: 12.5, fontWeight: 500, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>Switch to Free</button>
            )}
          </div>

          {/* Premium Plan */}
          <div style={{ padding: "20px", borderRadius: 16, background: plan === "premium" ? "linear-gradient(135deg,rgba(251,191,36,0.08),rgba(245,158,11,0.05))" : "rgba(255,255,255,0.02)", border: `1px solid ${plan === "premium" ? "rgba(251,191,36,0.3)" : "rgba(255,255,255,0.06)"}`, position: "relative", overflow: "hidden", animation: plan === "premium" ? "premiumGoldPulse 3s ease-in-out infinite" : "none" }}>
            {plan === "premium" && <div style={{ position: "absolute", inset: 0, borderRadius: 16, pointerEvents: "none", boxShadow: "inset 0 0 40px rgba(251,191,36,0.04)" }} />}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
              <div>
                <p style={{ fontSize: 15, fontWeight: 700, color: plan === "premium" ? "#fbbf24" : "white" }}>Premium Plan</p>
                <p style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>Unlimited access</p>
              </div>
              {plan === "premium" && <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 99, background: "rgba(251,191,36,0.15)", color: "#fbbf24", border: "1px solid rgba(251,191,36,0.3)" }}>✦ ACTIVE</span>}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {premiumFeatures.map(f => (
                <div key={f.text} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <div style={{ width: 22, height: 22, borderRadius: 6, background: "rgba(245,158,11,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1, color: "#fbbf24" }}>{f.icon}</div>
                  <div>
                    <p style={{ fontSize: 12.5, fontWeight: 500, color: "#d1d5db" }}>{f.text}</p>
                    <p style={{ fontSize: 11, color: "#6b7280", marginTop: 1 }}>{f.sub}</p>
                  </div>
                </div>
              ))}
            </div>
            {plan === "free" && (
              <button onClick={onUpgrade} style={{ width: "100%", marginTop: 16, padding: "10px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#f59e0b,#fbbf24,#f59e0b)", backgroundSize: "200% auto", color: "#1a0a00", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", animation: "premiumShimmer 2.5s linear infinite", boxShadow: "0 0 16px rgba(251,191,36,0.4)" }}>✦ Upgrade Free</button>
            )}
          </div>
        </div>

        <div style={{ padding: "0 32px 24px", textAlign: "center" }}>
          <p style={{ fontSize: 11.5, color: "#374151" }}>
            {plan === "premium" ? "Thank you for being a Premium member!" : "No credit card required · Instant access · Cancel anytime"}
          </p>
        </div>
      </div>
    </div>
  )
}
