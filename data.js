/* ============================================
   data.js - Dữ liệu game
   Giai đoạn 4: Thêm danh sách vật phẩm
   ============================================ */

'use strict';

const GAME_DATA = {
  version: 1,
  realms: [
    { id: 0, ten: "Luyện Khí", soTang: 9, hanhTrang: 60, tyLeDotPha: 0.55 },
    { id: 1, ten: "Trúc Cơ", soTang: 3, hanhTrang: 100, tyLeDotPha: 0.40 },
    { id: 2, ten: "Kim Đan", soTang: 3, hanhTrang: 160, tyLeDotPha: 0.30 },
    { id: 3, ten: "Nguyên Anh", soTang: 3, hanhTrang: 220, tyLeDotPha: 0.25 },
    { id: 4, ten: "Hóa Thần", soTang: 3, hanhTrang: 300, tyLeDotPha: 0.20 },
    { id: 5, ten: "Luyện Hư", soTang: 3, hanhTrang: 400, tyLeDotPha: 0.15 },
    { id: 6, ten: "Hợp Thể", soTang: 3, hanhTrang: 500, tyLeDotPha: 0.12 },
    { id: 7, ten: "Đại Thừa", soTang: 3, hanhTrang: 600, tyLeDotPha: 0.10 },
    { id: 8, ten: "Độ Kiếp", soTang: 3, hanhTrang: 700, tyLeDotPha: 0.08 },
    { id: 9, ten: "Chân Tiên", soTang: 3, hanhTrang: 800, tyLeDotPha: 0.06 },
    { id: 10, ten: "Kim Tiên", soTang: 3, hanhTrang: 900, tyLeDotPha: 0.00 }
  ],
  // Danh sách vật phẩm có thể rơi
  vatPham: [
    { id: "linh_thao_1", ten: "Thanh Linh Thảo", loai: "Linh thảo" },
    { id: "linh_thao_2", ten: "Huyết Tinh Thảo", loai: "Linh thảo" },
    { id: "khoang_thach_1", ten: "Huyền Thiết", loai: "Khoáng thạch" },
    { id: "khoang_thach_2", ten: "Tinh Ngọc", loai: "Khoáng thạch" }
  ]
};
