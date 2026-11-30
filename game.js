/* ============================================
   game.js - Logic chính
   Giai đoạn 1: Chỉ xử lý chuyển tab
   Giai đoạn 2 sẽ bổ sung tu luyện, đột phá, lưu/tải
   ============================================ */

'use strict';

(function () {
  // ============ CHUYỂN TAB ============
  const tabs = document.querySelectorAll('.tab');
  const screens = document.querySelectorAll('.screen');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      const target = tab.getAttribute('data-screen');

      // Bỏ active cũ
      tabs.forEach(function (t) {
        t.classList.remove('active');
      });
      screens.forEach(function (s) {
        s.classList.remove('active');
      });

      // Kích hoạt tab mới
      tab.classList.add('active');
      const targetScreen = document.getElementById('screen-' + target);
      if (targetScreen) {
        targetScreen.classList.add('active');
      }
    });
  });
})();
