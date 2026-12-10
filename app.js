(() => {
  "use strict";

  const STORAGE_KEYS = {
    CONFIG: "ischool_survey_custom_config_v1",
    DRAFT: "ischool_survey_draft_answers_v1",
    RESPONSES: "ischool_survey_local_responses_v1"
  };

  const DEFAULT_CONFIG = structuredClone(window.SURVEY_CONFIG);

  let config = loadConfig();
  let state = {
    currentView: "cover", // "cover" | "survey" | "thankyou"
    currentStep: 0, // 0..teachers.length-1 = teacher steps, teachers.length = feedback & submit
    answers: loadDraftAnswers(), // { [teacherId]: { [criterionIndex]: number } }
    feedback: loadDraftFeedback(),
    lastSubmission: null,
    draftTeachers: []
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function loadConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CONFIG);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.teachers) && parsed.school) {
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

  function getInitials(name) {
    const parts = (name || "GV").trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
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
    const ans = state.answers[teacher.id] || {};
    let answered = 0;
    for (let i = 0; i < criteria.length; i++) {
      if (typeof ans[i] === "number") answered++;
    }
    return { answered, total: criteria.length, complete: answered === criteria.length && criteria.length > 0 };
  }

  function getGlobalProgress() {
    let answered = 0;
    let total = 0;
    for (const t of config.teachers) {
      const p = getTeacherProgress(t);
      answered += p.answered;
      total += p.total;
    }
    const percent = total > 0 ? Math.round((answered / total) * 100) : 0;
    return { answered, total, percent };
  }

  function showToast(message) {
    const toast = $("toast");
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
    $("coverView").classList.toggle("active", viewName === "cover");
    $("surveyView").classList.toggle("active", viewName === "survey");
    $("thankYouView").classList.toggle("active", viewName === "thankyou");
    $("statsView").classList.toggle("active", viewName === "stats");
    $("globalProgressPill").hidden = viewName !== "survey";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Render Topbar & Cover
  function renderHeaderAndCover() {
    const { school, teachers } = config;

    // Brand logo
    const logoEl = $("brandLogo");
    if (school.logoUrl) {
      logoEl.innerHTML = `<img src="${escapeHtml(school.logoUrl)}" alt="Logo" />`;
    } else {
      logoEl.textContent = school.logoText || "iS";
    }

    $("topbarSchoolName").textContent = school.name;
    $("topbarMeta").textContent = `${school.className} • ${school.term}`;

    $("coverBadge").textContent = school.badge || "Khảo sát chất lượng";
    $("coverTermBadge").textContent = `${school.className} • ${school.term}`;
    $("coverTitle").textContent = school.title;
    $("coverSchool").textContent = school.name;

    $("welcomeLetter").innerHTML = (school.welcomeParagraphs || [])
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");

    $("privacyNoteText").textContent = school.privacyNote;
    $("coverTeacherCount").textContent = `${teachers.length} giáo viên`;

    $("coverTeacherChips").innerHTML = teachers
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

    updateGlobalProgressUI();
  }

  function updateGlobalProgressUI() {
    const { answered, total, percent } = getGlobalProgress();
    $("globalProgressLabel").textContent = `${answered}/${total} tiêu chí`;
    $("globalProgressPercent").textContent = `${percent}%`;
    $("globalProgressFill").style.width = `${percent}%`;
  }

  // Render Stepper
  function renderStepper(shouldScroll = false) {
    const stepper = $("teacherStepper");
    const items = config.teachers.map((t, idx) => {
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

    const feedbackIdx = config.teachers.length;
    const isFeedbackActive = state.currentStep === feedbackIdx;
    items.push(`
      <button type="button" class="step-pill ${isFeedbackActive ? "active" : ""}" data-step="${feedbackIdx}">
        <span>Góp ý</span>
      </button>
    `);

    stepper.innerHTML = items.join("");

    // Only scroll the horizontal stepper container itself when changing steps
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
    const totalTeachers = config.teachers.length;

    if (state.currentStep < totalTeachers) {
      renderTeacherStep(container, config.teachers[state.currentStep]);
    } else {
      renderFeedbackStep(container);
    }

    // Update bottom nav buttons
    const prevBtn = $("prevStepBtn");
    const nextBtn = $("nextStepBtn");
    const nextLabel = $("nextStepLabel");

    prevBtn.disabled = state.currentStep === 0;

    if (state.currentStep < totalTeachers) {
      nextBtn.style.display = "inline-flex";
      nextLabel.textContent = "Tiếp tục";
    } else {
      nextBtn.style.display = "none";
    }
  }

  function renderTeacherStep(container, teacher) {
    const criteria = getCriteriaForTeacher(teacher);
    const ans = state.answers[teacher.id] || {};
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
    const checklistHtml = config.teachers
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
        <h2>Góp ý & Nộp phiếu</h2>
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
    // Validate required teachers
    for (let tIdx = 0; tIdx < config.teachers.length; tIdx++) {
      const t = config.teachers[tIdx];
      if (!t.required) continue;
      const criteria = getCriteriaForTeacher(t);
      const ans = state.answers[t.id] || {};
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

    // Build payload
    const teacherResults = config.teachers.map((t) => {
      const criteria = getCriteriaForTeacher(t);
      const ans = state.answers[t.id] || {};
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
      className: config.school.className,
      term: config.school.term,
      teachers: teacherResults,
      feedback: state.feedback.trim()
    };

    const submitBtn = $("submitSurveyBtn");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Đang gửi...";
    }

    // Optional Webhook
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

    // Save locally for demo/inspection
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESPONSES) || "[]");
      existing.unshift(payload);
      localStorage.setItem(STORAGE_KEYS.RESPONSES, JSON.stringify(existing.slice(0, 50)));
    } catch (_) {}

    state.lastSubmission = payload;
    state.answers = {};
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

  // Event Delegation for Survey
  $("teacherStepper").addEventListener("click", (e) => {
    const pill = e.target.closest("[data-step]");
    if (!pill) return;
    state.currentStep = Number(pill.dataset.step);
    renderStep();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $("stepContent").addEventListener("click", (e) => {
    const ratingBtn = e.target.closest(".rating-btn");
    if (ratingBtn) {
      const teacherId = ratingBtn.dataset.teacherId;
      const cIdx = Number(ratingBtn.dataset.criterion);
      const val = Number(ratingBtn.dataset.value);

      if (!state.answers[teacherId]) state.answers[teacherId] = {};
      state.answers[teacherId][cIdx] = val;
      saveDraft();

      // Update UI in place without losing scroll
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

      // Update counters & stepper
      const teacher = config.teachers.find((t) => t.id === teacherId);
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

  $("startSurveyBtn").addEventListener("click", () => {
    if (config.teachers.length === 0) {
      showToast("Chưa có giáo viên nào trong danh sách. Vui lòng thêm giáo viên.");
      return;
    }
    state.currentStep = 0;
    renderStep();
    switchView("survey");
  });

  $("prevStepBtn").addEventListener("click", () => {
    if (state.currentStep > 0) {
      state.currentStep--;
      renderStep();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  $("nextStepBtn").addEventListener("click", () => {
    if (state.currentStep < config.teachers.length) {
      state.currentStep++;
      renderStep();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  $("restartSurveyBtn").addEventListener("click", () => {
    state.currentStep = 0;
    switchView("cover");
  });

  $("downloadReceiptBtn").addEventListener("click", () => {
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

  // ---------------- ADMIN / TEACHER EDITOR MODAL ----------------
  function openAdminModal() {
    state.draftTeachers = structuredClone(config.teachers);
    $("cfgSchoolName").value = config.school.name || "";
    $("cfgTitle").value = config.school.title || "";
    $("cfgClassName").value = config.school.className || "";
    $("cfgTerm").value = config.school.term || "";
    $("cfgWebhookUrl").value = (config.submission && config.submission.webhookUrl) || "";

    renderAdminTeacherList();
    renderLocalResponses();
    $("adminModal").hidden = false;
  }

  function closeAdminModal() {
    $("adminModal").hidden = true;
  }

  function renderAdminTeacherList() {
    const list = $("adminTeacherList");
    if (state.draftTeachers.length === 0) {
      list.innerHTML = `<p class="muted-text">Chưa có giáo viên nào. Bấm "+ Thêm giáo viên" để tạo mới.</p>`;
      return;
    }

    list.innerHTML = state.draftTeachers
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
              <option value="subject" ${t.criteriaType === "subject" ? "selected" : ""}>GV Bộ môn (Tiếng Anh, Mỹ thuật...)</option>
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
          <button type="button" class="mini-btn" data-action="down" title="Đưa xuống" ${idx === state.draftTeachers.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="mini-btn danger" data-action="delete" title="Xóa">✕</button>
        </div>
      </div>
    `
      )
      .join("");
  }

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

  $("adminTeacherList").addEventListener("change", async (e) => {
    if (!e.target.classList.contains("avatar-file-input")) return;
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const row = e.target.closest(".admin-teacher-row");
    if (!row) return;
    const idx = Number(row.dataset.idx);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      state.draftTeachers[idx].avatarUrl = dataUrl;
      const textInput = row.querySelector('input[data-field="avatarUrl"]');
      if (textInput) textInput.value = dataUrl;
      const thumb = row.querySelector(".avatar-preview-thumb");
      if (thumb) thumb.innerHTML = renderTeacherAvatarImg(state.draftTeachers[idx]);
      showToast(`Đã tải ảnh cho ${state.draftTeachers[idx].name}! Bấm "Lưu thay đổi" để áp dụng.`);
    } catch (err) {
      console.error(err);
      showToast("Không thể đọc file ảnh này.");
    }
  });

  $("adminTeacherList").addEventListener("input", (e) => {
    const row = e.target.closest(".admin-teacher-row");
    if (!row) return;
    const idx = Number(row.dataset.idx);
    const field = e.target.dataset.field;
    if (field && state.draftTeachers[idx]) {
      state.draftTeachers[idx][field] = e.target.value;
    }
  });

  $("adminTeacherList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const row = btn.closest(".admin-teacher-row");
    const idx = Number(row.dataset.idx);
    const action = btn.dataset.action;

    if (action === "up" && idx > 0) {
      [state.draftTeachers[idx - 1], state.draftTeachers[idx]] = [
        state.draftTeachers[idx],
        state.draftTeachers[idx - 1]
      ];
      renderAdminTeacherList();
    } else if (action === "down" && idx < state.draftTeachers.length - 1) {
      [state.draftTeachers[idx + 1], state.draftTeachers[idx]] = [
        state.draftTeachers[idx],
        state.draftTeachers[idx + 1]
      ];
      renderAdminTeacherList();
    } else if (action === "delete") {
      state.draftTeachers.splice(idx, 1);
      renderAdminTeacherList();
    }
  });

  $("addTeacherBtn").addEventListener("click", () => {
    state.draftTeachers.push({
      id: "gv-" + Date.now(),
      role: "GV Bộ môn",
      name: "Giáo viên mới",
      phone: "",
      avatarUrl: "",
      criteriaType: "subject",
      required: true
    });
    renderAdminTeacherList();
    const list = $("adminTeacherList");
    list.lastElementChild?.scrollIntoView({ behavior: "smooth" });
  });

  function renderLocalResponses() {
    let responses = [];
    try {
      responses = JSON.parse(localStorage.getItem(STORAGE_KEYS.RESPONSES) || "[]");
    } catch (_) {}

    $("localRespCount").textContent = responses.length;
    const container = $("localResponsesList");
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
              <strong>Phiếu #${responses.length - i} • ${escapeHtml(dt)}</strong>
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
    updated.school.name = $("cfgSchoolName").value.trim() || DEFAULT_CONFIG.school.name;
    updated.school.title = $("cfgTitle").value.trim() || DEFAULT_CONFIG.school.title;
    updated.school.className = $("cfgClassName").value.trim() || DEFAULT_CONFIG.school.className;
    updated.school.term = $("cfgTerm").value.trim() || DEFAULT_CONFIG.school.term;
    updated.submission = updated.submission || {};
    updated.submission.webhookUrl = $("cfgWebhookUrl").value.trim();
    updated.teachers = state.draftTeachers.filter((t) => t.name.trim() !== "");
    return updated;
  }

  $("saveAdminBtn").addEventListener("click", () => {
    const updated = buildUpdatedConfigFromModal();
    if (updated.teachers.length === 0) {
      showToast("Cần ít nhất 1 giáo viên trong danh sách!");
      return;
    }
    config = updated;
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));

    if (state.currentStep > config.teachers.length) {
      state.currentStep = 0;
    }

    renderHeaderAndCover();
    if (state.currentView === "survey") renderStep();
    closeAdminModal();
    showToast("Đã lưu thông tin phiếu & danh sách giáo viên!");
  });

  $("exportConfigJsBtn").addEventListener("click", () => {
    const updated = buildUpdatedConfigFromModal();
    const content = `window.SURVEY_CONFIG = ${JSON.stringify(updated, null, 2)};\n`;
    downloadTextFile("config.js", content, "application/javascript");
    showToast("Đã tải xuống file config.js mới!");
  });

  $("resetDefaultConfigBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.CONFIG);
    config = structuredClone(DEFAULT_CONFIG);
    state.draftTeachers = structuredClone(config.teachers);
    renderHeaderAndCover();
    if (state.currentView === "survey") {
      state.currentStep = 0;
      renderStep();
    }
    openAdminModal();
    showToast("Đã khôi phục cấu hình mặc định!");
  });

  $("exportResponsesBtn").addEventListener("click", () => {
    const raw = localStorage.getItem(STORAGE_KEYS.RESPONSES) || "[]";
    downloadTextFile("phan-hoi-phu-huynh.json", raw, "application/json");
  });

  $("clearResponsesBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEYS.RESPONSES);
    renderLocalResponses();
    showToast("Đã xóa các phản hồi cục bộ.");
  });

  // Modal Tabs & Close
  document.querySelectorAll(".modal-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".modal-tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      $(`tab-${tab.dataset.tab}`).classList.add("active");
    });
  });

  // ---------------- STATISTICS DASHBOARD ----------------
  let latestStatsRows = [];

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
        className: r.className || config.school.className,
        term: r.term || config.school.term,
        scores,
        feedback: r.feedback || ""
      };
    });
  }

  async function loadAndRenderStats() {
    $("statsSourceBadge").textContent = "Đang tải dữ liệu...";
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
    $("statsSourceBadge").textContent = sourceLabel;
    renderStatsDashboard(rows);
  }

  function renderStatsDashboard(rows) {
    const totalSubmissions = rows.length;
    const teacherStats = config.teachers.map((t) => {
      let sum = 0;
      let count = 0;
      rows.forEach((r) => {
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

    const feedbacks = rows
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
        <div class="kpi-sub">${escapeHtml(config.school.className)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Điểm hài lòng trung bình</div>
        <div class="kpi-value">${overallAvg} / 10</div>
        <div class="kpi-sub">Tính trên ${config.teachers.length} giáo viên</div>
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
    if (latestStatsRows.length === 0) {
      showToast("Chưa có dữ liệu để xuất CSV.");
      return;
    }
    const headers = ["Thời gian gửi", "Lớp", "Học kỳ", ...config.teachers.map((t) => `${t.name} (TB)`), "Góp ý của phụ huynh"];
    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const lines = [headers.map(escapeCsv).join(",")];
    latestStatsRows.forEach((r) => {
      const row = [
        r.submittedAt || "",
        r.className || "",
        r.term || "",
        ...config.teachers.map((t) => (r.scores && typeof r.scores[t.name] === "number" ? r.scores[t.name] : "")),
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
