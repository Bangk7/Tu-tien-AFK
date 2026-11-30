/* ============================================
   game.js - Logic chính
   Giai đoạn 2: Tu luyện, Đột phá & Cập nhật UI
   ============================================ */

'use strict';

(function () {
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

  // ============ HÀM TÍNH TOÁN ============
  // Tính tu vi cần thiết để đột phá tầng hiện tại
  function getTuViYeuCau() {
    // Công thức: 100 * (Cảnh giới + 1) * Tầng
    return 100 * (state.realmIndex + 1) * state.tang;
  }

  // ============ HÀM CẬP NHẬT GIAO DIỆN ============
  function capNhatUI() {
    const realm = GAME_DATA.realms[state.realmIndex];
    const yeuCau = getTuViYeuCau();

    // 1. Cập nhật tên cảnh giới & tầng
    dom.realmName.textContent = realm.ten;
    dom.realmTang.textContent = "Tầng " + state.tang + " / " + realm.soTang;

    // 2. Cập nhật thanh Tu Vi
    dom.tuViText.textContent = Math.floor(state.tuVi) + " / " + yeuCau;
    let phanTram = (state.tuVi / yeuCau) * 100;
    if (phanTram > 100) phanTram = 100;
    dom.tuViFill.style.width = phanTram + "%";

    // 3. Cập nhật tài nguyên
    dom.linhThach.textContent = state.linhThach;
    dom.danDuoc.textContent = state.danDuoc;

    // 4. Cập nhật trạng thái nút Đột Phá
    if (state.tuVi >= yeuCau) {
      dom.btnDotPha.disabled = false;
    } else {
      dom.btnDotPha.disabled = true;
    }

    // 5. Cập nhật tab Hành Trang
    if(dom.hanhTrangInfo) {
        dom.hanhTrangInfo.textContent = "0 / " + realm.hanhTrang + " ô";
    }
  }

  // ============ HÀM XỬ LÝ ============
  function tuLuyen() {
    // Nhận ngẫu nhiên 10-20 tu vi
    const luongTuVi = Math.floor(Math.random() * 11) + 10;
    state.tuVi += luongTuVi;
    
    // Hiệu ứng thông báo
    dom.hint.textContent = "+" + luongTuVi + " tu vi";
    
    capNhatUI();
  }

  function dotPha() {
    const yeuCau = getTuViYeuCau();
    if (state.tuVi < yeuCau) return; // Đề phòng bấm láo

    const realm = GAME_DATA.realms[state.realmIndex];
    
    // Nếu đã max cảnh giới cuối cùng
    if (state.realmIndex === GAME_DATA.realms.length - 1 && state.tang === realm.soTang) {
      dom.hint.textContent = "Đã đạt cảnh giới tối đa!";
      return;
    }

    // Random tỉ lệ
    const roll = Math.random();
    if (roll <= realm.tyLeDotPha) {
      // THÀNH CÔNG
      state.tuVi = 0; // Reset tu vi
      
      if (state.tang < realm.soTang) {
        // Lên tầng mới
        state.tang++;
        dom.hint.textContent = "Đột phá thành công! Lên Tầng " + state.tang;
      } else {
        // Lên cảnh giới mới
        state.realmIndex++;
        state.tang = 1;
        const newRealm = GAME_DATA.realms[state.realmIndex];
        dom.hint.textContent = "Chúc mừng! Đột phá lên " + newRealm.ten + "!";
      }
    } else {
      // THẤT BẠI
      state.tuVi = state.tuVi * 0.5; // Mất 50% tu vi
      dom.hint.textContent = "Đột phá thất bại, tẩu hỏa nhập ma! Mất 50% tu vi.";
    }

    capNhatUI();
  }

  // ============ GẮN SỰ KIỆN ============
  if (dom.btnTuLuyen) dom.btnTuLuyen.addEventListener('click', tuLuyen);
  if (dom.btnDotPha) dom.btnDotPha.addEventListener('click', dotPha);

  // ============ CHUYỂN TAB (GIỮ NGUYÊN TỪ GĐ1) ============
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
  // Chạy cập nhật UI lần đầu khi mới load trang
  capNhatUI();

})();
