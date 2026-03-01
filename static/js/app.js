document.addEventListener('DOMContentLoaded', () => {
    // Auth Check
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/index.html';
        return;
    }

    const axiosConfig = {
        headers: { 'Authorization': `Bearer ${token}` }
    };

    // Sidebar Navigation
    const navBtns = document.querySelectorAll('.nav-btn');
    const views = document.querySelectorAll('.view-section');
    const pageTitle = document.getElementById('pageTitle');

    const titles = {
        'dashboard': 'Dashboard Overview',
        'expenses': 'Expense Tracking',
        'budgets': 'Budget Management',
        'aiAdvisor': 'Smart AI Advisor',
        'settings': 'Account Settings'
    };

    navBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            // Update Active State
            navBtns.forEach(b => {
                b.classList.remove('active', 'bg-blue-50', 'text-blue-600', 'dark:bg-gray-700', 'dark:text-blue-400');
                b.classList.add('text-gray-600', 'dark:text-gray-300');
            });
            btn.classList.remove('text-gray-600', 'dark:text-gray-300');
            btn.classList.add('active', 'bg-blue-50', 'text-blue-600', 'dark:bg-gray-700', 'dark:text-blue-400');

            // Show View
            const target = btn.getAttribute('data-target');
            views.forEach(v => {
                if (v.id === `${target}View`) {
                    v.classList.remove('hidden');
                } else {
                    v.classList.add('hidden');
                }
            });

            // Update Header
            pageTitle.textContent = titles[target];

            // Close sidebar on mobile
            if (window.innerWidth < 768) {
                closeSidebarFn();
            }

            // Load data based on view
            if (target === 'dashboard') loadDashboard();
            if (target === 'expenses') renderExpensesView();
            if (target === 'budgets') renderBudgetsView();
            if (target === 'aiAdvisor') renderAiAdvisorView();
            if (target === 'settings') renderSettingsView();
        });
    });

    // Mobile Sidebar Toggle
    const sidebar = document.getElementById('sidebar');
    const openSidebar = document.getElementById('openSidebar');
    const closeSidebar = document.getElementById('closeSidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    const openSidebarFn = () => {
        sidebar.classList.remove('-translate-x-full');
        sidebarOverlay.classList.remove('hidden');
    };

    const closeSidebarFn = () => {
        sidebar.classList.add('-translate-x-full');
        sidebarOverlay.classList.add('hidden');
    };

    openSidebar.addEventListener('click', openSidebarFn);
    closeSidebar.addEventListener('click', closeSidebarFn);
    sidebarOverlay.addEventListener('click', closeSidebarFn);

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = '/index.html';
    });

    // Initial Load
    loadDashboard();

    // ==========================================
    // Functionality
    // ==========================================

    async function loadDashboard() {
        try {
            // Load summary
            const summaryRes = await axios.get('/analytics/dashboard_summary', axiosConfig);
            document.getElementById('sumBalance').textContent = `₹${summaryRes.data.total_balance.toFixed(2)}`;
            document.getElementById('sumExpenses').textContent = `₹${summaryRes.data.monthly_expenses.toFixed(2)}`;
            document.getElementById('sumIncome').textContent = `₹${summaryRes.data.monthly_income.toFixed(2)}`;

            // Load health score
            const healthRes = await axios.get('/ai/health_score', axiosConfig);
            const score = healthRes.data.score;
            document.getElementById('healthScoreNum').textContent = score;
            document.getElementById('healthStatusDesc').textContent = healthRes.data.status;

            // Animate circle
            const circle = document.getElementById('healthCircle');
            circle.style.strokeDasharray = `${score}, 100`;

            // Color code health
            if (score >= 80) circle.classList.replace('text-blue-500', 'text-green-500');
            else if (score >= 50) circle.classList.replace('text-blue-500', 'text-yellow-500');
            else circle.classList.replace('text-blue-500', 'text-red-500');

            // Load charts (delegated to charts.js)
            if (typeof loadCharts === 'function') {
                loadCharts();
            }

        } catch (error) {
            console.error("Dashboard load error", error);
            if (error.response?.status === 401) {
                localStorage.removeItem('token');
                window.location.href = '/index.html';
            }
        }
    }

    // ========== EXPENSES VIEW ==========
    async function renderExpensesView() {
        const view = document.getElementById('expensesView');
        view.innerHTML = `
            <div class="flex justify-between items-center mb-6">
                <h3 class="text-lg font-bold">Recent Expenses</h3>
                <button id="addExpenseBtn" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow transition">
                    <i class="fas fa-plus mr-2"></i>Add Expense
                </button>
            </div>
            
            <div id="expenseFormContainer" class="hidden bg-white dark:bg-gray-800 p-6 rounded-xl shadow mb-6 border dark:border-gray-700">
                <h4 class="font-bold mb-4">Add New Expense</h4>
                <form id="expenseForm" class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label class="block text-sm font-medium mb-1">Amount (₹)</label>
                        <input type="number" step="0.01" id="expAmount" required class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">Category</label>
                        <select id="expCategory" required class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="Food & Dining">Food & Dining</option>
                            <option value="Transportation">Transportation</option>
                            <option value="Housing">Housing</option>
                            <option value="Utilities">Utilities</option>
                            <option value="Entertainment">Entertainment</option>
                            <option value="Shopping">Shopping</option>
                            <option value="Health">Health</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">Date</label>
                        <input type="date" id="expDate" required class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div>
                        <label class="block text-sm font-medium mb-1">Notes (Optional)</label>
                        <input type="text" id="expNotes" class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div class="col-span-1 md:col-span-2 flex justify-end space-x-3 mt-2">
                        <button type="button" id="cancelExpense" class="px-4 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition">Cancel</button>
                        <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow transition">Save Expense</button>
                    </div>
                </form>
            </div>

            <div class="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden border dark:border-gray-700">
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 text-sm uppercase">
                                <th class="py-3 px-6 font-medium">Date</th>
                                <th class="py-3 px-6 font-medium">Category</th>
                                <th class="py-3 px-6 font-medium">Amount</th>
                                <th class="py-3 px-6 font-medium">Notes</th>
                                <th class="py-3 px-6 font-medium text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody id="expenseTableBody" class="divide-y divide-gray-200 dark:divide-gray-700">
                            <tr><td colspan="5" class="py-4 text-center">Loading...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        // Set default date
        document.getElementById('expDate').valueAsDate = new Date();

        // Toggle form
        document.getElementById('addExpenseBtn').addEventListener('click', () => {
            document.getElementById('expenseFormContainer').classList.remove('hidden');
        });
        document.getElementById('cancelExpense').addEventListener('click', () => {
            document.getElementById('expenseFormContainer').classList.add('hidden');
        });

        // Handle Add
        document.getElementById('expenseForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                amount: parseFloat(document.getElementById('expAmount').value),
                category: document.getElementById('expCategory').value,
                date: document.getElementById('expDate').value,
                notes: document.getElementById('expNotes').value
            };
            try {
                await axios.post('/expenses/', data, axiosConfig);
                document.getElementById('expenseForm').reset();
                document.getElementById('expDate').valueAsDate = new Date();
                document.getElementById('expenseFormContainer').classList.add('hidden');
                loadExpensesList();
            } catch (err) {
                alert("Error adding expense");
            }
        });

        loadExpensesList();
    }

    async function loadExpensesList() {
        const tbody = document.getElementById('expenseTableBody');
        try {
            const res = await axios.get('/expenses/', axiosConfig);
            const expenses = res.data;

            if (expenses.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" class="py-4 text-center text-gray-500">No expenses found.</td></tr>`;
                return;
            }

            // Sort by date desc
            expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

            tbody.innerHTML = expenses.map(exp => `
                <tr class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                    <td class="py-3 px-6 whitespace-nowrap">${exp.date}</td>
                    <td class="py-3 px-6 whitespace-nowrap"><span class="bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 text-xs px-2 py-1 rounded-full font-medium">${exp.category}</span></td>
                    <td class="py-3 px-6 whitespace-nowrap font-medium text-red-500">-₹${exp.amount.toFixed(2)}</td>
                    <td class="py-3 px-6 text-gray-500 dark:text-gray-400 truncate max-w-xs">${exp.notes || '-'}</td>
                    <td class="py-3 px-6 text-center">
                        <button onclick="window.deleteExpense(${exp.id})" class="text-red-400 hover:text-red-600 transition p-1">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `).join('');
        } catch (error) {
            tbody.innerHTML = `<tr><td colspan="5" class="py-4 text-center text-red-500">Failed to load expenses.</td></tr>`;
        }
    }

    // Global expose for inline onclick
    window.deleteExpense = async (id) => {
        if (confirm("Delete this expense?")) {
            try {
                await axios.delete(`/expenses/${id}`, axiosConfig);
                loadExpensesList();
            } catch (e) {
                alert("Failed to delete");
            }
        }
    }

    // ========== BUDGETS VIEW ==========
    async function renderBudgetsView() {
        const view = document.getElementById('budgetsView');
        view.innerHTML = `
            <div class="flex justify-between items-center mb-6">
                <h3 class="text-lg font-bold">Monthly Budgets</h3>
                <button id="addBudgetBtn" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow transition">
                    <i class="fas fa-plus mr-2"></i>Set Budget
                </button>
            </div>

            <div id="budgetFormContainer" class="hidden bg-white dark:bg-gray-800 p-6 rounded-xl shadow mb-6 border dark:border-gray-700">
                <h4 class="font-bold mb-4">Set Category Budget Limit</h4>
                <form id="budgetForm" class="flex flex-col sm:flex-row gap-4 items-end">
                    <div class="flex-1 w-full">
                        <label class="block text-sm font-medium mb-1">Category</label>
                        <select id="budCategory" required class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="Food & Dining">Food & Dining</option>
                            <option value="Transportation">Transportation</option>
                            <option value="Housing">Housing</option>
                            <option value="Utilities">Utilities</option>
                            <option value="Entertainment">Entertainment</option>
                            <option value="Shopping">Shopping</option>
                            <option value="Health">Health</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div class="flex-1 w-full">
                        <label class="block text-sm font-medium mb-1">Monthly Limit (₹)</label>
                        <input type="number" step="0.01" id="budLimit" required class="w-full px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div class="flex space-x-2 w-full sm:w-auto">
                        <button type="button" id="cancelBudget" class="px-4 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition w-full sm:w-auto">Cancel</button>
                        <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow transition w-full sm:w-auto">Save</button>
                    </div>
                </form>
            </div>

            <div id="budgetStatusList" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="col-span-1 md:col-span-2 text-center py-8 text-gray-500">Loading...</div>
            </div>
        `;

        document.getElementById('addBudgetBtn').addEventListener('click', () => {
            document.getElementById('budgetFormContainer').classList.remove('hidden');
        });
        document.getElementById('cancelBudget').addEventListener('click', () => {
            document.getElementById('budgetFormContainer').classList.add('hidden');
        });

        document.getElementById('budgetForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                category: document.getElementById('budCategory').value,
                monthly_limit: parseFloat(document.getElementById('budLimit').value)
            };
            try {
                await axios.post('/budgets/', data, axiosConfig);
                document.getElementById('budgetForm').reset();
                document.getElementById('budgetFormContainer').classList.add('hidden');
                loadBudgetStatus();
            } catch (err) {
                alert("Error setting budget");
            }
        });

        loadBudgetStatus();
    }

    async function loadBudgetStatus() {
        const container = document.getElementById('budgetStatusList');
        try {
            const res = await axios.get('/budgets/status', axiosConfig);
            const budgets = res.data;

            if (budgets.length === 0) {
                container.innerHTML = `<div class="col-span-1 md:col-span-2 bg-white dark:bg-gray-800 rounded-xl p-8 text-center text-gray-500 border dark:border-gray-700">No budgets set. Click "Set Budget" to create one.</div>`;
                return;
            }

            container.innerHTML = budgets.map(b => {
                let colorClass = 'bg-blue-500';
                let alertBadge = '';

                if (b.percentage_used >= 100) {
                    colorClass = 'bg-red-500';
                    alertBadge = `<span class="text-xs bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-300 px-2 py-0.5 rounded-full ml-2 font-bold animate-pulse"><i class="fas fa-exclamation-triangle"></i> Exceeded limit</span>`;
                } else if (b.percentage_used >= 75) {
                    colorClass = 'bg-yellow-500';
                    alertBadge = `<span class="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900/60 dark:text-yellow-300 px-2 py-0.5 rounded-full ml-2 font-bold"><i class="fas fa-exclamation-circle"></i> Nearing limit</span>`;
                } else {
                    colorClass = 'bg-green-500';
                }

                // Clamp for UI pie
                const clampedPct = Math.min(b.percentage_used, 100);

                return `
                <div class="bg-white dark:bg-gray-800 p-6 rounded-xl shadow border dark:border-gray-700">
                    <div class="flex justify-between items-center mb-4">
                        <div class="flex items-center">
                            <h4 class="font-bold text-gray-800 dark:text-white">${b.category}</h4>
                            ${alertBadge}
                        </div>
                        <span class="text-sm font-semibold text-gray-500">${b.percentage_used.toFixed(0)}%</span>
                    </div>
                    
                    <!-- Progress Bar -->
                    <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mb-3 overflow-hidden">
                        <div class="${colorClass} h-2.5 rounded-full transition-all duration-1000" style="width: ${clampedPct}%"></div>
                    </div>
                    
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-500 dark:text-gray-400">Used: <span class="font-medium text-gray-800 dark:text-gray-200">₹${b.used_amount.toFixed(2)}</span></span>
                        <span class="text-gray-500 dark:text-gray-400">Limit: <span class="font-medium text-gray-800 dark:text-gray-200">₹${b.monthly_limit.toFixed(2)}</span></span>
                    </div>
                </div>
                `;
            }).join('');

        } catch (error) {
            container.innerHTML = `<div class="col-span-1 md:col-span-2 text-red-500 text-center py-4">Error loading budgets.</div>`;
        }
    }

    // ========== AI ADVISOR VIEW ==========
    async function renderAiAdvisorView() {
        const view = document.getElementById('aiAdvisorView');
        view.innerHTML = `
            <div class="mb-6">
                <h3 class="text-lg font-bold mb-2 text-indigo-600 dark:text-indigo-400"><i class="fas fa-brain mr-2"></i>Smart AI Insights</h3>
                <p class="text-gray-600 dark:text-gray-400">Leverage AI to make smarter financial decisions and simulate your savings trajectory.</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Smart Purchase Recommendation form -->
                <div class="bg-white dark:bg-gray-800 rounded-xl shadow p-6 border dark:border-gray-700 border-t-4 border-t-indigo-500">
                    <h4 class="font-bold mb-4 flex items-center"><i class="fas fa-shopping-cart text-indigo-500 mr-2"></i> Purchase Evaluator</h4>
                    <p class="text-sm text-gray-500 mb-4">Unsure about buying something? Let the AI analyze its safety against your monthly limits and income.</p>
                    
                    <form id="purchaseForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium mb-1">Item Name</label>
                            <input type="text" id="aiItem" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-indigo-500">
                        </div>
                        <div class="flex gap-4">
                            <div class="w-1/2">
                                <label class="block text-sm font-medium mb-1">Price (₹)</label>
                                <input type="number" step="0.01" id="aiPrice" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-indigo-500">
                            </div>
                            <div class="w-1/2">
                                <label class="block text-sm font-medium mb-1">Category</label>
                                <select id="aiCategory" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-indigo-500">
                                    <option>Shopping</option>
                                    <option>Food & Dining</option>
                                    <option>Entertainment</option>
                                    <option>Other</option>
                                </select>
                            </div>
                        </div>
                        <button type="submit" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-medium transition shadow-sm">
                            <i class="fas fa-magic mr-1"></i> Analyze Purchase
                        </button>
                    </form>

                    <div id="aiRecResult" class="mt-6 hidden p-4 rounded-lg border">
                        <h5 class="font-bold text-lg mb-1" id="recDecision"></h5>
                        <p class="text-sm dark:text-gray-300" id="recReason"></p>
                    </div>
                </div>

                <!-- Savings Goal Simulator -->
                <div class="bg-white dark:bg-gray-800 rounded-xl shadow p-6 border dark:border-gray-700 border-t-4 border-t-green-500">
                    <h4 class="font-bold mb-4 flex items-center"><i class="fas fa-bullseye text-green-500 mr-2"></i> Savings Simulator</h4>
                    <p class="text-sm text-gray-500 mb-4">Set a target goal. The AI will forecast feasibility based on your historical cashflow.</p>
                    
                    <form id="goalForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium mb-1">Goal Amount (₹)</label>
                            <input type="number" step="100" id="goalAmount" required placeholder="e.g. 5000" class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-1">Target Date</label>
                            <input type="date" id="goalDate" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-green-500">
                        </div>
                        <button type="submit" class="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium transition shadow-sm">
                            <i class="fas fa-calculator mr-1"></i> Simulate
                        </button>
                    </form>

                    <div id="aiGoalResult" class="mt-6 hidden p-4 rounded-lg bg-gray-50 dark:bg-gray-700 border dark:border-gray-600">
                        <!-- Filled dynamically -->
                    </div>
                </div>
            </div>
        `;

        // Default goal date + 6 months
        const d = new Date();
        d.setMonth(d.getMonth() + 6);
        document.getElementById('goalDate').valueAsDate = d;

        // Purchase Form Submit
        document.getElementById('purchaseForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                item_name: document.getElementById('aiItem').value,
                price: parseFloat(document.getElementById('aiPrice').value),
                category: document.getElementById('aiCategory').value
            };

            try {
                const res = await axios.post('/ai/recommend_purchase', data, axiosConfig);
                const resultBox = document.getElementById('aiRecResult');
                const title = document.getElementById('recDecision');
                const reason = document.getElementById('recReason');

                title.textContent = res.data.decision;
                reason.textContent = res.data.reason;

                resultBox.classList.remove('hidden', 'bg-green-50', 'bg-red-50', 'bg-yellow-50', 'border-green-200', 'border-red-200', 'border-yellow-200', 'dark:bg-green-900/20', 'dark:bg-red-900/20', 'dark:bg-yellow-900/20');

                if (res.data.decision.includes('Safe')) {
                    resultBox.classList.add('bg-green-50', 'border-green-200', 'text-green-800', 'dark:text-green-300', 'dark:bg-green-900/20');
                } else if (res.data.decision.includes('Not')) {
                    resultBox.classList.add('bg-red-50', 'border-red-200', 'text-red-800', 'dark:text-red-300', 'dark:bg-red-900/20');
                } else {
                    resultBox.classList.add('bg-yellow-50', 'border-yellow-200', 'text-yellow-800', 'dark:text-yellow-300', 'dark:bg-yellow-900/20');
                }

            } catch (err) {
                alert('Error analyzing purchase');
            }
        });

        // Goal Form Submit
        document.getElementById('goalForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                goal_amount: parseFloat(document.getElementById('goalAmount').value),
                target_date: document.getElementById('goalDate').value
            };

            try {
                const res = await axios.post('/ai/predict_savings', data, axiosConfig).catch(e => e.response);
                const box = document.getElementById('aiGoalResult');

                if (res.status === 400) {
                    box.innerHTML = `<p class="text-red-500 font-medium">${res.data.detail}</p>`;
                    box.classList.remove('hidden');
                    return;
                }

                const d = res.data;
                const statusHtml = d.is_achievable
                    ? `<span class="text-green-600 dark:text-green-400 font-bold"><i class="fas fa-check-circle"></i> On Track</span>`
                    : `<span class="text-red-600 dark:text-red-400 font-bold"><i class="fas fa-times-circle"></i> Needs Adjustment</span>`;

                box.innerHTML = `
                    <div class="flex justify-between items-center mb-3">
                        <span class="font-medium">Status:</span>
                        ${statusHtml}
                    </div>
                    <div class="space-y-2 text-sm">
                        <div class="flex justify-between">
                            <span class="text-gray-500">Savings Target Required:</span>
                            <span class="font-medium">₹${d.monthly_savings_needed} /mo</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-500">Your Average Savings:</span>
                            <span class="font-medium">₹${d.current_avg_savings} /mo</span>
                        </div>
                        <div class="flex justify-between pt-2 border-t dark:border-gray-600">
                            <span class="text-gray-500">Projected Time:</span>
                            <span class="font-medium">${d.months_to_reach_at_current_rate > 0 ? d.months_to_reach_at_current_rate + ' Months' : 'N/A (No Savings Found)'}</span>
                        </div>
                    </div>
                `;
                box.classList.remove('hidden');

            } catch (err) {
                alert('Error computing prediction');
            }
        });
    }

    // ========== SETTINGS VIEW ==========
    async function renderSettingsView() {
        const view = document.getElementById('settingsView');
        view.innerHTML = `
            <div class="mb-6">
                <h3 class="text-lg font-bold mb-2 text-indigo-600 dark:text-indigo-400"><i class="fas fa-cog mr-2"></i>Account Settings</h3>
                <p class="text-gray-600 dark:text-gray-400">Manage your profile, income details, and app preferences.</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Income Settings -->
                <div class="bg-white dark:bg-gray-800 rounded-xl shadow p-6 border dark:border-gray-700 border-t-4 border-t-green-500">
                    <h4 class="font-bold mb-4 flex items-center"><i class="fas fa-money-bill-wave text-green-500 mr-2"></i> Monthly Income Configuration</h4>
                    <p class="text-sm text-gray-500 mb-4">Set your total monthly earnings. The AI engine uses this to calculate personalized budgets and recommendations.</p>
                    
                    <form id="incomeForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium mb-1">Total Earnings (₹/month)</label>
                            <input type="number" step="1" id="monthlyIncome" required class="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 outline-none focus:ring-2 focus:ring-green-500">
                        </div>
                        <button type="submit" id="saveIncomeBtn" class="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium transition shadow-sm">
                            <i class="fas fa-save mr-1"></i> Save Earnings
                        </button>
                    </form>

                    <div id="incomeMsg" class="mt-4 hidden p-3 rounded-lg text-sm font-semibold text-center"></div>
                </div>
            </div>
        `;

        try {
            const res = await axios.get('/income/', axiosConfig);
            if (res.data && res.data.monthly_income) {
                document.getElementById('monthlyIncome').value = res.data.monthly_income;
            }
        } catch (e) {
            console.error("Error fetching income:", e);
        }

        document.getElementById('incomeForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const incomeValue = parseFloat(document.getElementById('monthlyIncome').value);
            const msgBox = document.getElementById('incomeMsg');
            const btn = document.getElementById('saveIncomeBtn');
            const originText = btn.innerHTML;

            btn.innerHTML = `<i class="fas fa-spinner fa-spin mr-1"></i> Saving...`;
            msgBox.classList.add('hidden');

            try {
                await axios.post('/income/', { monthly_income: incomeValue }, axiosConfig);
                msgBox.textContent = "Income accurately updated! AI logic is enhanced now.";
                msgBox.className = "mt-4 p-3 rounded-lg text-sm font-semibold text-center bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400";
                msgBox.classList.remove('hidden');

                // Refresh dashboard to reflect new balance
                loadDashboard();
            } catch (err) {
                msgBox.textContent = "Error saving income!";
                msgBox.className = "mt-4 p-3 rounded-lg text-sm font-semibold text-center bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400";
                msgBox.classList.remove('hidden');
            } finally {
                btn.innerHTML = originText;
                setTimeout(() => { if (!msgBox.classList.contains('bg-red-50')) msgBox.classList.add('hidden'); }, 3000);
            }
        });
    }

    // PDF Export Logic using html2canvas & jsPDF (dynamically imported via CDN)
    document.getElementById('generateReportBtn').addEventListener('click', async () => {
        const btn = document.getElementById('generateReportBtn');
        const origText = btn.innerHTML;
        btn.innerHTML = `<i class="fas fa-spinner fa-spin mr-1"></i> Generating...`;

        try {
            // Very simplified PDF export via jsPDF
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            doc.setFontSize(22);
            doc.text("SmartBudget AI - Financial Report", 20, 20);

            doc.setFontSize(14);
            doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30);

            // Get stats from dom
            const bal = document.getElementById('sumBalance').textContent;
            const exp = document.getElementById('sumExpenses').textContent;
            const inc = document.getElementById('sumIncome').textContent;

            doc.setFontSize(12);
            doc.text(`Summary:`, 20, 45);
            doc.text(`Total Balance: ${bal}`, 30, 55);
            doc.text(`Total Income: ${inc}`, 30, 65);
            doc.text(`Total Expenses: ${exp}`, 30, 75);

            const hs = document.getElementById('healthScoreNum').textContent;
            const hss = document.getElementById('healthStatusDesc').textContent;
            doc.text(`AI Financial Health Score: ${hs}/100 (${hss})`, 20, 95);

            doc.save("SmartBudget_Report.pdf");

        } catch (e) {
            console.error("PDF generation failed:", e);
            alert("Failed to generate PDF. Check console.");
        } finally {
            btn.innerHTML = origText;
        }
    });
});
