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

// ==================== GIAI ĐOẠN 8: NHIỆM VỤ & CỐT TRUYỆN ====================

const CHAPTERS = [
  { id: 1, title: "Nhập Môn", moTa: "Ngươi nhặt được một ngọc giản cổ, từ đó bước vào con đường tu tiên.", canhGioiMoKhoa: 0 },
  { id: 2, title: "Luyện Khí", moTa: "Săn yêu thú rèn luyện thân thể, củng cố căn cơ.", canhGioiMoKhoa: 0 },
  { id: 3, title: "Trúc Cơ", moTa: "Tìm linh dược quý, đột phá Trúc Cơ kỳ.", canhGioiMoKhoa: 2 },
  { id: 4, title: "Kết Đan", moTa: "Tà tu hoành hành, ngươi phải ra tay trừ hại.", canhGioiMoKhoa: 3 },
  { id: 5, title: "Nguyên Anh", moTa: "Khám phá bí cảnh thượng cổ, thu hoạch cơ duyên.", canhGioiMoKhoa: 4 },
  { id: 6, title: "Hóa Thần", moTa: "Thu phục linh thú đầu tiên làm bạn đồng hành.", canhGioiMoKhoa: 5 },
  { id: 7, title: "Luyện Hư", moTa: "Khảm bảo thạch vào trang bị, tăng cường chiến lực.", canhGioiMoKhoa: 6 },
  { id: 8, title: "Hợp Thể", moTa: "Rèn luyện bản mệnh pháp bảo, uy lực vô song.", canhGioiMoKhoa: 7 },
  { id: 9, title: "Đại Thừa", moTa: "Ma Tôn xuất thế, tam giới đại loạn.", canhGioiMoKhoa: 8 },
  { id: 10, title: "Kim Tiên", moTa: "Phi thăng thành Kim Tiên, mở khóa Chuyển Sinh.", canhGioiMoKhoa: 9 }
];

