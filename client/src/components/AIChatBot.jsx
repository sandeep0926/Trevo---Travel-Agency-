import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api.js'

function generateId() {
  return Math.random().toString(36).substring(2, 9)
}

const DEFAULT_MESSAGE = { 
  role: 'assistant', 
  content: 'Welcome to the Trevos AI Concierge. How may I assist in orchestrating your next extraordinary journey?' 
}

const ITINERARY_MODIFY_CHIPS = [
  '✂️ Make it shorter',
  '➕ Add one more day',
  '🏖️ More beach activities',
  '🥗 Only vegetarian food',
  '💰 Cut the budget in half',
  '👨‍👩‍👧 Make it family-friendly',
  '🌙 Add nightlife options',
  '🧘 Add wellness/spa day',
  '🏨 Change hotels to luxury',
  '🎭 More cultural experiences',
]

export default function AIChatBot() {
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem('trevos_chat_sessions')
      return saved ? JSON.parse(saved) : []
    } catch { return [] }
  })
  const [currentSessionId, setCurrentSessionId] = useState(null)
  
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [applyingModify, setApplyingModify] = useState(false)
  const [lastModifyRequest, setLastModifyRequest] = useState('')
  const endRef = useRef(null)

  // Read active itinerary from localStorage (set by ItineraryPage)
  const [activeItinerary, setActiveItinerary] = useState(() => {
    try {
      const saved = localStorage.getItem('trevos_active_itinerary')
      return saved ? JSON.parse(saved) : null
    } catch { return null }
  })

  // Listen for itinerary changes from other components
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const saved = localStorage.getItem('trevos_active_itinerary')
        setActiveItinerary(saved ? JSON.parse(saved) : null)
      } catch { setActiveItinerary(null) }
    }
    const handleOpenChatbot = () => setIsOpen(true)
    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('trevos_open_chatbot', handleOpenChatbot)
    window.addEventListener('trevos_itinerary_updated', handleStorageChange)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('trevos_itinerary_updated', handleStorageChange)
      window.removeEventListener('trevos_open_chatbot', handleOpenChatbot)
    }
  }, [])

  // Auto-create a session if we open and have none selected
  useEffect(() => {
    if (isOpen && !currentSessionId && sessions.length === 0) {
      handleNewChat()
    } else if (isOpen && !currentSessionId && sessions.length > 0) {
      setCurrentSessionId(sessions[0].id)
    }
  }, [isOpen])

  // Scroll to bottom on new messages
  const activeSession = sessions.find(s => s.id === currentSessionId)
  const messages = activeSession?.messages || []
  const packagesMap = activeSession?.packagesMap || {}

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isOpen])

  // Save sessions
  useEffect(() => {
    localStorage.setItem('trevos_chat_sessions', JSON.stringify(sessions))
  }, [sessions])

  const handleNewChat = () => {
    const newSession = {
      id: generateId(),
      title: 'New Consultation',
      messages: [DEFAULT_MESSAGE],
      packagesMap: {},
      updatedAt: Date.now()
    }
    setSessions(prev => [newSession, ...prev])
    setCurrentSessionId(newSession.id)
    setInput('')
    setLastModifyRequest('')
  }

  const updateActiveSession = (updates) => {
    setSessions(prev => prev.map(s => {
      if (s.id === currentSessionId) {
        return { ...s, ...updates, updatedAt: Date.now() }
      }
      return s
    }).sort((a, b) => b.updatedAt - a.updatedAt))
  }

  const handleSend = async (e, chipText) => {
    if (e) e.preventDefault()
    const text = (chipText || input).trim()
    if (!text || loading || !currentSessionId) return

    const userMessage = { role: 'user', content: text }
    const newMessages = [...messages, userMessage]
    
    // Generate a title if it's the very first user message
    let newTitle = activeSession.title
    if (messages.length === 1) {
      newTitle = text.slice(0, 30) + (text.length > 30 ? '...' : '')
    }

    updateActiveSession({ messages: newMessages, title: newTitle })
    setInput('')
    setLoading(true)
    setLastModifyRequest(text)

    try {
      const { data } = await api.post('/api/chat', { 
        messages: newMessages,
        activeItinerary: activeItinerary || undefined
      })
      
      let nextPackagesMap = { ...packagesMap }
      if (data.packages) {
        data.packages.forEach(p => nextPackagesMap[p._id] = p)
      }

      // Check if the response contains itinerary modify marker
      let replyContent = data.reply
      const hasModifyMarker = replyContent.includes('[ITINERARY_MODIFY]')
      if (hasModifyMarker) {
        replyContent = replyContent.replace(/\[ITINERARY_MODIFY\]/g, '').trim()
      }
      
      updateActiveSession({ 
        messages: [...newMessages, { 
          role: 'assistant', 
          content: replyContent,
          showApplyButton: hasModifyMarker && !!activeItinerary
        }],
        packagesMap: nextPackagesMap 
      })
    } catch (err) {
      updateActiveSession({ 
        messages: [...newMessages, { role: 'assistant', content: 'Oops, I am having trouble connecting to the network right now.' }] 
      })
    } finally {
      setLoading(false)
    }
  }

  const handleApplyModification = async (modRequest) => {
    if (!activeItinerary || applyingModify) return
    const request = modRequest || lastModifyRequest
    if (!request) return

    setApplyingModify(true)

    try {
      const { data } = await api.post('/api/chat/modify-itinerary', {
        currentItinerary: activeItinerary,
        modificationRequest: request,
        chatHistory: messages.slice(-6)
      })

      if (data.itinerary) {
        // Update the active itinerary in localStorage
        localStorage.setItem('trevos_active_itinerary', JSON.stringify(data.itinerary))
        setActiveItinerary(data.itinerary)

        // Dispatch event so ItineraryPage can pick up the change
        window.dispatchEvent(new CustomEvent('trevos_itinerary_updated', { detail: data.itinerary }))

        // Add success message to chat
        const successMsg = {
          role: 'assistant',
          content: `✅ **Your itinerary has been updated!**\n\nI've applied the changes: *"${request}"*\n\n📍 **${data.itinerary.destination}** — ${data.itinerary.days} days\n📋 ${data.itinerary.itinerary?.length || 0} days planned\n\nYou can view the updated plan on the **AI Planner** page, or tell me if you'd like to make more changes!`,
          isModifySuccess: true
        }
        updateActiveSession({ messages: [...messages, successMsg] })
      }
    } catch (err) {
      const errorMsg = {
        role: 'assistant',
        content: '❌ Sorry, I couldn\'t apply those changes right now. Please try again or describe the modification differently.'
      }
      updateActiveSession({ messages: [...messages, errorMsg] })
    } finally {
      setApplyingModify(false)
    }
  }

  const handleDeleteSession = (e, id) => {
    e.stopPropagation()
    const updated = sessions.filter(s => s.id !== id)
    setSessions(updated)
    if (currentSessionId === id) {
      setCurrentSessionId(updated.length > 0 ? updated[0].id : null)
    }
  }

  const handleClearItinerary = () => {
    localStorage.removeItem('trevos_active_itinerary')
    setActiveItinerary(null)
    window.dispatchEvent(new CustomEvent('trevos_itinerary_updated'))
  }

  const renderMessage = (text, msg) => {
    const regex = /\[PKG:\s*([a-zA-Z0-9]+)\s*\]/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(<span key={`text-${lastIndex}`} dangerouslySetInnerHTML={{ __html: text.slice(lastIndex, match.index).replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\*(.*?)\*/g, '<i>$1</i>').replace(/\n/g, '<br/>') }} />);
      }
      
      const pkgId = match[1];
      const pkg = packagesMap[pkgId];
      
      if (pkg) {
        parts.push(
          <div key={`pkg-${pkgId}-${lastIndex}`} className="my-5 bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.08)] transition-all group max-w-sm">
            {pkg.images?.[0] ? Object.keys(pkg.images).length > 0 && <div className="h-40 w-full bg-cover bg-center" style={{ backgroundImage: `url(${pkg.images[0]})` }}></div> : <div className="h-40 w-full bg-gray-100 flex items-center justify-center text-xs text-gray-400">No Image</div>}
            <div className="p-5">
              <div className="text-[10px] text-[#c48f65] uppercase tracking-widest font-bold mb-1.5">{pkg.destination}</div>
              <div className="text-base font-bold text-gray-900 leading-tight mb-3" style={{ fontFamily: 'Georgia, serif' }}>{pkg.title}</div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                <div className="font-black text-[#351823] text-base">₹{pkg.price.toLocaleString('en-IN')}</div>
                <Link to={`/packages/${pkg._id}`} onClick={() => setIsOpen(false)} className="text-[11px] uppercase font-bold text-white px-5 py-2.5 rounded-full hover:scale-105 transition-all" style={{ background: '#351823' }}>View Details</Link>
              </div>
            </div>
          </div>
        )
      } else {
        parts.push(<span key={`pkg-err-${lastIndex}`} className="text-[#c48f65] font-bold text-xs">[Loading bespoke package details...]</span>)
      }
      lastIndex = regex.lastIndex;
    }
    
    if (lastIndex < text.length) {
      parts.push(<span key={`text-${lastIndex}`} dangerouslySetInnerHTML={{ __html: text.slice(lastIndex).replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\*(.*?)\*/g, '<i>$1</i>').replace(/\n/g, '<br/>') }} />);
    }

    return parts.length > 0 ? parts : <span dangerouslySetInnerHTML={{ __html: text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\*(.*?)\*/g, '<i>$1</i>').replace(/\n/g, '<br/>') }} />;
  }

  const hasItinerary = !!activeItinerary

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50">
          {/* Itinerary badge pulse */}
          {hasItinerary && (
            <div className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-emerald-400 border-2 border-white flex items-center justify-center z-20 animate-pulse">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="white"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/></svg>
            </div>
          )}
          <button
            data-chatbot-open
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center gap-3 pr-2 pl-2 rounded-full text-white shadow-[0_10px_40px_rgba(53,24,35,0.3)] transition-all hover:scale-105 active:scale-95 overflow-hidden"
            style={{ background: '#351823', height: '56px', width: '56px' }}
          >
            <div className="absolute inset-0 bg-[#4a2432] translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            <div className="w-10 h-10 rounded-full flex items-center justify-center relative z-10 flex-shrink-0 ml-1">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:animate-pulse">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
            </div>
          </button>
        </div>
      )}

      {/* Full UI Sidebar Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          {/* Close Backdrop Click */}
          <div className="absolute inset-0 cursor-pointer" onClick={() => setIsOpen(false)} />
          
          {/* Slide-over Main Container */}
          <div className="relative w-full md:w-[850px] max-w-[100vw] h-full bg-[#f8f7f4] flex shadow-[base] animate-in slide-in-from-right duration-500 overflow-hidden transform-origin-right">
            
            {/* 1. Sidebar (Chat History) */}
            <div className="hidden md:flex w-[260px] bg-[#351823] text-white flex-col flex-shrink-0 relative border-r border-[#4a2432]">
              
              <div className="p-6 pb-2">
                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50 mb-6">Trevos AI</div>
                <button onClick={handleNewChat} className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border border-white/20 hover:bg-white/5 transition-all outline-none">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  <span className="text-sm font-semibold tracking-wide">New Consultation</span>
                </button>
              </div>

              {/* Active Itinerary Badge in Sidebar */}
              {hasItinerary && (
                <div className="px-4 pt-3">
                  <div className="p-3 rounded-xl bg-white/10 border border-white/15 relative group">
                    <div className="flex items-center gap-2.5 mb-1">
                      <div className="w-6 h-6 rounded-lg bg-emerald-500 flex items-center justify-center flex-shrink-0">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="white"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/></svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[9px] font-black uppercase tracking-widest text-emerald-300">Active Plan</div>
                        <div className="text-xs font-semibold text-white truncate">{activeItinerary.destination}</div>
                      </div>
                      <button onClick={handleClearItinerary} className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-red-400 transition-all flex-shrink-0" title="Disconnect itinerary">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </button>
                    </div>
                    <div className="text-[10px] text-white/50">{activeItinerary.days} days · {activeItinerary.itinerary?.length || 0} days planned</div>
                  </div>
                </div>
              )}

              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {sessions.length > 0 && <div className="px-2 text-[10px] uppercase font-bold text-white/40 tracking-[0.15em] mb-3 mt-4">History</div>}
                <div className="space-y-1">
                  {sessions.map(s => {
                    const isActive = s.id === currentSessionId
                    return (
                      <div key={s.id} onClick={() => setCurrentSessionId(s.id)} className={`group relative w-full text-left px-4 py-3 rounded-lg text-sm cursor-pointer transition-all flex items-center justify-between ${isActive ? 'bg-white/10 text-white font-semibold' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}>
                        <div className="truncate pr-4 flex-1">
                          {s.title}
                        </div>
                        <button onClick={(e) => handleDeleteSession(e, s.id)} className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-red-400 transition-all flex-shrink-0">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
              
              {/* Bottom tag */}
              <div className="p-6 text-xs text-white/30 text-center font-semibold tracking-widest uppercase">
                Bespoke Planning
              </div>
            </div>

            {/* 2. Main Chat Interface */}
            <div className="flex-1 flex flex-col h-full bg-[#f8f7f4] relative">
              
              {/* Header */}
              <div className="h-16 border-b border-gray-200 bg-white/80 backdrop-blur-md flex items-center justify-between px-6 flex-shrink-0 z-10 sticky top-0">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#351823] text-white">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"></path></svg>
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-gray-900" style={{ fontFamily: 'Georgia, serif' }}>Trevos Concierge</h3>
                      <div className="text-[10px] text-[#c48f65] font-bold uppercase tracking-widest">
                        {hasItinerary ? `AI Agent · ${activeItinerary.destination} Plan Active` : 'AI Agent Online'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Mobile itinerary indicator */}
                    {hasItinerary && (
                      <div className="md:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wide">Plan</span>
                      </div>
                    )}
                    {/* Mobile new chat button */}
                    <button onClick={handleNewChat} className="md:hidden w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    {/* Close */}
                    <button onClick={() => setIsOpen(false)} className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition-all">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Itinerary Banner (shows at top of chat when plan is loaded) */}
              {hasItinerary && (
                <div className="mx-4 mt-3 p-3 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/50 flex items-center gap-3 relative overflow-hidden flex-shrink-0">
                  <div className="absolute top-0 right-0 w-32 h-32 opacity-10 pointer-events-none" style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }} />
                  <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-white flex-shrink-0 shadow-md">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
                  </div>
                  <div className="flex-1 min-w-0 relative z-10">
                    <div className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Active Itinerary</div>
                    <div className="text-sm font-bold text-gray-900 truncate">{activeItinerary.destination} · {activeItinerary.days} Days</div>
                  </div>
                  <button
                    onClick={() => { setIsOpen(false); navigate('/planner'); window.scrollTo({ top: 99999, behavior: 'smooth' }) }}
                    className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 underline underline-offset-2 flex-shrink-0 relative z-10"
                  >
                    View Plan →
                  </button>
                </div>
              )}

              {/* Chat Feed */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex flex-col gap-6 custom-scrollbar relative">
                {!activeSession && (
                  <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 px-6">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#351823" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                    <div className="text-xl font-bold font-serif mb-2" style={{ color: '#351823' }}>Your Luxury Journey Starts Here</div>
                    <div className="text-sm font-semibold max-w-sm mx-auto">Select 'New Consultation' to begin planning your bespoke travel experience.</div>
                  </div>
                )}
                
                {messages.map((m, i) => (
                  <div key={i} className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${m.role === 'user' ? 'self-end items-end' : 'self-start items-start'}`}>
                    <div className={`px-5 py-4 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-[#351823] text-white rounded-br-sm shadow-xl' : 'bg-white text-gray-800 rounded-bl-sm shadow-sm border border-gray-100'}`}>
                      {m.role === 'assistant' ? (
                        <div className="flex flex-col">{renderMessage(m.content, m)}</div>
                      ) : (
                        m.content
                      )}
                    </div>

                    {/* Apply Changes button — appears on AI messages that suggest itinerary modifications */}
                    {m.role === 'assistant' && m.showApplyButton && hasItinerary && (
                      <button
                        onClick={() => handleApplyModification()}
                        disabled={applyingModify}
                        className="mt-2.5 flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                        style={{ 
                          background: applyingModify ? '#6b5060' : 'linear-gradient(135deg, #351823, #5a2d3a)',
                          color: 'white',
                          boxShadow: '0 6px 20px rgba(53,24,35,0.3)'
                        }}
                      >
                        {applyingModify ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Applying Changes…
                          </>
                        ) : (
                          <>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/></svg>
                            Apply Changes to My Plan
                          </>
                        )}
                      </button>
                    )}

                    {/* Success badge for applied modifications */}
                    {m.role === 'assistant' && m.isModifySuccess && (
                      <div className="mt-2 flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                        Itinerary Updated
                      </div>
                    )}
                  </div>
                ))}
                
                {loading && (
                  <div className="self-start px-5 py-4 rounded-2xl bg-white rounded-bl-sm shadow-sm border border-gray-100 flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#c48f65] animate-bounce"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-[#c48f65] animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-[#c48f65] animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                  </div>
                )}

                {applyingModify && (
                  <div className="self-start px-5 py-4 rounded-2xl bg-emerald-50 border border-emerald-200 rounded-bl-sm shadow-sm flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-emerald-300 border-t-emerald-600 rounded-full animate-spin" />
                    <span className="text-sm font-semibold text-emerald-700">Modifying your itinerary…</span>
                  </div>
                )}

                <div ref={endRef} className="h-4" />
              </div>

              {/* Itinerary Quick Modify Chips - shown when itinerary is active */}
              {hasItinerary && activeSession && !loading && !applyingModify && (
                <div className="px-4 sm:px-6 pb-2 flex-shrink-0">
                  <div className="flex items-center gap-2 mb-2">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/></svg>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Quick Plan Changes</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ITINERARY_MODIFY_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleSend(null, chip)}
                        disabled={loading}
                        className="px-3 py-1.5 rounded-full text-[11px] font-semibold border border-emerald-200 bg-emerald-50/60 text-emerald-700 hover:bg-emerald-100 hover:border-emerald-300 transition-all hover:scale-[1.03] active:scale-[0.97] disabled:opacity-40"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input Footer */}
              <div className="p-4 sm:p-6 bg-white border-t border-gray-200">
                <form onSubmit={handleSend} className="relative max-w-4xl mx-auto flex items-end shadow-sm rounded-2xl border border-gray-200 bg-gray-50 focus-within:bg-white focus-within:border-[#351823]/40 transition-[background,border]">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSend(e)
                      }
                    }}
                    placeholder={hasItinerary ? `Modify your ${activeItinerary.destination} plan or ask anything…` : "Describe your perfect escape..."}
                    className="w-full bg-transparent min-h-[60px] max-h-[200px] resize-none px-5 py-4 text-base outline-none placeholder:text-gray-400 text-gray-900"
                    rows={1}
                  />
                  <div className="p-2 pb-2.5 pr-3">
                    <button disabled={!input.trim() || loading || !currentSessionId} type="submit" className="w-10 h-10 rounded-xl flex items-center justify-center text-white flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:scale-105 shadow-md" style={{ background: '#351823' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'translateX(-1px) translateY(1px)' }}>
                        <line x1="22" y1="2" x2="11" y2="13"></line>
                        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                      </svg>
                    </button>
                  </div>
                </form>
                <div className="text-center mt-3 text-[10px] text-gray-400 font-bold uppercase tracking-widest">Powered by Trevos Intelligence</div>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  )
}
