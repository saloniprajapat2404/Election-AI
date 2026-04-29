document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const landingPage = document.getElementById('landing-page');
    const dashboard = document.getElementById('dashboard');
    const startJourneyBtn = document.getElementById('start-journey-btn');
    const chatHistory = document.getElementById('chat-history');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const quickActions = document.getElementById('quick-actions');
    const sendBtn = document.getElementById('send-btn');
    
    const modeNavBtns = document.querySelectorAll('.nav-btn');
    const currentModeTitle = document.getElementById('current-mode-title');
    const currentModeDesc = document.getElementById('current-mode-desc');
    const restartBtn = document.getElementById('restart-btn');
    
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');
    const scoreText = document.getElementById('score-text');

    const authModal = document.getElementById('auth-modal');
    const closeAuthBtn = document.getElementById('close-auth-btn');
    const authForm = document.getElementById('auth-form');
    const authTitle = document.getElementById('auth-title');
    const authSubmitBtn = document.getElementById('auth-submit-btn');
    const authError = document.getElementById('auth-error');
    const helloUserText = document.getElementById('hello-user-text');
    const authSwitchLink = document.getElementById('auth-switch-link');
    const authSwitchText = document.getElementById('auth-switch-text');
    const groupEmail = document.getElementById('group-email');
    const groupConfirm = document.getElementById('group-confirm');
    const authEmail = document.getElementById('auth-email');
    const authConfirm = document.getElementById('auth-confirm');
    const logoutBtn = document.getElementById('logout-btn');

    // State initialized from localStorage
    let currentMode = localStorage.getItem('currentMode') || 'Learn';
    let conversationHistory = JSON.parse(localStorage.getItem('conversationHistory')) || [];
    let userData = JSON.parse(localStorage.getItem('userData')) || { name: null, age: null };
    let state = JSON.parse(localStorage.getItem('state')) || { modulesCompleted: 0, score: 0, totalModules: 5 };
    let hasStarted = localStorage.getItem('hasStarted') === 'true';
    let lastActions = JSON.parse(localStorage.getItem('lastActions')) || [];
    
    // Auth State
    let currentUser = localStorage.getItem('currentUser') || null;
    let usersDB = JSON.parse(localStorage.getItem('usersDB')) || {};
    let isSignupMode = true;

    function saveState() {
        localStorage.setItem('hasStarted', hasStarted);
        localStorage.setItem('currentMode', currentMode);
        localStorage.setItem('conversationHistory', JSON.stringify(conversationHistory));
        localStorage.setItem('userData', JSON.stringify(userData));
        localStorage.setItem('state', JSON.stringify(state));
        localStorage.setItem('lastActions', JSON.stringify(lastActions));
        
        if (currentUser) {
            localStorage.setItem('currentUser', currentUser);
        } else {
            localStorage.removeItem('currentUser');
        }
        
        localStorage.setItem('usersDB', JSON.stringify(usersDB));
    }

    function updateHelloText() {
        if (currentUser) {
            helloUserText.textContent = `Hello, ${currentUser}`;
            if(logoutBtn) logoutBtn.style.display = 'block';
        } else {
            helloUserText.textContent = '';
            if(logoutBtn) logoutBtn.style.display = 'none';
        }
    }
    updateHelloText();

    // Auth Logic
    function openAuthModal() {
        authModal.classList.add('active');
        authError.style.display = 'none';
        document.getElementById('auth-username').value = '';
        document.getElementById('auth-password').value = '';
    }

    closeAuthBtn.addEventListener('click', () => {
        authModal.classList.remove('active');
    });

    authSwitchLink.addEventListener('click', () => {
        isSignupMode = !isSignupMode;
        authError.style.display = 'none';
        
        if (isSignupMode) {
            authTitle.textContent = 'Sign Up';
            authSubmitBtn.textContent = 'Create Account';
            groupEmail.style.display = 'block';
            groupConfirm.style.display = 'block';
            authEmail.required = true;
            authConfirm.required = true;
            authSwitchText.childNodes[0].nodeValue = "Already have an account? ";
            authSwitchLink.textContent = "Login here";
        } else {
            authTitle.textContent = 'Login';
            authSubmitBtn.textContent = 'Login';
            groupEmail.style.display = 'none';
            groupConfirm.style.display = 'none';
            authEmail.required = false;
            authConfirm.required = false;
            authSwitchText.childNodes[0].nodeValue = "Don't have an account? ";
            authSwitchLink.textContent = "Sign Up here";
        }
    });

    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('auth-username').value.trim();
        const password = document.getElementById('auth-password').value.trim();
        const email = authEmail.value.trim();
        const confirm = authConfirm.value.trim();
        
        authError.style.color = '#ef4444'; // Reset error text color
        
        if (isSignupMode) {
            if (password !== confirm) {
                authError.textContent = 'Passwords do not match!';
                authError.style.display = 'block';
                return;
            }
            if (usersDB[username]) {
                authError.textContent = 'Username already exists!';
                authError.style.display = 'block';
                return;
            }
            usersDB[username] = { password, email };
            currentUser = username;
            userData.name = username; // auto-fill profile name
        } else {
            if (!usersDB[username] || usersDB[username].password !== password) {
                authError.textContent = 'Invalid username or password!';
                authError.style.display = 'block';
                return;
            }
            currentUser = username;
        }

        saveState();
        updateHelloText();
        authModal.classList.remove('active');
        
        // Ensure user is taken to dashboard if they are logging in from landing page
        if (!hasStarted) {
            hasStarted = true;
            saveState();
            landingPage.classList.remove('active');
            dashboard.classList.add('active');
            if (conversationHistory.length === 0) {
                initChat();
            }
        }
    });

    // Modal Elements & Logic
    const userProfileBtn = document.querySelector('.user-profile');
    const profileModal = document.getElementById('profile-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const saveProfileBtn = document.getElementById('save-profile-btn');
    const userNameInput = document.getElementById('user-name');
    const userAgeInput = document.getElementById('user-age');

    userProfileBtn.addEventListener('click', () => {
        if (!currentUser) {
            openAuthModal();
            return;
        }
        profileModal.classList.add('active');
        userNameInput.value = userData.name || currentUser || '';
        userAgeInput.value = userData.age || '';
    });

    closeModalBtn.addEventListener('click', () => {
        profileModal.classList.remove('active');
    });

    saveProfileBtn.addEventListener('click', () => {
        userData.name = userNameInput.value.trim() || null;
        const ageVal = parseInt(userAgeInput.value);
        userData.age = !isNaN(ageVal) ? ageVal : null;
        
        saveState();
        profileModal.classList.remove('active');
        addSystemMessage("User profile updated. The AI will now personalize your experience.");
    });

    const modeDescriptions = {
        'Learn': 'Step-by-step election explanation.',
        'Guided Voting': 'Personalized voting steps based on your details.',
        'Eligibility': 'Find out if you are eligible to vote.',
        'Quiz': 'Test your knowledge about elections.',
        'Simulation': 'Experience a real-world polling booth scenario.'
    };

    // Initial Load Logic
    if (hasStarted) {
        landingPage.classList.remove('active');
        dashboard.classList.add('active');
        
        // Restore UI State
        modeNavBtns.forEach(b => b.classList.remove('active'));
        const activeBtn = document.querySelector(`[data-mode="${currentMode}"]`);
        if(activeBtn) activeBtn.classList.add('active');
        
        currentModeTitle.textContent = `${currentMode} Mode`;
        currentModeDesc.textContent = modeDescriptions[currentMode] || '';
        updateProgress();

        // Restore chat
        if (conversationHistory.length > 0) {
            conversationHistory.forEach(msg => {
                appendMessage(msg.role, msg.parts[0].text);
            });
            // Restore actions
            if (lastActions && lastActions.length > 0) {
                lastActions.forEach(action => addQuickAction(action));
            }
        } else {
            initChat();
        }
    } else {
        if (localStorage.getItem('justLoggedOut') === 'true') {
            localStorage.removeItem('justLoggedOut');
            // We removed auto-opening modal here so user lands gracefully.
        }
    }

    // Navigation
    startJourneyBtn.addEventListener('click', () => {
        hasStarted = true;
        saveState();
        landingPage.classList.remove('active');
        dashboard.classList.add('active');
        if (conversationHistory.length === 0) {
            initChat();
        }
    });

    modeNavBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const mode = e.currentTarget.getAttribute('data-mode');
            switchMode(mode);
        });
    });

    restartBtn.addEventListener('click', () => {
        conversationHistory = [];
        lastActions = [];
        state.modulesCompleted = 0;
        state.score = 0;
        saveState();
        
        updateProgress();
        chatHistory.innerHTML = '';
        quickActions.innerHTML = '';
        switchMode('Learn');
    });

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            currentUser = null;
            hasStarted = false;
            conversationHistory = [];
            lastActions = [];
            userData = { name: null, age: null };
            state.modulesCompleted = 0;
            state.score = 0;
            saveState();
            
            localStorage.setItem('justLoggedOut', 'true');
            // Reload page to reset everything cleanly and return to landing
            window.location.reload();
        });
    }

    function switchMode(mode) {
        currentMode = mode;
        saveState();
        
        // Update UI
        modeNavBtns.forEach(b => b.classList.remove('active'));
        document.querySelector(`[data-mode="${mode}"]`).classList.add('active');
        currentModeTitle.textContent = `${mode} Mode`;
        currentModeDesc.textContent = modeDescriptions[mode];

        // Reset history for new mode
        conversationHistory = [];
        lastActions = [];
        saveState();
        
        chatHistory.innerHTML = '';
        quickActions.innerHTML = '';
        
        addSystemMessage(`Switched to <strong>${mode} Mode</strong>.`);
        initChat();
    }

    // Speech Recognition
    const micBtn = document.getElementById('mic-btn');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'hi-IN'; // Supports Hindi and English mix

        recognition.onstart = function() {
            micBtn.classList.add('recording');
            micBtn.innerHTML = '<i class="ph-fill ph-microphone"></i>';
            chatInput.placeholder = "Listening...";
        };

        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            chatInput.value = transcript;
        };

        recognition.onerror = function(event) {
            console.error('Speech recognition error', event.error);
            resetMicBtn();
        };

        recognition.onend = function() {
            resetMicBtn();
        };

        function resetMicBtn() {
            micBtn.classList.remove('recording');
            micBtn.innerHTML = '<i class="ph ph-microphone"></i>';
            chatInput.placeholder = "Type or speak your message...";
        }

        micBtn.addEventListener('click', () => {
            if (!currentUser) {
                openAuthModal();
                return;
            }
            if (micBtn.classList.contains('recording')) {
                recognition.stop();
            } else {
                recognition.start();
            }
        });
    } else {
        if(micBtn) micBtn.style.display = 'none';
    }

    // Chat Logic
    function initChat() {
        const initialPrompt = `Hello! We are now in ${currentMode} mode. Please introduce the module and ask me the first question or give me the first piece of information.`;
        sendMessageToAI(initialPrompt, true);
    }

    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!currentUser) {
            openAuthModal();
            return;
        }

        const msg = chatInput.value.trim();
        if(!msg) return;
        
        appendMessage('user', msg);
        chatInput.value = '';
        
        lastActions = [];
        saveState();
        quickActions.innerHTML = ''; // Clear actions on submit
        
        sendMessageToAI(msg, false);
    });

    function addQuickAction(actionText) {
        const btn = document.createElement('button');
        btn.className = 'action-chip';
        btn.textContent = actionText;
        btn.addEventListener('click', () => {
            if (!currentUser) {
                openAuthModal();
                return;
            }
            appendMessage('user', actionText);
            
            lastActions = [];
            saveState();
            quickActions.innerHTML = '';
            
            sendMessageToAI(actionText, false);
        });
        quickActions.appendChild(btn);
    }

    function appendMessage(sender, text, isSystem = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.innerHTML = sender === 'user' ? '<i class="ph ph-user"></i>' : '<i class="ph-fill ph-robot"></i>';

        const bubble = document.createElement('div');
        bubble.className = 'msg-bubble';
        bubble.innerHTML = text; // allow html

        msgDiv.appendChild(avatar);
        msgDiv.appendChild(bubble);
        
        chatHistory.appendChild(msgDiv);
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    function addSystemMessage(text) {
        const msgDiv = document.createElement('div');
        msgDiv.style.textAlign = 'center';
        msgDiv.style.color = 'var(--text-muted)';
        msgDiv.style.fontSize = '0.875rem';
        msgDiv.style.margin = '1rem 0';
        msgDiv.innerHTML = text;
        chatHistory.appendChild(msgDiv);
    }

    function showTypingIndicator() {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message model typing`;
        msgDiv.id = 'typing-indicator';
        
        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.innerHTML = '<i class="ph-fill ph-robot"></i>';

        const bubble = document.createElement('div');
        bubble.className = 'msg-bubble typing-indicator';
        bubble.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';

        msgDiv.appendChild(avatar);
        msgDiv.appendChild(bubble);
        
        chatHistory.appendChild(msgDiv);
        chatHistory.scrollTop = chatHistory.scrollHeight;
        sendBtn.disabled = true;
    }

    function removeTypingIndicator() {
        const el = document.getElementById('typing-indicator');
        if(el) el.remove();
        sendBtn.disabled = false;
    }

    async function sendMessageToAI(message, isHidden) {
        if(!isHidden) showTypingIndicator();
        
        try {
            const response = await fetch('https://election-ai-h4ou.onrender.com/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: message,
                    history: conversationHistory,
                    mode: currentMode,
                    userData: userData
                })
            });

            if(!isHidden) removeTypingIndicator();

            let data = null;
            let errorMsg = 'Network error';
            try {
                if (!response.ok) {
                    try {
                        const errData = await response.json();
                        if (errData && errData.error) errorMsg = errData.error;
                    } catch (e) {}
                    throw new Error(errorMsg);
                }
                data = await response.json();
            } catch (e) {
                throw new Error('Invalid or empty response from server. Please try again later.');
            }

            if (!data || !data.reply) {
                throw new Error('Server did not return a valid reply.');
            }

            // Append both user and model to history state ONLY on success to preserve alternating sequence
            conversationHistory.push({ role: 'user', parts: [{ text: message }] });
            conversationHistory.push({ role: 'model', parts: [{ text: data.reply }] });

            // Show in UI
            appendMessage('model', data.reply);

            // Add actions
            lastActions = [];
            if(data.suggestedActions && Array.isArray(data.suggestedActions)) {
                lastActions = data.suggestedActions;
                data.suggestedActions.forEach(action => addQuickAction(action));
            }

            // Pseudo progress tracking using AI flags
            trackProgress(data);
            
            // Save state after fully processing response
            saveState();

        } catch (error) {
            console.error(error);
            if(!isHidden) removeTypingIndicator();
            appendMessage('model', `<span style="color: #fca5a5;">${error.message || 'I am currently experiencing connection issues. Please try again later.'}</span>`);
        }
    }

    function trackProgress(data) {
        let changed = false;

        // Use flags returned from AI to safely update progress
        if (data.scoreChange && typeof data.scoreChange === 'number') {
            state.score += data.scoreChange;
            changed = true;
        }

        if (data.moduleCompleted === true) {
            state.modulesCompleted = Math.min(state.modulesCompleted + 1, state.totalModules);
            changed = true;
        }

        if (changed) {
            updateProgress();
            saveState();
        }
    }

    function updateProgress() {
        const percent = (state.modulesCompleted / state.totalModules) * 100;
        progressFill.style.width = `${percent}%`;
        progressText.textContent = `${Math.round(percent)}% Completed`;
        scoreText.textContent = `Score: ${state.score}`;
    }
});
