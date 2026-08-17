/**
 * CompanyLens Reactive Local State Store
 * Handles persistence, calculations, and state change listeners
 */

class CompanyLensStore {
  constructor() {
    this.STORAGE_KEY = 'companylens_state_v1';
    this.listeners = [];
    this.state = this.loadState();
  }

  loadState() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.employees)) {
          parsed.employees = parsed.employees.map(e => {
            return {
              ...e,
              avatar: window.DEFAULT_AVATAR || (window.getAvatarUrl ? window.getAvatarUrl() : "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23e2e8f0'/><circle cx='50' cy='36' r='16' fill='%23475569'/><path d='M50 56C36.7 56 26 66.7 26 80c0 6.6 5.4 12 12 12h24c6.6 0 12-5.4 12-12 0-13.3-10.7-24-24-24z' fill='%23475569'/></svg>")
            };
          });
        }
        return parsed;
      }
    } catch (e) {
      console.warn("Could not load from localStorage, falling back to default data:", e);
    }
    return JSON.parse(JSON.stringify(window.COMPANYLENS_DEFAULT_DATA));
  }

  saveState() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error("Failed to save state to localStorage:", e);
    }
    this.notify();
  }

  resetToDefault() {
    this.state = JSON.parse(JSON.stringify(window.COMPANYLENS_DEFAULT_DATA));
    this.saveState();
    return this.state;
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(fn => {
      try {
        fn(this.state, this.getCalculatedMetrics());
      } catch (err) {
        console.error("Error in state subscriber:", err);
      }
    });
  }

  // ---- Getters & Computations ----

  getEmployees() {
    return this.state.employees || [];
  }

  getEmployeeById(id) {
    return this.getEmployees().find(e => e.id === id);
  }

  getDepartments() {
    const employees = this.getEmployees();
    return (this.state.departments || []).map(dept => {
      const deptEmployees = employees.filter(e => e.department === dept.id);
      const headcount = deptEmployees.length;
      const totalScore = deptEmployees.reduce((acc, curr) => acc + (Number(curr.performanceScore) || 0), 0);
      const avgScore = headcount > 0 ? (totalScore / headcount).toFixed(1) : dept.avgPerformance;
      const totalSalary = deptEmployees.reduce((acc, curr) => acc + (Number(curr.salary) || 0), 0);

      return {
        ...dept,
        headcount,
        avgPerformance: Number(avgScore),
        totalSalary,
        employees: deptEmployees
      };
    });
  }

  getDepartmentById(id) {
    return this.getDepartments().find(d => d.id === id);
  }

  getMonthlySales() {
    return this.state.monthlySales || [];
  }

  getCalculatedMetrics() {
    const employees = this.getEmployees();
    const departments = this.getDepartments();
    const monthlySales = this.getMonthlySales();

    const totalEmployees = employees.length;
    const activeEmployees = employees.filter(e => e.status === 'نشط').length;
    
    // Average performance
    const totalPerf = employees.reduce((acc, curr) => acc + (Number(curr.performanceScore) || 0), 0);
    const avgPerformance = totalEmployees > 0 ? (totalPerf / totalEmployees).toFixed(1) : "0.0";

    // Financial calculations
    const latestMonth = monthlySales[monthlySales.length - 1] || { revenue: 0, expenses: 0, profit: 0, growthPct: 0 };
    const previousMonth = monthlySales[monthlySales.length - 2] || latestMonth;
    
    const currentMonthRevenue = latestMonth.revenue;
    const currentMonthExpenses = latestMonth.expenses;
    const currentMonthProfit = latestMonth.profit;
    const currentMonthGrowth = latestMonth.growthPct;

    const totalAnnualRevenue = monthlySales.reduce((acc, m) => acc + (Number(m.revenue) || 0), 0);
    const totalAnnualExpenses = monthlySales.reduce((acc, m) => acc + (Number(m.expenses) || 0), 0);
    const totalAnnualProfit = monthlySales.reduce((acc, m) => acc + (Number(m.profit) || 0), 0);
    
    // Best & Lowest month
    let bestSalesMonth = monthlySales[0];
    let lowestSalesMonth = monthlySales[0];
    monthlySales.forEach(m => {
      if (m.revenue > (bestSalesMonth?.revenue || 0)) bestSalesMonth = m;
      if (m.revenue < (lowestSalesMonth?.revenue || Infinity)) lowestSalesMonth = m;
    });

    // Best department
    const sortedDepts = [...departments].sort((a, b) => b.avgPerformance - a.avgPerformance);
    const bestDept = sortedDepts[0] || null;
    const lowestDept = sortedDepts[sortedDepts.length - 1] || null;

    // Total Salaries
    const totalSalariesMonthly = employees.reduce((acc, e) => acc + (Number(e.salary) || 0), 0);

    return {
      totalEmployees,
      activeEmployees,
      avgPerformance: Number(avgPerformance),
      departmentsCount: departments.length,
      currentMonthRevenue,
      currentMonthExpenses,
      currentMonthProfit,
      currentMonthGrowth,
      totalAnnualRevenue,
      totalAnnualExpenses,
      totalAnnualProfit,
      bestSalesMonth,
      lowestSalesMonth,
      bestDept,
      lowestDept,
      totalSalariesMonthly,
      departments,
      latestMonth
    };
  }

  getInsights() {
    const metrics = this.getCalculatedMetrics();
    const depts = metrics.departments;
    const employees = this.getEmployees();

    const topPerformer = [...employees].sort((a, b) => b.performanceScore - a.performanceScore)[0];
    const topRevenueDept = [...depts].sort((a, b) => (b.annualRevenueContribution || 0) - (a.annualRevenueContribution || 0))[0];

    const insights = [
      {
        id: "insight-best-dept",
        type: "success",
        badge: "الأعلى أداءً",
        badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
        icon: "verified",
        title: `قسم ${metrics.bestDept?.name || 'تقنية المعلومات'} يتصدر مؤشرات الأداء`,
        description: `سجل قسم ${metrics.bestDept?.name} متوسط أداء استثنائي يبلغ ${metrics.bestDept?.avgPerformance}٪ متجاوزاً مستهدف الربع الحالي، بقيادة ${metrics.bestDept?.manager}.`,
        metric: `${metrics.bestDept?.avgPerformance}%`,
        metricLabel: "متوسط الأداء",
        actionText: "عرض موظفي القسم",
        actionRoute: `#/departments`
      },
      {
        id: "insight-revenue-growth",
        type: "primary",
        badge: "نمو مالي",
        badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
        icon: "trending_up",
        title: `نمو الإيرادات بنسبة +${metrics.currentMonthGrowth}٪ في شهر ${metrics.latestMonth?.month || 'ديسمبر'}`,
        description: `وصلت الإيرادات الشهرية إلى ${metrics.currentMonthRevenue.toLocaleString()} ر.س مع زيادة في حجم الصفقات المبرمة بنسبة 18٪ مقارنة بالمعدل السنوي.`,
        metric: `${metrics.currentMonthRevenue.toLocaleString()} ر.س`,
        metricLabel: "إيرادات الشهر الحالي",
        actionText: "تفاصيل المبيعات",
        actionRoute: `#/sales`
      },
      {
        id: "insight-top-talent",
        type: "info",
        badge: "تميز وظيفي",
        badgeColor: "bg-purple-100 text-purple-800 border-purple-300",
        icon: "star",
        title: `الموظف الأكثر تميزاً: ${topPerformer?.name || 'م. ريان القحطاني'}`,
        description: `حقق ${topPerformer?.name} (${topPerformer?.role}) أعلى تقييم أداء (${topPerformer?.performanceScore}/100) مع التزام كامل بمستهدفات الربع وسرعة الإنجاز.`,
        metric: `${topPerformer?.performanceScore}/100`,
        metricLabel: "درجة التقييم",
        actionText: "عرض ملف الموظف",
        actionEmployeeId: topPerformer?.id
      },
      {
        id: "insight-capacity-alert",
        type: "warning",
        badge: "توصية إدارية",
        badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
        icon: "priority_high",
        title: `توصية بتوسيع فريق ${metrics.lowestDept?.name || 'العمليات'} لتحسين الأداء`,
        description: `يقف متوسط أداء قسم ${metrics.lowestDept?.name} عند ${metrics.lowestDept?.avgPerformance}٪ مع وجود ضغط في ساعات العمل الميدانية. يُوصى بضم كفاءتين جديدتين خلال الشهر المقبل.`,
        metric: `${metrics.lowestDept?.headcount} موظفين`,
        metricLabel: "القوة الحالية للقسم",
        actionText: "إضافة موظف جديد",
        actionModal: "addEmployeeModal"
      }
    ];

    return insights;
  }

  // ---- CRUD Mutations ----

  addEmployee(employeeData) {
    const newId = `EMP-${100 + this.state.employees.length + 1}`;
    const dept = (this.state.departments || []).find(d => d.id === employeeData.department);
    const avatar = window.DEFAULT_AVATAR || (window.getAvatarUrl ? window.getAvatarUrl() : "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23e2e8f0'/><circle cx='50' cy='36' r='16' fill='%23475569'/><path d='M50 56C36.7 56 26 66.7 26 80c0 6.6 5.4 12 12 12h24c6.6 0 12-5.4 12-12 0-13.3-10.7-24-24-24z' fill='%23475569'/></svg>");
    
    const newEmployee = {
      id: newId,
      name: employeeData.name,
      nameEn: employeeData.nameEn || employeeData.name,
      role: employeeData.role,
      department: employeeData.department,
      deptName: dept ? dept.name : "عام",
      email: employeeData.email || `${newId.toLowerCase()}@companylens.sa`,
      phone: employeeData.phone || "+966 50 000 0000",
      salary: Number(employeeData.salary) || 15000,
      performanceScore: Number(employeeData.performanceScore) || 85,
      status: employeeData.status || "نشط",
      joinDate: employeeData.joinDate || new Date().toISOString().split('T')[0],
      avatar: avatar,
      skills: employeeData.skills ? (Array.isArray(employeeData.skills) ? employeeData.skills : employeeData.skills.split(',')) : ["الكفاءة المؤسسية"],
      attendanceRate: employeeData.attendanceRate || "96.0%",
      notes: employeeData.notes || "تمت إضافة السجل محلياً ضمن المنظومة."
    };

    this.state.employees.unshift(newEmployee);
    this.saveState();
    return newEmployee;
  }

  updateEmployee(id, updatedFields) {
    const idx = this.state.employees.findIndex(e => e.id === id);
    if (idx === -1) return null;

    const dept = updatedFields.department 
      ? (this.state.departments || []).find(d => d.id === updatedFields.department)
      : null;

    this.state.employees[idx] = {
      ...this.state.employees[idx],
      ...updatedFields,
      deptName: dept ? dept.name : (updatedFields.deptName || this.state.employees[idx].deptName),
      salary: updatedFields.salary !== undefined ? Number(updatedFields.salary) : this.state.employees[idx].salary,
      performanceScore: updatedFields.performanceScore !== undefined ? Number(updatedFields.performanceScore) : this.state.employees[idx].performanceScore
    };

    this.saveState();
    return this.state.employees[idx];
  }

  deleteEmployee(id) {
    const initialLen = this.state.employees.length;
    this.state.employees = this.state.employees.filter(e => e.id !== id);
    if (this.state.employees.length !== initialLen) {
      this.saveState();
      return true;
    }
    return false;
  }

  addSalesRecord(salesData) {
    const monthIndex = this.state.monthlySales.length + 1;
    const newRecord = {
      monthIndex,
      month: salesData.month,
      monthEn: salesData.monthEn || salesData.month,
      revenue: Number(salesData.revenue) || 0,
      expenses: Number(salesData.expenses) || 0,
      profit: (Number(salesData.revenue) || 0) - (Number(salesData.expenses) || 0),
      target: Number(salesData.target) || 0,
      growthPct: Number(salesData.growthPct) || 0,
      dealsCount: Number(salesData.dealsCount) || 30,
      topDept: salesData.topDept || "sales"
    };

    this.state.monthlySales.push(newRecord);
    this.saveState();
    return newRecord;
  }
}

// Global singleton instance
window.companyStore = new CompanyLensStore();