const QUESTS = [
  // Chương 1 - Nhập Môn
  { id: "q1_1", chapter: 1, title: "Bái Nhập Tông Môn", desc: "Tu luyện 10 lần để cảm ngộ linh khí.", type: "tuLuyen", target: 10, reward: { tuVi: 50, linhThach: 100 }, require: { canhGioi: 0, questTruoc: null } },
  { id: "q1_2", chapter: 1, title: "Lần Đầu Đột Phá", desc: "Đột phá thành công 1 lần.", type: "dotPha", target: 1, reward: { tuVi: 100, linhThach: 200 }, require: { canhGioi: 0, questTruoc: "q1_1" } },

  // Chương 2 - Luyện Khí
  { id: "q2_1", chapter: 2, title: "Săn Yêu Thú", desc: "Trải qua 15 sự kiện ngẫu nhiên.", type: "suKien", target: 15, reward: { tuVi: 200, linhThach: 300 }, require: { canhGioi: 1, questTruoc: "q1_2" } },
  { id: "q2_2", chapter: 2, title: "Tích Lũy Linh Thạch", desc: "Sở hữu 2000 linh thạch.", type: "linhThach", target: 2000, reward: { tuVi: 500, linhThach: 500 }, require: { canhGioi: 1, questTruoc: "q2_1" } },

  // Chương 3 - Trúc Cơ
  { id: "q3_1", chapter: 3, title: "Tìm Linh Dược", desc: "Sử dụng 5 đan dược.", type: "dungDan", target: 5, reward: { tuVi: 1000, linhThach: 800 }, require: { canhGioi: 2, questTruoc: "q2_2" } },
  { id: "q3_2", chapter: 3, title: "Đột Phá Trúc Cơ", desc: "Đạt cảnh giới Trúc Cơ.", type: "canhGioi", target: 2, reward: { tuVi: 2000, linhThach: 1500 }, require: { canhGioi: 2, questTruoc: "q3_1" } },

  // Chương 4 - Kết Đan
  { id: "q4_1", chapter: 4, title: "Trừ Tà Tu", desc: "Thắng 20 sự kiện chiến đấu.", type: "suKien", target: 20, reward: { tuVi: 3000, linhThach: 2000 }, require: { canhGioi: 3, questTruoc: "q3_2" } },
  { id: "q4_2", chapter: 4, title: "Kết Đan Thành Công", desc: "Đạt cảnh giới Kết Đan.", type: "canhGioi", target: 3, reward: { tuVi: 5000, linhThach: 3000 }, require: { canhGioi: 3, questTruoc: "q4_1" } },

  // Chương 5 - Nguyên Anh
  { id: "q5_1", chapter: 5, title: "Khám Phá Bí Cảnh", desc: "Tu luyện 100 lần.", type: "tuLuyen", target: 100, reward: { tuVi: 8000, linhThach: 5000 }, require: { canhGioi: 4, questTruoc: "q4_2" } },
  { id: "q5_2", chapter: 5, title: "Nguyên Anh Xuất Khiếu", desc: "Đạt cảnh giới Nguyên Anh.", type: "canhGioi", target: 4, reward: { tuVi: 12000, linhThach: 8000 }, require: { canhGioi: 4, questTruoc: "q5_1" } },

  // Chương 6 - Hóa Thần
  { id: "q6_1", chapter: 6, title: "Thu Phục Linh Thú", desc: "Sử dụng 10 đan dược.", type: "dungDan", target: 10, reward: { tuVi: 20000, linhThach: 12000 }, require: { canhGioi: 5, questTruoc: "q5_2" } },
  { id: "q6_2", chapter: 6, title: "Hóa Thần Chi Lộ", desc: "Đạt cảnh giới Hóa Thần.", type: "canhGioi", target: 5, reward: { tuVi: 30000, linhThach: 20000 }, require: { canhGioi: 5, questTruoc: "q6_1" } },

  // Chương 7 - Luyện Hư
  { id: "q7_1", chapter: 7, title: "Khảm Bảo Thạch", desc: "Tích lũy 50000 linh thạch.", type: "linhThach", target: 50000, reward: { tuVi: 50000, linhThach: 30000 }, require: { canhGioi: 6, questTruoc: "q6_2" } },
  { id: "q7_2", chapter: 7, title: "Luyện Hư Đại Thành", desc: "Đạt cảnh giới Luyện Hư.", type: "canhGioi", target: 6, reward: { tuVi: 80000, linhThach: 50000 }, require: { canhGioi: 6, questTruoc: "q7_1" } },

  // Chương 8 - Hợp Thể
  { id: "q8_1", chapter: 8, title: "Rèn Bản Mệnh Pháp Bảo", desc: "Tu luyện 500 lần.", type: "tuLuyen", target: 500, reward: { tuVi: 150000, linhThach: 80000 }, require: { canhGioi: 7, questTruoc: "q7_2" } },
  { id: "q8_2", chapter: 8, title: "Hợp Thể Viên Mãn", desc: "Đạt cảnh giới Hợp Thể.", type: "canhGioi", target: 7, reward: { tuVi: 250000, linhThach: 120000 }, require: { canhGioi: 7, questTruoc: "q8_1" } },

  // Chương 9 - Đại Thừa
  { id: "q9_1", chapter: 9, title: "Đại Chiến Ma Tôn", desc: "Thắng 50 sự kiện chiến đấu.", type: "suKien", target: 50, reward: { tuVi: 500000, linhThach: 250000 }, require: { canhGioi: 8, questTruoc: "q8_2" } },
  { id: "q9_2", chapter: 9, title: "Đại Thừa Chi Cảnh", desc: "Đạt cảnh giới Đại Thừa.", type: "canhGioi", target: 8, reward: { tuVi: 1000000, linhThach: 500000 }, require: { canhGioi: 8, questTruoc: "q9_1" } },

  // Chương 10 - Kim Tiên
  { id: "q10_1", chapter: 10, title: "Phi Thăng", desc: "Đạt cảnh giới Kim Tiên.", type: "canhGioi", target: 9, reward: { tuVi: 5000000, linhThach: 2000000 }, require: { canhGioi: 9, questTruoc: "q9_2" } }
];
