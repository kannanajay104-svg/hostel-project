// Hostel Complaint Management System - Complete JavaScript
class HostelComplaintSystem {
    constructor() {
        this.currentUser = null;
        this.users = JSON.parse(localStorage.getItem('hostelUsers')) || this.createDefaultUsers();
        this.complaints = JSON.parse(localStorage.getItem('hostelComplaints')) || this.createDefaultComplaints();
        this.uploadedImages = [];
        this.init();
    }

    // Create default users (including demo accounts)
    createDefaultUsers() {
        const defaultUsers = {
            // Demo accounts
            'student': {
                id: 'STU001',
                username: 'student',
                password: 'student123',
                name: 'Raj Kumar',
                email: 'raj.kumar@hostel.edu',
                phone: '9876543210',
                role: 'student',
                hostelBlock: 'A',
                roomNumber: '101',
                registeredDate: '2024-01-01'
            },
            'warden': {
                id: 'WRD001',
                username: 'warden',
                password: 'warden123',
                name: 'Mr. Senthil Kumar',
                email: 'warden@hostel.edu',
                phone: '9876543211',
                role: 'warden',
                designation: 'Chief Warden',
                registeredDate: '2024-01-01'
            },
            'admin': {
                id: 'ADM001',
                username: 'admin',
                password: 'admin123',
                name: 'Mrs. Lakshmi Iyer',
                email: 'admin@hostel.edu',
                phone: '9876543212',
                role: 'admin',
                designation: 'Hostel Administrator',
                registeredDate: '2024-01-01'
            }
        };
        
        localStorage.setItem('hostelUsers', JSON.stringify(defaultUsers));
        return defaultUsers;
    }

    // Create default complaints for demo
    createDefaultComplaints() {
        const defaultComplaints = [
            {
                id: 'COMP001',
                studentId: 'student',
                studentName: 'Raj Kumar',
                title: 'Leaking Tap in Bathroom',
                type: 'plumbing',
                description: 'The tap in bathroom has been leaking continuously for 2 days.',
                room: '101',
                block: 'A',
                status: 'pending',
                escalation: 1,
                date: '2024-01-15',
                time: '10:30 AM',
                assignedTo: 'warden',
                priority: 'high',
                images: [],
                timeline: [
                    { date: '2024-01-15 10:30', action: 'Complaint submitted', by: 'Raj Kumar' },
                    { date: '2024-01-15 11:00', action: 'Assigned to warden', by: 'System' }
                ]
            }
        ];
        
        localStorage.setItem('hostelComplaints', JSON.stringify(defaultComplaints));
        return defaultComplaints;
    }

