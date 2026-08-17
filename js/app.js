/**
 * CompanyLens Master Application Controller
 * Handles SPA Routing, Dynamic UI Rendering, Interactive Components, Modals & Event Listeners
 */

document.addEventListener('DOMContentLoaded', () => {
  // Store instance
  const store = window.companyStore;
  const askEngine = window.askDataEngine;

  // App State for UI
  const uiState = {
    currentRoute: 'dashboard',
    employeeSearch: '',
    employeeDeptFilter: 'all',
    employeeStatusFilter: 'all',
    dataMgmtTab: 'employees',
    selectedEmployeeId: null,
    selectedDeptId: null,
    chatMessages: [
      {
        sender: 'bot',
        text: 'مرحباً بك في **CompanyLens AI**. يمكنك سؤالي عن أي جانب من جوانب بيانات شركتك: كأداء الأقسام، المبيعات الشهرية، تفاصيل الموظفين، أو التوصيات الإدارية.',
        badge: 'مساعد ذكاء الأعمال',
        suggestions: [
          'ما هو القسم الأعلى أداءً؟',
          'ما هو أفضل شهر مبيعات؟',
          'كم عدد موظفي تقنية المعلومات؟',
          'ما هو إجمالي الإيرادات السنوية؟'
        ]
      }
    ]
  };

  // Toast Notification Utility
  window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    const bgColors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-rose-600 text-white',
      info: 'bg-blue-600 text-white',
      warning: 'bg-amber-600 text-white'
    };
    const icons = {
      success: 'check_circle',
      error: 'error',
      info: 'info',
      warning: 'warning'
    };

    toast.className = `flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg transform transition-all duration-300 translate-y-2 opacity-0 text-sm font-medium ${bgColors[type] || bgColors.success}`;
    toast.innerHTML = `
      <span class="material-symbols-outlined text-lg">${icons[type] || 'check_circle'}</span>
      <span>${message}</span>
    `;

    container.appendChild(toast);
    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
    });

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  };

  // ---- Router Setup ----
  function getRouteFromHash() {
    const hash = window.location.hash.replace('#/', '').replace('#', '');
    return hash || 'dashboard';
  }

  function navigateTo(route) {
    window.location.hash = `#/${route}`;
  }

  function handleRoute() {
    const route = getRouteFromHash();
    uiState.currentRoute = route;

    // Update active nav links
    document.querySelectorAll('[data-nav-link]').forEach(el => {
      const target = el.getAttribute('data-nav-link');
      if (target === route) {
        el.classList.add('bg-primary-container', 'text-on-primary-container', 'font-bold');
        el.classList.remove('text-on-surface-variant', 'hover:bg-surface-container-low');
      } else {
        el.classList.remove('bg-primary-container', 'text-on-primary-container', 'font-bold');
        el.classList.add('text-on-surface-variant', 'hover:bg-surface-container-low');
      }
    });

    // Update mobile bottom bar
    document.querySelectorAll('[data-mobile-nav]').forEach(el => {
      const target = el.getAttribute('data-mobile-nav');
      if (target === route) {
        el.classList.add('text-primary', 'font-bold');
        el.classList.remove('text-on-surface-variant');
      } else {
        el.classList.remove('text-primary', 'font-bold');
        el.classList.add('text-on-surface-variant');
      }
    });

    // Hide all view containers and show current
    document.querySelectorAll('[data-view-section]').forEach(sec => {
      sec.classList.add('hidden');
    });

    const activeSec = document.getElementById(`view-${route}`);
    if (activeSec) {
      activeSec.classList.remove('hidden');
    } else {
      // Fallback to dashboard
      const dash = document.getElementById('view-dashboard');
      if (dash) dash.classList.remove('hidden');
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Render active view
    renderCurrentView(route);
  }

  window.addEventListener('hashchange', handleRoute);

  // ---- Render Controller ----
  function renderCurrentView(route) {
    const metrics = store.getCalculatedMetrics();
    
    // Update global header stats or active title
    const pageTitles = {
      dashboard: "لوحة التحكم الرئيسية",
      employees: "دليل الموظفين والكفاءات",
      departments: "هيكل الأقسام والموازنات",
      sales: "المبيعات والإيرادات المالية",
      insights: "الرؤى والتحليلات الذكية",
      "data-management": "إدارة البيانات والملفات",
      "ask-data": "اسأل بياناتك (AI Query)"
    };
    const titleEl = document.getElementById('currentPageTitle');
    if (titleEl) titleEl.textContent = pageTitles[route] || "CompanyLens";

    switch(route) {
      case 'dashboard':
        renderDashboard(metrics);
        break;
      case 'employees':
        renderEmployees(metrics);
        break;
      case 'departments':
        renderDepartments(metrics);
        break;
      case 'sales':
        renderSales(metrics);
        break;
      case 'insights':
        renderInsights(metrics);
        break;
      case 'data-management':
        renderDataManagement(metrics);
        break;
      case 'ask-data':
        renderAskData(metrics);
        break;
      default:
        renderDashboard(metrics);
    }
  }

  // Subscribe to store updates so any data changes trigger immediate re-renders
  store.subscribe((state, metrics) => {
    renderCurrentView(uiState.currentRoute);
  });

  // ==========================================
  // 1. DASHBOARD VIEW
  // ==========================================
  function renderDashboard(metrics) {
    const container = document.getElementById('view-dashboard');
    if (!container) return;

    // Top KPIs
    document.getElementById('dash-total-employees').textContent = metrics.totalEmployees;
    document.getElementById('dash-active-employees').textContent = `${metrics.activeEmployees} نشط`;
    document.getElementById('dash-monthly-revenue').textContent = `${metrics.currentMonthRevenue.toLocaleString()} ر.س`;
    document.getElementById('dash-revenue-growth').textContent = `${metrics.currentMonthGrowth > 0 ? '+' : ''}${metrics.currentMonthGrowth}%`;
    document.getElementById('dash-avg-performance').textContent = `${metrics.avgPerformance}%`;
    document.getElementById('dash-dept-count').textContent = `${metrics.departmentsCount} أقسام`;
    document.getElementById('dash-monthly-profit').textContent = `${metrics.currentMonthProfit.toLocaleString()} ر.س`;

    // Department Performance Bars
    const deptBarsContainer = document.getElementById('dash-dept-bars');
    if (deptBarsContainer) {
      deptBarsContainer.innerHTML = metrics.departments.map(d => `
        <div class="flex flex-col gap-1.5 p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer" onclick="window.location.hash='#/departments'">
          <div class="flex justify-between items-center text-xs">
            <span class="font-bold text-on-surface flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full" style="background-color: ${d.color}"></span>
              ${d.name} (${d.headcount} موظفين)
            </span>
            <span class="font-semibold text-primary">${d.avgPerformance}%</span>
          </div>
          <div class="w-full bg-surface-container-highest rounded-full h-2 overflow-hidden">
            <div class="h-2 rounded-full transition-all duration-500" style="width: ${d.avgPerformance}%; background-color: ${d.color}"></div>
          </div>
        </div>
      `).join('');
    }

    // Recent critical alerts
    const alertsContainer = document.getElementById('dash-alerts-container');
    if (alertsContainer) {
      const topPerformer = store.getEmployees().sort((a,b) => b.performanceScore - a.performanceScore)[0];
      alertsContainer.innerHTML = `
        <div class="flex items-start gap-3 p-3.5 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl">
          <span class="material-symbols-outlined text-emerald-600 mt-0.5">trending_up</span>
          <div>
            <p class="font-bold text-sm">نمو قياسي في المبيعات (+${metrics.currentMonthGrowth}%)</p>
            <p class="text-xs text-emerald-700 mt-0.5">تجاوزت إيرادات شهر ${metrics.latestMonth.month} المستهدف الربعي بنسبة 11.5%.</p>
          </div>
        </div>
        <div class="flex items-start gap-3 p-3.5 bg-blue-50 text-blue-900 border border-blue-200 rounded-xl">
          <span class="material-symbols-outlined text-blue-600 mt-0.5">star</span>
          <div>
            <p class="font-bold text-sm">الموظف المتميز: ${topPerformer?.name || 'أحمد الحربي'}</p>
            <p class="text-xs text-blue-700 mt-0.5">سجل تقييم أداء ${topPerformer?.performanceScore}/100 في ${topPerformer?.deptName}.</p>
          </div>
        </div>
        <div class="flex items-start gap-3 p-3.5 bg-amber-50 text-amber-900 border border-amber-200 rounded-xl">
          <span class="material-symbols-outlined text-amber-600 mt-0.5">info</span>
          <div>
            <p class="font-bold text-sm">توصية بقسم العمليات</p>
            <p class="text-xs text-amber-700 mt-0.5">متوسط أداء القسم (${metrics.lowestDept?.avgPerformance}%) يتطلب دعم كفاءات إضافية.</p>
          </div>
        </div>
      `;
    }

    // Render interactive SVG Chart
    renderFinancialChart('dash-chart-svg', store.getMonthlySales());
  }

  // ==========================================
  // SVG FINANCIAL CHART RENDERER
  // ==========================================
  function renderFinancialChart(svgId, salesData) {
    const svg = document.getElementById(svgId);
    if (!svg || !salesData || salesData.length === 0) return;

    const maxVal = Math.max(...salesData.map(d => Math.max(d.revenue, d.target || 0))) * 1.15;
    const minVal = 0;
    const width = 800;
    const height = 240;
    const padding = { top: 20, right: 30, bottom: 40, left: 60 };

    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const pointsRevenue = salesData.map((d, i) => {
      const x = padding.left + (i / (salesData.length - 1)) * chartW;
      const y = padding.top + chartH - ((d.revenue - minVal) / (maxVal - minVal)) * chartH;
      return { x, y, data: d };
    });

    const pointsExpenses = salesData.map((d, i) => {
      const x = padding.left + (i / (salesData.length - 1)) * chartW;
      const y = padding.top + chartH - ((d.expenses - minVal) / (maxVal - minVal)) * chartH;
      return { x, y, data: d };
    });

    // Create Path Strings
    let revenuePath = `M ${pointsRevenue[0].x} ${pointsRevenue[0].y}`;
    let revenueArea = `M ${pointsRevenue[0].x} ${padding.top + chartH} L ${pointsRevenue[0].x} ${pointsRevenue[0].y}`;
    for (let i = 1; i < pointsRevenue.length; i++) {
      const prev = pointsRevenue[i - 1];
      const curr = pointsRevenue[i];
      const cx = (prev.x + curr.x) / 2;
      revenuePath += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
      revenueArea += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    revenueArea += ` L ${pointsRevenue[pointsRevenue.length - 1].x} ${padding.top + chartH} Z`;

    let expensePath = `M ${pointsExpenses[0].x} ${pointsExpenses[0].y}`;
    for (let i = 1; i < pointsExpenses.length; i++) {
      const prev = pointsExpenses[i - 1];
      const curr = pointsExpenses[i];
      const cx = (prev.x + curr.x) / 2;
      expensePath += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }

    // Grid lines & labels
    let gridLinesSvg = '';
    const gridCount = 4;
    for (let i = 0; i <= gridCount; i++) {
      const val = minVal + (i / gridCount) * maxVal;
      const y = padding.top + chartH - (i / gridCount) * chartH;
      gridLinesSvg += `
        <line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" stroke="#e5e7eb" stroke-dasharray="3,3" />
        <text x="${padding.left - 8}" y="${y + 4}" text-anchor="end" fill="#9ca3af" font-size="10" font-family="Cairo, sans-serif">${Math.round(val / 1000)}k</text>
      `;
    }

    // Month X-Axis labels
    let monthLabelsSvg = '';
    pointsRevenue.forEach((pt, idx) => {
      // Show every month or every 2 months on smaller render
      monthLabelsSvg += `
        <text x="${pt.x}" y="${height - 12}" text-anchor="middle" fill="#6b7280" font-size="11" font-family="Cairo, sans-serif" font-weight="500">${pt.data.month}</text>
      `;
    });

    // Dots & Interactive Tooltips
    let dotsSvg = '';
    pointsRevenue.forEach((pt, idx) => {
      dotsSvg += `
        <g class="chart-point group cursor-pointer" data-month="${pt.data.month}" data-rev="${pt.data.revenue}" data-exp="${pt.data.expenses}">
          <circle cx="${pt.x}" cy="${pt.y}" r="4.5" fill="#2563eb" stroke="#ffffff" stroke-width="2" class="transition-transform group-hover:scale-150" />
          <circle cx="${pointsExpenses[idx].x}" cy="${pointsExpenses[idx].y}" r="3.5" fill="#64748b" stroke="#ffffff" stroke-width="1.5" />
        </g>
      `;
    });

    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.innerHTML = `
      <defs>
        <linearGradient id="chartRevGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2563eb" stop-opacity="0.25" />
          <stop offset="100%" stop-color="#2563eb" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      ${gridLinesSvg}
      <path d="${revenueArea}" fill="url(#chartRevGrad)" />
      <path d="${revenuePath}" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" />
      <path d="${expensePath}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4,4" stroke-linecap="round" />
      ${monthLabelsSvg}
      ${dotsSvg}
    `;
  }

  // ==========================================
  // 2. EMPLOYEES VIEW
  // ==========================================
  function renderEmployees(metrics) {
    const employees = store.getEmployees();
    const depts = store.getDepartments();

    // Populate Department Filter Select if not already
    const deptSelect = document.getElementById('empDeptFilter');
    if (deptSelect && deptSelect.children.length <= 1) {
      deptSelect.innerHTML = `<option value="all">جميع الأقسام (${employees.length})</option>` +
        depts.map(d => `<option value="${d.id}">${d.name} (${d.headcount})</option>`).join('');
    }

    // Filter employees
    const filtered = employees.filter(emp => {
      const matchSearch = !uiState.employeeSearch || 
        emp.name.toLowerCase().includes(uiState.employeeSearch.toLowerCase()) ||
        emp.role.toLowerCase().includes(uiState.employeeSearch.toLowerCase()) ||
        emp.email.toLowerCase().includes(uiState.employeeSearch.toLowerCase()) ||
        emp.id.toLowerCase().includes(uiState.employeeSearch.toLowerCase());

      const matchDept = uiState.employeeDeptFilter === 'all' || emp.department === uiState.employeeDeptFilter;
      const matchStatus = uiState.employeeStatusFilter === 'all' || emp.status === uiState.employeeStatusFilter;

      return matchSearch && matchDept && matchStatus;
    });

    const countEl = document.getElementById('employeesCountBadge');
    if (countEl) countEl.textContent = `${filtered.length} موظف`;

    const tbody = document.getElementById('employeesTableBody');
    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-12">
            <div class="flex flex-col items-center justify-center text-on-surface-variant">
              <span class="material-symbols-outlined text-4xl text-gray-400 mb-2">person_search</span>
              <p class="text-base font-semibold">لم يتم العثور على موظفين مطابقين للبحث</p>
              <p class="text-xs text-gray-500 mt-1">جرب تغيير كلمات البحث أو إعادة تعيين الفلاتر.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(emp => {
      const statusBadge = {
        'نشط': 'bg-emerald-50 text-emerald-700 border-emerald-200',
        'إجازة': 'bg-amber-50 text-amber-700 border-amber-200',
        'تدريب': 'bg-sky-50 text-sky-700 border-sky-200'
      }[emp.status] || 'bg-gray-50 text-gray-700 border-gray-200';

      const perfColor = emp.performanceScore >= 90 ? 'text-emerald-600 bg-emerald-50' :
                        emp.performanceScore >= 80 ? 'text-blue-600 bg-blue-50' : 'text-amber-600 bg-amber-50';

      return `
        <tr class="hover:bg-surface-container-low transition-colors cursor-pointer border-b border-outline-variant/50" onclick="window.openEmployeeModal('${emp.id}')">
          <td class="py-3.5 px-4">
            <div class="flex items-center gap-3">
              <img src="${emp.avatar || window.DEFAULT_AVATAR}" alt="${emp.name}" class="w-9 h-9 rounded-full object-cover border border-outline-variant/60 flex-shrink-0" onerror="this.src=window.DEFAULT_AVATAR" />
              <div>
                <p class="font-bold text-sm text-on-surface">${emp.name}</p>
                <p class="text-xs text-on-surface-variant">${emp.email}</p>
              </div>
            </div>
          </td>
          <td class="py-3.5 px-4 font-medium text-sm text-on-surface">${emp.role}</td>
          <td class="py-3.5 px-4">
            <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-surface-container text-on-surface">
              ${emp.deptName}
            </span>
          </td>
          <td class="py-3.5 px-4">
            <span class="text-xs font-bold px-2.5 py-1 rounded-full ${perfColor}">
              ${emp.performanceScore}%
            </span>
          </td>
          <td class="py-3.5 px-4 font-semibold text-sm text-on-surface dir-ltr text-right">${emp.salary.toLocaleString()} ر.س</td>
          <td class="py-3.5 px-4">
            <span class="text-xs font-medium px-2 py-0.5 rounded-md border ${statusBadge}">
              ${emp.status}
            </span>
          </td>
          <td class="py-3.5 px-4 text-xs text-on-surface-variant">${emp.joinDate}</td>
        </tr>
      `;
    }).join('');
  }

  // Employee Detail Modal
  window.openEmployeeModal = function(id) {
    const emp = store.getEmployeeById(id);
    if (!emp) return;

    uiState.selectedEmployeeId = id;
    const modal = document.getElementById('employeeDetailModal');
    if (!modal) return;

    document.getElementById('modalEmpAvatar').src = emp.avatar;
    document.getElementById('modalEmpName').textContent = emp.name;
    document.getElementById('modalEmpRole').textContent = emp.role;
    document.getElementById('modalEmpDept').textContent = emp.deptName;
    document.getElementById('modalEmpEmail').textContent = emp.email;
    document.getElementById('modalEmpPhone').textContent = emp.phone;
    document.getElementById('modalEmpSalary').textContent = `${emp.salary.toLocaleString()} ر.س`;
    document.getElementById('modalEmpScore').textContent = `${emp.performanceScore}/100`;
    document.getElementById('modalEmpStatus').textContent = emp.status;
    document.getElementById('modalEmpJoinDate').textContent = emp.joinDate;
    document.getElementById('modalEmpAttendance').textContent = emp.attendanceRate || "96.5%";
    document.getElementById('modalEmpNotes').textContent = emp.notes || "لا توجد ملاحظات إضافية.";

    const skillsContainer = document.getElementById('modalEmpSkills');
    if (skillsContainer) {
      skillsContainer.innerHTML = (emp.skills || []).map(s => `
        <span class="text-xs font-medium px-2.5 py-1 bg-surface-container rounded-md text-on-surface">${s}</span>
      `).join('');
    }

    modal.classList.remove('hidden');
  };

  window.closeEmployeeModal = function() {
    const modal = document.getElementById('employeeDetailModal');
    if (modal) modal.classList.add('hidden');
  };

  // Add Employee Modal
  window.openAddEmployeeModal = function() {
    const modal = document.getElementById('addEmployeeModal');
    if (modal) modal.classList.remove('hidden');
  };

  window.closeAddEmployeeModal = function() {
    const modal = document.getElementById('addEmployeeModal');
    if (modal) modal.classList.add('hidden');
  };

  // Handle Add Employee Form Submit
  const addEmpForm = document.getElementById('addEmployeeForm');
  if (addEmpForm) {
    addEmpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(addEmpForm);
      const newEmpData = {
        name: formData.get('name'),
        role: formData.get('role'),
        department: formData.get('department'),
        gender: formData.get('gender') || 'male',
        salary: Number(formData.get('salary')),
        performanceScore: Number(formData.get('performanceScore')),
        status: formData.get('status'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        joinDate: formData.get('joinDate') || new Date().toISOString().split('T')[0],
        skills: formData.get('skills') ? formData.get('skills').split(',').map(s => s.trim()) : ['مهارات متقدمة'],
        notes: formData.get('notes')
      };

      store.addEmployee(newEmpData);
      addEmpForm.reset();
      window.closeAddEmployeeModal();
      window.showToast(`تمت إضافة الموظف "${newEmpData.name}" بنجاح!`, 'success');
    });
  }

  // Search & Filter event listeners
  const empSearchInput = document.getElementById('empSearchInput');
  if (empSearchInput) {
    empSearchInput.addEventListener('input', (e) => {
      uiState.employeeSearch = e.target.value;
      renderEmployees(store.getCalculatedMetrics());
    });
  }

  const empDeptFilter = document.getElementById('empDeptFilter');
  if (empDeptFilter) {
    empDeptFilter.addEventListener('change', (e) => {
      uiState.employeeDeptFilter = e.target.value;
      renderEmployees(store.getCalculatedMetrics());
    });
  }

  const empStatusFilter = document.getElementById('empStatusFilter');
  if (empStatusFilter) {
    empStatusFilter.addEventListener('change', (e) => {
      uiState.employeeStatusFilter = e.target.value;
      renderEmployees(store.getCalculatedMetrics());
    });
  }

  // ==========================================
  // 3. DEPARTMENTS VIEW
  // ==========================================
  function renderDepartments(metrics) {
    const container = document.getElementById('departmentsGrid');
    if (!container) return;

    container.innerHTML = metrics.departments.map(dept => `
      <div class="bg-surface border border-outline-variant rounded-xl p-5 flex flex-col justify-between gap-4 shadow-sm hover:border-primary transition-all duration-200">
        <div>
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2.5">
              <div class="w-10 h-10 rounded-lg flex items-center justify-center" style="background-color: ${dept.color}15; color: ${dept.color}">
                <span class="material-symbols-outlined">${dept.icon || 'domain'}</span>
              </div>
              <div>
                <h3 class="font-bold text-base text-on-surface">${dept.name}</h3>
                <p class="text-xs text-on-surface-variant">${dept.nameEn}</p>
              </div>
            </div>
            <span class="text-xs font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
              ${dept.avgPerformance}% أداء
            </span>
          </div>

          <p class="text-xs text-on-surface-variant leading-relaxed mb-4">${dept.description}</p>

          <div class="grid grid-cols-2 gap-3 py-3 border-y border-outline-variant/60">
            <div>
              <span class="text-[11px] text-on-surface-variant block">مدير القسم</span>
              <span class="font-semibold text-xs text-on-surface">${dept.manager}</span>
            </div>
            <div>
              <span class="text-[11px] text-on-surface-variant block">فريق العمل</span>
              <span class="font-bold text-sm text-on-surface">${dept.headcount} موظف</span>
            </div>
            <div>
              <span class="text-[11px] text-on-surface-variant block">الميزانية التقديرية</span>
              <span class="font-semibold text-xs text-on-surface">${dept.budget.toLocaleString()} ر.س</span>
            </div>
            <div>
              <span class="text-[11px] text-on-surface-variant block">المساهمة في الدخل</span>
              <span class="font-bold text-xs text-primary">${dept.revenueSharePct}%</span>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-between pt-1">
          <span class="text-xs text-on-surface-variant">إجمالي الرواتب: <b class="text-on-surface">${dept.totalSalary.toLocaleString()} ر.س</b></span>
          <button class="text-xs font-bold text-primary hover:text-primary-container flex items-center gap-1 transition-colors" onclick="window.openDeptDetailModal('${dept.id}')">
            عرض الموظفين
            <span class="material-symbols-outlined text-sm">arrow_back</span>
          </button>
        </div>
      </div>
    `).join('');
  }

  window.openDeptDetailModal = function(deptId) {
    const dept = store.getDepartmentById(deptId);
    if (!dept) return;

    const modal = document.getElementById('deptDetailModal');
    if (!modal) return;

    document.getElementById('modalDeptTitle').textContent = `قسم ${dept.name}`;
    document.getElementById('modalDeptManager').textContent = dept.manager;
    document.getElementById('modalDeptHeadcount').textContent = `${dept.headcount} موظف`;
    document.getElementById('modalDeptScore').textContent = `${dept.avgPerformance}%`;

    const listContainer = document.getElementById('modalDeptEmployeesList');
    if (listContainer) {
      listContainer.innerHTML = (dept.employees || []).map(e => `
        <div class="flex items-center justify-between p-3 rounded-lg bg-surface-container-low hover:bg-surface-container cursor-pointer transition-colors" onclick="window.closeDeptDetailModal(); window.openEmployeeModal('${e.id}')">
          <div class="flex items-center gap-3">
            <img src="${e.avatar || window.DEFAULT_AVATAR}" alt="${e.name}" class="w-8 h-8 rounded-full object-cover border border-outline-variant/60 flex-shrink-0" onerror="this.src=window.DEFAULT_AVATAR" />
            <div>
              <p class="font-bold text-xs text-on-surface">${e.name}</p>
              <p class="text-[11px] text-on-surface-variant">${e.role}</p>
            </div>
          </div>
          <div class="text-left">
            <span class="text-xs font-bold text-primary">${e.performanceScore}%</span>
            <span class="block text-[10px] text-gray-500">${e.salary.toLocaleString()} ر.س</span>
          </div>
        </div>
      `).join('');
    }

    modal.classList.remove('hidden');
  };

  window.closeDeptDetailModal = function() {
    const modal = document.getElementById('deptDetailModal');
    if (modal) modal.classList.add('hidden');
  };

  // ==========================================
  // 4. SALES & REVENUE VIEW
  // ==========================================
  function renderSales(metrics) {
    const sales = store.getMonthlySales();
    
    // Highlights
    document.getElementById('sales-annual-revenue').textContent = `${metrics.totalAnnualRevenue.toLocaleString()} ر.س`;
    document.getElementById('sales-annual-profit').textContent = `${metrics.totalAnnualProfit.toLocaleString()} ر.س`;
    document.getElementById('sales-best-month').textContent = `${metrics.bestSalesMonth.month} (${metrics.bestSalesMonth.revenue.toLocaleString()} ر.س)`;
    document.getElementById('sales-profit-margin').textContent = `${((metrics.totalAnnualProfit / metrics.totalAnnualRevenue) * 100).toFixed(1)}%`;

    // Render big sales chart
    renderFinancialChart('sales-full-chart-svg', sales);

    // Render 12 months ledger table
    const tbody = document.getElementById('salesTableBody');
    if (tbody) {
      tbody.innerHTML = sales.map(m => {
        const isBest = m.month === metrics.bestSalesMonth.month;
        const isLowest = m.month === metrics.lowestSalesMonth.month;
        const growthColor = m.growthPct >= 0 ? 'text-emerald-600' : 'text-rose-600';

        return `
          <tr class="border-b border-outline-variant/60 hover:bg-surface-container-low transition-colors ${isBest ? 'bg-blue-50/50' : ''}">
            <td class="py-3 px-4 font-bold text-sm text-on-surface flex items-center gap-2">
              ${m.month}
              ${isBest ? '<span class="text-[10px] bg-primary text-white px-2 py-0.5 rounded-full">الأعلى</span>' : ''}
              ${isLowest ? '<span class="text-[10px] bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full">الأقل</span>' : ''}
            </td>
            <td class="py-3 px-4 font-semibold text-sm text-on-surface">${m.revenue.toLocaleString()} ر.س</td>
            <td class="py-3 px-4 text-xs text-on-surface-variant">${m.expenses.toLocaleString()} ر.س</td>
            <td class="py-3 px-4 font-bold text-sm text-emerald-600">${m.profit.toLocaleString()} ر.س</td>
            <td class="py-3 px-4 text-xs text-on-surface-variant">${m.target.toLocaleString()} ر.س</td>
            <td class="py-3 px-4 font-bold text-xs ${growthColor} dir-ltr text-right">${m.growthPct > 0 ? '+' : ''}${m.growthPct}%</td>
            <td class="py-3 px-4 text-xs text-center font-medium">${m.dealsCount}</td>
          </tr>
        `;
      }).join('');
    }
  }

  // ==========================================
  // 5. INSIGHTS VIEW
  // ==========================================
  function renderInsights(metrics) {
    const container = document.getElementById('insightsCardsContainer');
    if (!container) return;

    const insights = store.getInsights();
    container.innerHTML = insights.map(ins => `
      <div class="bg-surface border border-outline-variant rounded-xl p-5 flex flex-col justify-between gap-4 shadow-sm hover:shadow-md transition-all">
        <div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-bold px-2.5 py-1 rounded-md border ${ins.badgeColor}">
              ${ins.badge}
            </span>
            <div class="text-left">
              <span class="text-base font-bold text-primary block">${ins.metric}</span>
              <span class="text-[10px] text-on-surface-variant">${ins.metricLabel}</span>
            </div>
          </div>

          <h3 class="font-bold text-base text-on-surface mb-2">${ins.title}</h3>
          <p class="text-xs text-on-surface-variant leading-relaxed">${ins.description}</p>
        </div>

        <div class="pt-3 border-t border-outline-variant/50 flex justify-end">
          <button class="text-xs font-bold text-primary hover:text-primary-container flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors" onclick="handleInsightAction('${ins.id}')">
            ${ins.actionText}
            <span class="material-symbols-outlined text-sm">arrow_back</span>
          </button>
        </div>
      </div>
    `).join('');
  }

  window.handleInsightAction = function(insightId) {
    const insights = store.getInsights();
    const ins = insights.find(i => i.id === insightId);
    if (!ins) return;

    if (ins.actionRoute) {
      window.location.hash = ins.actionRoute;
    } else if (ins.actionEmployeeId) {
      window.openEmployeeModal(ins.actionEmployeeId);
    } else if (ins.actionModal === 'addEmployeeModal') {
      window.openAddEmployeeModal();
    }
  };

  // ==========================================
  // 6. DATA MANAGEMENT VIEW
  // ==========================================
  function renderDataManagement(metrics) {
    const catalogueContainer = document.getElementById('datasetsCatalogueGrid');
    if (catalogueContainer) {
      catalogueContainer.innerHTML = (store.state.datasetsMetadata || []).map(ds => `
        <div class="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col justify-between gap-3 shadow-sm hover:border-primary transition-all">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-surface-container text-on-surface">${ds.category}</span>
            <span class="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> ${ds.status}
            </span>
          </div>
          <div>
            <h4 class="font-bold text-sm text-on-surface">${ds.name}</h4>
            <p class="text-xs text-on-surface-variant mt-0.5">${ds.recordsCount} سجل • ${ds.size}</p>
          </div>
          <div class="pt-2 border-t border-outline-variant/40 flex items-center justify-between text-[11px] text-on-surface-variant">
            <span>تحديث: ${ds.lastUpdated}</span>
            <button class="text-primary font-bold hover:underline" onclick="window.switchDataTab('${ds.id.replace('dataset-', '')}')">استعراض</button>
          </div>
        </div>
      `).join('');
    }

    renderRawDataViewer();
  }

  window.switchDataTab = function(tabName) {
    uiState.dataMgmtTab = tabName;
    document.querySelectorAll('[data-datamgmt-tab]').forEach(btn => {
      if (btn.getAttribute('data-datamgmt-tab') === tabName) {
        btn.classList.add('bg-primary', 'text-white');
        btn.classList.remove('bg-surface-container', 'text-on-surface');
      } else {
        btn.classList.remove('bg-primary', 'text-white');
        btn.classList.add('bg-surface-container', 'text-on-surface');
      }
    });
    renderRawDataViewer();
  };

  function renderRawDataViewer() {
    const tableHeader = document.getElementById('rawDataTableHeader');
    const tableBody = document.getElementById('rawDataBody');
    if (!tableHeader || !tableBody) return;

    if (uiState.dataMgmtTab === 'employees') {
      const emps = store.getEmployees();
      tableHeader.innerHTML = `
        <th class="py-2.5 px-3 text-right">المعرف</th>
        <th class="py-2.5 px-3 text-right">الاسم</th>
        <th class="py-2.5 px-3 text-right">القسم</th>
        <th class="py-2.5 px-3 text-right">المسمى</th>
        <th class="py-2.5 px-3 text-right">الراتب</th>
        <th class="py-2.5 px-3 text-right">الأداء</th>
        <th class="py-2.5 px-3 text-right">الحالة</th>
      `;
      tableBody.innerHTML = emps.map(e => `
        <tr class="border-b border-outline-variant/40 text-xs">
          <td class="py-2 px-3 font-mono text-gray-500">${e.id}</td>
          <td class="py-2 px-3 font-bold">${e.name}</td>
          <td class="py-2 px-3">${e.deptName}</td>
          <td class="py-2 px-3">${e.role}</td>
          <td class="py-2 px-3 font-semibold">${e.salary.toLocaleString()} ر.س</td>
          <td class="py-2 px-3 font-bold text-primary">${e.performanceScore}%</td>
          <td class="py-2 px-3">${e.status}</td>
        </tr>
      `).join('');
    } else if (uiState.dataMgmtTab === 'sales') {
      const sales = store.getMonthlySales();
      tableHeader.innerHTML = `
        <th class="py-2.5 px-3 text-right">الشهر</th>
        <th class="py-2.5 px-3 text-right">الإيرادات</th>
        <th class="py-2.5 px-3 text-right">المصروفات</th>
        <th class="py-2.5 px-3 text-right">صافي الأرباح</th>
        <th class="py-2.5 px-3 text-right">المستهدف</th>
        <th class="py-2.5 px-3 text-right">النمو</th>
      `;
      tableBody.innerHTML = sales.map(s => `
        <tr class="border-b border-outline-variant/40 text-xs">
          <td class="py-2 px-3 font-bold">${s.month}</td>
          <td class="py-2 px-3">${s.revenue.toLocaleString()} ر.س</td>
          <td class="py-2 px-3">${s.expenses.toLocaleString()} ر.س</td>
          <td class="py-2 px-3 font-bold text-emerald-600">${s.profit.toLocaleString()} ر.س</td>
          <td class="py-2 px-3">${s.target.toLocaleString()} ر.س</td>
          <td class="py-2 px-3 font-bold ${s.growthPct>=0?'text-emerald-600':'text-rose-600'}">${s.growthPct}%</td>
        </tr>
      `).join('');
    } else {
      const depts = store.getDepartments();
      tableHeader.innerHTML = `
        <th class="py-2.5 px-3 text-right">القسم</th>
        <th class="py-2.5 px-3 text-right">المدير</th>
        <th class="py-2.5 px-3 text-right">الموظفين</th>
        <th class="py-2.5 px-3 text-right">الميزانية</th>
        <th class="py-2.5 px-3 text-right">متوسط الأداء</th>
      `;
      tableBody.innerHTML = depts.map(d => `
        <tr class="border-b border-outline-variant/40 text-xs">
          <td class="py-2 px-3 font-bold">${d.name}</td>
          <td class="py-2 px-3">${d.manager}</td>
          <td class="py-2 px-3 font-bold">${d.headcount}</td>
          <td class="py-2 px-3">${d.budget.toLocaleString()} ر.س</td>
          <td class="py-2 px-3 font-bold text-primary">${d.avgPerformance}%</td>
        </tr>
      `).join('');
    }
  }

  // File Upload Simulation
  const dropArea = document.getElementById('dataDropArea');
  const fileInput = document.getElementById('dataFileInput');

  if (dropArea && fileInput) {
    ['dragenter', 'dragover'].forEach(eventName => {
      dropArea.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropArea.classList.add('border-primary', 'bg-primary/5');
      }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropArea.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropArea.classList.remove('border-primary', 'bg-primary/5');
      }, false);
    });

    dropArea.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      const files = dt.files;
      handleUploadedFiles(files);
    });

    fileInput.addEventListener('change', (e) => {
      handleUploadedFiles(e.target.files);
    });
  }

  function handleUploadedFiles(files) {
    if (!files || files.length === 0) return;
    const file = files[0];
    window.showToast(`تم استيراد الملف "${file.name}" ومعالجته بنجاح (محاكاة البيانات)!`, 'success');
  }

  // Export Data Actions
  window.exportDataJSON = function() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(store.state, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", "companylens_data_export.json");
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
    window.showToast("تم تصدير البيانات بصيغة JSON بنجاح!", "info");
  };

  window.resetDemoData = function() {
    if (confirm("هل تريد بالتأكيد إعادة تعيين البيانات التجريبية إلى الوضع الافتراضي؟")) {
      store.resetToDefault();
      window.showToast("تمت استعادة البيانات الافتراضية بنجاح!", "success");
    }
  };

  // ==========================================
  // 7. ASK DATA (AI QUERY VIEW)
  // ==========================================
  function renderAskData(metrics) {
    const chatContainer = document.getElementById('chatMessagesContainer');
    if (!chatContainer) return;

    chatContainer.innerHTML = uiState.chatMessages.map(msg => {
      if (msg.sender === 'user') {
        return `
          <div class="flex justify-end mb-4">
            <div class="bg-primary text-white rounded-2xl rounded-tr-none px-5 py-3 max-w-xl shadow-sm text-sm">
              <p class="font-medium">${msg.text}</p>
            </div>
          </div>
        `;
      } else {
        let kpisHtml = '';
        if (msg.kpis && msg.kpis.length > 0) {
          kpisHtml = `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 my-3">
              ${msg.kpis.map(k => `
                <div class="p-3 bg-surface-container-low rounded-lg border border-outline-variant/50">
                  <span class="text-[11px] text-on-surface-variant block font-medium">${k.label}</span>
                  <span class="text-base font-bold text-primary block mt-0.5">${k.value}</span>
                  ${k.sub ? `<span class="text-[10px] text-gray-500 block mt-0.5">${k.sub}</span>` : ''}
                </div>
              `).join('')}
            </div>
          `;
        }

        let tableHtml = '';
        if (msg.table) {
          tableHtml = `
            <div class="overflow-x-auto my-3 rounded-lg border border-outline-variant/60">
              <table class="w-full text-xs text-right bg-surface">
                <thead class="bg-surface-container-low border-b border-outline-variant/60 font-semibold text-on-surface">
                  <tr>
                    ${msg.table.headers.map(h => `<th class="py-2 px-3">${h}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${msg.table.rows.map(row => `
                    <tr class="border-b border-outline-variant/40 hover:bg-surface-container-low/50">
                      ${row.map(cell => `<td class="py-2 px-3 text-on-surface">${cell}</td>`).join('')}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `;
        }

        let suggestionsHtml = '';
        if (msg.suggestions && msg.suggestions.length > 0) {
          suggestionsHtml = `
            <div class="flex flex-wrap gap-2 mt-3 pt-3 border-t border-outline-variant/50">
              ${msg.suggestions.map(s => `
                <button class="text-xs px-3 py-1 rounded-full bg-surface-container hover:bg-primary/10 hover:text-primary transition-colors text-on-surface-variant font-medium" onclick="window.sendAskQuery('${s}')">
                  ${s}
                </button>
              `).join('')}
            </div>
          `;
        }

        return `
          <div class="flex items-start gap-3 mb-6">
            <div class="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-1">
              <span class="material-symbols-outlined text-lg">smart_toy</span>
            </div>
            <div class="bg-surface border border-outline-variant rounded-2xl rounded-tl-none p-4 max-w-3xl shadow-sm text-sm text-on-surface flex-1">
              ${msg.badge ? `<span class="text-[10px] font-bold px-2 py-0.5 rounded bg-primary/10 text-primary mb-2 inline-block">${msg.badge}</span>` : ''}
              <div class="prose prose-sm text-on-surface leading-relaxed">${msg.text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}</div>
              ${kpisHtml}
              ${tableHtml}
              ${suggestionsHtml}
            </div>
          </div>
        `;
      }
    }).join('');

    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  window.sendAskQuery = function(queryText) {
    if (!queryText || !queryText.trim()) return;

    // Add user message
    uiState.chatMessages.push({
      sender: 'user',
      text: queryText
    });

    renderAskData(store.getCalculatedMetrics());

    // Show simulated typing
    const chatContainer = document.getElementById('chatMessagesContainer');
    const typingIndicator = document.createElement('div');
    typingIndicator.id = 'typingIndicator';
    typingIndicator.className = 'flex items-center gap-2 text-xs text-on-surface-variant py-2 px-4';
    typingIndicator.innerHTML = `
      <span class="material-symbols-outlined text-sm animate-spin">sync</span>
      <span>جاري تحليل البيانات واستخراج الإجابة...</span>
    `;
    if (chatContainer) chatContainer.appendChild(typingIndicator);

    setTimeout(() => {
      if (typingIndicator) typingIndicator.remove();
      const response = askEngine.processQuery(queryText);
      uiState.chatMessages.push({
        sender: 'bot',
        text: response.text,
        badge: response.badge,
        kpis: response.kpis,
        table: response.table,
        suggestions: response.suggestions
      });
      renderAskData(store.getCalculatedMetrics());
    }, 450);
  };

  const askChatForm = document.getElementById('askChatForm');
  const askChatInput = document.getElementById('askChatInput');
  if (askChatForm && askChatInput) {
    askChatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = askChatInput.value;
      if (q.trim()) {
        window.sendAskQuery(q);
        askChatInput.value = '';
      }
    });
  }

  // Global Quick Search in Header
  const globalSearchInput = document.getElementById('globalSearchInput');
  if (globalSearchInput) {
    globalSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const query = globalSearchInput.value.trim();
        if (query) {
          window.location.hash = '#/ask-data';
          setTimeout(() => {
            window.sendAskQuery(query);
            globalSearchInput.value = '';
          }, 200);
        }
      }
    });
  }

  // Initial routing execution
  handleRoute();
});
