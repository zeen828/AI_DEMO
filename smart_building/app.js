document.addEventListener('DOMContentLoaded', () => {
    
    // ================== SPA 導覽與手機選單切換邏輯 ==================
    const navItems = document.querySelectorAll('.nav li');
    const viewSections = document.querySelectorAll('.view-section');
    const pageTitle = document.getElementById('page-title');
    
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.querySelector('.sidebar');
    const sidebarOverlay = document.getElementById('sidebar-overlay');

    if(mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            sidebar.classList.add('open');
            sidebarOverlay.classList.add('open');
        });
    }

    if(sidebarOverlay) {
        sidebarOverlay.addEventListener('click', () => {
            sidebar.classList.remove('open');
            sidebarOverlay.classList.remove('open');
        });
    }

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // 標記 Menu
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // 切換 View
            const targetId = item.getAttribute('data-target');
            viewSections.forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById(targetId).classList.add('active');

            // 更新標題
            pageTitle.innerHTML = item.innerHTML;

            // 手機版自動收合選單
            if(window.innerWidth <= 768) {
                sidebar.classList.remove('open');
                sidebarOverlay.classList.remove('open');
            }
        });
    });

    // ================== 1. 時間更新 ==================
    function updateClock() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('zh-TW', { hour12: false });
        document.getElementById('clock').innerText = timeString;
    }
    setInterval(updateClock, 1000);
    updateClock();

    // ================== 2. 模擬數據產生器 ==================
    
    // [能源]
    let powerUsage = 1245.8;
    let solarPower = 42.3;
    setInterval(() => {
        powerUsage += Math.random() * 0.05;
        document.getElementById('ov-power-usage').innerHTML = `${powerUsage.toFixed(1)} <small>kWh</small>`;
        if(Math.random() > 0.5) {
            solarPower += (Math.random() * 0.2 - 0.1);
            document.getElementById('ov-solar').innerText = solarPower.toFixed(1);
        }
    }, 1500);

    // [環境]
    let pm25 = 15;
    let temp = 25.3;
    let hum = 55;
    let co2 = 410;
    setInterval(() => {
        // PM2.5 變動
        if(Math.random() > 0.7) {
            pm25 += Math.floor(Math.random() * 3) - 1;
            if(pm25 < 10) pm25 = 10;
            if(pm25 > 25) pm25 = 25;
            
            document.getElementById('ov-pm25-val').innerText = pm25;
            
            // 顏色警示
            const circle = document.getElementById('ov-pm25-circle');
            if(pm25 > 20) {
                circle.style.stroke = "var(--warning)";
                document.getElementById('ov-pm25-val').style.color = "var(--warning)";
            } else {
                circle.style.stroke = "var(--success)";
                document.getElementById('ov-pm25-val').style.color = "var(--text-main)";
            }
        }
        // 溫度微調
        if(Math.random() > 0.8) {
            temp += (Math.random() * 0.2 - 0.1);
            document.getElementById('ov-temp').innerText = temp.toFixed(1);
        }
        // CO2 微調
        if(Math.random() > 0.6) {
            co2 += Math.floor(Math.random() * 10) - 5;
            document.getElementById('ov-co2').innerText = co2;
        }
    }, 2500);

    // [安全門禁 - 首頁]
    const logs = [
        "1B戶 陳太太 進入", "宅配通 送貨員 換證", "主委 進入", 
        "清潔人員 打卡", "3C戶 林先生 離開", "6A戶 王小姐 進入"
    ];
    setInterval(() => {
        if(Math.random() > 0.6) {
            const logList = document.getElementById('ov-log-list');
            const now = new Date();
            const timeStr = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
            const randomLog = logs[Math.floor(Math.random() * logs.length)];
            
            const li = document.createElement('li');
            li.innerHTML = `<span>${timeStr}</span> ${randomLog}`;
            li.style.display = "none";
            
            logList.insertBefore(li, logList.firstChild);
            li.style.display = "flex";
            li.animate([{opacity: 0}, {opacity: 1}], {duration: 500});
            
            if(logList.children.length > 5) logList.removeChild(logList.lastChild);
        }
    }, 4000);

    // [物業包裹]
    setInterval(() => {
        if(Math.random() > 0.9) {
            let pBox = document.getElementById('ov-parcel');
            let parcelNum = parseInt(pBox.innerText);
            parcelNum += (Math.random() > 0.5) ? 1 : -1;
            if(parcelNum < 0) parcelNum = 0;
            
            pBox.innerText = parcelNum;
            document.getElementById('prop-parcel-total').innerText = parcelNum;
            
            pBox.style.transform = 'scale(1.2)';
            setTimeout(() => pBox.style.transform = 'scale(1)', 200);
        }
    }, 5000);

});
