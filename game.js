/* ============================================
   game.js - Logic chính
   Giai đoạn 4: Hệ thống Hành trang & Rơi vật phẩm
   ============================================ */

'use strict';

(function () {
  try {
    if (typeof GAME_DATA === 'undefined' || !GAME_DATA.realms || !GAME_DATA.vatPham) {
      throw new Error("Không tìm thấy GAME_DATA. Hãy kiểm tra file data.js.");
    }

    // ============ TRẠNG THÁI GAME ============
    const state = {
      realmIndex: 0,
      tang: 1,
      tuVi: 0,
      linhThach: 0,
      danDuoc: 0,
      items: [], // Mảng chứa vật phẩm trong hành trang
      lastSaveTime: Date.now()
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
      itemList: document.getElementById('item-list'),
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

    function getMaxHanhTrang() {
      return GAME_DATA.realms[state.realmIndex].hanhTrang;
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

      // Cập nhật thông tin Hành trang
      if (dom.hanhTrangInfo) {
        dom.hanhTrangInfo.textContent = state.items.length + " / " + realm.hanhTrang + " ô";
      }
      renderHanhTrang();
    }

    function renderHanhTrang() {
      if (!dom.itemList) return;
      dom.itemList.innerHTML = ""; // Xóa cũ

      if (state.items.length === 0) {
        dom.itemList.innerHTML = '<div class="empty">Chưa có vật phẩm nào</div>';
        return;
      }

      // Vẽ danh sách vật phẩm
      state.items.forEach(function (item) {
        const card = document.createElement('div');
        card.className = 'item-card';
        
        const nameEl = document.createElement('div');
        nameEl.className = 'item-name';
        nameEl.textContent = item.ten;
        
        const typeEl = document.createElement('div');
        typeEl.className = 'item-type';
        typeEl.textContent = item.loai;
        
        card.appendChild(nameEl);
        card.appendChild(typeEl);
        dom.itemList.appendChild(card);
      });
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
          state.realmIndex = parsed.realmIndex || 0;
          state.tang = parsed.tang || 1;
          state.tuVi = parsed.tuVi || 0;
          state.linhThach = parsed.linhThach || 0;
          state.danDuoc = parsed.danDuoc || 0;
          state.items = parsed.items || []; // Load items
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

      if (diffSec < 10) return; // Dưới 10 giây bỏ qua

      const MAX_SEC = 8 * 3600; 
      const actualSec = Math.min(diffSec, MAX_SEC);
      const offlineTuVi = actualSec * 1;
      
      if (offlineTuVi > 0) {
        state.tuVi += offlineTuVi;
        const phut = Math.floor(actualSec / 60);
        dom.popupText.textContent = "Bạn đã nhập định " + phut + " phút.";
        dom.popupTuVi.textContent = offlineTuVi.toLocaleString('vi-VN');
        dom.popup.style.display = 'flex';
      }
      state.lastSaveTime = now;
      saveGame();
    }

    // ============ HÀM XỬ LÝ CHÍNH ============
    function tuLuyen() {
      const luongTuVi = Math.floor(Math.random() * 11) + 10;
      state.tuVi += luongTuVi;
      dom.hint.textContent = "+" + luongTuVi + " tu vi";
      dom.hint.style.color = "#8a8aa0";

      // Cơ chế rơi vật phẩm (20%)
      if (Math.random() < 0.2) {
        const maxO = getMaxHanhTrang();
        if (state.items.length >= maxO) {
          dom.hint.textContent = "+" + luongTuVi + " tu vi (Hành trang đã đầy!)";
          dom.hint.style.color = "#ff6b6b";
        } else {
          // Chọn ngẫu nhiên 1 vật phẩm
          const randIndex = Math.floor(Math.random() * GAME_DATA.vatPham.length);
          const item = GAME_DATA.vatPham[randIndex];
          state.items.push(item);
          
          dom.hint.textContent = "+" + luongTuVi + " tu vi | Nhặt được: " + item.ten;
          dom.hint.style.color = "#4ade80"; // Màu xanh lá báo hiệu may mắn
        }
      }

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
      saveGame();
    }

    // ============ GẮN SỰ KIỆN ============
    dom.btnTuLuyen.addEventListener('click', tuLuyen);
    dom.btnDotPha.addEventListener('click', dotPha);
    
    dom.btnClosePopup.addEventListener('click', function() {
      dom.popup.style.display = 'none';
    });

    setInterval(saveGame, 5000);

    document.addEventListener('visibilitychange', function() {
      if (document.hidden) saveGame();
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
    loadGame();
    tinhTuViOffline();
    capNhatUI();
    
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
