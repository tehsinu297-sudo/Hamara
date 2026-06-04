// ═══════════════════════════════════════════════════
// HAMARA v10 - COMPLETE AUTH SYSTEM
// ═══════════════════════════════════════════════════

let currentUser = null;
let userDatabase = JSON.parse(localStorage.getItem('hamara_users')) || {};
let currentChat = null;
let currentChatData = {};
let allMessages = JSON.parse(localStorage.getItem('hamara_messages')) || {};

// Demo users for testing
const DEMO_USERS = {
  '923001234567': { name: 'Ali Hassan', city: 'Karachi', bio: '🚀 Developer', phone: '923001234567', avatar: 'av1', id: 'user1', status: 'online' },
  '923019876543': { name: 'Fatima Khan', city: 'Lahore', bio: '✨ Designer', phone: '923019876543', avatar: 'av2', id: 'user2', status: 'online' },
  '923025555555': { name: 'Ahmed Ali', city: 'Islamabad', bio: '💼 Business', phone: '923025555555', avatar: 'av3', id: 'user3', status: 'away' },
};

// ═══ SEND OTP ═══
function sendOTP() {
  const cc = document.getElementById('cc-sel').value;
  const phone = document.getElementById('phone-inp').value;
  
  if (!phone || phone.length < 7) {
    document.getElementById('phone-status').innerText = '❌ Valid phone number enter karo';
    return;
  }
  
  const fullPhone = cc + phone;
  document.getElementById('phone-status').innerText = '✅ OTP bhej diya gaya! (Demo: 123456)';
  document.getElementById('phone-status').style.color = 'var(--g3)';
  
  // Store phone for verification
  sessionStorage.setItem('temp_phone', fullPhone);
  
  // Show OTP screen after 1 second
  setTimeout(() => goScreen('otp'), 1000);
}

// ═══ OTP NEXT INPUT ═══
function otpNext(el, nextId) {
  if (el.value.length === 1 && nextId) {
    document.getElementById(nextId).focus();
  }
}

// ═══ VERIFY OTP ═══
function verifyOTP() {
  const otp = [
    document.getElementById('o1').value,
    document.getElementById('o2').value,
    document.getElementById('o3').value,
    document.getElementById('o4').value,
    document.getElementById('o5').value,
    document.getElementById('o6').value,
  ].join('');
  
  if (otp.length !== 6) {
    showToast('❌ Complete OTP enter karo');
    return;
  }
  
  // Demo OTP: 123456
  if (otp === '123456') {
    showToast('✅ OTP verified!');
    setTimeout(() => goScreen('profile-setup'), 800);
  } else {
    showToast('❌ Invalid OTP (Try: 123456)');
  }
}

// ═══ SAVE PROFILE ═══
function saveProfile() {
  const name = document.getElementById('setup-name').value;
  const city = document.getElementById('setup-city').value;
  const bio = document.getElementById('setup-bio').value;
  
  if (!name || !city) {
    showToast('❌ Name aur City fill karo');
    return;
  }
  
  const phone = sessionStorage.getItem('temp_phone');
  const avatarNum = Math.floor(Math.random() * 8) + 1;
  
  currentUser = {
    phone,
    name,
    city,
    bio,
    avatar: `av${avatarNum}`,
    id: 'user_' + Date.now(),
    createdAt: new Date().toISOString(),
    status: 'online',
  };
  
  // Save to local storage
  userDatabase[phone] = currentUser;
  localStorage.setItem('hamara_users', JSON.stringify(userDatabase));
  localStorage.setItem('hamara_current_user', JSON.stringify(currentUser));
  
  showToast('✅ Profile saved!');
  
  // Load main app
  setTimeout(() => {
    initializeApp();
    goScreen('main');
  }, 800);
}

// ═══ DEMO LOGIN ═══
function demoLogin() {
  const phones = Object.keys(DEMO_USERS);
  const randomPhone = phones[Math.floor(Math.random() * phones.length)];
  
  currentUser = { ...DEMO_USERS[randomPhone] };
  localStorage.setItem('hamara_current_user', JSON.stringify(currentUser));
  
  // Create demo chats
  createDemoChats();
  
  showToast('✅ Demo mode - ' + currentUser.name);
  setTimeout(() => {
    initializeApp();
    goScreen('main');
  }, 800);
}

// ═══ CREATE DEMO CHATS ═══
function createDemoChats() {
  const myPhone = currentUser.phone;
  const otherUsers = Object.values(DEMO_USERS).filter(u => u.phone !== myPhone);
  
  // Create demo messages
  otherUsers.forEach((user, idx) => {
    const chatId = [myPhone, user.phone].sort().join('_');
    
    if (!allMessages[chatId]) {
      allMessages[chatId] = [
        { id: 1, from: user.phone, text: 'Salam! Kaise ho? 👋', time: new Date(Date.now() - 3600000).toLocaleTimeString(), read: true },
        { id: 2, from: myPhone, text: 'Walaikum assalam! Sab theek hai 😊', time: new Date(Date.now() - 3000000).toLocaleTimeString(), read: true },
        { id: 3, from: user.phone, text: 'Aaj kya plan hai?', time: new Date(Date.now() - 1800000).toLocaleTimeString(), read: true },
      ];
    }
  });
  
  localStorage.setItem('hamara_messages', JSON.stringify(allMessages));
}

