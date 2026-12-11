(() => {
  "use strict";

  const STORAGE_KEYS = {
    CONFIG: "ischool_survey_custom_config_v1",
    DRAFT: "ischool_survey_draft_answers_v1",
    RESPONSES: "ischool_survey_local_responses_v1",
    SELECTED_CLASS: "ischool_survey_selected_class_v1"
  };

  const DEFAULT_CONFIG = structuredClone(window.SURVEY_CONFIG);

  function ensureGradeLevels(cfg) {
    if (!cfg) return structuredClone(DEFAULT_CONFIG);
    if (!Array.isArray(cfg.gradeLevels) || cfg.gradeLevels.length === 0) {
      cfg.gradeLevels = structuredClone(DEFAULT_CONFIG.gradeLevels || []);
      // Migrate legacy teachers/className into first class if needed
      if (cfg.gradeLevels.length > 0 && cfg.gradeLevels[0].classes.length > 0 && Array.isArray(cfg.teachers) && cfg.teachers.length > 0) {
        cfg.gradeLevels[0].classes[0].name = cfg.school?.className || cfg.gradeLevels[0].classes[0].name;
        cfg.gradeLevels[0].classes[0].teachers = structuredClone(cfg.teachers);
      }
    }
    if (!cfg.defaultGradeLevelId && cfg.gradeLevels[0]) {
      cfg.defaultGradeLevelId = cfg.gradeLevels[0].id;
    }
    if (!cfg.defaultClassId && cfg.gradeLevels[0]?.classes?.[0]) {
      cfg.defaultClassId = cfg.gradeLevels[0].classes[0].id;
    }
    return cfg;
  }

  let config = ensureGradeLevels(loadConfig());

  function loadSelectedClassIds() {
    const urlParams = new URLSearchParams(window.location.search);
    const paramGrade = urlParams.get("khoi");
    const paramClass = urlParams.get("lop");

    let saved = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SELECTED_CLASS);
      if (raw) saved = JSON.parse(raw);
    } catch (_) {}

    const gradeId = paramGrade || saved?.gradeId || config.defaultGradeLevelId || config.gradeLevels[0]?.id || "";
    const grade = config.gradeLevels.find((g) => g.id === gradeId) || config.gradeLevels[0];
    const classId = paramClass || saved?.classId || config.defaultClassId || grade?.classes?.[0]?.id || "";
    const cls = grade?.classes?.find((c) => c.id === classId) || grade?.classes?.[0];

    return {
      gradeId: grade ? grade.id : "",
      classId: cls ? cls.id : ""
    };
  }

  const initialSelection = loadSelectedClassIds();

  let state = {
    currentView: "cover", // "cover" | "survey" | "thankyou" | "stats"
    currentStep: 0, // 0..teachers.length-1 = teacher steps, teachers.length = feedback & submit
    selectedGradeId: initialSelection.gradeId,
    selectedClassId: initialSelection.classId,
    answers: loadDraftAnswers(), // { [classId]: { [teacherId]: { [criterionIndex]: number } } } hoặc legacy
    feedback: loadDraftFeedback(),
    lastSubmission: null,
    draftGradeLevels: [],
    adminGradeId: "",
    adminClassId: "",
    statsGradeFilter: "all",
    statsClassFilter: "all",
    statsTeacherFilter: "all",
    statsSort: "score"
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
        const savedVersion = Number(parsed && parsed.configVersion) || 0;
        const currentVersion = Number(DEFAULT_CONFIG.configVersion) || 0;
        if (savedVersion < currentVersion) {
          // Cấu hình lưu trên trình duyệt đã cũ so với config.js -> dùng config.js mới
          localStorage.removeItem(STORAGE_KEYS.CONFIG);
          return structuredClone(DEFAULT_CONFIG);
        }
        if (parsed && parsed.school && (Array.isArray(parsed.gradeLevels) || Array.isArray(parsed.teachers))) {
          if ((!parsed.submission || !parsed.submission.webhookUrl) && DEFAULT_CONFIG.submission?.webhookUrl) {
            parsed.submission = { ...(parsed.submission || {}), webhookUrl: DEFAULT_CONFIG.submission.webhookUrl };
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Không thể đọc cấu hình đã lưu:", e);
    }
    return structuredClone(DEFAULT_CONFIG);
  }

  function getActiveGrade() {
    const grades = config.gradeLevels || [];
    return grades.find((g) => g.id === state.selectedGradeId) || grades[0] || null;
  }

  function getActiveClass() {
    const grade = getActiveGrade();
    if (!grade || !Array.isArray(grade.classes) || grade.classes.length === 0) return null;
    return grade.classes.find((c) => c.id === state.selectedClassId) || grade.classes[0];
  }

  function getActiveTeachers() {
    const cls = getActiveClass();
    if (cls && Array.isArray(cls.teachers)) return cls.teachers;
    return config.teachers || [];
  }

  function getActiveClassName() {
    const cls = getActiveClass();
    return (cls && cls.name) || config.school?.className || "";
  }

  function getActiveGradeName() {
    const grade = getActiveGrade();
    return (grade && grade.name) || "";
  }

  function saveSelectedClass() {
    try {
      localStorage.setItem(
        STORAGE_KEYS.SELECTED_CLASS,
        JSON.stringify({ gradeId: state.selectedGradeId, classId: state.selectedClassId })
      );
    } catch (_) {}
  }

  function getClassAnswersMap() {
    const classId = state.selectedClassId || "default";
    if (!state.answers[classId] || typeof state.answers[classId] !== "object") {
      state.answers[classId] = {};
    }
    return state.answers[classId];
  }

  function loadDraftAnswers() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DRAFT);
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed.answers || {};
      }
    } catch (_) {}
    return {};
  }

  function loadDraftFeedback() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DRAFT);
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed.feedback || "";
      }
    } catch (_) {}
    return "";
  }

  function saveDraft() {
    try {
      localStorage.setItem(
        STORAGE_KEYS.DRAFT,
        JSON.stringify({ answers: state.answers, feedback: state.feedback })
      );
    } catch (_) {}
  }

  const PLACEHOLDER_AVATAR = "images/teacher-placeholder.svg";

  function renderTeacherAvatarImg(teacher) {
    const src = (teacher && teacher.avatarUrl && teacher.avatarUrl.trim()) || PLACEHOLDER_AVATAR;
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(teacher?.name || "Giáo viên")}" onerror="this.onerror=null;this.src='${PLACEHOLDER_AVATAR}'" />`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Chức danh giáo viên → criteriaType + nhãn hiển thị
  const ROLE_OPTIONS = [
    { value: "homeroom", label: "Giáo viên chủ nhiệm" },
    { value: "subject", label: "Giáo viên bộ môn" },
    { value: "baomau", label: "Bảo mẫu" }
  ];

  function isPreschoolGrade(grade) {
    if (!grade) return false;
    return grade.id === "mam-non" || /mầm\s*non|mam\s*non|preschool|kindy/i.test(String(grade.name || ""));
  }

  function roleOptionsForGrade(grade) {
    if (isPreschoolGrade(grade)) return ROLE_OPTIONS;
    return ROLE_OPTIONS.filter((o) => o.value !== "baomau");
  }

  function normalizeCriteriaType(typeOrRole) {
    const s = String(typeOrRole || "").toLowerCase().trim();
    if (s === "homeroom" || /chủ nhiệm|gvcn|chu nhiem/.test(s)) return "homeroom";
    if (s === "baomau" || /bảo mẫu|bao mau|nanny|caregiver/.test(s)) return "baomau";
    return "subject";
  }

  function roleLabelFromType(criteriaType) {
    const opt = ROLE_OPTIONS.find((o) => o.value === criteriaType);
    return opt ? opt.label : "Giáo viên bộ môn";
  }

  /** Tìm khối chứa lớp */
  function findGradeOfClass(cls, grades) {
    if (!cls) return null;
    const list = grades || config.gradeLevels || [];
    return list.find((g) => (g.classes || []).some((c) => c.id === cls.id)) || null;
  }

  /**
   * Bộ câu hỏi theo KHỐI (không theo từng lớp):
   * - Mầm non: homeroom / subject / baomau
   * - Tiểu học: homeroom / subject
   * Fallback: criteriaSets chung.
   */
  function getCriteriaForGrade(grade, criteriaType) {
    const type = normalizeCriteriaType(criteriaType);
    // Tiểu học không dùng Bảo mẫu → fallback subject
    if (type === "baomau" && grade && !isPreschoolGrade(grade)) {
      return getCriteriaForGrade(grade, "subject");
    }
    const own = grade && grade.criteria;
    if (own && Array.isArray(own[type]) && own[type].length > 0) return own[type];
    if (type === "baomau" && own && Array.isArray(own.subject) && own.subject.length > 0) return own.subject;
    const shared = config.criteriaSets || {};
    if (shared[type] && shared[type].length) return shared[type];
    if (type === "baomau" && shared.subject) return shared.subject;
    return shared.subject || shared.homeroom || [];
  }

  function getCriteriaForClass(cls, criteriaType) {
    const grade = findGradeOfClass(cls) || getActiveGrade();
    return getCriteriaForGrade(grade, criteriaType);
  }

  function getCriteriaForTeacher(teacher) {
    const type = teacher.criteriaType || normalizeCriteriaType(teacher.role);
    return getCriteriaForClass(getActiveClass(), type);
  }

  function getTeacherProgress(teacher) {
    const criteria = getCriteriaForTeacher(teacher);
    const classAns = getClassAnswersMap();
    const ans = classAns[teacher.id] || {};
    let answered = 0;
    for (let i = 0; i < criteria.length; i++) {
      if (typeof ans[i] === "number") answered++;
    }
    return { answered, total: criteria.length, complete: answered === criteria.length && criteria.length > 0 };
  }

  function getGlobalProgress() {
    const teachers = getActiveTeachers();
    let answered = 0;
    let total = 0;
    for (const t of teachers) {
      const p = getTeacherProgress(t);
      answered += p.answered;
      total += p.total;
    }
    const percent = total > 0 ? Math.round((answered / total) * 100) : 0;
    return { answered, total, percent };
  }

  function showToast(message) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function switchView(viewName) {
    if (viewName !== "stats") {
      state.prevViewBeforeStats = viewName;
    }
    state.currentView = viewName;
    $("coverView")?.classList.toggle("active", viewName === "cover");
    $("surveyView")?.classList.toggle("active", viewName === "survey");
    $("thankYouView")?.classList.toggle("active", viewName === "thankyou");
    $("statsView")?.classList.toggle("active", viewName === "stats");
    if ($("globalProgressPill")) {
      $("globalProgressPill").hidden = viewName !== "survey";
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderParentClassSelectors() {
    const gradeSelect = $("parentGradeSelect");
    const classSelect = $("parentClassSelect");
    if (!gradeSelect || !classSelect) return;

    const grades = config.gradeLevels || [];
    gradeSelect.innerHTML = grades
      .map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`)
      .join("");

    const activeGrade = getActiveGrade();
    if (activeGrade) {
      state.selectedGradeId = activeGrade.id;
      gradeSelect.value = activeGrade.id;
    }

    const classes = (activeGrade && activeGrade.classes) || [];
    classSelect.innerHTML = classes
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
      .join("");

    const activeClass = getActiveClass();
    if (activeClass) {
      state.selectedClassId = activeClass.id;
      classSelect.value = activeClass.id;
    }
  }

  // Render Topbar & Cover
  function renderHeaderAndCover() {
    const { school } = config;
    const teachers = getActiveTeachers();
    const className = getActiveClassName();
    const gradeName = getActiveGradeName();

    renderParentClassSelectors();

    const logoEl = $("brandLogo");
    if (logoEl) {
      if (school.logoUrl) {
        logoEl.innerHTML = `<img src="${escapeHtml(school.logoUrl)}" alt="Logo" />`;
      } else {
        logoEl.textContent = school.logoText || "iS";
      }
    }

    if ($("topbarSchoolName")) $("topbarSchoolName").textContent = school.name;
    const metaLabel = gradeName ? `${gradeName} • ${className} • ${school.term}` : `${className} • ${school.term}`;
    if ($("topbarMeta")) {
      $("topbarMeta").textContent = document.body.dataset.page === "admin" ? "Trang Quản lý & Thống kê" : metaLabel;
    }

    if ($("coverBadge")) $("coverBadge").textContent = school.badge || "Khảo sát chất lượng";
    if ($("coverTermBadge")) $("coverTermBadge").textContent = `${className} • ${school.term}`;
    if ($("coverTitle")) $("coverTitle").textContent = school.title;
    if ($("coverSchool")) $("coverSchool").textContent = school.name;

    if ($("welcomeLetter")) {
      $("welcomeLetter").innerHTML = (school.welcomeParagraphs || [])
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
    }

    if ($("privacyNoteText")) $("privacyNoteText").textContent = school.privacyNote;
    if ($("coverTeacherCount")) $("coverTeacherCount").textContent = `${teachers.length} giáo viên`;

    if ($("coverTeacherChips")) {
      $("coverTeacherChips").innerHTML =
        teachers.length === 0
          ? `<p class="muted-text" style="margin:0;">Lớp này chưa có giáo viên nào. Vui lòng thêm giáo viên trong trang Quản lý.</p>`
          : teachers
              .map((t) => {
                const avatar = renderTeacherAvatarImg(t);
                return `
                  <div class="teacher-chip">
                    <div class="teacher-chip-avatar">${avatar}</div>
                    <div class="teacher-chip-info">
                      <div class="teacher-chip-role">${escapeHtml(t.role)}</div>
                      <div class="teacher-chip-name">${escapeHtml(t.name)}</div>
                    </div>
                  </div>
                `;
              })
              .join("");
    }

    updateGlobalProgressUI();
  }

  function updateGlobalProgressUI() {
    const { answered, total, percent } = getGlobalProgress();
    if ($("globalProgressLabel")) $("globalProgressLabel").textContent = `${answered}/${total} tiêu chí`;
    if ($("globalProgressPercent")) $("globalProgressPercent").textContent = `${percent}%`;
    if ($("globalProgressFill")) $("globalProgressFill").style.width = `${percent}%`;
  }

  // Render Stepper
  function renderStepper(shouldScroll = false) {
    const stepper = $("teacherStepper");
    if (!stepper) return;
    const teachers = getActiveTeachers();

    const items = teachers.map((t, idx) => {
      const prog = getTeacherProgress(t);
      const isActive = state.currentStep === idx;
      const badgeText = prog.complete ? "✓" : `${prog.answered}/${prog.total}`;
      return `
        <button type="button" class="step-pill ${isActive ? "active" : ""} ${prog.complete ? "complete" : ""}" data-step="${idx}">
          <span>${idx + 1}. ${escapeHtml(t.name)}</span>
          <span class="step-pill-badge">${badgeText}</span>
        </button>
      `;
    });

    const feedbackIdx = teachers.length;
    const isFeedbackActive = state.currentStep === feedbackIdx;
    items.push(`
      <button type="button" class="step-pill ${isFeedbackActive ? "active" : ""}" data-step="${feedbackIdx}">
        <span>Góp ý</span>
      </button>
    `);

    stepper.innerHTML = items.join("");

    if (shouldScroll) {
      const activePill = stepper.querySelector(".step-pill.active");
      const wrap = stepper.parentElement;
      if (activePill && wrap) {
        const targetLeft = activePill.offsetLeft - wrap.clientWidth / 2 + activePill.offsetWidth / 2;
        wrap.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
      }
    }
  }

  // Render Active Step
  function renderStep() {
    renderStepper(true);
    updateGlobalProgressUI();

    const container = $("stepContent");
    if (!container) return;
    const teachers = getActiveTeachers();
    const totalTeachers = teachers.length;

    if (state.currentStep < totalTeachers) {
      renderTeacherStep(container, teachers[state.currentStep]);
    } else {
      renderFeedbackStep(container);
    }

    const prevBtn = $("prevStepBtn");
    const nextBtn = $("nextStepBtn");
    const nextLabel = $("nextStepLabel");

    if (prevBtn) prevBtn.disabled = state.currentStep === 0;

    if (nextBtn && nextLabel) {
      if (state.currentStep < totalTeachers) {
        nextBtn.style.display = "inline-flex";
        nextLabel.textContent = "Tiếp tục";
      } else {
        nextBtn.style.display = "none";
      }
    }
  }

  function renderTeacherStep(container, teacher) {
    const criteria = getCriteriaForTeacher(teacher);
    const classAns = getClassAnswersMap();
    const ans = classAns[teacher.id] || {};
    const prog = getTeacherProgress(teacher);

    const avatarHtml = renderTeacherAvatarImg(teacher);

    const phoneHtml = teacher.phone
      ? `<a class="teacher-hero-phone" href="tel:${escapeHtml(teacher.phone.replace(/\s+/g, ""))}">
           <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
             <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
           </svg>
           SĐT: ${escapeHtml(teacher.phone)}
         </a>`
      : "";

    const criteriaHtml = criteria
      .map((text, cIdx) => {
        const selectedVal = ans[cIdx];
        const isAnswered = typeof selectedVal === "number";

        const optionsHtml = config.ratingScale
          .map((opt) => {
            const isSel = selectedVal === opt.value;
            return `
              <button
                type="button"
                class="rating-btn ${isSel ? "selected" : ""}"
                data-teacher-id="${escapeHtml(teacher.id)}"
                data-criterion="${cIdx}"
                data-value="${opt.value}"
                data-color="${opt.color}"
                aria-pressed="${isSel}"
              >
                <span class="rating-score">${escapeHtml(opt.shortLabel)}</span>
                <span class="rating-label">${escapeHtml(opt.label)}</span>
              </button>
            `;
          })
          .join("");

        return `
          <div class="criterion-card ${isAnswered ? "answered" : ""}" id="criterion-${escapeHtml(teacher.id)}-${cIdx}">
            <div class="criterion-header">
              <p class="criterion-text">
                <span class="criterion-label">Câu ${cIdx + 1}.</span>
                ${escapeHtml(text)}
                ${teacher.required ? '<span class="required-star" title="Bắt buộc">*</span>' : ""}
              </p>
            </div>
            <div class="rating-options">${optionsHtml}</div>
          </div>
        `;
      })
      .join("");

    const teacherIndex = getActiveTeachers().findIndex((t) => t.id === teacher.id);

    container.innerHTML = `
      <div class="teacher-hero-card">
        <div class="teacher-hero-info">
          <span class="teacher-order-badge">${teacherIndex + 1}</span>
          <h2 class="teacher-hero-name">
            ${escapeHtml(teacher.role)}: <strong>${escapeHtml(teacher.name)}</strong>
            <span class="teacher-hero-class">${escapeHtml(getActiveClassName())}</span>
            ${teacher.required ? '<span class="required-star" title="Bắt buộc">*</span>' : ""}
          </h2>
          ${phoneHtml}
          <span class="status-counter ${prog.complete ? "done" : ""}">
            ${prog.complete ? "✓ Đã hoàn thành" : `Đã đánh giá ${prog.answered}/${prog.total}`}
          </span>
        </div>
        <div class="teacher-avatar-lg">${avatarHtml}</div>
      </div>
      <div class="criteria-list">${criteriaHtml}</div>
    `;
  }

  function renderFeedbackStep(container) {
    const teachers = getActiveTeachers();
    const checklistHtml = teachers
      .map((t, idx) => {
        const prog = getTeacherProgress(t);
        return `
          <div class="review-item ${prog.complete ? "complete" : "incomplete"}">
            <div>
              <strong>${escapeHtml(t.name)}</strong>
              <div style="font-size:12px;color:var(--ink-muted)">
                ${escapeHtml(t.role)} • ${prog.answered}/${prog.total} tiêu chí
              </div>
            </div>
            <button type="button" class="review-jump-btn" data-jump-step="${idx}">
              ${prog.complete ? "Xem lại" : "Điền ngay"}
            </button>
          </div>
        `;
      })
      .join("");

    const globalProg = getGlobalProgress();
    const allReady = globalProg.answered === globalProg.total;

    container.innerHTML = `
      <div class="feedback-card">
        <h2>Góp ý & Nộp phiếu (${escapeHtml(getActiveClassName())})</h2>
        <p>${escapeHtml(config.feedbackQuestion.label)}</p>
        <textarea
          id="feedbackTextarea"
          class="feedback-textarea"
          placeholder="${escapeHtml(config.feedbackQuestion.placeholder)}"
        >${escapeHtml(state.feedback)}</textarea>

        <div style="margin-top:18px;display:flex;justify-content:flex-end;">
          <button type="button" class="btn btn-primary btn-lg" id="submitSurveyBtn" style="width:100%;">
            ${allReady ? "Gửi phiếu đánh giá" : "Kiểm tra & Gửi phiếu"}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4Z"/>
            </svg>
          </button>
        </div>

        <div class="review-checklist">
          <h3>Kiểm tra tiến độ đánh giá (${globalProg.answered}/${globalProg.total} tiêu chí)</h3>
          <div class="review-items">${checklistHtml}</div>
        </div>
      </div>
    `;

    $("feedbackTextarea").addEventListener("input", (e) => {
      state.feedback = e.target.value;
      saveDraft();
    });

    $("submitSurveyBtn").addEventListener("click", handleSubmitSurvey);
  }

  // Handle Submission
  async function handleSubmitSurvey() {
    const teachers = getActiveTeachers();
    const classAns = getClassAnswersMap();

    for (let tIdx = 0; tIdx < teachers.length; tIdx++) {
      const t = teachers[tIdx];
      if (!t.required) continue;
      const criteria = getCriteriaForTeacher(t);
      const ans = classAns[t.id] || {};
      for (let cIdx = 0; cIdx < criteria.length; cIdx++) {
        if (typeof ans[cIdx] !== "number") {
          state.currentStep = tIdx;
          renderStep();
          switchView("survey");
          const missingCard = $(`criterion-${t.id}-${cIdx}`);
          if (missingCard) {
            missingCard.classList.add("missing-highlight");
            missingCard.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          showToast(`Vui lòng hoàn thành tiêu chí ${cIdx + 1} cho ${t.name}`);
          return;
        }
      }
    }

    const teacherResults = teachers.map((t) => {
      const criteria = getCriteriaForTeacher(t);
      const ans = classAns[t.id] || {};
      const scores = criteria.map((label, idx) => ({
        criterion: label,
        score: ans[idx]
      }));
      const avg =
        scores.length > 0
          ? Number((scores.reduce((sum, s) => sum + s.score, 0) / scores.length).toFixed(2))
          : 0;
      return {
        id: t.id,
        role: t.role,
        name: t.name,
        phone: t.phone,
        averageScore: avg,
        scores
      };
    });

    const payload = {
      submittedAt: new Date().toISOString(),
      school: config.school.name,
      gradeLevel: getActiveGradeName(),
      className: getActiveClassName(),
      term: config.school.term,
      teachers: teacherResults,
      feedback: state.feedback.trim()
    };

    const submitBtn = $("submitSurveyBtn");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Đang gửi...";
    }

    const webhookUrl = (config.submission && config.submission.webhookUrl) || DEFAULT_CONFIG.submission?.webhookUrl;
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.error("Webhook error:", err);
        showToast("Không thể gửi tới Webhook, đã lưu kết quả cục bộ.");
      }
    }

    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESPONSES) || "[]");
      existing.unshift(payload);
      localStorage.setItem(STORAGE_KEYS.RESPONSES, JSON.stringify(existing.slice(0, 50)));
    } catch (_) {}

    state.lastSubmission = payload;
    delete state.answers[state.selectedClassId];
    state.feedback = "";
    saveDraft();

    renderThankYou(payload);
    switchView("thankyou");
  }

  function renderThankYou(payload) {
    $("thankYouTitle").textContent = config.school.thankYouTitle;
    $("thankYouMessage").textContent = config.school.thankYouMessage;

    $("submissionSummaryGrid").innerHTML = payload.teachers
      .map(
        (t) => `
        <div class="summary-teacher-card">
          <div>
            <div style="font-size:11px;font-weight:700;color:var(--primary);text-transform:uppercase">${escapeHtml(t.role)}</div>
            <div style="font-size:13.5px;font-weight:700">${escapeHtml(t.name)}</div>
          </div>
          <span class="summary-score-badge">${t.averageScore}/10 đ</span>
        </div>
      `
      )
      .join("");

    const fbEl = $("submissionFeedbackPreview");
    if (payload.feedback) {
      fbEl.hidden = false;
      fbEl.innerHTML = `<strong>Góp ý của Quý phụ huynh:</strong> ${escapeHtml(payload.feedback)}`;
    } else {
      fbEl.hidden = true;
    }
  }

  // Parent Grade & Class Selector Listeners
  $("parentGradeSelect")?.addEventListener("change", (e) => {
    state.selectedGradeId = e.target.value;
    const grade = getActiveGrade();
    state.selectedClassId = grade?.classes?.[0]?.id || "";
    state.currentStep = 0;
    saveSelectedClass();
    renderHeaderAndCover();
  });

  $("parentClassSelect")?.addEventListener("change", (e) => {
    state.selectedClassId = e.target.value;
    state.currentStep = 0;
    saveSelectedClass();
    renderHeaderAndCover();
  });

  // Event Delegation for Survey
  $("teacherStepper")?.addEventListener("click", (e) => {
    const pill = e.target.closest("[data-step]");
    if (!pill) return;
    state.currentStep = Number(pill.dataset.step);
    renderStep();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  function openPhotoLightbox(src, alt) {
    const old = document.querySelector(".photo-lightbox");
    if (old) old.remove();
    const box = document.createElement("div");
    box.className = "photo-lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", alt || "Ảnh giáo viên");
    box.innerHTML = `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt || "")}" /><button type="button" class="photo-lightbox-close" aria-label="Đóng">✕</button>`;
    const close = () => {
      box.remove();
      document.removeEventListener("keydown", onKey);
    };
    const onKey = (ev) => {
      if (ev.key === "Escape") close();
    };
    box.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    document.body.appendChild(box);
  }

  $("stepContent")?.addEventListener("click", (e) => {
    const avatarImg = e.target.closest(".teacher-avatar-lg img");
    if (avatarImg) {
      if (!avatarImg.getAttribute("src").includes("teacher-placeholder")) {
        openPhotoLightbox(avatarImg.getAttribute("src"), avatarImg.getAttribute("alt"));
      }
      return;
    }

    const ratingBtn = e.target.closest(".rating-btn");
    if (ratingBtn) {
      const teacherId = ratingBtn.dataset.teacherId;
      const cIdx = Number(ratingBtn.dataset.criterion);
      const val = Number(ratingBtn.dataset.value);

      const classAns = getClassAnswersMap();
      if (!classAns[teacherId]) classAns[teacherId] = {};
      classAns[teacherId][cIdx] = val;
      saveDraft();

      const card = $(`criterion-${teacherId}-${cIdx}`);
      if (card) {
        card.classList.add("answered");
        card.classList.remove("missing-highlight");
        card.querySelectorAll(".rating-btn").forEach((btn) => {
          const selected = Number(btn.dataset.value) === val;
          btn.classList.toggle("selected", selected);
          btn.setAttribute("aria-pressed", String(selected));
        });
      }

      const teacher = getActiveTeachers().find((t) => t.id === teacherId);
      if (teacher) {
        const prog = getTeacherProgress(teacher);
        const counterEl = document.querySelector(".status-counter");
        if (counterEl) {
          counterEl.classList.toggle("done", prog.complete);
          counterEl.textContent = prog.complete
            ? "✓ Đã hoàn thành"
            : `Đã đánh giá ${prog.answered}/${prog.total}`;
        }
      }
      renderStepper(false);
      updateGlobalProgressUI();
      return;
    }

    const jumpBtn = e.target.closest("[data-jump-step]");
    if (jumpBtn) {
      state.currentStep = Number(jumpBtn.dataset.jumpStep);
      renderStep();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  $("startSurveyBtn")?.addEventListener("click", () => {
    const teachers = getActiveTeachers();
    if (teachers.length === 0) {
      showToast("Lớp này chưa có giáo viên nào. Vui lòng thêm giáo viên trong trang Quản lý.");
      return;
    }
    state.currentStep = 0;
    renderStep();
    switchView("survey");
  });

  $("prevStepBtn")?.addEventListener("click", () => {
    if (state.currentStep > 0) {
      state.currentStep--;
      renderStep();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  $("nextStepBtn")?.addEventListener("click", () => {
    const teachers = getActiveTeachers();
    if (state.currentStep < teachers.length) {
      state.currentStep++;
      renderStep();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  $("restartSurveyBtn")?.addEventListener("click", () => {
    state.currentStep = 0;
    switchView("cover");
  });

  $("downloadReceiptBtn")?.addEventListener("click", () => {
    if (!state.lastSubmission) return;
    downloadTextFile(
      `khao-sat-gv-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(state.lastSubmission, null, 2),
      "application/json"
    );
  });

  function downloadTextFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // ---------------- ADMIN / CLASS & TEACHER EDITOR MODAL ----------------
  function getDraftGrade() {
    return state.draftGradeLevels.find((g) => g.id === state.adminGradeId) || state.draftGradeLevels[0] || null;
  }

  function getDraftClass() {
    const g = getDraftGrade();
    if (!g || !Array.isArray(g.classes) || g.classes.length === 0) return null;
    return g.classes.find((c) => c.id === state.adminClassId) || g.classes[0];
  }

  function renderAdminClassSelectors() {
    const gradeSel = $("adminGradeSelect");
    const classSel = $("adminClassSelect");
    const nameInput = $("adminClassNameInput");
    const delBtn = $("deleteClassBtn");
    const toolbarTitle = $("adminTeacherToolbarTitle");
    if (!gradeSel || !classSel) return;

    gradeSel.innerHTML = state.draftGradeLevels
      .map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)} (${g.classes.length} lớp)</option>`)
      .join("");

    const activeGrade = getDraftGrade();
    if (activeGrade) {
      state.adminGradeId = activeGrade.id;
      gradeSel.value = activeGrade.id;
    }

    const classes = (activeGrade && activeGrade.classes) || [];
    classSel.innerHTML = classes
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${c.teachers.length} GV)</option>`)
      .join("");

    const activeClass = getDraftClass();
    if (activeClass) {
      state.adminClassId = activeClass.id;
      classSel.value = activeClass.id;
      if (nameInput) nameInput.value = activeClass.name || "";
      if (toolbarTitle) toolbarTitle.textContent = `Danh sách giáo viên của ${activeClass.name}`;
    } else {
      if (nameInput) nameInput.value = "";
      if (toolbarTitle) toolbarTitle.textContent = "Chưa có lớp nào";
    }

    if (delBtn) delBtn.disabled = classes.length <= 1;
    renderAdminCriteria();
  }

  function openAdminModal() {
    state.draftGradeLevels = structuredClone(config.gradeLevels || []);
    state.adminGradeId = state.selectedGradeId || state.draftGradeLevels[0]?.id || "";
    state.adminClassId = state.selectedClassId || getDraftGrade()?.classes?.[0]?.id || "";

    if ($("cfgSchoolName")) $("cfgSchoolName").value = config.school.name || "";
    if ($("cfgTitle")) $("cfgTitle").value = config.school.title || "";
    if ($("cfgClassName")) $("cfgClassName").value = getActiveClassName() || config.school.className || "";
    if ($("cfgTerm")) $("cfgTerm").value = config.school.term || "";
    if ($("cfgWebhookUrl")) $("cfgWebhookUrl").value = (config.submission && config.submission.webhookUrl) || "";

    renderAdminClassSelectors();
    renderAdminTeacherList();
    renderLocalResponses();
    if ($("adminModal")) $("adminModal").hidden = false;
  }

  function closeAdminModal() {
    if ($("adminModal")) $("adminModal").hidden = true;
  }

  function renderAdminTeacherList() {
    const list = $("adminTeacherList");
    if (!list) return;
    const activeClass = getDraftClass();
    const teachers = activeClass ? activeClass.teachers : [];

    if (teachers.length === 0) {
      list.innerHTML = `<p class="muted-text">Lớp này chưa có giáo viên nào. Bấm "+ Thêm giáo viên" để tạo mới.</p>`;
      return;
    }

    const grade = getDraftGrade();
    const roleOpts = roleOptionsForGrade(grade);

    list.innerHTML = teachers
      .map((t, idx) => {
        let ctype = normalizeCriteriaType(t.criteriaType || t.role);
        // Tiểu học không có Bảo mẫu → ép về subject nếu đang lưu baomau
        if (ctype === "baomau" && !isPreschoolGrade(grade)) ctype = "subject";
        const roleSelect = roleOpts
          .map(
            (o) =>
              `<option value="${o.value}" ${ctype === o.value ? "selected" : ""}>${escapeHtml(o.label)}</option>`
          )
          .join("");
        return `
      <div class="admin-teacher-row" data-idx="${idx}">
        <div class="admin-teacher-fields">
          <div class="field">
            <label>Chức danh giáo viên</label>
            <select data-field="criteriaType" data-role-select="1">${roleSelect}</select>
          </div>
          <div class="field">
            <label>Họ và tên giáo viên</label>
            <input type="text" data-field="name" value="${escapeHtml(t.name)}" placeholder="VD: Nguyễn Văn A" />
          </div>
          <div class="field">
            <label>Số điện thoại</label>
            <input type="text" data-field="phone" value="${escapeHtml(t.phone || "")}" placeholder="VD: 0901.234.567" />
          </div>
          <div class="field field-full">
            <label>Hình ảnh giáo viên (tải ảnh từ máy, đường dẫn images/ hoặc URL)</label>
            <div class="avatar-upload-row">
              <div class="avatar-preview-thumb">${renderTeacherAvatarImg(t)}</div>
              <input type="text" data-field="avatarUrl" value="${escapeHtml(t.avatarUrl || "")}" placeholder="VD: images/gv-1.jpg hoặc https://..." />
              <label class="btn btn-secondary btn-sm avatar-upload-btn">
                <span>Chọn ảnh</span>
                <input type="file" accept="image/*" class="avatar-file-input" hidden />
              </label>
            </div>
          </div>
        </div>
        <div class="admin-teacher-controls">
          <button type="button" class="mini-btn" data-action="up" title="Đưa lên" ${idx === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="mini-btn" data-action="down" title="Đưa xuống" ${idx === teachers.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="mini-btn danger" data-action="delete" title="Xóa">✕</button>
        </div>
      </div>
    `;
      })
      .join("");
  }


  // ---------------- ADMIN: BỘ CÂU HỎI THEO KHỐI ----------------
  function getDraftGradeCriteria(grade) {
    if (!grade) return { homeroom: [], subject: [], baomau: [] };
    if (!grade.criteria || typeof grade.criteria !== "object") grade.criteria = {};
    if (!Array.isArray(grade.criteria.homeroom) || grade.criteria.homeroom.length === 0) {
      grade.criteria.homeroom = [...(config.criteriaSets?.homeroom || [])];
    }
    if (!Array.isArray(grade.criteria.subject) || grade.criteria.subject.length === 0) {
      grade.criteria.subject = [...(config.criteriaSets?.subject || [])];
    }
    if (isPreschoolGrade(grade)) {
      if (!Array.isArray(grade.criteria.baomau) || grade.criteria.baomau.length === 0) {
        grade.criteria.baomau = [
          ...(config.criteriaSets?.baomau || grade.criteria.subject || config.criteriaSets?.subject || [])
        ];
      }
    } else {
      // Tiểu học: không dùng bảo mẫu
      delete grade.criteria.baomau;
    }
    return grade.criteria;
  }

  function renderAdminCriteria() {
    const gradeSel = $("adminCriteriaGradeSelect");
    const hrBox = $("adminCriteriaHomeroom");
    const sjBox = $("adminCriteriaSubject");
    const bmBox = $("adminCriteriaBaomau");
    const bmWrap = $("adminCriteriaBaomauWrap");
    if (!gradeSel || !hrBox || !sjBox) return;

    const grades = state.draftGradeLevels || [];
    gradeSel.innerHTML = grades
      .map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`)
      .join("");

    let grade = grades.find((g) => g.id === state.adminGradeId) || grades[0];
    if (grade) {
      gradeSel.value = grade.id;
      state.adminGradeId = grade.id;
    }

    const crit = getDraftGradeCriteria(grade);
    hrBox.value = (crit.homeroom || []).join("\n");
    sjBox.value = (crit.subject || []).join("\n");

    const showBaomau = isPreschoolGrade(grade);
    if (bmWrap) bmWrap.hidden = !showBaomau;
    if (bmBox) {
      bmBox.value = showBaomau ? (crit.baomau || []).join("\n") : "";
      bmBox.disabled = !showBaomau;
    }

    const note = $("adminCriteriaNote");
    if (note) {
      note.textContent = showBaomau
        ? "Khối Mầm non: 3 bộ câu hỏi (Chủ nhiệm / Bộ môn / Bảo mẫu). Áp dụng chung cho mọi lớp trong khối — không cần copy từng lớp."
        : "Khối Tiểu học: 2 bộ câu hỏi (Chủ nhiệm / Bộ môn). Áp dụng chung cho mọi lớp trong khối — không cần copy từng lớp.";
    }
    updateAdminCriteriaCounts();
  }

  function updateAdminCriteriaCounts() {
    const grade = getDraftGrade();
    const crit = getDraftGradeCriteria(grade);
    if ($("adminCriteriaHomeroomCount")) $("adminCriteriaHomeroomCount").textContent = cleanCriteriaList(crit.homeroom).length;
    if ($("adminCriteriaSubjectCount")) $("adminCriteriaSubjectCount").textContent = cleanCriteriaList(crit.subject).length;
    if ($("adminCriteriaBaomauCount")) {
      $("adminCriteriaBaomauCount").textContent = isPreschoolGrade(grade)
        ? cleanCriteriaList(crit.baomau || []).length
        : "0";
    }
  }

  $("adminCriteriaGradeSelect")?.addEventListener("change", (e) => {
    state.adminGradeId = e.target.value;
    const g = getDraftGrade();
    state.adminClassId = g?.classes?.[0]?.id || "";
    renderAdminClassSelectors();
    renderAdminTeacherList();
    renderAdminCriteria();
  });

  $("adminCriteriaHomeroom")?.addEventListener("input", (e) => {
    const grade = getDraftGrade();
    if (!grade) return;
    getDraftGradeCriteria(grade).homeroom = e.target.value.split("\n");
    updateAdminCriteriaCounts();
  });

  $("adminCriteriaSubject")?.addEventListener("input", (e) => {
    const grade = getDraftGrade();
    if (!grade) return;
    getDraftGradeCriteria(grade).subject = e.target.value.split("\n");
    updateAdminCriteriaCounts();
  });

  $("adminCriteriaBaomau")?.addEventListener("input", (e) => {
    const grade = getDraftGrade();
    if (!grade || !isPreschoolGrade(grade)) return;
    getDraftGradeCriteria(grade).baomau = e.target.value.split("\n");
    updateAdminCriteriaCounts();
  });

  $("adminGradeSelect")?.addEventListener("change", (e) => {
    state.adminGradeId = e.target.value;
    const g = getDraftGrade();
    state.adminClassId = g?.classes?.[0]?.id || "";
    renderAdminClassSelectors();
    renderAdminTeacherList();
  });

  $("adminClassSelect")?.addEventListener("change", (e) => {
    state.adminClassId = e.target.value;
    renderAdminClassSelectors();
    renderAdminTeacherList();
  });

  $("adminClassNameInput")?.addEventListener("input", (e) => {
    const activeClass = getDraftClass();
    if (!activeClass) return;
    activeClass.name = e.target.value;
    const opt = $("adminClassSelect")?.querySelector(`option[value="${CSS.escape(activeClass.id)}"]`);
    if (opt) opt.textContent = `${activeClass.name || "(Chưa đặt tên)"} (${activeClass.teachers.length} GV)`;
    if ($("adminTeacherToolbarTitle")) {
      $("adminTeacherToolbarTitle").textContent = `Danh sách giáo viên của ${activeClass.name || "lớp"}`;
    }
  });

  $("addClassBtn")?.addEventListener("click", () => {
    const g = getDraftGrade();
    if (!g) return;
    const newNum = g.classes.length + 1;
    const newId = `${g.id}-lop-${Date.now()}`;
    const newName = `LỚP MỚI ${newNum}`;
    // Đảm bảo khối đã có bộ câu hỏi (theo khối, không theo lớp)
    getDraftGradeCriteria(g);
    g.classes.push({
      id: newId,
      name: newName,
      teachers: [
        {
          id: `gv-${Date.now()}`,
          role: "Giáo viên chủ nhiệm",
          name: "Giáo viên Chủ nhiệm",
          phone: "",
          avatarUrl: "",
          criteriaType: "homeroom",
          required: true
        }
      ]
    });
    state.adminClassId = newId;
    renderAdminClassSelectors();
    renderAdminTeacherList();
    $("adminClassNameInput")?.focus();
    $("adminClassNameInput")?.select();
    showToast(`Đã thêm "${newName}" vào khối ${g.name}!`);
  });

  $("deleteClassBtn")?.addEventListener("click", () => {
    const g = getDraftGrade();
    if (!g || g.classes.length <= 1) {
      showToast("Mỗi khối cần giữ lại ít nhất 1 lớp.");
      return;
    }
    const idx = g.classes.findIndex((c) => c.id === state.adminClassId);
    if (idx === -1) return;
    const removed = g.classes.splice(idx, 1)[0];
    state.adminClassId = g.classes[Math.max(0, idx - 1)].id;
    renderAdminClassSelectors();
    renderAdminTeacherList();
    showToast(`Đã xóa "${removed.name}". Bấm "Lưu thay đổi" để áp dụng.`);
  });

  function compressImageToDataUrl(file, maxSize = 640, quality = 0.86) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  $("adminTeacherList")?.addEventListener("change", async (e) => {
    if (!e.target.classList.contains("avatar-file-input")) return;
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const row = e.target.closest(".admin-teacher-row");
    const activeClass = getDraftClass();
    if (!row || !activeClass) return;
    const idx = Number(row.dataset.idx);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      activeClass.teachers[idx].avatarUrl = dataUrl;
      const textInput = row.querySelector('input[data-field="avatarUrl"]');
      if (textInput) textInput.value = dataUrl;
      const thumb = row.querySelector(".avatar-preview-thumb");
      if (thumb) thumb.innerHTML = renderTeacherAvatarImg(activeClass.teachers[idx]);
      showToast(`Đã tải ảnh cho ${activeClass.teachers[idx].name}! Bấm "Lưu thay đổi" để áp dụng.`);
    } catch (err) {
      console.error(err);
      showToast("Không thể đọc file ảnh này.");
    }
  });

  $("adminTeacherList")?.addEventListener("input", (e) => {
    const row = e.target.closest(".admin-teacher-row");
    const activeClass = getDraftClass();
    if (!row || !activeClass) return;
    const idx = Number(row.dataset.idx);
    const field = e.target.dataset.field;
    if (field && activeClass.teachers[idx]) {
      if (field === "criteriaType") {
        const type = normalizeCriteriaType(e.target.value);
        activeClass.teachers[idx].criteriaType = type;
        activeClass.teachers[idx].role = roleLabelFromType(type);
      } else {
        activeClass.teachers[idx][field] = e.target.value;
      }
    }
  });

  $("adminTeacherList")?.addEventListener("change", (e) => {
    // select (chức danh) cũng phát change
    if (e.target && e.target.dataset && e.target.dataset.field === "criteriaType") {
      const row = e.target.closest(".admin-teacher-row");
      const activeClass = getDraftClass();
      if (!row || !activeClass) return;
      const idx = Number(row.dataset.idx);
      if (!activeClass.teachers[idx]) return;
      const type = normalizeCriteriaType(e.target.value);
      activeClass.teachers[idx].criteriaType = type;
      activeClass.teachers[idx].role = roleLabelFromType(type);
    }
  });

  $("adminTeacherList")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    const activeClass = getDraftClass();
    if (!btn || !activeClass) return;
    const row = btn.closest(".admin-teacher-row");
    const idx = Number(row.dataset.idx);
    const action = btn.dataset.action;

    if (action === "up" && idx > 0) {
      [activeClass.teachers[idx - 1], activeClass.teachers[idx]] = [
        activeClass.teachers[idx],
        activeClass.teachers[idx - 1]
      ];
      renderAdminTeacherList();
    } else if (action === "down" && idx < activeClass.teachers.length - 1) {
      [activeClass.teachers[idx + 1], activeClass.teachers[idx]] = [
        activeClass.teachers[idx],
        activeClass.teachers[idx + 1]
      ];
      renderAdminTeacherList();
    } else if (action === "delete") {
      activeClass.teachers.splice(idx, 1);
      renderAdminClassSelectors();
      renderAdminTeacherList();
    }
  });

  $("addTeacherBtn")?.addEventListener("click", () => {
    const activeClass = getDraftClass();
    if (!activeClass) return;
    activeClass.teachers.push({
      id: "gv-" + Date.now(),
      role: "Giáo viên bộ môn",
      name: "Giáo viên mới",
      phone: "",
      avatarUrl: "",
      criteriaType: "subject",
      required: true
    });
    renderAdminClassSelectors();
    renderAdminTeacherList();
    const list = $("adminTeacherList");
    list.lastElementChild?.scrollIntoView({ behavior: "smooth" });
  });

  function renderLocalResponses() {
    let responses = [];
    try {
      responses = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESPONSES) || "[]");
    } catch (_) {}

    if ($("localRespCount")) $("localRespCount").textContent = responses.length;
    const container = $("localResponsesList");
    if (!container) return;
    if (responses.length === 0) {
      container.innerHTML = `<p class="muted-text">Chưa có lượt gửi nào trên trình duyệt này.</p>`;
      return;
    }

    container.innerHTML = responses
      .map((r, i) => {
        const dt = new Date(r.submittedAt).toLocaleString("vi-VN");
        const avgAll =
          r.teachers.length > 0
            ? (r.teachers.reduce((s, t) => s + t.averageScore, 0) / r.teachers.length).toFixed(2)
            : "0";
        return `
          <div class="response-card">
            <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
              <strong>Phiếu #${responses.length - i} • ${escapeHtml(r.className || "")} • ${escapeHtml(dt)}</strong>
              <span style="color:var(--c-emerald);font-weight:700">TB: ${avgAll}/10đ</span>
            </div>
            <div style="color:var(--ink-secondary)">
              ${r.teachers.map((t) => `${escapeHtml(t.name)}: <b>${t.averageScore}đ</b>`).join(" • ")}
            </div>
            ${r.feedback ? `<div style="margin-top:6px;font-style:italic">"${escapeHtml(r.feedback)}"</div>` : ""}
          </div>
        `;
      })
      .join("");
  }

  function cleanCriteriaList(list) {
    return (Array.isArray(list) ? list : []).map((q) => String(q || "").trim()).filter(Boolean);
  }

  function buildUpdatedConfigFromModal() {
    const updated = structuredClone(config);
    updated.school.name = $("cfgSchoolName")?.value.trim() || DEFAULT_CONFIG.school.name;
    updated.school.title = $("cfgTitle")?.value.trim() || DEFAULT_CONFIG.school.title;
    updated.school.term = $("cfgTerm")?.value.trim() || DEFAULT_CONFIG.school.term;
    updated.submission = updated.submission || {};
    updated.submission.webhookUrl = $("cfgWebhookUrl")?.value.trim() || "";

    const cleanedGrades = structuredClone(state.draftGradeLevels).map((g) => {
      const preschool = isPreschoolGrade(g);
      const gradeCriteria = {
        homeroom: cleanCriteriaList(g.criteria?.homeroom || config.criteriaSets?.homeroom),
        subject: cleanCriteriaList(g.criteria?.subject || config.criteriaSets?.subject)
      };
      if (preschool) {
        gradeCriteria.baomau = cleanCriteriaList(
          g.criteria?.baomau || config.criteriaSets?.baomau || gradeCriteria.subject
        );
      }
      return {
        ...g,
        criteria: gradeCriteria,
        classes: (g.classes || []).map((c) => {
          // Không lưu criteria theo lớp nữa
          const { criteria: _ignored, ...rest } = c;
          return {
            ...rest,
            name: (c.name || "").trim() || "Lớp chưa đặt tên",
            teachers: (c.teachers || [])
              .filter((t) => (t.name || "").trim() !== "")
              .map((t) => {
                let type = normalizeCriteriaType(t.criteriaType || t.role);
                if (type === "baomau" && !preschool) type = "subject";
                return {
                  ...t,
                  criteriaType: type,
                  role: roleLabelFromType(type)
                };
              })
          };
        })
      };
    });

    updated.gradeLevels = cleanedGrades;
    const defaultCls = cleanedGrades[0]?.classes?.[0];
    if (defaultCls) {
      updated.school.className = defaultCls.name;
      updated.teachers = structuredClone(defaultCls.teachers);
    }
    return updated;
  }

  function applyConfigToPages(nextConfig, options = {}) {
    const { notifyMessage = "" } = options;
    config = ensureGradeLevels(nextConfig);

    try {
      localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
    } catch (err) {
      console.warn("Không thể lưu cấu hình vào localStorage:", err);
    }

    const teachers = getActiveTeachers();
    if (state.currentStep > teachers.length) {
      state.currentStep = Math.max(0, teachers.length);
    }

    renderHeaderAndCover();
    if (state.currentView === "survey") {
      renderStep();
    } else if (state.currentView === "stats") {
      renderStatsFilterOptions();
      renderStatsDashboard(latestStatsRows);
    }

    if (notifyMessage) showToast(notifyMessage);
  }

  $("saveAdminBtn")?.addEventListener("click", () => {
    const updated = buildUpdatedConfigFromModal();
    const activeGrade = updated.gradeLevels.find((g) => g.id === state.adminGradeId) || updated.gradeLevels[0];
    const activeClass = activeGrade?.classes?.find((c) => c.id === state.adminClassId) || activeGrade?.classes?.[0];
    if (activeGrade && activeClass) {
      state.selectedGradeId = activeGrade.id;
      state.selectedClassId = activeClass.id;
      saveSelectedClass();
    }

    // Đồng bộ draft với config vừa lưu để tiếp tục chỉnh trong modal
    state.draftGradeLevels = structuredClone(updated.gradeLevels || []);

    applyConfigToPages(updated, {
      notifyMessage:
        "Đã lưu thay đổi. Bạn có thể tiếp tục chỉnh sửa các mục khác, hoặc bấm Đóng khi hoàn tất."
    });
    // Giữ bảng chỉnh sửa mở — không gọi closeAdminModal()
    renderAdminClassSelectors();
    renderAdminTeacherList();
    renderAdminCriteria();
  });

  $("exportConfigJsBtn")?.addEventListener("click", () => {
    const updated = buildUpdatedConfigFromModal();
    const content = `window.SURVEY_CONFIG = ${JSON.stringify(updated, null, 2)};\n`;
    downloadTextFile("config.js", content, "application/javascript");
    showToast("Đã tải xuống file config.js mới!");
  });

  $("resetDefaultConfigBtn")?.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.CONFIG);
    config = ensureGradeLevels(structuredClone(DEFAULT_CONFIG));
    state.selectedGradeId = config.defaultGradeLevelId;
    state.selectedClassId = config.defaultClassId;
    saveSelectedClass();
    renderHeaderAndCover();
    if (state.currentView === "survey") {
      state.currentStep = 0;
      renderStep();
    }
    openAdminModal();
    showToast("Đã khôi phục cấu hình mặc định!");
  });

  $("exportResponsesBtn")?.addEventListener("click", () => {
    const raw = localStorage.getItem(STORAGE_KEYS.RESPONSES) || "[]";
    downloadTextFile("phan-hoi-phu-huynh.json", raw, "application/json");
  });

  $("clearResponsesBtn")?.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.RESPONSES);
    renderLocalResponses();
    showToast("Đã xóa các phản hồi cục bộ.");
  });

  // Modal Tabs
  document.querySelectorAll(".modal-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".modal-tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      $(`tab-${tab.dataset.tab}`)?.classList.add("active");
    });
  });

  // Cross-tab sync when admin.html updates config
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEYS.CONFIG || !event.newValue) return;
    try {
      const parsed = ensureGradeLevels(JSON.parse(event.newValue));
      config = parsed;
      renderHeaderAndCover();
      if (state.currentView === "survey") renderStep();
      showToast("Đã đồng bộ danh sách Khối, Lớp & Giáo viên mới.");
    } catch (err) {
      console.warn("Lỗi đồng bộ cấu hình từ storage:", err);
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      const latest = ensureGradeLevels(loadConfig());
      if (JSON.stringify(latest) !== JSON.stringify(config)) {
        config = latest;
        renderHeaderAndCover();
        if (state.currentView === "survey") renderStep();
      }
    }
  });

  // ---------------- STATISTICS DASHBOARD ----------------
  let latestStatsRows = [];

  function renderStatsFilterOptions() {
    const gradeSel = $("statsGradeFilter");
    const classSel = $("statsClassFilter");
    if (!gradeSel || !classSel) return;

    const grades = config.gradeLevels || [];
    gradeSel.innerHTML =
      `<option value="all">Tất cả các Khối</option>` +
      grades.map((g) => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`).join("");
    gradeSel.value = state.statsGradeFilter;

    let classes = [];
    if (state.statsGradeFilter === "all") {
      grades.forEach((g) => (g.classes || []).forEach((c) => classes.push({ ...c, gradeName: g.name })));
    } else {
      const g = grades.find((item) => item.id === state.statsGradeFilter);
      if (g) (g.classes || []).forEach((c) => classes.push({ ...c, gradeName: g.name }));
    }

    classSel.innerHTML =
      `<option value="all">Tất cả các Lớp</option>` +
      classes.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${escapeHtml(c.gradeName)})</option>`).join("");

    if (!classes.some((c) => c.id === state.statsClassFilter)) {
      state.statsClassFilter = "all";
    }
    classSel.value = state.statsClassFilter;
  }

  $("statsGradeFilter")?.addEventListener("change", (e) => {
    state.statsGradeFilter = e.target.value;
    state.statsClassFilter = "all";
    renderStatsFilterOptions();
    renderStatsDashboard(latestStatsRows);
  });

  $("statsClassFilter")?.addEventListener("change", (e) => {
    state.statsClassFilter = e.target.value;
    renderStatsDashboard(latestStatsRows);
  });

  function normalizeLocalResponses() {
    let local = [];
    try {
      local = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESPONSES) || "[]");
    } catch (_) {}
    return local.map((r) => {
      const scores = {};
      (r.teachers || []).forEach((t) => {
        scores[t.name] = Number(t.averageScore) || 0;
      });
      return {
        submittedAt: r.submittedAt ? new Date(r.submittedAt).toLocaleString("vi-VN") : "",
        gradeLevel: r.gradeLevel || "",
        className: r.className || config.school.className,
        term: r.term || config.school.term,
        scores,
        feedback: r.feedback || ""
      };
    });
  }

  async function loadAndRenderStats() {
    if ($("statsSourceBadge")) $("statsSourceBadge").textContent = "Đang tải dữ liệu...";
    const webhookUrl = (config.submission && config.submission.webhookUrl) || DEFAULT_CONFIG.submission?.webhookUrl;

    let rows = [];
    let sourceLabel = "Dữ liệu cục bộ trên trình duyệt";

    if (webhookUrl) {
      try {
        const res = await fetch(webhookUrl, { method: "GET" });
        const text = await res.text();
        const json = JSON.parse(text);
        if (json && Array.isArray(json.rows)) {
          rows = json.rows;
          sourceLabel = "Dữ liệu trực tiếp từ Google Sheets";
        }
      } catch (err) {
        console.warn("Không đọc được từ Google Sheets GET, dùng dữ liệu cục bộ:", err);
      }
    }

    if (rows.length === 0 && sourceLabel !== "Dữ liệu trực tiếp từ Google Sheets") {
      rows = normalizeLocalResponses();
    }

    const criteriaResult = await loadCriteriaStats(webhookUrl);
    latestCriteriaItems = criteriaResult.items;
    criteriaNote = criteriaResult.note;
    criteriaFromSheet = !!criteriaResult.fromSheet;

    latestStatsRows = rows;
    if ($("statsSourceBadge")) $("statsSourceBadge").textContent = sourceLabel;
    renderStatsFilterOptions();
    renderStatsDashboard(rows);
  }

  function getFilteredStatsContext(rows) {
    const grades = config.gradeLevels || [];
    let allowedClassNames = null;
    let targetTeachers = [];
    let scopeLabel = "Toàn trường";

    if (state.statsClassFilter !== "all") {
      for (const g of grades) {
        const cls = (g.classes || []).find((c) => c.id === state.statsClassFilter);
        if (cls) {
          allowedClassNames = new Set([cls.name.trim().toLowerCase()]);
          targetTeachers = cls.teachers || [];
          scopeLabel = `${g.name} • ${cls.name}`;
          break;
        }
      }
    } else if (state.statsGradeFilter !== "all") {
      const g = grades.find((item) => item.id === state.statsGradeFilter);
      if (g) {
        allowedClassNames = new Set((g.classes || []).map((c) => c.name.trim().toLowerCase()));
        const seen = new Set();
        (g.classes || []).forEach((c) =>
          (c.teachers || []).forEach((t) => {
            if (!seen.has(t.name)) {
              seen.add(t.name);
              targetTeachers.push(t);
            }
          })
        );
        scopeLabel = `Khối ${g.name}`;
      }
    } else {
      const seen = new Set();
      grades.forEach((g) =>
        (g.classes || []).forEach((c) =>
          (c.teachers || []).forEach((t) => {
            if (!seen.has(t.name)) {
              seen.add(t.name);
              targetTeachers.push(t);
            }
          })
        )
      );
    }

    const filteredRows = allowedClassNames
      ? rows.filter((r) => allowedClassNames.has(String(r.className || "").trim().toLowerCase()))
      : rows;

    return { filteredRows, targetTeachers, scopeLabel };
  }

  function renderStatsDashboard(rows) {
    if (!$("statsKpiGrid")) return;
    const { filteredRows, targetTeachers, scopeLabel } = getFilteredStatsContext(rows);
    renderCriteriaStats(targetTeachers);
    const totalSubmissions = filteredRows.length;

    const teacherStats = buildTeacherSummary(filteredRows, targetTeachers);

    const validTeachers = teacherStats.filter((s) => s.count > 0);
    const overallAvg =
      validTeachers.length > 0
        ? (validTeachers.reduce((s, item) => s + item.avg, 0) / validTeachers.length).toFixed(2)
        : "0.00";

    const topTeacher =
      validTeachers.length > 0
        ? validTeachers.reduce((best, cur) => (cur.avg > best.avg ? cur : best), validTeachers[0])
        : null;

    const feedbacks = filteredRows
      .filter((r) => r.feedback && String(r.feedback).trim() !== "")
      .map((r) => ({
        time: r.submittedAt || "",
        className: r.className || "",
        text: String(r.feedback).trim()
      }));

    $("statsKpiGrid").innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Tổng số phiếu đã thu</div>
        <div class="kpi-value accent">${totalSubmissions}</div>
        <div class="kpi-sub">${escapeHtml(scopeLabel)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Điểm hài lòng trung bình</div>
        <div class="kpi-value">${overallAvg} / 10</div>
        <div class="kpi-sub">Tính trên ${targetTeachers.length} giáo viên</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Giáo viên điểm cao nhất</div>
        <div class="kpi-value" style="font-size:18px;padding-top:4px;">${topTeacher ? escapeHtml(topTeacher.teacher.name) : "—"}</div>
        <div class="kpi-sub">${topTeacher ? `${topTeacher.avg.toFixed(2)} / 10 đ` : "Chưa có dữ liệu"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Ý kiến góp ý</div>
        <div class="kpi-value">${feedbacks.length}</div>
        <div class="kpi-sub">Phản hồi chi tiết từ phụ huynh</div>
      </div>
    `;

    renderTeacherSummaryTable(teacherStats);

    $("statsFeedbackCount").textContent = `${feedbacks.length} góp ý`;
    if (feedbacks.length === 0) {
      $("statsFeedbackList").innerHTML = `<p class="muted-text" style="margin:0;">Chưa có góp ý nào được ghi nhận.</p>`;
    } else {
      $("statsFeedbackList").innerHTML = feedbacks
        .map(
          (fb) => `
          <div class="stat-feedback-item">
            <div class="stat-feedback-meta">${escapeHtml(fb.time)} ${fb.className ? `• ${escapeHtml(fb.className)}` : ""}</div>
            <div>${escapeHtml(fb.text)}</div>
          </div>
        `
        )
        .join("");
    }
  }

  // ---------------- ĐIỂM TRUNG BÌNH THEO GIÁO VIÊN (GỘP CÁC LỚP) ----------------
  // Một giáo viên có thể dạy nhiều lớp nên có nhiều phiếu. Điểm chung = trung bình có trọng số theo số phiếu của từng lớp.
  function buildTeacherSummary(filteredRows, targetTeachers) {
    const allowed = getStatsScopeClassNames();
    const records = new Map(); // key: tên giáo viên -> Map(lớp -> {count, sum})

    function add(teacherName, className, count, sum) {
      if (!teacherName || !count) return;
      if (!records.has(teacherName)) records.set(teacherName, new Map());
      const byClass = records.get(teacherName);
      const cur = byClass.get(className) || { count: 0, sum: 0 };
      cur.count += count;
      cur.sum += sum;
      byClass.set(className, cur);
    }

    if (criteriaFromSheet) {
      // Chính xác nhất: tính từ điểm từng tiêu chí trong sheet ChiTiet
      const perClassTeacher = new Map();
      latestCriteriaItems.forEach((it) => {
        const cName = String(it.className || "").trim();
        if (allowed && !allowed.has(cName.toLowerCase())) return;
        const key = `${cName}||${it.teacher}`;
        const cur = perClassTeacher.get(key) || { className: cName, teacher: it.teacher, forms: 0, sum: 0, total: 0 };
        cur.forms = Math.max(cur.forms, Number(it.total) || 0);
        cur.sum += Number(it.sum) || 0;
        cur.total += Number(it.total) || 0;
        perClassTeacher.set(key, cur);
      });
      perClassTeacher.forEach((v) => {
        if (v.total > 0) add(v.teacher, v.className, v.forms, (v.sum / v.total) * v.forms);
      });
    } else {
      // Dự phòng: dùng điểm trung bình mỗi phiếu ở sheet TongHop
      filteredRows.forEach((r) => {
        const cName = String(r.className || "").trim();
        Object.entries(r.scores || {}).forEach(([name, val]) => {
          if (typeof val === "number" && !Number.isNaN(val)) add(name, cName, 1, val);
        });
      });
    }

    // Danh sách giáo viên theo cấu hình (gộp trùng tên), kèm các lớp đảm nhiệm
    const teacherMap = new Map();
    const grades = config.gradeLevels || [];
    const scopedClassNames = allowed;
    grades.forEach((g) =>
      (g.classes || []).forEach((c) => {
        if (scopedClassNames && !scopedClassNames.has(String(c.name).trim().toLowerCase())) return;
        (c.teachers || []).forEach((t) => {
          if (!teacherMap.has(t.name)) teacherMap.set(t.name, { teacher: t, roles: new Set(), configClasses: [] });
          const entry = teacherMap.get(t.name);
          entry.roles.add(t.role);
          entry.configClasses.push(c.name);
          if (!entry.teacher.avatar && t.avatar) entry.teacher = t;
        });
      })
    );
    // Giáo viên có dữ liệu nhưng không còn trong cấu hình
    records.forEach((_, name) => {
      if (!teacherMap.has(name)) {
        teacherMap.set(name, { teacher: { name, role: "", avatar: "" }, roles: new Set(), configClasses: [] });
      }
    });

    const result = [];
    teacherMap.forEach((entry, name) => {
      const byClass = records.get(name) || new Map();
      const classes = [];
      let totalCount = 0;
      let totalSum = 0;
      byClass.forEach((v, className) => {
        classes.push({ className, count: v.count, avg: v.sum / v.count });
        totalCount += v.count;
        totalSum += v.sum;
      });
      classes.sort((x, y) => String(x.className).localeCompare(String(y.className), "vi", { numeric: true }));
      result.push({
        teacher: entry.teacher,
        roles: [...entry.roles].filter(Boolean),
        classes,
        count: totalCount,
        avg: totalCount > 0 ? totalSum / totalCount : 0
      });
    });
    return result;
  }

  function renderTeacherSummaryTable(stats) {
    const box = $("statsTeacherBars");
    if (!box) return;

    const sorted = [...stats].sort((x, y) => {
      if (state.statsSort === "name") return String(x.teacher.name).localeCompare(String(y.teacher.name), "vi");
      if ((x.count > 0) !== (y.count > 0)) return x.count > 0 ? -1 : 1;
      return y.avg - x.avg || String(x.teacher.name).localeCompare(String(y.teacher.name), "vi");
    });

    if (sorted.length === 0) {
      box.innerHTML = `<p class="muted-text" style="margin:0;">Chưa có giáo viên nào trong phạm vi đã chọn.</p>`;
      return;
    }

    const colorFor = (avg) => (avg < 7 ? "#e11d48" : avg < 8.5 ? "#d97706" : avg < 9.2 ? "#0d9488" : "#059669");

    const rows = sorted
      .map((s, i) => {
        const hasData = s.count > 0;
        const pct = Math.min(100, Math.max(0, (s.avg / 10) * 100));
        const classChips = hasData
          ? s.classes
              .map(
                (c) =>
                  `<div class="ts-class"><span class="ts-class-name">${escapeHtml(c.className || "Chưa rõ lớp")}</span><span class="ts-class-score">${c.avg.toFixed(2)} đ</span><span class="ts-class-count">${c.count} phiếu</span></div>`
              )
              .join("")
          : `<span class="muted-text">Chưa có phiếu đánh giá</span>`;
        return `
          <tr>
            <td class="ts-rank">${hasData ? (state.statsSort === "name" ? i + 1 : i + 1) : "—"}</td>
            <td class="ts-teacher">
              <div class="ts-teacher-box">
                <div class="stat-teacher-avatar">${renderTeacherAvatarImg(s.teacher)}</div>
                <div style="min-width:0;">
                  <div class="stat-teacher-name">${escapeHtml(s.teacher.name)}</div>
                  <div class="stat-teacher-role">${escapeHtml(s.roles.join(", "))}</div>
                </div>
              </div>
            </td>
            <td class="ts-classes">${classChips}</td>
            <td class="ts-total">${s.count}</td>
            <td class="ts-avg">
              ${
                hasData
                  ? `<div class="ts-avg-value" style="color:${colorFor(s.avg)}">${s.avg.toFixed(2)}<small> / 10</small></div>
                     <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${pct}%;background:${colorFor(s.avg)};"></div></div>`
                  : "—"
              }
            </td>
          </tr>`;
      })
      .join("");

    box.innerHTML = `
      <div class="criteria-table-wrap">
        <table class="teacher-summary-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Giáo viên</th>
              <th>Điểm trung bình từng lớp</th>
              <th>Tổng phiếu</th>
              <th>Điểm trung bình chung</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  $("statsSortSelect")?.addEventListener("change", (e) => {
    state.statsSort = e.target.value;
    if (latestStatsRows) renderStatsDashboard(latestStatsRows);
  });

  // ---------------- THỐNG KÊ CHI TIẾT TỪNG TIÊU CHÍ ----------------
  let latestCriteriaItems = [];
  let criteriaNote = "";
  let criteriaFromSheet = false;
  let criteriaScopeTeachers = [];

  function aggregateLocalCriteria() {
    let local = [];
    try {
      local = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESPONSES) || "[]");
    } catch (_) {}
    const map = new Map();
    local.forEach((r) => {
      (r.teachers || []).forEach((t) => {
        (t.scores || []).forEach((s, idx) => {
          const className = r.className || "";
          const key = `${className}||${t.name}||${s.criterion}`;
          if (!map.has(key)) {
            map.set(key, {
              className,
              role: t.role || "",
              teacher: t.name || "",
              order: idx + 1,
              criterion: s.criterion || "",
              total: 0,
              sum: 0,
              dist: {}
            });
          }
          const entry = map.get(key);
          const score = Number(s.score);
          if (Number.isNaN(score)) return;
          entry.total += 1;
          entry.sum += score;
          entry.dist[score] = (entry.dist[score] || 0) + 1;
        });
      });
    });
    return [...map.values()];
  }

  async function loadCriteriaStats(webhookUrl) {
    if (webhookUrl) {
      try {
        const sep = webhookUrl.includes("?") ? "&" : "?";
        const res = await fetch(`${webhookUrl}${sep}action=criteria`, { method: "GET" });
        const text = await res.text();
        let json = null;
        try {
          json = JSON.parse(text);
        } catch (_) {
          json = null;
        }
        if (json && Array.isArray(json.items)) {
          const n = json.items.length;
          return {
            items: json.items,
            fromSheet: true,
            note:
              n > 0
                ? `Dữ liệu trực tiếp từ Google Sheets (${n} nhóm tiêu chí).`
                : "Đã kết nối Google Sheets (script mới), nhưng sheet ChiTiet/ChiTietPhieu chưa có dữ liệu tiêu chí. Hãy gửi thử 1 phiếu khảo sát rồi tải lại trang."
          };
        }
        // Script cũ: GET luôn trả { rows: [...] }, không có items
        return {
          items: aggregateLocalCriteria(),
          fromSheet: false,
          note:
            "Google Apps Script đang chạy bản cũ (chưa có API thống kê tiêu chí). Cách sửa: mở dự án Apps Script → dán lại toàn bộ file google-apps-script.gs → Deploy → Manage deployments → biểu tượng bút chì → Version: New version → Deploy. Sau đó F5 trang này."
        };
      } catch (err) {
        console.warn("Không đọc được thống kê tiêu chí từ Google Sheets:", err);
        return {
          items: aggregateLocalCriteria(),
          fromSheet: false,
          note: "Không kết nối được Google Sheets (mất mạng hoặc webhook sai). Mục này chỉ hiển thị dữ liệu thử trên trình duyệt này."
        };
      }
    }
    return { items: aggregateLocalCriteria(), fromSheet: false, note: "Dữ liệu cục bộ trên trình duyệt này." };
  }

  function getStatsScopeClassNames() {
    const grades = config.gradeLevels || [];
    if (state.statsClassFilter !== "all") {
      for (const g of grades) {
        const cls = (g.classes || []).find((c) => c.id === state.statsClassFilter);
        if (cls) return new Set([cls.name.trim().toLowerCase()]);
      }
    } else if (state.statsGradeFilter !== "all") {
      const g = grades.find((item) => item.id === state.statsGradeFilter);
      if (g) return new Set((g.classes || []).map((c) => c.name.trim().toLowerCase()));
    }
    return null;
  }

  function criterionAverage(item) {
    if (!item.total) return null;
    if (typeof item.sum === "number") return item.sum / item.total;
    let sum = 0;
    Object.entries(item.dist || {}).forEach(([score, count]) => {
      sum += Number(score) * Number(count);
    });
    return sum / item.total;
  }

  function getFilteredCriteriaItems() {
    const allowed = getStatsScopeClassNames();
    const teacherFilter = state.statsTeacherFilter;
    const items = latestCriteriaItems.filter((it) => {
      if (allowed && !allowed.has(String(it.className || "").trim().toLowerCase())) return false;
      if (teacherFilter !== "all" && it.teacher !== teacherFilter) return false;
      return true;
    });

    // Sắp xếp theo thứ tự Khối -> Lớp -> Giáo viên -> Số thứ tự tiêu chí
    const classOrder = new Map();
    const teacherOrder = new Map();
    let ci = 0;
    (config.gradeLevels || []).forEach((g) =>
      (g.classes || []).forEach((c) => {
        classOrder.set(String(c.name).trim().toLowerCase(), ci++);
        (c.teachers || []).forEach((t, ti) => teacherOrder.set(`${String(c.name).trim().toLowerCase()}||${t.name}`, ti));
      })
    );
    const cKey = (it) => String(it.className || "").trim().toLowerCase();
    return items.sort((x, y) => {
      const cx = classOrder.has(cKey(x)) ? classOrder.get(cKey(x)) : 999;
      const cy = classOrder.has(cKey(y)) ? classOrder.get(cKey(y)) : 999;
      if (cx !== cy) return cx - cy;
      const tx = teacherOrder.has(`${cKey(x)}||${x.teacher}`) ? teacherOrder.get(`${cKey(x)}||${x.teacher}`) : 999;
      const ty = teacherOrder.has(`${cKey(y)}||${y.teacher}`) ? teacherOrder.get(`${cKey(y)}||${y.teacher}`) : 999;
      if (tx !== ty) return tx - ty;
      if (x.teacher !== y.teacher) return String(x.teacher).localeCompare(String(y.teacher), "vi");
      return (Number(x.order) || 0) - (Number(y.order) || 0);
    });
  }

  function renderCriteriaStats(targetTeachers) {
    const body = $("criteriaStatsBody");
    if (!body) return;
    if (Array.isArray(targetTeachers)) criteriaScopeTeachers = targetTeachers;

    const sel = $("statsTeacherFilter");
    const names = [];
    criteriaScopeTeachers.forEach((t) => {
      if (t.name && !names.includes(t.name)) names.push(t.name);
    });
    if (state.statsTeacherFilter !== "all" && !names.includes(state.statsTeacherFilter)) {
      state.statsTeacherFilter = "all";
    }
    if (sel) {
      sel.innerHTML =
        `<option value="all">Tất cả giáo viên</option>` +
        names.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join("");
      sel.value = state.statsTeacherFilter;
    }

    if ($("criteriaStatsNote")) $("criteriaStatsNote").textContent = criteriaNote;

    const scale = config.ratingScale || [];
    if ($("criteriaStatsLegend")) {
      $("criteriaStatsLegend").innerHTML = scale
        .map(
          (o) =>
            `<span class="dist-legend-item"><i style="background:var(--c-${escapeHtml(o.color)})"></i>${escapeHtml(o.shortLabel)} ${escapeHtml(o.label)}</span>`
        )
        .join("");
    }

    const items = getFilteredCriteriaItems();
    if (items.length === 0) {
      body.innerHTML = `<p class="muted-text" style="margin:0;">Chưa có dữ liệu đánh giá từng tiêu chí cho phạm vi đã chọn.</p>`;
      return;
    }

    const groups = [];
    const index = new Map();
    items.forEach((it) => {
      const key = `${it.className}||${it.teacher}`;
      if (!index.has(key)) {
        const group = { className: it.className, teacher: it.teacher, role: it.role, items: [] };
        index.set(key, group);
        groups.push(group);
      }
      index.get(key).items.push(it);
    });

    body.innerHTML = groups
      .map((g) => {
        const avgs = g.items.map(criterionAverage).filter((v) => v !== null);
        const groupAvg = avgs.length ? (avgs.reduce((s, v) => s + v, 0) / avgs.length).toFixed(2) : "—";
        const submissions = g.items.reduce((m, it) => Math.max(m, Number(it.total) || 0), 0);

        const rows = g.items
          .map((it, i) => {
            const total = Number(it.total) || 0;
            const avg = criterionAverage(it);
            const dist = it.dist || {};
            const segs = scale
              .map((o) => {
                const n = Number(dist[o.value]) || 0;
                if (!n || !total) return "";
                const pct = (n / total) * 100;
                return `<span class="dist-seg" style="width:${pct}%;background:var(--c-${escapeHtml(o.color)})" title="${escapeHtml(o.label)}: ${n} lượt (${pct.toFixed(0)}%)"></span>`;
              })
              .join("");
            const nums = scale
              .map((o) => {
                const n = Number(dist[o.value]) || 0;
                const pct = total ? Math.round((n / total) * 100) : 0;
                return `<span class="dist-num"><i style="background:var(--c-${escapeHtml(o.color)})"></i>${escapeHtml(o.shortLabel)}: <b>${n}</b> <em>(${pct}%)</em></span>`;
              })
              .join("");
            return `
              <tr>
                <td class="ct-num">${i + 1}</td>
                <td class="ct-text">${escapeHtml(it.criterion)}</td>
                <td class="ct-count">${total}</td>
                <td class="ct-avg">${avg === null ? "—" : avg.toFixed(2)}</td>
                <td class="ct-dist">
                  <div class="dist-bar">${segs || '<span class="dist-empty">Chưa có dữ liệu</span>'}</div>
                  <div class="dist-nums">${nums}</div>
                </td>
              </tr>`;
          })
          .join("");

        return `
          <div class="criteria-group">
            <div class="criteria-group-head">
              <div>
                <span class="teacher-role-tag">${escapeHtml(g.className || "Chưa rõ lớp")}</span>
                <h3 class="criteria-group-name">${escapeHtml(g.teacher)} <small>${escapeHtml(g.role || "")}</small></h3>
              </div>
              <div class="criteria-group-score">${groupAvg} / 10<small>${submissions} lượt đánh giá</small></div>
            </div>
            <div class="criteria-table-wrap">
              <table class="criteria-table">
                <thead>
                  <tr><th>#</th><th>Nội dung tiêu chí</th><th>Lượt</th><th>TB</th><th>Phân bố mức điểm</th></tr>
                </thead>
                <tbody>${rows}</tbody>
              </table>
            </div>
          </div>`;
      })
      .join("");
  }

  function exportCriteriaCsv() {
    const items = getFilteredCriteriaItems();
    if (items.length === 0) {
      showToast("Chưa có dữ liệu tiêu chí để xuất CSV.");
      return;
    }
    const scale = config.ratingScale || [];
    const headers = [
      "Lớp",
      "Vai trò",
      "Giáo viên",
      "STT",
      "Nội dung tiêu chí",
      "Tổng lượt",
      "Điểm TB",
      ...scale.map((o) => `${o.shortLabel} (${o.label})`)
    ];
    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const lines = [headers.map(escapeCsv).join(",")];
    items.forEach((it) => {
      const avg = criterionAverage(it);
      const row = [
        it.className || "",
        it.role || "",
        it.teacher || "",
        it.order || "",
        it.criterion || "",
        it.total || 0,
        avg === null ? "" : avg.toFixed(2),
        ...scale.map((o) => Number((it.dist || {})[o.value]) || 0)
      ];
      lines.push(row.map(escapeCsv).join(","));
    });
    downloadTextFile(
      `thong-ke-tieu-chi-${new Date().toISOString().slice(0, 10)}.csv`,
      "\uFEFF" + lines.join("\r\n"),
      "text/csv;charset=utf-8;"
    );
  }

  $("statsTeacherFilter")?.addEventListener("change", (e) => {
    state.statsTeacherFilter = e.target.value;
    renderCriteriaStats();
  });
  $("exportCriteriaCsvBtn")?.addEventListener("click", exportCriteriaCsv);

  function exportStatsCsv() {
    const { filteredRows, targetTeachers } = getFilteredStatsContext(latestStatsRows);
    if (filteredRows.length === 0) {
      showToast("Chưa có dữ liệu để xuất CSV.");
      return;
    }
    const headers = ["Thời gian gửi", "Lớp", "Học kỳ", ...targetTeachers.map((t) => `${t.name} (TB)`), "Góp ý của phụ huynh"];
    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const lines = [headers.map(escapeCsv).join(",")];
    filteredRows.forEach((r) => {
      const row = [
        r.submittedAt || "",
        r.className || "",
        r.term || "",
        ...targetTeachers.map((t) => (r.scores && typeof r.scores[t.name] === "number" ? r.scores[t.name] : "")),
        r.feedback || ""
      ];
      lines.push(row.map(escapeCsv).join(","));
    });
    downloadTextFile(
      `thong-ke-khao-sat-${new Date().toISOString().slice(0, 10)}.csv`,
      "\uFEFF" + lines.join("\r\n"),
      "text/csv;charset=utf-8;"
    );
  }

  $("openStatsBtn")?.addEventListener("click", () => {
    switchView("stats");
    loadAndRenderStats();
  });

  $("backFromStatsBtn")?.addEventListener("click", () => {
    if (document.body.dataset.page === "admin") {
      window.location.href = "index.html";
      return;
    }
    switchView(state.prevViewBeforeStats || "cover");
  });

  $("refreshStatsBtn")?.addEventListener("click", loadAndRenderStats);
  $("exportStatsCsvBtn")?.addEventListener("click", exportStatsCsv);

  $("openAdminBtn")?.addEventListener("click", openAdminModal);
  $("closeAdminBtn")?.addEventListener("click", closeAdminModal);
  $("cancelAdminBtn")?.addEventListener("click", closeAdminModal);
  $("adminModal")?.addEventListener("click", (e) => {
    if (e.target === $("adminModal")) closeAdminModal();
  });

  // Init
  renderHeaderAndCover();
  const params = new URLSearchParams(window.location.search);
  if (document.body.dataset.page === "admin") {
    if (params.get("edit") === "1") {
      openAdminModal();
    }
    switchView("stats");
    loadAndRenderStats();
  } else if (params.get("admin") === "1") {
    openAdminModal();
  } else if (params.get("stats") === "1") {
    switchView("stats");
    loadAndRenderStats();
  }
})();
