/* ============================================
   game.js - Logic chính (BẢN SỬA LỖI)
   Giai đoạn 2: Tu luyện, Đột phá & Cập nhật UI
   Có cơ chế bắt lỗi hiển thị ra màn hình
   ============================================ */

'use strict';

(function () {
  try {
    // ============ KIỂM TRA DỮ LIỆU ============
    if (typeof GAME_DATA === 'undefined' || !GAME_DATA.realms) {
      throw new Error("Không tìm thấy GAME_DATA. Hãy kiểm tra file data.js đã lưu đúng chưa.");
    }

    // ============ TRẠNG THÁI GAME ============
    const state = {
      realmIndex: 0, // Bắt đầu ở Luyện Khí
      tang: 1,       // Bắt đầu ở Tầng 1
      tuVi: 0,       // Tu vi hiện tại
      linhThach: 0,  // Tạm thời để 0
      danDuoc: 0     // Tạm thời để 0
    };

    // ============ LẤY CÁC PHẦN TỬ DOM ============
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
      hanhTrangInfo: document.getElementById('hanh-trang-info')
    };

    // Kiểm tra các phần tử DOM quan trọng có tồn tại không
    if (!dom.btnTuLuyen || !dom.tuViText || !dom.tuViFill) {
      throw new Error("Không tìm thấy phần tử HTML. Hãy kiểm tra file index.html có đúng ID không.");
    }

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

    // ============ HÀM XỬ LÝ ============
    function tuLuyen() {
      try {
        const luongTuVi = Math.floor(Math.random() * 11) + 10;
        state.tuVi += luongTuVi;
        dom.hint.textContent = "+" + luongTuVi + " tu vi";
        dom.hint.style.color = "#8a8aa0"; // Reset màu về xám
        capNhatUI();
      } catch (e) {
        dom.hint.textContent = "Lỗi tu luyện: " + e.message;
        dom.hint.style.color = "#ff6b6b";
      }
    }

    function dotPha() {
      try {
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
      } catch (e) {
        dom.hint.textContent = "Lỗi đột phá: " + e.message;
        dom.hint.style.color = "#ff6b6b";
      }
    }

    // ============ GẮN SỰ KIỆN ============
    dom.btnTuLuyen.addEventListener('click', tuLuyen);
    dom.btnDotPha.addEventListener('click', dotPha);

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
    capNhatUI();
    dom.hint.textContent = "Sẵn sàng! Nhấn Tu Luyện để bắt đầu.";

  } catch (globalError) {
    // Nếu có lỗi nghiêm trọng ngay từ đầu, hiển thị ra màn hình
    const hintEl = document.getElementById('hint');
    if (hintEl) {
      hintEl.textContent = "LỖI KHỞI TẠO: " + globalError.message;
      hintEl.style.color = "#ff6b6b";
      hintEl.style.fontWeight = "bold";
    }
    console.error("Game khởi tạo thất bại:", globalError);
  }
})();
