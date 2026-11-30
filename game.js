/* ============================================
   game.js - Logic chính
   Giai đoạn 8: Tích hợp Nhiệm vụ & Cốt truyện
   ============================================ */

'use strict';

(function () {
  try {
    if (typeof GAME_DATA === 'undefined' || !GAME_DATA.realms || !GAME_DATA.vatPham) {
      throw new Error("Không tìm thấy GAME_DATA. Hãy kiểm tra file data.js.");
    }
    
    if (typeof QUESTS === 'undefined' || typeof CHAPTERS === 'undefined') {
      throw new Error("Không tìm thấy QUESTS hoặc CHAPTERS. Hãy kiểm tra file data.js.");
    }

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function() {
        navigator.serviceWorker.register('./sw.js').catch(function(err) {
          console.log('Lỗi SW: ', err);
        });
      });
    }

    // ============ ÂM THANH (ĐÃ SỬA CHO MOBILE) ============
    let audioCtx = null;
    async function initAudio() {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
    }

    function playSound(type) {
      if (!audioCtx || audioCtx.state !== 'running') return;
      try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        const now = audioCtx.currentTime;

        if (type === 'click') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(600, now);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
          osc.start(now);
          osc.stop(now + 0.1);
        } else if (type === 'success') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.exponentialRampToValueAtTime(880, now + 0.2);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
          osc.start(now);
          osc.stop(now + 0.3);
        } else if (type === 'fail') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(300, now);
          osc.frequency.exponentialRampToValueAtTime(100, now + 0.3);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
          osc.start(now);
          osc.stop(now + 0.3);
        }
      } catch (e) {
        console.error("Lỗi phát âm thanh:", e);
      }
    }

    // ============ TRẠNG THÁI GAME ============
    const state = {
      realmIndex: 0,
      tang: 1,
      tuVi: 0,
      linhThach: 0,
      danDuoc: 0,
      items: [],
      equipment: {
        vu_khi: null, phap_bao: null, non: null, ao: null, gang_tay: null,
        quan: null, giay: null, day_chuyen: null, ho_phu: null, nhan: null
      },
      clickCount: 0,
      lastSaveTime: Date.now(),
      quests: {
        active: [],
        completed: [],
        chapterHienTai: 1,
        progress: {}
      }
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
      btnTestAudio: document.getElementById('btn-test-audio'),
      hint: document.getElementById('hint'),
      hanhTrangInfo: document.getElementById('hanh-trang-info'),
      itemList: document.getElementById('item-list'),
      danDuocList: document.getElementById('dan-duoc-list'),
      congThucList: document.getElementById('cong-thuc-list'),
      equipGrid: document.getElementById('equip-grid'),
      trangBiList: document.getElementById('trang-bi-list'),
      popup: document.getElementById('offline-popup'),
      popupText: document.getElementById('offline-text'),
      popupTuVi: document.getElementById('offline-tuvi'),
      btnClosePopup: document.getElementById('btn-close-popup'),
      eventPopup: document.getElementById('event-popup'),
      eventPopupBox: document.getElementById('event-popup-box'),
      eventTitle: document.getElementById('event-title'),
      eventDesc: document.getElementById('event-desc'),
      eventResult: document.getElementById('event-result'),
      btnCloseEvent: document.getElementById('btn-close-event')
    };

    // ============ CÁC HÀM TÍNH TOÁN ============
    function getTuViYeuCau() {
      return 100 * (state.realmIndex + 1) * state.tang;
    }
    function getMaxHanhTrang() {
      return GAME_DATA.realms[state.realmIndex].hanhTrang;
    }
    function getHeSoTrangBi() {
      let tongHeSo = 0;
      for (let key in state.equipment) {
        if (state.equipment[key] && state.equipment[key].hieuUng) {
          tongHeSo += state.equipment[key].hieuUng;
        }
      }
      return 1 + tongHeSo;
    }
    function countItemInBag(itemId) {
      let count = 0;
      state.items.forEach(function(item) {
        if (item.id === itemId) count++;
      });
      return count;
    }

    // ============ LOGIC NHIỆM VỤ (GIAI ĐOẠN 8) ============
    function hienThiThongBao(msg) {
      if (dom.hint) {
        dom.hint.textContent = msg;
        dom.hint.style.color = "#ffd700";
      }
    }

    function getCanhGioiIndex() {
      return state.realmIndex;
    }

    function initQuestState() {
      if (!state.quests) {
        state.quests = { active: [], completed: [], chapterHienTai: 1, progress: {} };
      }
      capNhatQuestMoKhoa();
    }

    function kiemTraMoKhoaQuest(quest) {
      if (state.quests.completed.includes(quest.id)) return false;
      if (state.quests.active.includes(quest.id)) return false;
      if (getCanhGioiIndex() < quest.require.canhGioi) return false;
      if (quest.require.questTruoc && !state.quests.completed.includes(quest.require.questTruoc)) return false;
      return true;
    }

    function capNhatQuestMoKhoa() {
      QUESTS.forEach(q => {
        if (kiemTraMoKhoaQuest(q)) {
          state.quests.active.push(q.id);
          if (state.quests.progress[q.id] === undefined) {
            state.quests.progress[q.id] = 0;
          }
        }
      });
      const idx = getCanhGioiIndex();
      let chuongMoi = 1;
      CHAPTERS.forEach(ch => {
        if (idx >= ch.canhGioiMoKhoa) chuongMoi = ch.id;
      });
      if (chuongMoi > state.quests.chapterHienTai) {
        state.quests.chapterHienTai = chuongMoi;
        hienThiThongBao("📖 Mở khóa Chương " + chuongMoi + ": " + CHAPTERS[chuongMoi-1].title);
      }
    }

    function checkQuestProgress(type, amount) {
      if (!state.quests) initQuestState();
      amount = amount || 1;
      let coThayDoi = false;

      state.quests.active.forEach(qid => {
        const q = QUESTS.find(x => x.id === qid);
        if (!q || q.type !== type) return;

        if (type === "linhThach" || type === "canhGioi") {
          const giaTriHienTai = type === "linhThach" ? state.linhThach : getCanhGioiIndex();
          if (giaTriHienTai > (state.quests.progress[qid] || 0)) {
            state.quests.progress[qid] = giaTriHienTai;
            coThayDoi = true;
          }
        } else {
          state.quests.progress[qid] = (state.quests.progress[qid] || 0) + amount;
          coThayDoi = true;
        }
      });

      if (coThayDoi) {
        renderQuestPanel();
        saveGame();
      }
    }

    function questDuDieuKien(qid) {
      const q = QUESTS.find(x => x.id === qid);
      if (!q) return false;
      const tienDo = state.quests.progress[qid] || 0;
      return tienDo >= q.target;
    }

    window.nhanThuongQuest = function(qid) {
      const q = QUESTS.find(x => x.id === qid);
      if (!q) return;
      if (state.quests.completed.includes(qid)) return;
      if (!questDuDieuKien(qid)) {
        hienThiThongBao("Chưa hoàn thành nhiệm vụ!");
        return;
      }

      if (q.reward.tuVi) state.tuVi += q.reward.tuVi;
      if (q.reward.linhThach) state.linhThach += q.reward.linhThach;

      state.quests.completed.push(qid);
      state.quests.active = state.quests.active.filter(id => id !== qid);

      capNhatQuestMoKhoa();
      hienThiThongBao("Nhận thưởng: " + q.title + " thành công!");
      
      capNhatUI();
      renderQuestPanel();
      saveGame();
    };

    function renderQuestPanel() {
      const panel = document.getElementById("quest-list");
      if (!panel || !state.quests) return;

      const ch = CHAPTERS.find(c => c.id === state.quests.chapterHienTai);
      const headerEl = document.getElementById("quest-chapter-title");
      if (headerEl && ch) headerEl.textContent = "Chương " + ch.id + ": " + ch.title;
      
      const descEl = document.getElementById("quest-chapter-desc");
      if (descEl && ch) descEl.textContent = ch.moTa;

      panel.innerHTML = "";

      if (state.quests.active.length === 0) {
        panel.innerHTML = '<p class="quest-empty">Không có nhiệm vụ đang mở.</p>';
        return;
      }

      state.quests.active.forEach(qid => {
        const q = QUESTS.find(x => x.id === qid);
        if (!q) return;
        const tienDo = state.quests.progress[qid] || 0;
        const phanTram = Math.min(100, Math.floor((tienDo / q.target) * 100));
        const duDieuKien = tienDo >= q.target;

        const card = document.createElement("div");
        card.className = "quest-card" + (duDieuKien ? " quest-ready" : "");
        card.innerHTML =
          '<div class="quest-title">' + q.title + '</div>' +
          '<div class="quest-desc">' + q.desc + '</div>' +
          '<div class="quest-progress-bar"><div class="quest-progress-fill" style="width:' + phanTram + '%"></div></div>' +
          '<div class="quest-progress-text">' + Math.min(tienDo, q.target) + ' / ' + q.target + '</div>' +
          '<div class="quest-reward">Thưởng: ' +
            (q.reward.tuVi ? 'Tu Vi +' + q.reward.tuVi + ' ' : '') +
            (q.reward.linhThach ? 'Linh Thạch +' + q.reward.linhThach : '') +
          '</div>' +
          (duDieuKien
            ? '<button class="quest-claim-btn" onclick="nhanThuongQuest(\'' + q.id + '\')">Nhận Thưởng</button>'
            : '<button class="quest-claim-btn" disabled>Chưa Hoàn Thành</button>');
        panel.appendChild(card);
      });
    }
    // ========================================================

    // ============ CẬP NHẬT GIAO DIỆN ============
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
      dom.btnDotPha.disabled = state.tuVi < yeuCau;
      if (dom.hanhTrangInfo) {
        dom.hanhTrangInfo.textContent = state.items.length + " / " + realm.hanhTrang + " ô";
      }
      renderHanhTrang();
      renderLuyenDan();
      renderDanDuoc();
      renderTrangBi();
      
      checkQuestProgress("linhThach", state.linhThach);
    }

    function renderHanhTrang() {
      if (!dom.itemList) return;
      dom.itemList.innerHTML = "";
      if (state.items.length === 0) {
        dom.itemList.innerHTML = '<div class="empty">Chưa có vật phẩm nào</div>';
        return;
      }
      state.items.forEach(function (item) {
        const card = document.createElement('div');
        card.className = 'item-card';
        const info = document.createElement('div');
        info.className = 'item-info';
        const nameEl = document.createElement('div');
        nameEl.className = 'item-name';
        nameEl.textContent = item.ten;
        const typeEl = document.createElement('div');
        typeEl.className = 'item-type';
        typeEl.textContent = item.loai === 'nguyen_lieu' ? 'Nguyên liệu' : (item.loai === 'dan_duoc' ? 'Đan dược' : 'Trang bị');
        info.appendChild(nameEl);
        info.appendChild(typeEl);
        card.appendChild(info);
        dom.itemList.appendChild(card);
      });
    }

    function renderLuyenDan() {
      if (!dom.congThucList) return;
      dom.congThucList.innerHTML = "";
      GAME_DATA.congThuc.forEach(function(ct) {
        const outputItem = GAME_DATA.vatPham.find(function(v){ return v.id === ct.output; });
        if (!outputItem) return;
        const card = document.createElement('div');
        card.className = 'recipe-card';
        const header = document.createElement('div');
        header.className = 'recipe-header';
        const outputName = document.createElement('div');
        outputName.className = 'recipe-output';
        outputName.textContent = "Luyện: " + outputItem.ten;
        header.appendChild(outputName);
        let duNguyenLieu = true;
        const matContainer = document.createElement('div');
        matContainer.className = 'recipe-materials';
        ct.nguyenLieu.forEach(function(req) {
          const reqItem = GAME_DATA.vatPham.find(function(v){ return v.id === req.id; });
          const count = countItemInBag(req.id);
          const enough = count >= req.qty;
          if (!enough) duNguyenLieu = false;
          const matEl = document.createElement('span');
          matEl.className = 'mat-item ' + (enough ? 'enough' : 'lacking');
          matEl.textContent = reqItem.ten + " (" + count + "/" + req.qty + ")";
          matContainer.appendChild(matEl);
        });
        const btn = document.createElement('button');
        btn.className = 'btn-small ' + (duNguyenLieu ? 'btn-use' : 'btn-secondary');
        btn.textContent = 'Luyện';
        btn.disabled = !duNguyenLieu;
        btn.style.marginTop = '8px';
        btn.onclick = function() { luyenDan(ct); };
        card.appendChild(header);
        card.appendChild(matContainer);
        card.appendChild(btn);
        dom.congThucList.appendChild(card);
      });
    }

    function renderDanDuoc() {
      if (!dom.danDuocList) return;
      dom.danDuocList.innerHTML = "";
      const danDuocTrongTui = state.items.filter(function(item) {
        return item.loai === 'dan_duoc';
      });
      if (danDuocTrongTui.length === 0) {
        dom.danDuocList.innerHTML = '<div class="empty">Chưa có đan dược</div>';
        return;
      }
      danDuocTrongTui.forEach(function (item) {
        const card = document.createElement('div');
        card.className = 'item-card';
        const info = document.createElement('div');
        info.className = 'item-info';
        const nameEl = document.createElement('div');
        nameEl.className = 'item-name';
        nameEl.textContent = item.ten;
        const typeEl = document.createElement('div');
        typeEl.className = 'item-type';
        typeEl.textContent = "+" + item.hieuUng + " Tu Vi";
        info.appendChild(nameEl);
        info.appendChild(typeEl);
        const btn = document.createElement('button');
        btn.className = 'btn-small btn-use';
        btn.textContent = 'Dùng';
        btn.onclick = function() { useDanDuoc(item); };
        card.appendChild(info);
        card.appendChild(btn);
        dom.danDuocList.appendChild(card);
      });
    }

    function renderTrangBi() {
      if (!dom.equipGrid || !dom.trangBiList) return;
      dom.equipGrid.innerHTML = "";
      dom.trangBiList.innerHTML = "";
      GAME_DATA.equipSlots.forEach(function(slot) {
        const slotEl = document.createElement('div');
        slotEl.className = 'equip-slot';
        const equippedItem = state.equipment[slot.key];
        if (equippedItem) {
          slotEl.classList.add('filled');
          const nameSpan = document.createElement('div');
          nameSpan.className = 'slot-name';
          nameSpan.textContent = slot.ten;
          const itemSpan = document.createElement('div');
          itemSpan.className = 'slot-item';
          itemSpan.textContent = equippedItem.ten;
          const btn = document.createElement('button');
          btn.className = 'btn-small btn-unequip';
          btn.textContent = 'Tháo';
          btn.style.marginTop = '4px';
          btn.onclick = function() { unequipItem(slot.key); };
          slotEl.appendChild(nameSpan);
          slotEl.appendChild(itemSpan);
          slotEl.appendChild(btn);
        } else {
          slotEl.textContent = slot.ten;
        }
        dom.equipGrid.appendChild(slotEl);
      });
      const trangBiTrongTui = state.items.filter(function(item) {
        return item.loai === 'trang_bi';
      });
      if (trangBiTrongTui.length === 0) {
        dom.trangBiList.innerHTML = '<div class="empty">Không có trang bị nào</div>';
        return;
      }
      trangBiTrongTui.forEach(function (item) {
        const card = document.createElement('div');
        card.className = 'item-card';
        const info = document.createElement('div');
        info.className = 'item-info';
        const nameEl = document.createElement('div');
        nameEl.className = 'item-name';
        nameEl.textContent = item.ten;
        const typeEl = document.createElement('div');
        typeEl.className = 'item-type';
        const slotInfo = GAME_DATA.equipSlots.find(function(s){ return s.key === item.slot; });
        typeEl.textContent = (slotInfo ? slotInfo.ten : item.slot) + " (+" + (item.hieuUng * 100) + "%)";
        info.appendChild(nameEl);
        info.appendChild(typeEl);
        const btn = document.createElement('button');
        btn.className = 'btn-small btn-equip';
        btn.textContent = 'Mặc';
        btn.onclick = function() { equipItem(item); };
        card.appendChild(info);
        card.appendChild(btn);
        dom.trangBiList.appendChild(card);
      });
    }

    // ============ SỰ KIỆN ============
    function kichHoatSuKien() {
      const sk = GAME_DATA.suKien[Math.floor(Math.random() * GAME_DATA.suKien.length)];
      dom.eventTitle.textContent = sk.ten;
      dom.eventDesc.textContent = sk.moTa;
      dom.eventPopupBox.className = 'popup-box ' + sk.loai;
      let resultText = "";
      let resultClass = sk.loai === 'tot' ? 'text-tot' : 'text-xau';
      if (sk.hieuUng.type === 'tuVi') {
        state.tuVi += sk.hieuUng.value;
        if (state.tuVi < 0) state.tuVi = 0;
        resultText = (sk.hieuUng.value > 0 ? "+" : "") + sk.hieuUng.value + " Tu Vi";
      } else if (sk.hieuUng.type === 'linhThach') {
        state.linhThach += sk.hieuUng.value;
        if (state.linhThach < 0) state.linhThach = 0;
        resultText = (sk.hieuUng.value > 0 ? "+" : "") + sk.hieuUng.value + " Linh Thạch";
      } else if (sk.hieuUng.type === 'item') {
        if (sk.hieuUng.value < 0) {
          if (state.items.length > 0) {
            const lostItem = state.items.pop();
            resultText = "Mất: " + lostItem.ten;
          } else {
            state.tuVi = Math.max(0, state.tuVi - 200);
            resultText = "Không có đồ để mất. Bị trừ 200 Tu Vi!";
          }
        } else {
          const randIndex = Math.floor(Math.random() * GAME_DATA.vatPham.length);
          const newItem = JSON.parse(JSON.stringify(GAME_DATA.vatPham[randIndex]));
          if (state.items.length < getMaxHanhTrang()) {
            state.items.push(newItem);
            resultText = "Nhận: " + newItem.ten;
          } else {
            resultText = "Hành trang đầy, không thể nhận!";
            resultClass = "text-xau";
          }
        }
      }
      dom.eventResult.textContent = resultText;
      dom.eventResult.className = resultClass;
      if (sk.loai === 'tot') playSound('success');
      else playSound('fail');
      dom.eventPopup.style.display = 'flex';
      capNhatUI();
      
      checkQuestProgress("suKien", 1);
      
      saveGame();
    }

    // ============ HÀNH ĐỘNG ============
    function luyenDan(congThuc) {
      let duNguyenLieu = true;
      congThuc.nguyenLieu.forEach(function(req) {
        if (countItemInBag(req.id) < req.qty) duNguyenLieu = false;
      });
      if (!duNguyenLieu) return;
      congThuc.nguyenLieu.forEach(function(req) {
        let removed = 0;
        for (let i = state.items.length - 1; i >= 0; i--) {
          if (state.items[i].id === req.id && removed < req.qty) {
            state.items.splice(i, 1);
            removed++;
          }
        }
      });
      const outputItem = JSON.parse(JSON.stringify(GAME_DATA.vatPham.find(function(v){ return v.id === congThuc.output; })));
      state.items.push(outputItem);
      playSound('success');
      dom.hint.textContent = "Luyện đan thành công! Nhận được " + outputItem.ten;
      dom.hint.style.color = "#ffd700";
      capNhatUI();
      saveGame();
    }

    function useDanDuoc(item) {
      const index = state.items.findIndex(function(i) { return i.id === item.id; });
      if (index !== -1) {
        state.items.splice(index, 1);
      }
      state.tuVi += item.hieuUng;
      playSound('success');
      dom.hint.textContent = "Đã dùng " + item.ten + "! +" + item.hieuUng + " Tu Vi";
      dom.hint.style.color = "#4ade80";
      
      checkQuestProgress("dungDan", 1);
      
      capNhatUI();
      saveGame();
    }

    function equipItem(item) {
      const index = state.items.findIndex(function(i) { return i.id === item.id; });
      if (index !== -1) {
        state.items.splice(index, 1);
      }
      const oldItem = state.equipment[item.slot];
      if (oldItem) {
        state.items.push(oldItem);
      }
      state.equipment[item.slot] = item;
      dom.hint.textContent = "Đã trang bị " + item.ten;
      dom.hint.style.color = "#d4af37";
      capNhatUI();
      saveGame();
    }

    function unequipItem(slotKey) {
      const item = state.equipment[slotKey];
      if (item) {
        state.items.push(item);
        state.equipment[slotKey] = null;
        dom.hint.textContent = "Đã tháo " + item.ten;
        dom.hint.style.color = "#8a8aa0";
      }
      capNhatUI();
      saveGame();
    }

    // ============ LƯU / TẢI ============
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
          state.items = parsed.items || [];
          state.clickCount = parsed.clickCount || 0;
          if (parsed.equipment) {
            state.equipment = parsed.equipment;
          }
          if (parsed.quests) {
            state.quests = parsed.quests;
          }
          state.lastSaveTime = parsed.lastSaveTime || Date.now();
        } catch (e) {
          console.error("Lỗi đọc file save, tạo mới.", e);
        }
      }
    }

    function tinhTuViOffline() {
      const now = Date.now();
      const diffMs = now - state.lastSaveTime;
      const diffSec = Math.floor(diffMs / 1000);
      if (diffSec < 10) return;
      const MAX_SEC = 8 * 3600;
      const actualSec = Math.min(diffSec, MAX_SEC);
      const heSo = getHeSoTrangBi();
      const offlineTuVi = Math.floor(actualSec * 1 * heSo);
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

    // ============ XỬ LÝ CHÍNH ============
    async function tuLuyen() {
      await initAudio();
      playSound('click');
      const baseTuVi = Math.floor(Math.random() * 11) + 10;
      const heSo = getHeSoTrangBi();
      const luongTuVi = Math.floor(baseTuVi * heSo);
      state.tuVi += luongTuVi;
      state.clickCount++;
      dom.hint.textContent = "+" + luongTuVi + " tu vi";
      dom.hint.style.color = "#8a8aa0";
      if (Math.random() < 0.3) {
        const maxO = getMaxHanhTrang();
        if (state.items.length >= maxO) {
          dom.hint.textContent = "+" + luongTuVi + " tu vi (Hành trang đã đầy!)";
          dom.hint.style.color = "#ff6b6b";
        } else {
          const randIndex = Math.floor(Math.random() * GAME_DATA.vatPham.length);
          const item = JSON.parse(JSON.stringify(GAME_DATA.vatPham[randIndex]));
          state.items.push(item);
          dom.hint.textContent = "+" + luongTuVi + " tu vi | Nhặt: " + item.ten;
          dom.hint.style.color = "#4ade80";
        }
      }
      
      checkQuestProgress("tuLuyen", 1);
      
      capNhatUI();
      if (state.clickCount % 15 === 0) {
        kichHoatSuKien();
      }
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
        playSound('success');
        
        checkQuestProgress("dotPha", 1);
        checkQuestProgress("canhGioi", state.realmIndex);
        
      } else {
        state.tuVi = state.tuVi * 0.5;
        dom.hint.textContent = "Đột phá thất bại, tẩu hỏa nhập ma! Mất 50% tu vi.";
        dom.hint.style.color = "#ff6b6b";
        playSound('fail');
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
    dom.btnCloseEvent.addEventListener('click', function() {
      dom.eventPopup.style.display = 'none';
    });

    if (dom.btnTestAudio) {
      dom.btnTestAudio.addEventListener('click', async function() {
        await initAudio();
        playSound('success');
        dom.hint.textContent = "Âm thanh đã được kích hoạt!";
        dom.hint.style.color = "#4ade80";
      });
    }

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
        
        if (target === 'nhiem-vu') {
          renderQuestPanel();
        }
      });
    });

    // ============ KHỞI TẠO ============
    loadGame();
    initQuestState();
    tinhTuViOffline();
    capNhatUI();
    renderQuestPanel();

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