    // Initialize the application
    init() {
        this.setupEventListeners();
        this.checkRememberedUser();
        this.setupFileUpload();
        
        // Check if user is already logged in
        const savedUser = sessionStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showPage('dashboard');
            this.updateDashboard();
        }
    }

    // Setup all event listeners
    setupEventListeners() {
        // Welcome page buttons
        document.getElementById('showSignupBtn')?.addEventListener('click', () => this.showPage('signup'));
        document.getElementById('showLoginBtn')?.addEventListener('click', () => this.showPage('login'));
        
        // Demo login buttons
        document.querySelectorAll('.demo-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const user = e.currentTarget.dataset.user;
                const pass = e.currentTarget.dataset.pass;
                this.fillDemoCredentials(user, pass);
                this.showPage('login');
            });
        });

        // Back buttons
        document.getElementById('backFromSignup')?.addEventListener('click', () => this.showPage('welcome'));
        document.getElementById('backFromLogin')?.addEventListener('click', () => this.showPage('welcome'));
        
        // Navigation between auth pages
        document.getElementById('goToLoginFromSignup')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('login');
        });
        
        document.getElementById('goToSignupFromLogin')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('signup');
        });

        // Sign up form
        document.getElementById('signupForm')?.addEventListener('submit', (e) => this.handleSignup(e));
        
        // Login form
        document.getElementById('loginForm')?.addEventListener('submit', (e) => this.handleLogin(e));
        
        // Login tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchLoginTab(e));
        });

        // Toggle password visibility
        document.querySelectorAll('.toggle-password').forEach(btn => {
            btn.addEventListener('click', (e) => this.togglePassword(e));
        });

        // Dashboard navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.navigateDashboard(e));
        });

        // Logout
        document.getElementById('logoutBtn')?.addEventListener('click', () => this.logout());

        // Complaint form
        document.getElementById('complaintForm')?.addEventListener('submit', (e) => this.submitComplaint(e));

        // Search complaint
        document.getElementById('searchBtn')?.addEventListener('click', () => this.searchComplaint());
        document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchComplaint();
        });

        // Status filter
        document.getElementById('statusFilter')?.addEventListener('change', () => this.loadComplaintsTable());

        // Quick actions
        document.querySelectorAll('.action-btn[data-page]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                this.navigateToPage(page);
            });
        });

        // View all button
        document.querySelector('.view-all')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.navigateToPage('complaints');
        });

        // Escalate all button
        document.getElementById('escalateAllBtn')?.addEventListener('click', () => this.escalateAllComplaints());

        // Modal close
        document.querySelector('.modal-close')?.addEventListener('click', () => this.closeModal());
        
        // Modal overlay click
        document.getElementById('complaintModal')?.addEventListener('click', (e) => {
            if (e.target === document.getElementById('complaintModal')) {
                this.closeModal();
            }
        });
    }

    // Setup file upload functionality
    setupFileUpload() {
        const uploadArea = document.getElementById('uploadArea');
        const photoInput = document.getElementById('photoInput');
        
        if (uploadArea && photoInput) {
            uploadArea.addEventListener('click', () => photoInput.click());
            
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '#3b82f6';
                uploadArea.style.backgroundColor = '#f0f9ff';
            });
            
            uploadArea.addEventListener('dragleave', () => {
                uploadArea.style.borderColor = '#e2e8f0';
                uploadArea.style.backgroundColor = 'white';
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '#e2e8f0';
                uploadArea.style.backgroundColor = 'white';
                
                if (e.dataTransfer.files.length) {
                    photoInput.files = e.dataTransfer.files;
                    this.handleImageUpload();
                }
            });
            
            photoInput.addEventListener('change', () => this.handleImageUpload());
        }
    }

    // Show specific page
    showPage(page) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        
        // Show selected page
        document.getElementById(page + 'Page').classList.add('active');
        
        // Update current page
        this.currentPage = page;
        
        // Scroll to top
        window.scrollTo(0, 0);
        
        // If going to dashboard, update it
        if (page === 'dashboard') {
            this.updateDashboard();
        }
    }

    // Fill demo credentials
    fillDemoCredentials(username, password) {
        document.getElementById('loginUsername').value = username;
        document.getElementById('loginPassword').value = password;
        
        // Set correct tab
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.role === username) {
                btn.classList.add('active');
            }
        });
    }

    // Switch login tabs
    switchLoginTab(event) {
        const tab = event.currentTarget;
        const role = tab.dataset.role;
        
        // Update active tab
        document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Show/hide student fields
        const studentFields = document.getElementById('studentLoginFields');
        if (studentFields) {
            studentFields.style.display = role === 'student' ? 'block' : 'none';
        }
    }

    // Toggle password visibility
    togglePassword(event) {
        const button = event.currentTarget;
        const targetId = button.dataset.target || 'loginPassword';
        const passwordInput = document.getElementById(targetId);
        const icon = button.querySelector('i');
        
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            passwordInput.type = 'password';
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    }

    // Handle sign up
    handleSignup(event) {
        event.preventDefault();
        
        // Get form values
        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const studentId = document.getElementById('studentId').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const hostelBlock = document.getElementById('hostelBlock').value;
        const roomNumber = document.getElementById('roomNumber').value.trim();
        
        // Validation
        if (!fullName || !email || !studentId || !phone || !username || !password || !confirmPassword || !hostelBlock || !roomNumber) {
            this.showToast('Please fill all required fields', 'error');
            return;
        }
        
        if (password.length < 6) {
            this.showToast('Password must be at least 6 characters', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            this.showToast('Passwords do not match', 'error');
            return;
        }
        
        // Check if username already exists
        if (this.users[username]) {
            this.showToast('Username already exists. Please choose another.', 'error');
            return;
        }
        
        // Check if student ID already exists
        const existingUser = Object.values(this.users).find(user => 
            user.studentId === studentId || user.email === email
        );
        
        if (existingUser) {
            this.showToast('Student ID or Email already registered', 'error');
            return;
        }
        
        // Create new user
        const newUser = {
            id: 'STU' + String(Object.keys(this.users).length + 1).padStart(3, '0'),
            username: username,
            password: password,
            name: fullName,
            email: email,
            phone: phone,
            studentId: studentId,
            role: 'student',
            hostelBlock: hostelBlock,
            roomNumber: roomNumber,
            registeredDate: new Date().toISOString().split('T')[0]
        };
        
        // Save user
        this.users[username] = newUser;
        localStorage.setItem('hostelUsers', JSON.stringify(this.users));
        
        // Set as current user
        this.currentUser = newUser;
        sessionStorage.setItem('currentUser', JSON.stringify(newUser));
        
        this.showToast('Account created successfully! Welcome to Hostel Complaint System', 'success');
        
        // Redirect to dashboard after delay
        setTimeout(() => {
            this.showPage('dashboard');
            this.updateDashboard();
        }, 1500);
    }

    // Handle login
    handleLogin(event) {
        event.preventDefault();
        
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        const role = document.querySelector('.tab-btn.active')?.dataset.role || 'student';
        const rememberMe = document.getElementById('rememberMe')?.checked;
        
        // Validation
        if (!username || !password) {
            this.showToast('Please enter username and password', 'error');
            return;
        }
        
        // Find user
        const user = this.users[username];
        
        if (!user) {
            this.showToast('Invalid username or password', 'error');
            return;
        }
        
        // Check password
        if (user.password !== password) {
            this.showToast('Invalid username or password', 'error');
            return;
        }
        
        // Check role
        if (user.role !== role) {
            this.showToast(`Please login as ${user.role}`, 'error');
            return;
        }
        
        // Update current user
        this.currentUser = user;
        
        // Save to session storage
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        
        // Remember user if checked
        if (rememberMe) {
            localStorage.setItem('rememberedUser', JSON.stringify({ username: username }));
        } else {
            localStorage.removeItem('rememberedUser');
        }
        
        this.showToast(`Welcome back, ${user.name}!`, 'success');
        
        // Redirect to dashboard
        setTimeout(() => {
            this.showPage('dashboard');
            this.updateDashboard();
        }, 1000);
    }

    // Check for remembered user
    checkRememberedUser() {
        const remembered = localStorage.getItem('rememberedUser');
        if (remembered) {
            const { username } = JSON.parse(remembered);
            const user = this.users[username];
            if (user) {
                this.currentUser = user;
                sessionStorage.setItem('currentUser', JSON.stringify(user));
                this.showPage('dashboard');
                this.updateDashboard();
            }
        }
    }

    // Update dashboard
    updateDashboard() {
        if (!this.currentUser) return;
        
        // Update user info
        this.updateUserInfo();
        
        // Update stats
        this.updateStats();
        
        // Load recent complaints
        this.loadRecentComplaints();
        
        // Load complaints table if on complaints page
        if (this.currentPage === 'complaints' || document.getElementById('complaintsContent')?.classList.contains('active')) {
            this.loadComplaintsTable();
        }
        
        // Update profile if on profile page
        if (document.getElementById('profileContent')?.classList.contains('active')) {
            this.updateProfile();
        }
    }

    // Update user information display
    updateUserInfo() {
        if (!this.currentUser) return;
        
        document.getElementById('userName').textContent = this.currentUser.name;
        document.getElementById('userRole').textContent = this.currentUser.role.charAt(0).toUpperCase() + this.currentUser.role.slice(1);
        document.getElementById('welcomeName').textContent = this.currentUser.name;
        document.getElementById('userAvatar').innerHTML = `<i class="fas fa-user"></i>`;
        
        // Set user details
        let userDetails = '';
        if (this.currentUser.role === 'student') {
            userDetails = `Room ${this.currentUser.roomNumber}, Block ${this.currentUser.hostelBlock}`;
        } else {
            userDetails = this.currentUser.designation || this.currentUser.role;
        }
        document.getElementById('userDetails').textContent = userDetails;
    }

    // Update statistics
    updateStats() {
        if (!this.currentUser) return;
        
        let userComplaints = [];
        
        if (this.currentUser.role === 'student') {
            userComplaints = this.complaints.filter(c => c.studentId === this.currentUser.username);
        } else if (this.currentUser.role === 'warden') {
            userComplaints = this.complaints.filter(c => c.assignedTo === 'warden');
        } else if (this.currentUser.role === 'admin') {
            userComplaints = this.complaints;
        }
        
        const total = userComplaints.length;
        const pending = userComplaints.filter(c => c.status === 'pending').length;
        const progress = userComplaints.filter(c => c.status === 'in-progress').length;
        const resolved = userComplaints.filter(c => c.status === 'resolved').length;
        
        document.getElementById('totalComplaints').textContent = total;
        document.getElementById('pendingComplaints').textContent = pending;
        document.getElementById('progressComplaints').textContent = progress;
        document.getElementById('resolvedComplaints').textContent = resolved;
    }

    // Load recent complaints
    loadRecentComplaints() {
        if (!this.currentUser) return;
        
        let userComplaints = [];
        
        if (this.currentUser.role === 'student') {
            userComplaints = this.complaints.filter(c => c.studentId === this.currentUser.username);
        } else if (this.currentUser.role === 'warden') {
            userComplaints = this.complaints.filter(c => c.assignedTo === 'warden');
        } else if (this.currentUser.role === 'admin') {
            userComplaints = this.complaints;
        }
        
        // Get 3 most recent complaints
        const recent = userComplaints
            .sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time))
            .slice(0, 3);
        
        const container = document.getElementById('recentComplaintsList');
        if (!container) return;
        
        if (recent.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h3>No Complaints Yet</h3>
                    <p>${this.currentUser.role === 'student' ? 'Submit your first complaint' : 'No complaints assigned'}</p>
                </div>
            `;
        } else {
            container.innerHTML = recent.map(complaint => `
                <div class="complaint-item" onclick="hostelSystem.showComplaintDetails('${complaint.id}')">
                    <div class="complaint-header">
                        <h4>${complaint.title}</h4>
                        <span class="status-badge status-${complaint.status}">
                            ${complaint.status.replace('-', ' ').toUpperCase()}
                        </span>
                    </div>
                    <div class="complaint-details">
                        <span><i class="fas fa-hashtag"></i> ${complaint.id}</span>
                        <span><i class="fas fa-calendar"></i> ${complaint.date}</span>
                        <span><i class="fas fa-tag"></i> ${complaint.type}</span>
                    </div>
                    <p class="complaint-desc">${complaint.description.substring(0, 100)}...</p>
                </div>
            `).join('');
        }
    }

    // Navigate dashboard
    navigateDashboard(event) {
        event.preventDefault();
        const page = event.currentTarget.dataset.page;
        this.navigateToPage(page);
    }

    // Navigate to specific page in dashboard
    navigateToPage(page) {
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === page) {
                link.classList.add('active');
            }
        });
        
        // Hide all page contents
        document.querySelectorAll('.page-content').forEach(content => {
            content.classList.remove('active');
        });
        
        // Show selected page content
        document.getElementById(page + 'Content').classList.add('active');
        
        // Load page-specific content
        switch(page) {
            case 'home':
                this.updateStats();
                this.loadRecentComplaints();
                break;
            case 'complaints':
                this.loadComplaintsTable();
                break;
            case 'submit':
                this.resetComplaintForm();
                break;
            case 'track':
                this.resetTrackSearch();
                break;
            case 'profile':
                this.updateProfile();
                break;
        }
    }

    // Load complaints table
    loadComplaintsTable() {
        if (!this.currentUser) return;
        
        let userComplaints = [];
        
        if (this.currentUser.role === 'student') {
            userComplaints = this.complaints.filter(c => c.studentId === this.currentUser.username);
        } else if (this.currentUser.role === 'warden') {
            userComplaints = this.complaints.filter(c => c.assignedTo === 'warden');
        } else if (this.currentUser.role === 'admin') {
            userComplaints = this.complaints;
        }
        
        // Apply status filter
        const statusFilter = document.getElementById('statusFilter')?.value;
        if (statusFilter && statusFilter !== 'all') {
            userComplaints = userComplaints.filter(c => c.status === statusFilter);
        }
        
        const tbody = document.getElementById('complaintsTableBody');
        if (!tbody) return;
        
        if (userComplaints.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 40px;">
                        <i class="fas fa-inbox" style="font-size: 2rem; color: #e2e8f0;"></i>
                        <h3 style="margin: 15px 0 10px; color: #64748b;">No Complaints Found</h3>
                        <p style="color: #94a3b8;">${this.currentUser.role === 'student' ? 'Submit your first complaint' : 'No complaints to display'}</p>
                    </td>
                </tr>
            `;
        } else {
            tbody.innerHTML = userComplaints.map(complaint => `
                <tr onclick="hostelSystem.showComplaintDetails('${complaint.id}')">
                    <td><strong>${complaint.id}</strong></td>
                    <td>${complaint.title}</td>
                    <td>${complaint.type}</td>
                    <td>${complaint.date}<br><small>${complaint.time}</small></td>
                    <td>
                        <span class="status-badge status-${complaint.status}">
                            ${complaint.status.replace('-', ' ').toUpperCase()}
                        </span>
                    </td>
                    <td>
                        <span class="escalation-badge level-${complaint.escalation}">
                            Level ${complaint.escalation}
                        </span>
                    </td>
                    <td>
                        <button class="btn-small" onclick="event.stopPropagation(); hostelSystem.showComplaintDetails('${complaint.id}')">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    }

    // Handle image upload
    handleImageUpload() {
        const files = document.getElementById('photoInput').files;
        const preview = document.getElementById('imagePreview');
        
        if (!preview) return;
        
        preview.innerHTML = '';
        this.uploadedImages = [];
        
        // Limit to 3 images
        const fileCount = Math.min(files.length, 3);
        
        for (let i = 0; i < fileCount; i++) {
            const file = files[i];
            
            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                this.showToast(`${file.name} is too large (max 5MB)`, 'error');
                continue;
            }
            
            const reader = new FileReader();
            reader.onload = (e) => {
                this.uploadedImages.push(e.target.result);
                
                const previewItem = document.createElement('div');
                previewItem.className = 'preview-item';
                previewItem.innerHTML = `
                    <img src="${e.target.result}" alt="Uploaded image">
                    <button class="remove-preview" onclick="hostelSystem.removeImage(${this.uploadedImages.length - 1})">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                preview.appendChild(previewItem);
            };
            reader.readAsDataURL(file);
        }
    }

    // Remove uploaded image
    removeImage(index) {
        this.uploadedImages.splice(index, 1);
        this.updateImagePreview();
    }

    // Update image preview
    updateImagePreview() {
        const preview = document.getElementById('imagePreview');
        if (!preview) return;
        
        preview.innerHTML = '';
        
        this.uploadedImages.forEach((imageSrc, index) => {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            previewItem.innerHTML = `
                <img src="${imageSrc}" alt="Uploaded image">
                <button class="remove-preview" onclick="hostelSystem.removeImage(${index})">
                    <i class="fas fa-times"></i>
                </button>
            `;
            preview.appendChild(previewItem);
        });
    }

    // Submit complaint
    submitComplaint(event) {
        event.preventDefault();
        
        if (!this.currentUser) {
            this.showToast('Please login first', 'error');
            this.showPage('login');
            return;
        }
        
        const title = document.getElementById('complaintTitle').value.trim();
        const type = document.getElementById('complaintType').value;
        const description = document.getElementById('complaintDescription').value.trim();
        
        // Validation
        if (!title || !type || !description) {
            this.showToast('Please fill all required fields', 'error');
            return;
        }
        
        // Generate complaint ID
        const complaintId = 'COMP' + String(this.complaints.length + 1).padStart(3, '0');
        
        // Get current date and time
        const now = new Date();
        const date = now.toISOString().split('T')[0];
        const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // Create complaint object
        const complaint = {
            id: complaintId,
            studentId: this.currentUser.username,
            studentName: this.currentUser.name,
            title: title,
            type: type,
            description: description,
            room: this.currentUser.roomNumber || 'Not specified',
            block: this.currentUser.hostelBlock || 'Not specified',
            status: 'pending',
            escalation: 1,
            date: date,
            time: time,
            assignedTo: this.currentUser.role === 'student' ? 'warden' : this.currentUser.username,
            priority: this.determinePriority(type),
            images: [...this.uploadedImages],
            timeline: [
                {
                    date: `${date} ${time}`,
                    action: 'Complaint submitted',
                    by: this.currentUser.name
                }
            ]
        };
        
        // Add to complaints
        this.complaints.unshift(complaint);
        localStorage.setItem('hostelComplaints', JSON.stringify(this.complaints));
        
        this.showToast(`Complaint ${complaintId} submitted successfully!`, 'success');
        
        // Reset form
        event.target.reset();
        this.uploadedImages = [];
        this.updateImagePreview();
        
        // Update dashboard
        this.updateDashboard();
        
        // Navigate to complaints page
        setTimeout(() => {
            this.navigateToPage('complaints');
        }, 1000);
    }

    // Determine priority based on complaint type
    determinePriority(type) {
        const highPriority = ['electricity', 'security', 'plumbing'];
        const mediumPriority = ['wifi', 'furniture', 'maintenance'];
        
        if (highPriority.includes(type)) return 'high';
        if (mediumPriority.includes(type)) return 'medium';
        return 'low';
    }

    // Search complaint
    searchComplaint() {
        const searchTerm = document.getElementById('searchInput').value.trim().toLowerCase();
        const resultsDiv = document.getElementById('trackResults');
        
        if (!resultsDiv) return;
        
        if (!searchTerm) {
            resultsDiv.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>Search for a Complaint</h3>
                    <p>Enter a complaint ID or title to track its status</p>
                </div>
            `;
            return;
        }
        
        let searchResults = [];
        
        if (this.currentUser.role === 'student') {
            searchResults = this.complaints.filter(c => 
                c.studentId === this.currentUser.username &&
                (c.id.toLowerCase().includes(searchTerm) || 
                 c.title.toLowerCase().includes(searchTerm) ||
                 c.description.toLowerCase().includes(searchTerm))
            );
        } else if (this.currentUser.role === 'warden') {
            searchResults = this.complaints.filter(c => 
                c.assignedTo === 'warden' &&
                (c.id.toLowerCase().includes(searchTerm) || 
                 c.title.toLowerCase().includes(searchTerm))
            );
        } else if (this.currentUser.role === 'admin') {
            searchResults = this.complaints.filter(c => 
                c.id.toLowerCase().includes(searchTerm) || 
                c.title.toLowerCase().includes(searchTerm)
            );
        }
        
        if (searchResults.length === 0) {
            resultsDiv.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>No Results Found</h3>
                    <p>No complaints match your search</p>
                </div>
            `;
        } else {
            resultsDiv.innerHTML = searchResults.map(complaint => `
                <div class="complaint-card" onclick="hostelSystem.showComplaintDetails('${complaint.id}')">
                    <div class="complaint-card-header">
                        <h4>${complaint.title} <small>(${complaint.id})</small></h4>
                        <span class="status-badge status-${complaint.status}">
                            ${complaint.status.replace('-', ' ').toUpperCase()}
                        </span>
                    </div>
                    <div class="complaint-card-details">
                        <span><i class="fas fa-user"></i> ${complaint.studentName}</span>
                        <span><i class="fas fa-door-closed"></i> Room ${complaint.room}, Block ${complaint.block}</span>
                        <span><i class="fas fa-calendar"></i> ${complaint.date} ${complaint.time}</span>
                    </div>
                    <p class="complaint-card-desc">${complaint.description.substring(0, 150)}...</p>
                </div>
            `).join('');
        }
    }

    // Show complaint details in modal
    showComplaintDetails(complaintId) {
        const complaint = this.complaints.find(c => c.id === complaintId);
        if (!complaint) return;
        
        document.getElementById('modalTitle').textContent = `Complaint: ${complaint.id}`;
        
        let imagesHTML = '';
        if (complaint.images && complaint.images.length > 0) {
            imagesHTML = `
                <div class="modal-images">
                    <h4><i class="fas fa-images"></i> Attached Images</h4>
                    <div class="image-grid">
                        ${complaint.images.map(src => `
                            <img src="${src}" alt="Complaint image" onclick="this.classList.toggle('enlarged')">
                        `).join('')}
                    </div>
                </div>
            `;
        }
        
        let timelineHTML = '';
        if (complaint.timeline && complaint.timeline.length > 0) {
            timelineHTML = `
                <div class="modal-timeline">
                    <h4><i class="fas fa-history"></i> Timeline</h4>
                    <div class="timeline">
                        ${complaint.timeline.map(event => `
                            <div class="timeline-item">
                                <div class="timeline-date">${event.date}</div>
                                <div class="timeline-content">
                                    <div class="timeline-action">${event.action}</div>
                                    <div class="timeline-by">By: ${event.by}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
        
        document.getElementById('modalBody').innerHTML = `
            <div class="modal-complaint-details">
                <div class="complaint-header">
                    <h3>${complaint.title}</h3>
                    <div class="complaint-meta">
                        <span class="status-badge status-${complaint.status}">
                            ${complaint.status.replace('-', ' ').toUpperCase()}
                        </span>
                        <span class="priority-badge priority-${complaint.priority}">
                            ${complaint.priority.toUpperCase()} PRIORITY
                        </span>
                        <span class="escalation-badge level-${complaint.escalation}">
                            Level ${complaint.escalation}
                        </span>
                    </div>
                </div>
                
                <div class="complaint-info">
                    <p><strong>Description:</strong> ${complaint.description}</p>
                    
                    <div class="info-grid">
                        <div class="info-item">
                            <strong>Complaint ID:</strong>
                            <span>${complaint.id}</span>
                        </div>
                        <div class="info-item">
                            <strong>Student:</strong>
                            <span>${complaint.studentName}</span>
                        </div>
                        <div class="info-item">
                            <strong>Room:</strong>
                            <span>${complaint.room}, Block ${complaint.block}</span>
                        </div>
                        <div class="info-item">
                            <strong>Date & Time:</strong>
                            <span>${complaint.date} ${complaint.time}</span>
                        </div>
                        <div class="info-item">
                            <strong>Type:</strong>
                            <span>${complaint.type}</span>
                        </div>
                        <div class="info-item">
                            <strong>Assigned To:</strong>
                            <span>${complaint.assignedTo}</span>
                        </div>
                    </div>
                </div>
                
                ${imagesHTML}
                ${timelineHTML}
                
                ${this.currentUser.role !== 'student' ? `
                <div class="modal-actions">
                    <h4><i class="fas fa-cogs"></i> Admin Actions</h4>
                    <div class="action-buttons">
                        <button class="btn-primary" onclick="hostelSystem.updateComplaintStatus('${complaint.id}', 'in-progress')">
                            <i class="fas fa-play"></i> Mark In Progress
                        </button>
                        <button class="btn-success" onclick="hostelSystem.updateComplaintStatus('${complaint.id}', 'resolved')">
                            <i class="fas fa-check"></i> Mark Resolved
                        </button>
                        <button class="btn-warning" onclick="hostelSystem.escalateComplaint('${complaint.id}')">
                            <i class="fas fa-level-up-alt"></i> Escalate
                        </button>
                    </div>
                </div>
                ` : ''}
            </div>
        `;
        
        document.getElementById('complaintModal').style.display = 'flex';
        
        // Add CSS for enlarged images
        const style = document.createElement('style');
        style.textContent = `
            .image-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
                gap: 10px;
                margin-top: 10px;
            }
            .image-grid img {
                width: 100px;
                height: 100px;
                object-fit: cover;
                border-radius: 4px;
                cursor: pointer;
                transition: transform 0.3s;
            }
            .image-grid img.enlarged {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%) scale(3);
                z-index: 4000;
                box-shadow: 0 0 20px rgba(0,0,0,0.3);
            }
            .priority-badge {
                padding: 4px 10px;
                border-radius: 4px;
                font-size: 0.8rem;
                font-weight: 600;
            }
            .priority-high { background: #fecaca; color: #991b1b; }
            .priority-medium { background: #fed7aa; color: #9a3412; }
            .priority-low { background: #d1fae5; color: #065f46; }
        `;
        document.head.appendChild(style);
    }

    // Update complaint status
    updateComplaintStatus(complaintId, newStatus) {
        const complaint = this.complaints.find(c => c.id === complaintId);
        if (!complaint) return;
        
        const oldStatus = complaint.status;
        complaint.status = newStatus;
        
        // Add to timeline
        const now = new Date();
        const date = now.toISOString().split('T')[0];
        const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        complaint.timeline.push({
            date: `${date} ${time}`,
            action: `Status changed from ${oldStatus} to ${newStatus}`,
            by: this.currentUser.name
        });
        
        // If resolved, update escalation
        if (newStatus === 'resolved') {
            complaint.escalation = 0;
        }
        
        // Save to localStorage
        localStorage.setItem('hostelComplaints', JSON.stringify(this.complaints));
        
        this.showToast(`Complaint ${complaintId} marked as ${newStatus}`, 'success');
        
        // Close modal and refresh
        this.closeModal();
        this.updateDashboard();
    }

    // Escalate complaint
    escalateComplaint(complaintId) {
        const complaint = this.complaints.find(c => c.id === complaintId);
        if (!complaint || complaint.escalation >= 5) return;
        
        complaint.escalation++;
        
        // Update assigned based on escalation
        if (complaint.escalation === 2) {
            complaint.assignedTo = 'admin';
        } else if (complaint.escalation >= 3) {
            complaint.assignedTo = 'supervisor';
        }
        
        // Add to timeline
        const now = new Date();
        const date = now.toISOString().split('T')[0];
        const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        complaint.timeline.push({
            date: `${date} ${time}`,
            action: `Escalated to level ${complaint.escalation}`,
            by: this.currentUser.name
        });
        
        // Save to localStorage
        localStorage.setItem('hostelComplaints', JSON.stringify(this.complaints));
        
        this.showToast(`Complaint ${complaintId} escalated to level ${complaint.escalation}`, 'success');
        
        // Close modal and refresh
        this.closeModal();
        this.updateDashboard();
    }

    // Escalate all pending complaints
    escalateAllComplaints() {
        if (!this.currentUser || this.currentUser.role === 'student') {
            this.showToast('Only staff can escalate complaints', 'error');
            return;
        }
        
        let escalatedCount = 0;
        
        this.complaints.forEach(complaint => {
            if (complaint.status === 'pending' && complaint.escalation < 5) {
                complaint.escalation++;
                escalatedCount++;
                
                // Update assigned based on escalation
                if (complaint.escalation === 2) {
                    complaint.assignedTo = 'admin';
                } else if (complaint.escalation >= 3) {
                    complaint.assignedTo = 'supervisor';
                }
                
                // Add to timeline
                const now = new Date();
                const date = now.toISOString().split('T')[0];
                const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                
                complaint.timeline.push({
                    date: `${date} ${time}`,
                    action: `Auto-escalated to level ${complaint.escalation}`,
                    by: 'System'
                });
            }
        });
        
        if (escalatedCount > 0) {
            localStorage.setItem('hostelComplaints', JSON.stringify(this.complaints));
            this.showToast(`${escalatedCount} complaints escalated`, 'success');
            this.updateDashboard();
        } else {
            this.showToast('No complaints to escalate', 'info');
        }
    }

    // Update profile page
    updateProfile() {
        if (!this.currentUser) return;
        
        document.getElementById('profileName').textContent = this.currentUser.name;
        document.getElementById('profileRole').textContent = this.currentUser.role.charAt(0).toUpperCase() + this.currentUser.role.slice(1);
        document.getElementById('profileStudentId').textContent = this.currentUser.studentId || '--';
        document.getElementById('profileEmail').textContent = this.currentUser.email || '--';
        document.getElementById('profilePhone').textContent = this.currentUser.phone || '--';
        
        let hostelDetails = '';
        if (this.currentUser.role === 'student') {
            hostelDetails = `Room ${this.currentUser.roomNumber}, Block ${this.currentUser.hostelBlock}`;
        } else {
            hostelDetails = this.currentUser.designation || 'Staff';
        }
        document.getElementById('profileHostelDetails').textContent = hostelDetails;
        document.getElementById('profileHostel').textContent = hostelDetails;
        
        // Update profile stats
        let userComplaints = [];
        if (this.currentUser.role === 'student') {
            userComplaints = this.complaints.filter(c => c.studentId === this.currentUser.username);
        }
        
        document.getElementById('profileTotal').textContent = userComplaints.length;
        document.getElementById('profilePending').textContent = userComplaints.filter(c => c.status === 'pending').length;
        document.getElementById('profileResolved').textContent = userComplaints.filter(c => c.status === 'resolved').length;
        document.getElementById('profileEscalated').textContent = userComplaints.filter(c => c.escalation > 1).length;
    }

    // Reset complaint form
    resetComplaintForm() {
        const form = document.getElementById('complaintForm');
        if (form) form.reset();
        this.uploadedImages = [];
        this.updateImagePreview();
    }

    // Reset track search
    resetTrackSearch() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = '';
        
        const resultsDiv = document.getElementById('trackResults');
        if (resultsDiv) {
            resultsDiv.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>Search for a Complaint</h3>
                    <p>Enter a complaint ID or title to track its status</p>
                </div>
            `;
        }
    }

    // Close modal
    closeModal() {
        document.getElementById('complaintModal').style.display = 'none';
    }

    // Logout
    logout() {
        if (confirm('Are you sure you want to logout?')) {
            this.currentUser = null;
            sessionStorage.removeItem('currentUser');
            this.showPage('welcome');
            this.showToast('Logged out successfully', 'success');
        }
    }

    // Show toast notification
    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        const icon = type === 'success' ? 'fa-check-circle' : 
                    type === 'error' ? 'fa-exclamation-circle' : 
                    type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle';
        
        toast.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;
        
        toast.className = `toast show ${type}`;
        
        // Hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    const hostelSystem = new HostelComplaintSystem();
    window.hostelSystem = hostelSystem; // Make available globally
});