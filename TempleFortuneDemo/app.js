document.addEventListener('DOMContentLoaded', () => {
    // === DOM 元素綁定 ===
    const views = {
        select: document.getElementById('section-select'),
        draw: document.getElementById('section-draw'),
        result: document.getElementById('section-result')
    };
    
    const ui = {
        regionSelect: document.getElementById('region-select'),
        templeSelect: document.getElementById('temple-select'),
        btnGotoDraw: document.getElementById('btn-goto-draw'),
        btnDraw: document.getElementById('btn-draw'),
        btnRestart: document.getElementById('btn-restart'),
        loadingOverlay: document.getElementById('loading-overlay'),
        drawTempleName: document.getElementById('draw-temple-name'),
        cup: document.getElementById('fortune-stick-cup'),
        
        resLotNum: document.getElementById('res-lot-num'),
        resLotType: document.getElementById('res-lot-type'),
        resPoem: document.getElementById('res-poem'),
        resExplanation: document.getElementById('res-explanation'),
        resRemedy: document.getElementById('res-remedy'),
        langBtns: document.querySelectorAll('.btn-lang')
    };

    // === 目前狀態 ===
    let currentTemple = null;
    let currentFortune = null;
    let currentLang = 'zh';

    // === 共用功能 ===
    const showLoading = (show) => {
        if (show) ui.loadingOverlay.classList.remove('hidden');
        else ui.loadingOverlay.classList.add('hidden');
    };

    const switchView = (viewName) => {
        Object.values(views).forEach(v => {
            v.classList.remove('active');
            v.classList.add('hidden');
        });
        views[viewName].classList.remove('hidden');
        // 添加一點點延遲來讓 animation 發揮作用
        setTimeout(() => views[viewName].classList.add('active'), 10);
    };

    // === 步驟 1: 載入地區與廟宇 ===
    const initRegionSelect = async () => {
        showLoading(true);
        try {
            const regions = await MockAPI.getRegions();
            regions.forEach(r => {
                const opt = document.createElement('option');
                opt.value = r.id;
                opt.textContent = r.name;
                ui.regionSelect.appendChild(opt);
            });
        } catch (error) {
            console.error("載入地區失敗:", error);
            alert("系統錯誤，請稍後重試。");
        } finally {
            showLoading(false);
        }
    };

    // 當選擇地區改變時，載入該區廟宇
    ui.regionSelect.addEventListener('change', async (e) => {
        const regionId = e.target.value;
        ui.templeSelect.innerHTML = '<option value="">-- 請選擇廟宇 --</option>';
        ui.btnGotoDraw.disabled = true;
        currentTemple = null;
        
        if (!regionId) {
            ui.templeSelect.disabled = true;
            return;
        }
        
        ui.templeSelect.disabled = true;
        showLoading(true);
        
        try {
            const temples = await MockAPI.getTemples(regionId);
            ui.templeSelect.disabled = false;
            temples.forEach(t => {
                const opt = document.createElement('option');
                opt.value = t.id;
                opt.textContent = t.name;
                ui.templeSelect.appendChild(opt);
            });
        } catch (error) {
            console.error("載入廟宇失敗:", error);
        } finally {
            showLoading(false);
        }
    });

    // 當選擇特定廟宇時，啟用按鈕
    ui.templeSelect.addEventListener('change', (e) => {
        if (e.target.value) {
            ui.btnGotoDraw.disabled = false;
            currentTemple = { id: e.target.value, name: e.target.options[e.target.selectedIndex].text };
        } else {
            ui.btnGotoDraw.disabled = true;
            currentTemple = null;
        }
    });

    ui.btnGotoDraw.addEventListener('click', () => {
        if (currentTemple) {
            ui.drawTempleName.textContent = `⛩️ ${currentTemple.name}`;
            switchView('draw');
        }
    });

    // === 步驟 2: 執行抽籤 ===
    ui.btnDraw.addEventListener('click', async () => {
        ui.btnDraw.disabled = true;
        ui.btnDraw.textContent = "祈求中...";
        ui.cup.classList.add('shaking'); // 開始搖籤筒動畫
        
        try {
            // 呼叫 API 抽籤號碼
            const drawData = await MockAPI.drawFortune(currentTemple.id);
            ui.cup.classList.remove('shaking');
            
            // 用籤號去撈詳細的籤詩內容
            showLoading(true);
            currentFortune = await MockAPI.getFortuneDetail(drawData.lotNumber);
            currentFortune.lotNumber = drawData.lotNumber;
            
            renderFortuneText();
            switchView('result');
        } catch (error) {
            console.error("抽籤失敗:", error);
            alert("神明目前太忙，請稍後再試。");
            ui.cup.classList.remove('shaking');
        } finally {
            showLoading(false);
            ui.btnDraw.disabled = false;
            ui.btnDraw.textContent = "誠心求籤 (Draw Fortune)";
        }
    });

    // === 步驟 3: 渲染籤詩結果與多語系 ===
    const renderFortuneText = () => {
        if (!currentFortune) return;
        
        ui.resLotNum.textContent = currentFortune.lotNumber;
        ui.resLotType.textContent = currentFortune.type;
        ui.resPoem.innerHTML = currentFortune.poem.replace(/\n/g, '<br>'); // 將換行轉換為 html
        
        // 渲染翻譯解籤說明與改運建議
        ui.resExplanation.innerHTML = currentFortune.explanations[currentLang].replace(/\n/g, '<br>');
        ui.resRemedy.innerHTML = currentFortune.remedy[currentLang].replace(/\n/g, '<br>');
    };

    ui.langBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            ui.langBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentLang = e.target.dataset.lang;
            renderFortuneText();
        });
    });

    // === 重新再來 ===
    ui.btnRestart.addEventListener('click', () => {
        // 重置狀態
        // currentTemple = null; // 可保留上次選的廟宇更方便
        currentFortune = null;
        switchView('select');
    });

    // === 啟動應用 ===
    initRegionSelect();
});
