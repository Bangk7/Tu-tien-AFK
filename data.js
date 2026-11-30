/* ============================================
   data.js - Dữ liệu game
   Giai đoạn 7: Thêm sự kiện ngẫu nhiên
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
  vatPham: [
    { id: "nguyen_lieu_1", ten: "Thanh Linh Thảo", loai: "nguyen_lieu" },
    { id: "nguyen_lieu_2", ten: "Huyền Thiết", loai: "nguyen_lieu" },
    { id: "dan_1", ten: "Tụ Khí Đan", loai: "dan_duoc", hieuUng: 500 },
    { id: "dan_2", ten: "Luyện Khí Đan", loai: "dan_duoc", hieuUng: 2000 },
    { id: "tb_vu_khi_1", ten: "Thanh Phong Kiếm", loai: "trang_bi", slot: "vu_khi", hieuUng: 0.5 },
    { id: "tb_ao_1", ten: "Hộ Thân Y", loai: "trang_bi", slot: "ao", hieuUng: 0.2 },
    { id: "tb_giay_1", ten: "Thần Hành Ngoa", loai: "trang_bi", slot: "giay", hieuUng: 0.3 }
  ],
  equipSlots: [
    { key: "vu_khi", ten: "Vũ khí" },
    { key: "phap_bao", ten: "Pháp bảo" },
    { key: "non", ten: "Nón" },
    { key: "ao", ten: "Áo" },
    { key: "gang_tay", ten: "Găng tay" },
    { key: "quan", ten: "Quần" },
    { key: "giay", ten: "Giày" },
    { key: "day_chuyen", ten: "Dây chuyền" },
    { key: "ho_phu", ten: "Hộ phù" },
    { key: "nhan", ten: "Nhẫn" }
  ],
  congThuc: [
    {
      id: "ct_1",
      output: "dan_1",
      nguyenLieu: [
        { id: "nguyen_lieu_1", qty: 2 },
        { id: "nguyen_lieu_2", qty: 1 }
      ]
    }
  ],
  // Mảng sự kiện ngẫu nhiên
  suKien: [
    { id: "sk_1", ten: "Kỳ Ngộ", moTa: "Bạn nhặt được một bình sứ cổ, bên trong có chứa Linh Thạch!", loai: "tot", hieuUng: { type: "linhThach", value: 50 } },
    { id: "sk_2", ten: "Linh Khí Bạo Phát", moTa: "Linh khí đất trời đột nhiên tụ lại, tu vi tăng vọt!", loai: "tot", hieuUng: { type: "tuVi", value: 500 } },
    { id: "sk_3", ten: "Tẩu Hỏa Nhập Ma", moTa: "Tu luyện quá độ dẫn đến tẩu hỏa, tu vi bị tổn hại!", loai: "xau", hieuUng: { type: "tuVi", value: -200 } },
    { id: "sk_4", ten: "Trộm Cắp", moTa: "Một tên tiểu tặc lẻn vào động phủ, lấy mất một món đồ của bạn!", loai: "xau", hieuUng: { type: "item", value: -1 } },
    { id: "sk_5", ten: "Thiên Địa Dị Bảo", moTa: "Một luồng sáng rơi xuống trước mặt, hóa ra là một món pháp bảo!", loai: "tot", hieuUng: { type: "item", value: 1 } }
  ]
};
