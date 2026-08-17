/**
 * CompanyLens Ask Data Engine
 * Offline Natural Language Query Interpreter & Insights Generator
 * Supports Arabic & English queries with live dataset computations
 */

class AskDataEngine {
  constructor(store) {
    this.store = store;
  }

  processQuery(queryText) {
    if (!queryText || !queryText.trim()) {
      return {
        text: "يرجى كتابة سؤال أو استفسار حول بيانات الشركة.",
        type: "error"
      };
    }

    const q = queryText.toLowerCase().trim();
    const metrics = this.store.getCalculatedMetrics();
    const employees = this.store.getEmployees();
    const depts = metrics.departments;
    const sales = this.store.getMonthlySales();

    // 1. Best / Highest performing department
    if (
      q.includes("أعلى أداء") || q.includes("أفضل قسم") || q.includes("اعلى اداء") ||
      q.includes("best department") || q.includes("highest performance") || q.includes("أداء الأقسام")
    ) {
      const best = metrics.bestDept;
      const sorted = [...depts].sort((a, b) => b.avgPerformance - a.avgPerformance);
      return {
        query: queryText,
        text: `القسم الأعلى أداءً في الشركة هو **قسم ${best.name}** بمتوسط أداء يبلغ **${best.avgPerformance}٪**، يليه **قسم ${sorted[1]?.name}** بنسبة **${sorted[1]?.avgPerformance}٪**.`,
        badge: "تحليل الأداء المؤسسي",
        kpis: [
          { label: "القسم الأفضل", value: best.name, sub: `مدير القسم: ${best.manager}` },
          { label: "متوسط الأداء", value: `${best.avgPerformance}%`, sub: "المستهدف: 90%" },
          { label: "عدد الكفاءات", value: `${best.headcount} موظفين`, sub: `الميزانية: ${best.budget.toLocaleString()} ر.س` }
        ],
        table: {
          headers: ["القسم", "المدير", "عدد الموظفين", "متوسط الأداء", "المساهمة في الإيرادات"],
          rows: sorted.map(d => [
            d.name,
            d.manager,
            `${d.headcount} موظفين`,
            `${d.avgPerformance}%`,
            `${d.revenueSharePct}%`
          ])
        },
        suggestions: [
          "ما هي أعلى رواتب في الشركة؟",
          "كم إجمالي إيرادات السنة؟",
          "من هو الموظف الأكثر تميزاً؟"
        ]
      };
    }

    // 2. Best / Highest sales month
    if (
      q.includes("أفضل شهر") || q.includes("اعلى شهر") || q.includes("أعلى مبيعات") ||
      q.includes("best sales month") || q.includes("highest sales") || q.includes("اعلى ايراد") ||
      q.includes("أعلى إيرادات")
    ) {
      const best = metrics.bestSalesMonth;
      return {
        query: queryText,
        text: `أعلى شهر مبيعات وإيرادات كان شهر **${best.month}** بإيرادات بلغت **${best.revenue.toLocaleString()} ر.س** وصافي ربح **${best.profit.toLocaleString()} ر.س** (+${best.growthPct}٪ نمو).`,
        badge: "الأداء المالي والبيعي",
        kpis: [
          { label: "أفضل شهر", value: best.month, sub: `عدد الصفقات: ${best.dealsCount}` },
          { label: "الإيرادات", value: `${best.revenue.toLocaleString()} ر.س`, sub: `المستهدف: ${best.target.toLocaleString()} ر.س` },
          { label: "صافي الأرباح", value: `${best.profit.toLocaleString()} ر.س`, sub: `هامش الربح: ${((best.profit/best.revenue)*100).toFixed(1)}%` }
        ],
        table: {
          headers: ["الشهر", "الإيرادات (ر.س)", "المصروفات (ر.س)", "صافي الربح", "الصفقات", "معدل النمو"],
          rows: sales.slice(-6).map(m => [
            m.month,
            m.revenue.toLocaleString(),
            m.expenses.toLocaleString(),
            m.profit.toLocaleString(),
            m.dealsCount,
            `${m.growthPct > 0 ? '+' : ''}${m.growthPct}%`
          ])
        },
        suggestions: [
          "ما هو إجمالي الإيرادات السنوية؟",
          "ما هو القسم الأعلى أداءً؟",
          "ما هي نسبة الحضور؟"
        ]
      };
    }

    // 3. IT department / specific department headcount or info
    if (
      q.includes("تقنية المعلومات") || q.includes("it") || q.includes("الهندسة") ||
      q.includes("مهندس") || q.includes("كم عدد موظفي تقنية")
    ) {
      const itDept = depts.find(d => d.id === 'it') || depts[1];
      const itEmps = employees.filter(e => e.department === 'it');
      return {
        query: queryText,
        text: `يضم **قسم تقنية المعلومات** حالياً **${itEmps.length} موظفين** بمتوسط أداء ممتاز يبلغ **${itDept.avgPerformance}٪**، بإشراف **${itDept.manager}**.`,
        badge: "معلومات قسم تقنية المعلومات",
        kpis: [
          { label: "عدد الكفاءات", value: `${itEmps.length} موظفين`, sub: "جميعهم بنشاط كامل" },
          { label: "متوسط الأداء", value: `${itDept.avgPerformance}%`, sub: "أحد أعلى أقسام الشركة" },
          { label: "إجمالي الرواتب", value: `${itDept.totalSalary.toLocaleString()} ر.س`, sub: `الميزانية: ${itDept.budget.toLocaleString()} ر.س` }
        ],
        table: {
          headers: ["الموظف", "المسمى الوظيفي", "درجة الأداء", "الراتب", "تاريخ الانضمام"],
          rows: itEmps.map(e => [
            e.name,
            e.role,
            `${e.performanceScore}/100`,
            `${e.salary.toLocaleString()} ر.س`,
            e.joinDate
          ])
        },
        suggestions: [
          "كم عدد موظفي المبيعات؟",
          "من هو الموظف الأعلى أداءً؟",
          "ما هو إجمالي الرواتب الشهري؟"
        ]
      };
    }

    // 4. Sales Department info
    if (q.includes("مبيعات") || q.includes("sales") || q.includes("كم عدد موظفي المبيعات")) {
      const salesDept = depts.find(d => d.id === 'sales') || depts[0];
      const salesEmps = employees.filter(e => e.department === 'sales');
      return {
        query: queryText,
        text: `يضم **فريق المبيعات** **${salesEmps.length} موظفين** ويساهم بالنسبة الأكبر في دخل الشركة بنسبة **${salesDept.revenueSharePct}٪** بإشراف **${salesDept.manager}**.`,
        badge: "فريق المبيعات وتطوير الأعمال",
        kpis: [
          { label: "حجم الفريق", value: `${salesEmps.length} موظفين`, sub: "الميدانيين والمكتبيين" },
          { label: "المساهمة في الدخل", value: `${salesDept.revenueSharePct}%`, sub: `${salesDept.annualRevenueContribution.toLocaleString()} ر.س` },
          { label: "تحقيق المستهدف", value: `${salesDept.targetAttainment}%`, sub: "أداء متميز" }
        ],
        table: {
          headers: ["الموظف", "الدور الوظيفي", "الأداء", "الراتب", "الحالة"],
          rows: salesEmps.map(e => [
            e.name,
            e.role,
            `${e.performanceScore}/100`,
            `${e.salary.toLocaleString()} ر.س`,
            e.status
          ])
        },
        suggestions: [
          "ما هو أفضل شهر مبيعات؟",
          "ما هي توصيات الإدارة؟",
          "عرض قائمة الموظفين"
        ]
      };
    }

    // 5. Total Revenue / Annual Financials
    if (
      q.includes("إجمالي الإيرادات") || q.includes("اجمالي الايرادات") || q.includes("total revenue") ||
      q.includes("annual revenue") || q.includes("الارباح") || q.includes("الأرباح") || q.includes("الدخل السنوي")
    ) {
      return {
        query: queryText,
        text: `إجمالي الإيرادات السنوية المسجلة بلغ **${metrics.totalAnnualRevenue.toLocaleString()} ر.س** بإجمالي مصروفات **${metrics.totalAnnualExpenses.toLocaleString()} ر.س** وصافي أرباح تراكمية **${metrics.totalAnnualProfit.toLocaleString()} ر.س** (هامش ربح صافي: ${((metrics.totalAnnualProfit/metrics.totalAnnualRevenue)*100).toFixed(1)}٪).`,
        badge: "الملخص المالي الشامل",
        kpis: [
          { label: "إجمالي الإيرادات", value: `${metrics.totalAnnualRevenue.toLocaleString()} ر.س`, sub: "خلال 12 شهراً" },
          { label: "المصروفات التشغيلية", value: `${metrics.totalAnnualExpenses.toLocaleString()} ر.س`, sub: "تشمل الرواتب والمصاريف" },
          { label: "صافي الأرباح", value: `${metrics.totalAnnualProfit.toLocaleString()} ر.س`, sub: "أرباح تشغيلية محققة" }
        ],
        table: {
          headers: ["الربع السنوي", "الإيرادات التقديرية", "المصروفات", "صافي الربح التراكمي"],
          rows: [
            ["الربع الأول (Q1)", (sales.slice(0,3).reduce((a,b)=>a+b.revenue,0)).toLocaleString() + " ر.س", (sales.slice(0,3).reduce((a,b)=>a+b.expenses,0)).toLocaleString() + " ر.س", (sales.slice(0,3).reduce((a,b)=>a+b.profit,0)).toLocaleString() + " ر.س"],
            ["الربع الثاني (Q2)", (sales.slice(3,6).reduce((a,b)=>a+b.revenue,0)).toLocaleString() + " ر.س", (sales.slice(3,6).reduce((a,b)=>a+b.expenses,0)).toLocaleString() + " ر.س", (sales.slice(3,6).reduce((a,b)=>a+b.profit,0)).toLocaleString() + " ر.س"],
            ["الربع الثالث (Q3)", (sales.slice(6,9).reduce((a,b)=>a+b.revenue,0)).toLocaleString() + " ر.س", (sales.slice(6,9).reduce((a,b)=>a+b.expenses,0)).toLocaleString() + " ر.س", (sales.slice(6,9).reduce((a,b)=>a+b.profit,0)).toLocaleString() + " ر.س"],
            ["الربع الرابع (Q4)", (sales.slice(9,12).reduce((a,b)=>a+b.revenue,0)).toLocaleString() + " ر.س", (sales.slice(9,12).reduce((a,b)=>a+b.expenses,0)).toLocaleString() + " ر.س", (sales.slice(9,12).reduce((a,b)=>a+b.profit,0)).toLocaleString() + " ر.س"]
          ]
        },
        suggestions: [
          "ما هو أفضل شهر مبيعات؟",
          "كم إجمالي الرواتب الشهرية؟",
          "عرض مؤشرات الداشبورد"
        ]
      };
    }

    // 6. Top Employee / Top Talent / Highest Salary
    if (
      q.includes("أعلى موظف") || q.includes("أفضل موظف") || q.includes("top employee") ||
      q.includes("highest salary") || q.includes("أعلى راتب") || q.includes("المتميز")
    ) {
      const topScore = [...employees].sort((a, b) => b.performanceScore - a.performanceScore)[0];
      const topSalary = [...employees].sort((a, b) => b.salary - a.salary)[0];

      return {
        query: queryText,
        text: `الموظف الأعلى تقييماً للأداء هو **${topScore.name}** (${topScore.role}) بنتيجة **${topScore.performanceScore}/100**، بينما الموظف الأعلى راتباً هو **${topSalary.name}** براتب **${topSalary.salary.toLocaleString()} ر.س** شهرياً.`,
        badge: "لوحة الشرف والمواهب",
        kpis: [
          { label: "الأعلى أداءً", value: topScore.name, sub: `القسم: ${topScore.deptName} (${topScore.performanceScore}%)` },
          { label: "الأعلى راتباً", value: topSalary.name, sub: `${topSalary.salary.toLocaleString()} ر.س (${topSalary.deptName})` },
          { label: "متوسط الرواتب", value: `${Math.round(metrics.totalSalariesMonthly / employees.length).toLocaleString()} ر.س`, sub: "لكل موظف" }
        ],
        table: {
          headers: ["الموظف", "القسم", "المسمى", "درجة الأداء", "الراتب", "معدل الحضور"],
          rows: [...employees].sort((a, b) => b.performanceScore - a.performanceScore).slice(0, 5).map(e => [
            e.name,
            e.deptName,
            e.role,
            `${e.performanceScore}/100`,
            `${e.salary.toLocaleString()} ر.س`,
            e.attendanceRate
          ])
        },
        suggestions: [
          "كم عدد الموظفين الإجمالي؟",
          "ما هو أداء قسم تقنية المعلومات؟",
          "عرض قائمة الموظفين الكاملة"
        ]
      };
    }

    // 7. Total Employees / Headcount
    if (
      q.includes("عدد الموظفين") || q.includes("كم موظف") || q.includes("total employees") ||
      q.includes("headcount") || q.includes("فريق العمل")
    ) {
      return {
        query: queryText,
        text: `يبلغ إجمالي فريق العمل في الشركة حالياً **${metrics.totalEmployees} موظفاً** موزعين على **${metrics.departmentsCount} أقسام رئيسية**، بنسبة نشاط **${((metrics.activeEmployees/metrics.totalEmployees)*100).toFixed(0)}٪**.`,
        badge: "إحصائيات القوى العاملة",
        kpis: [
          { label: "إجمالي الموظفين", value: `${metrics.totalEmployees} موظفاً`, sub: `النشطين: ${metrics.activeEmployees}` },
          { label: "متوسط الأداء العام", value: `${metrics.avgPerformance}%`, sub: "فوق المعدل المستهدف" },
          { label: "إجمالي كتلة الرواتب", value: `${metrics.totalSalariesMonthly.toLocaleString()} ر.س`, sub: "شهرياً" }
        ],
        table: {
          headers: ["القسم", "عدد الموظفين", "المسؤول", "متوسط التقييم"],
          rows: depts.map(d => [
            d.name,
            `${d.headcount} موظف`,
            d.manager,
            `${d.avgPerformance}%`
          ])
        },
        suggestions: [
          "ما هو القسم الأعلى أداءً؟",
          "كم عدد موظفي تقنية المعلومات؟",
          "ما هي توصيات الإدارة؟"
        ]
      };
    }

    // 8. General / Fallback Smart Matcher
    const matchedEmployees = employees.filter(e => 
      e.name.toLowerCase().includes(q) || 
      e.role.toLowerCase().includes(q) || 
      e.deptName.toLowerCase().includes(q)
    );

    if (matchedEmployees.length > 0) {
      const e = matchedEmployees[0];
      return {
        query: queryText,
        text: `تم العثور على سجل الموظف: **${e.name}** يعمل بصفة **${e.role}** في **قسم ${e.deptName}**، تقييم الأداء الحالي: **${e.performanceScore}/100**، الراتب: **${e.salary.toLocaleString()} ر.س**، الحالة: **${e.status}**.`,
        badge: "بطاقة موظف",
        kpis: [
          { label: "الاسم", value: e.name, sub: e.deptName },
          { label: "الأداء", value: `${e.performanceScore}/100`, sub: `الحضور: ${e.attendanceRate}` },
          { label: "الراتب", value: `${e.salary.toLocaleString()} ر.س`, sub: `الانضمام: ${e.joinDate}` }
        ],
        table: {
          headers: ["الاسم", "المسمى الوظيفي", "القسم", "البريد الإلكتروني", "الأداء"],
          rows: matchedEmployees.slice(0, 5).map(emp => [
            emp.name,
            emp.role,
            emp.deptName,
            emp.email,
            `${emp.performanceScore}/100`
          ])
        },
        suggestions: [
          "عرض تفاصيل الموظف",
          "ما هو القسم الأعلى أداءً؟",
          "ما هو أفضل شهر مبيعات؟"
        ]
      };
    }

    // Comprehensive default response
    return {
      query: queryText,
      text: `بناءً على تحليل البيانات المتوفرة في المنصة لشركة **CompanyLens**:\n- إجمالي الموظفين: **${metrics.totalEmployees} موظفاً** في **${metrics.departmentsCount} أقسام**.\n- الإيرادات الشهرية الحالية: **${metrics.currentMonthRevenue.toLocaleString()} ر.س** (+${metrics.currentMonthGrowth}٪ نمو).\n- متوسط الأداء العام: **${metrics.avgPerformance}٪** (القسم المتصدر: **${metrics.bestDept?.name}**).`,
      badge: "نظرة عامة على البيانات",
      kpis: [
        { label: "إجمالي الموظفين", value: `${metrics.totalEmployees}`, sub: `${metrics.departmentsCount} أقسام` },
        { label: "الإيرادات الشهرية", value: `${metrics.currentMonthRevenue.toLocaleString()} ر.س`, sub: `نمو +${metrics.currentMonthGrowth}%` },
        { label: "أفضل قسم", value: metrics.bestDept?.name || "المبيعات", sub: `${metrics.bestDept?.avgPerformance}% أداء` }
      ],
      table: {
        headers: ["المؤشر", "القيمة الحالية", "المستهدف", "الحالة"],
        rows: [
          ["القوى العاملة", `${metrics.totalEmployees} موظفاً`, "50 موظفاً", "قيد التوسع"],
          ["الإيرادات السنوية", `${metrics.totalAnnualRevenue.toLocaleString()} ر.س`, "6,000,000 ر.س", "تحقيق 92%"],
          ["متوسط الأداء", `${metrics.avgPerformance}%`, "85%", "ممتاز ومتقدم"],
          ["صافي الأرباح", `${metrics.totalAnnualProfit.toLocaleString()} ر.س`, "2,500,000 ر.س", "فوق التوقعات"]
        ]
      },
      suggestions: [
        "ما هو القسم الأعلى أداءً؟",
        "ما هو أفضل شهر مبيعات؟",
        "كم عدد موظفي تقنية المعلومات؟",
        "ما هي أعلى رواتب في الشركة؟"
      ]
    };
  }
}

window.askDataEngine = new AskDataEngine(window.companyStore);