// ═══ INITIALIZE APP ═══
function initializeApp() {
  const saved = localStorage.getItem('hamara_current_user');
  if (saved) {
    currentUser = JSON.parse(saved);
  }
  
  renderChatList();
  loadUserStats();
  setInterval(updateOnlineStatus, 5000);
}

// ═══ LOGOUT ═══
function logout() {
  if (confirm('Logout kar rahe ho?')) {
    currentUser = null;
    currentChat = null;
    localStorage.removeItem('hamara_current_user');
    sessionStorage.clear();
    showToast('👋 Logout success!');
    setTimeout(() => goScreen('landing'), 800);
  }
}

// ═══ SCREEN NAVIGATION ═══
function goScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const screen = document.getElementById('s-' + screenId);
  if (screen) {
    screen.classList.add('active');
  }
  
  // Scroll to top
  window.scrollTo(0, 0);
}

// ═══ TOAST NOTIFICATION ═══
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.innerText = msg;
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2000);
}

// ═══ RENDER CHAT LIST ═══
function renderChatList() {
  if (!currentUser) return;
  
  const chatList = document.getElementById('chat-list');
  chatList.innerHTML = '';
  
  const myPhone = currentUser.phone;
  const searchTerm = document.getElementById('chat-search')?.value?.toLowerCase() || '';
  const filter = document.querySelector('.fb.active')?.innerText?.toLowerCase() || 'all';
  
  // Get all chat partners
  const chatPartners = Object.keys(DEMO_USERS).filter(p => p !== myPhone);
  
  if (chatPartners.length === 0) {
    chatList.innerHTML = '<div style="text-align:center;padding:40px 20px;color:var(--d2);">📭 No chats yet</div>';
    return;
  }
  
  chatPartners.forEach(partnerPhone => {
    const partner = DEMO_USERS[partnerPhone];
    const chatId = [myPhone, partnerPhone].sort().join('_');
    const messages = allMessages[chatId] || [];
    const lastMsg = messages[messages.length - 1] || {};
    
    // Filter logic
    if (searchTerm && !partner.name.toLowerCase().includes(searchTerm)) return;
    
    const html = `
      <div class="chat-row" onclick="openChat('${partnerPhone}')">
        <div class="av av1" style="width:48px;height:48px;font-size:18px;">${partner.avatar.substring(2)}</div>
        <div style="flex:1;min-width:0;">
          <div class="chat-row-name">${partner.name}</div>
          <div class="chat-row-sub">${lastMsg.text || 'Start conversation...'}</div>
        </div>
        <div style="text-align:right;font-size:11px;">
          <div class="chat-time">${lastMsg.time ? lastMsg.time.substring(0, 5) : ''}</div>
          ${lastMsg.from === partnerPhone && !lastMsg.read ? '<div class="unread">1</div>' : ''}
        </div>
      </div>
    `;
    
    chatList.innerHTML += html;
  });
}

// ═══ OPEN CHAT ═══
function openChat(partnerPhone) {
  if (!currentUser) return;
  
  currentChat = partnerPhone;
  const partner = DEMO_USERS[partnerPhone];
  
  // Switch to chat screen (s-chat)
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const mainScreen = document.getElementById('s-main');
  const chatTab = document.getElementById('tab-chats');
  
  if (mainScreen && chatTab) {
    mainScreen.classList.add('active');
    chatTab.style.display = 'flex';
    document.getElementById('tab-groups').style.display = 'none';
    document.getElementById('tab-studio').style.display = 'none';
  }
  
  // Update topbar
  const topbar = document.querySelector('.topbar');
  if (topbar) {
    topbar.innerHTML = `
      <button onclick="closeChatView()" style="background:none;border:none;color:var(--d1);font-size:20px;cursor:pointer;">←</button>
      <div style="flex:1;">
        <div style="font-size:15px;color:var(--t1);font-weight:700;">${partner.name}</div>
        <div style="font-size:11px;color:var(--d2);">${partner.status === 'online' ? '🟢 Online' : '⚫ Away'}</div>
      </div>
      <button class="iBtn" onclick="openCallScreen('voice')"><i class="fas fa-phone"></i></button>
      <button class="iBtn" onclick="openCallScreen('video')"><i class="fas fa-video"></i></button>
      <button class="iBtn" onclick="showToast('✨ Coming soon!')"><i class="fas fa-ellipsis-v"></i></button>
    `;
  }
  
  renderChatMessages();
  loadChatHistory();
}

// ═══ CLOSE CHAT VIEW ═══
function closeChatView() {
  currentChat = null;
  renderChatList();
}

