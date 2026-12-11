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
    statsClassFilter: "all"
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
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

  function getCriteriaForTeacher(teacher) {
    return config.criteriaSets[teacher.criteriaType] || config.criteriaSets.subject || [];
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
              <div class="criterion-num">${cIdx + 1}</div>
              <p class="criterion-text">
                ${escapeHtml(text)}
                ${teacher.required ? '<span class="required-star" title="Bắt buộc">*</span>' : ""}
              </p>
            </div>
            <div class="rating-options">${optionsHtml}</div>
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="teacher-hero-card">
        <div class="teacher-hero-left">
          <div class="teacher-avatar-lg">${avatarHtml}</div>
          <div>
            <span class="teacher-role-tag">${escapeHtml(teacher.role)}</span>
            <h2 class="teacher-hero-name">${escapeHtml(teacher.name)}</h2>
            ${phoneHtml}
          </div>
        </div>
        <div class="teacher-hero-status">
          <span class="status-counter ${prog.complete ? "done" : ""}">
            ${prog.complete ? "✓ Đã hoàn thành" : `Đã đánh giá ${prog.answered}/${prog.total}`}
          </span>
        </div>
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

  $("stepContent")?.addEventListener("click", (e) => {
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

    list.innerHTML = teachers
      .map(
        (t, idx) => `
      <div class="admin-teacher-row" data-idx="${idx}">
        <div class="admin-teacher-fields">
          <div class="field">
            <label>Chức danh / Bộ môn</label>
            <input type="text" data-field="role" value="${escapeHtml(t.role)}" placeholder="VD: GV Chủ nhiệm" />
          </div>
          <div class="field">
            <label>Họ và tên giáo viên</label>
            <input type="text" data-field="name" value="${escapeHtml(t.name)}" placeholder="VD: Nguyễn Văn A" />
          </div>
          <div class="field">
            <label>Số điện thoại</label>
            <input type="text" data-field="phone" value="${escapeHtml(t.phone)}" placeholder="VD: 0901.234.567" />
          </div>
          <div class="field">
            <label>Bộ tiêu chí</label>
            <select data-field="criteriaType">
              <option value="homeroom" ${t.criteriaType === "homeroom" ? "selected" : ""}>GV Chủ nhiệm (có ăn/ngủ/đưa đón)</option>
              <option value="subject" ${t.criteriaType === "subject" ? "selected" : ""}>GV Bộ môn (Tiếng Anh, Toán, Mỹ thuật...)</option>
            </select>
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
    `
      )
      .join("");
  }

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
    g.classes.push({
      id: newId,
      name: newName,
      teachers: [
        {
          id: `gv-${Date.now()}`,
          role: "GV Chủ nhiệm",
          name: "Giáo viên Chủ nhiệm",
          phone: "",
          avatarUrl: "",
          criteriaType: g.id === "mam-non" || g.id === "tieu-hoc" ? "homeroom" : "subject",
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

  function compressImageToDataUrl(file, maxSize = 240, quality = 0.82) {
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
      activeClass.teachers[idx][field] = e.target.value;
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
      role: "GV Bộ môn",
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

  function buildUpdatedConfigFromModal() {
    const updated = structuredClone(config);
    updated.school.name = $("cfgSchoolName")?.value.trim() || DEFAULT_CONFIG.school.name;
    updated.school.title = $("cfgTitle")?.value.trim() || DEFAULT_CONFIG.school.title;
    updated.school.term = $("cfgTerm")?.value.trim() || DEFAULT_CONFIG.school.term;
    updated.submission = updated.submission || {};
    updated.submission.webhookUrl = $("cfgWebhookUrl")?.value.trim() || "";

    const cleanedGrades = structuredClone(state.draftGradeLevels).map((g) => ({
      ...g,
      classes: (g.classes || []).map((c) => ({
        ...c,
        name: (c.name || "").trim() || "Lớp chưa đặt tên",
        teachers: (c.teachers || []).filter((t) => (t.name || "").trim() !== "")
      }))
    }));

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

    applyConfigToPages(updated, {
      notifyMessage: `Đã lưu cấu hình các Khối, Lớp & Giáo viên!`
    });
    closeAdminModal();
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
    const totalSubmissions = filteredRows.length;

    const teacherStats = targetTeachers.map((t) => {
      let sum = 0;
      let count = 0;
      filteredRows.forEach((r) => {
        const val = r.scores ? r.scores[t.name] : undefined;
        if (typeof val === "number" && !Number.isNaN(val)) {
          sum += val;
          count++;
        }
      });
      const avg = count > 0 ? sum / count : 0;
      return { teacher: t, avg, count };
    });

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

    $("statsTeacherBars").innerHTML = teacherStats
      .map(({ teacher, avg, count }) => {
        const pct = Math.min(100, Math.max(0, (avg / 10) * 100));
        let barColor = "#059669";
        if (avg < 7) barColor = "#e11d48";
        else if (avg < 8.5) barColor = "#d97706";
        else if (avg < 9.2) barColor = "#0d9488";

        return `
          <div class="stat-bar-row">
            <div class="stat-teacher-info">
              <div class="stat-teacher-avatar">${renderTeacherAvatarImg(teacher)}</div>
              <div style="min-width:0;">
                <div class="stat-teacher-name">${escapeHtml(teacher.name)}</div>
                <div class="stat-teacher-role">${escapeHtml(teacher.role)} • ${count} lượt</div>
              </div>
            </div>
            <div class="stat-bar-track">
              <div class="stat-bar-fill" style="width:${pct}%;background:${barColor};"></div>
            </div>
            <div class="stat-score-pill">${count > 0 ? `${avg.toFixed(2)} đ` : "—"}</div>
          </div>
        `;
      })
      .join("");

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
