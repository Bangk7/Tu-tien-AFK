/* ============================================
   game.js - Logic chính
   Giai đoạn 3: Thêm Lưu/Tải & Offline Idle
   ============================================ */

'use strict';

(function () {
  try {
    if (typeof GAME_DATA === 'undefined' || !GAME_DATA.realms) {
      throw new Error("Không tìm thấy GAME_DATA. Hãy kiểm tra file data.js.");
    }

    // ============ TRẠNG THÁI GAME ============
    const state = {
      realmIndex: 0,
      tang: 1,
      tuVi: 0,
      linhThach: 0,
      danDuoc: 0,
      lastSaveTime: Date.now() // Mốc thời gian lưu cuối cùng
    };

    const SAVE_KEY = 'nguoi_luoi_tu_tien_save_v1';

    // ============ LẤY DOM ============
    const dom = {
      realmName: document.getElementById('realm-name'),
      realmTang: document.getElementById('realm-tang'),
      tuViText: document.getElementById('tuvi-text'),
      tuViFill: document.getElementById('tuvi-fill'),
      linhThach: document.getElementById('linh-thach'),
      danDuoc: document.getElementById('dan-duoc'),
      btnTuLuyen: document.getElementById('btn-tu-luyen'),
      btnDotPha: document.getElementById('btn-dot-pha'),
      hint: document.getElementById('hint'),
      hanhTrangInfo: document.getElementById('hanh-trang-info'),
      // Popup Offline
      popup: document.getElementById('offline-popup'),
      popupText: document.getElementById('offline-text'),
      popupTuVi: document.getElementById('offline-tuvi'),
      btnClosePopup: document.getElementById('btn-close-popup')
    };

    // ============ HÀM TÍNH TOÁN ============
    function getTuViYeuCau() {
      return 100 * (state.realmIndex + 1) * state.tang;
    }

    // ============ HÀM CẬP NHẬT GIAO DIỆN ============
    function capNhatUI() {
      const realm = GAME_DATA.realms[state.realmIndex];
      const yeuCau = getTuViYeuCau();

      dom.realmName.textContent = realm.ten;
      dom.realmTang.textContent = "Tầng " + state.tang + " / " + realm.soTang;

      dom.tuViText.textContent = Math.floor(state.tuVi) + " / " + yeuCau;
      let phanTram = (state.tuVi / yeuCau) * 100;
      if (phanTram > 100) phanTram = 100;
      dom.tuViFill.style.width = phanTram + "%";

      dom.linhThach.textContent = state.linhThach;
      dom.danDuoc.textContent = state.danDuoc;

      if (state.tuVi >= yeuCau) {
        dom.btnDotPha.disabled = false;
      } else {
        dom.btnDotPha.disabled = true;
      }

      if (dom.hanhTrangInfo) {
        dom.hanhTrangInfo.textContent = "0 / " + realm.hanhTrang + " ô";
      }
    }

    // ============ HÀM LƯU / TẢI GAME ============
    function saveGame() {
      state.lastSaveTime = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    }

    function loadGame() {
      const saved = localStorage.getItem(SAVE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // Ghi đè state cũ bằng state đã lưu
          state.realmIndex = parsed.realmIndex || 0;
          state.tang = parsed.tang || 1;
          state.tuVi = parsed.tuVi || 0;
          state.linhThach = parsed.linhThach || 0;
          state.danDuoc = parsed.danDuoc || 0;
          state.lastSaveTime = parsed.lastSaveTime || Date.now();
        } catch (e) {
          console.error("Lỗi đọc file save, tạo mới.", e);
        }
      }
    }

    // ============ HÀM TÍNH TU VI OFFLINE ============
    function tinhTuViOffline() {
      const now = Date.now();
      const diffMs = now - state.lastSaveTime;
      const diffSec = Math.floor(diffMs / 1000);

      if (diffSec < 10) return; // Dưới 10 giây thì bỏ qua

      // Giới hạn tối đa 8 tiếng (8 * 3600 giây)
      const MAX_SEC = 8 * 3600; 
      const actualSec = Math.min(diffSec, MAX_SEC);

      // Tốc độ: 1 tu vi / giây
      const offlineTuVi = actualSec * 1;
      
      if (offlineTuVi > 0) {
        state.tuVi += offlineTuVi;
        
        // Hiển thị Popup
        const phut = Math.floor(actualSec / 60);
        dom.popupText.textContent = "Bạn đã nhập định " + phut + " phút.";
        dom.popupTuVi.textContent = offlineTuVi.toLocaleString('vi-VN');
        dom.popup.style.display = 'flex';
      }
      
      state.lastSaveTime = now;
      saveGame(); // Lưu lại ngay sau khi tính
    }

    // ============ HÀM XỬ LÝ CHÍNH ============
    function tuLuyen() {
      const luongTuVi = Math.floor(Math.random() * 11) + 10;
      state.tuVi += luongTuVi;
      dom.hint.textContent = "+" + luongTuVi + " tu vi";
      dom.hint.style.color = "#8a8aa0";
      capNhatUI();
    }

    function dotPha() {
      const yeuCau = getTuViYeuCau();
      if (state.tuVi < yeuCau) return;

      const realm = GAME_DATA.realms[state.realmIndex];

      if (state.realmIndex === GAME_DATA.realms.length - 1 && state.tang === realm.soTang) {
        dom.hint.textContent = "Đã đạt cảnh giới tối đa!";
        return;
      }

      const roll = Math.random();
      if (roll <= realm.tyLeDotPha) {
        state.tuVi = 0;
        if (state.tang < realm.soTang) {
          state.tang++;
          dom.hint.textContent = "Đột phá thành công! Lên Tầng " + state.tang;
        } else {
          state.realmIndex++;
          state.tang = 1;
          const newRealm = GAME_DATA.realms[state.realmIndex];
          dom.hint.textContent = "Chúc mừng! Đột phá lên " + newRealm.ten + "!";
        }
        dom.hint.style.color = "#ffd700";
      } else {
        state.tuVi = state.tuVi * 0.5;
        dom.hint.textContent = "Đột phá thất bại, tẩu hỏa nhập ma! Mất 50% tu vi.";
        dom.hint.style.color = "#ff6b6b";
      }
      capNhatUI();
      saveGame(); // Lưu ngay sau khi đột phá
    }

    // ============ GẮN SỰ KIỆN ============
    dom.btnTuLuyen.addEventListener('click', tuLuyen);
    dom.btnDotPha.addEventListener('click', dotPha);
    
    // Đóng popup offline
    dom.btnClosePopup.addEventListener('click', function() {
      dom.popup.style.display = 'none';
    });

    // Tự động lưu mỗi 5 giây
    setInterval(saveGame, 5000);

    // Lưu khi người dùng chuyển tab / tắt app
    document.addEventListener('visibilitychange', function() {
      if (document.hidden) {
        saveGame();
      }
    });

    // ============ CHUYỂN TAB ============
    const tabs = document.querySelectorAll('.tab');
    const screens = document.querySelectorAll('.screen');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const target = tab.getAttribute('data-screen');
        tabs.forEach(function (t) { t.classList.remove('active'); });
        screens.forEach(function (s) { s.classList.remove('active'); });
        tab.classList.add('active');
        const targetScreen = document.getElementById('screen-' + target);
        if (targetScreen) {
          targetScreen.classList.add('active');
        }
      });
    });

    // ============ KHỞI TẠO ============
    loadGame();         // 1. Tải dữ liệu cũ (nếu có)
    tinhTuViOffline();  // 2. Tính toán tu vi lúc treo máy
    capNhatUI();        // 3. Cập nhật giao diện
    
    if (dom.popup.style.display !== 'flex') {
      dom.hint.textContent = "Sẵn sàng! Nhấn Tu Luyện để bắt đầu.";
    }

  } catch (globalError) {
    const hintEl = document.getElementById('hint');
    if (hintEl) {
      hintEl.textContent = "LỖI KHỞI TẠO: " + globalError.message;
      hintEl.style.color = "#ff6b6b";
      hintEl.style.fontWeight = "bold";
    }
    console.error("Game khởi tạo thất bại:", globalError);
  }
})();