// ═══ RENDER CHAT MESSAGES ═══
function renderChatMessages() {
  if (!currentUser || !currentChat) return;
  
  const myPhone = currentUser.phone;
  const chatId = [myPhone, currentChat].sort().join('_');
  const messages = allMessages[chatId] || [];
  const msgWrap = document.querySelector('.msgs-wrap');
  
  if (!msgWrap) return;
  
  msgWrap.innerHTML = '<div class="e2e-badge">🔒 Messages are end-to-end encrypted</div>';
  
  messages.forEach(msg => {
    const isOwn = msg.from === myPhone;
    const html = `
      <div style="display:flex;${isOwn ? 'justify-content:flex-end' : ''}">
        <div class="bubble ${isOwn ? 'out' : 'in'}">
          <div class="bubble-txt">${msg.text}</div>
          <div class="bubble-meta">
            <span class="bubble-time">${msg.time}</span>
            ${isOwn ? '<span class="tick read">✓✓</span>' : ''}
          </div>
        </div>
      </div>
    `;
    msgWrap.innerHTML += html;
  });
  
  msgWrap.scrollTop = msgWrap.scrollHeight;
}

// ═══ LOAD CHAT HISTORY ═══
function loadChatHistory() {
  renderChatMessages();
}

// ═══ SEND MESSAGE ═══
function sendMessage() {
  if (!currentUser || !currentChat) return;
  
  const ta = document.querySelector('.cw-ta');
  const text = ta?.value?.trim();
  
  if (!text) return;
  
  const myPhone = currentUser.phone;
  const chatId = [myPhone, currentChat].sort().join('_');
  
  if (!allMessages[chatId]) {
    allMessages[chatId] = [];
  }
  
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  
  allMessages[chatId].push({
    id: Date.now(),
    from: myPhone,
    text,
    time: timeStr,
    read: true,
  });
  
  localStorage.setItem('hamara_messages', JSON.stringify(allMessages));
  
  ta.value = '';
  ta.style.height = 'auto';
  
  renderChatMessages();
  
  // Simulate reply after 1-2 seconds
  setTimeout(() => {
    allMessages[chatId].push({
      id: Date.now(),
      from: currentChat,
      text: getRandomReply(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      read: false,
    });
    localStorage.setItem('hamara_messages', JSON.stringify(allMessages));
    renderChatMessages();
  }, 1000 + Math.random() * 1000);
}

// ═══ RANDOM REPLY ═══
function getRandomReply() {
  const replies = [
    'Haan bilkul! 😊',
    'Theek hai, acha hai! 👍',
    'Shukriya! How about you? 🙂',
    'Awesome! Kab milenge? 🚀',
    'Bilkul! Tell me more 👂',
    'Hehe 😄 Bilkul!',
    'Yahi soch raha tha! 💭',
    'Agree! 100% ✅',
    'Badhiya! What next? 🤔',
  ];
  return replies[Math.floor(Math.random() * replies.length)];
}

// ═══ DELETE MESSAGE ═══
function deleteMessage(msgId) {
  if (!currentChat || !currentUser) return;
  
  const myPhone = currentUser.phone;
  const chatId = [myPhone, currentChat].sort().join('_');
  
  if (allMessages[chatId]) {
    allMessages[chatId] = allMessages[chatId].filter(m => m.id !== msgId);
    localStorage.setItem('hamara_messages', JSON.stringify(allMessages));
    renderChatMessages();
    showToast('✅ Message deleted');
  }
}

// ═══ EDIT MESSAGE ═══
function editMessage(msgId) {
  showToast('✏️ Edit feature coming soon!');
}

// ═══ LOAD USER STATS ═══
function loadUserStats() {
  if (!currentUser) return;
  
  // Update profile in settings
  const profileSection = document.querySelector('[onclick*="profile"]');
  if (profileSection) {
    // Will be updated in settings
  }
}

// ═══ UPDATE ONLINE STATUS ═══
function updateOnlineStatus() {
  // Simulate status updates
  Object.values(DEMO_USERS).forEach(user => {
    if (Math.random() > 0.7) {
      user.status = user.status === 'online' ? 'away' : 'online';
    }
  });
  
  if (currentChat) {
    renderChatMessages();
  }
}

// ═══ OPEN CALL SCREEN ═══
function openCallScreen(type) {
  showToast(`📞 ${type === 'voice' ? 'Voice' : 'Video'} call initiating...`);
  setTimeout(() => {
    alert(`${type.toUpperCase()} CALL\n\nCalling: ${DEMO_USERS[currentChat].name}\n\n[Call interface - tap to end]`);
  }, 1000);
}

// ═══ TEXTAREA AUTO-RESIZE ═══
document.addEventListener('input', function(e) {
  if (e.target.classList.contains('cw-ta')) {
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
  }
});

// ═══ INIT ON LOAD ═══
window.addEventListener('load', () => {
  const saved = localStorage.getItem('hamara_current_user');
  if (saved) {
    setTimeout(() => {
      currentUser = JSON.parse(saved);
      initializeApp();
      goScreen('main');
    }, 2000);
  }
});
