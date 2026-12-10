// =========================================================================
// ĐOẠN MÃ ĐỒNG BỘ TÊN LỚP & DANH SÁCH GIÁO VIÊN TỪ TRANG QUẢN TRỊ SANG index.html
// =========================================================================

function applyConfigToPages(nextConfig, options = {}) {
  const { resetDraftOnClassChange = false, notifyMessage = "" } = options;
  const prevClassName = config?.school?.className || "";
  config = nextConfig;

  try {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config));
  } catch (err) {
    console.warn("Không thể lưu cấu hình vào localStorage:", err);
  }

  if (resetDraftOnClassChange && prevClassName && prevClassName !== config.school.className) {
    state.answers = {};
    state.feedback = "";
    saveDraft();
  }

  if (state.currentStep > config.teachers.length) {
    state.currentStep = Math.max(0, config.teachers.length);
  }

  renderHeaderAndCover();

  if (state.currentView === "survey") {
    renderStep();
  } else if (state.currentView === "stats" && typeof loadAndRenderStats === "function") {
    loadAndRenderStats();
  }

  if (notifyMessage && typeof showToast === "function") {
    showToast(notifyMessage);
  }
}

// Lưu cấu hình từ Modal Quản trị và đồng bộ sang toàn bộ trang
function handleSaveAdminConfig() {
  const updated = buildUpdatedConfigFromModal();
  if (!updated.teachers || updated.teachers.length === 0) {
    showToast("Cần ít nhất 1 giáo viên trong danh sách!");
    return;
  }

  applyConfigToPages(updated, {
    resetDraftOnClassChange: false,
    notifyMessage: `Đã cập nhật lớp "${updated.school.className}" và ${updated.teachers.length} giáo viên!`
  });
  closeAdminModal();
}

// Tự động cập nhật index.html khi trang quản trị ở tab/cửa sổ khác lưu thay đổi
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEYS.CONFIG || !event.newValue) return;
  try {
    const parsed = JSON.parse(event.newValue);
    if (parsed && parsed.school && Array.isArray(parsed.teachers)) {
      config = parsed;
      if (state.currentStep > config.teachers.length) {
        state.currentStep = Math.max(0, config.teachers.length);
      }
      renderHeaderAndCover();
      if (state.currentView === "survey") {
        renderStep();
      } else if (state.currentView === "stats" && typeof loadAndRenderStats === "function") {
        loadAndRenderStats();
      }
      showToast(`Đã đồng bộ lớp "${config.school.className}" & danh sách giáo viên mới.`);
    }
  } catch (err) {
    console.warn("Lỗi đồng bộ cấu hình từ storage:", err);
  }
});

// Tự động cập nhật khi người dùng quay lại thẻ/cửa sổ index.html
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    const latest = loadConfig();
    if (JSON.stringify(latest) !== JSON.stringify(config)) {
      config = latest;
      renderHeaderAndCover();
      if (state.currentView === "survey") {
        renderStep();
      }
    }
  }
});
