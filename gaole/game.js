$(document).ready(function() {
    // 遊戲資料
    const POKEMON_DB = {
        player: { name: "皮卡丘", sprite: "🐭", hp: 120, maxHp: 120, attack: 25 },
        enemies: {
            grass: [
                { name: "妙蛙花", sprite: "🐸", hp: 180, maxHp: 180, attack: 30, star: "star4", speed: 0.12 },
                { name: "蜥蜴王", sprite: "🦎", hp: 160, maxHp: 160, attack: 36, star: "star4", speed: 0.16 },
                { name: "時拉比", sprite: "🧅", hp: 210, maxHp: 210, attack: 40, star: "star5", speed: 0.18 }
            ],
            water: [
                { name: "水箭龜", sprite: "🐢", hp: 200, maxHp: 200, attack: 28, star: "star4", speed: 0.1 },
                { name: "甲賀忍蛙", sprite: "🐸💧", hp: 150, maxHp: 150, attack: 45, star: "star5", speed: 0.2 },
                { name: "蓋歐卡", sprite: "🐳", hp: 280, maxHp: 280, attack: 42, star: "star5", speed: 0.09 }
            ],
            fire: [
                { name: "噴火龍", sprite: "🐉", hp: 160, maxHp: 160, attack: 35, star: "star5", speed: 0.15 },
                { name: "火焰鳥", sprite: "🦅", hp: 170, maxHp: 170, attack: 32, star: "star4", speed: 0.14 },
                { name: "固拉多", sprite: "🌋", hp: 260, maxHp: 260, attack: 46, star: "star5", speed: 0.08 }
            ]
        }
    };

    const BALLS = [
        { name: "🔴 精靈球", chance: 0.3, color: "red" },
        { name: "🔵 超級球", chance: 0.5, color: "blue" },
        { name: "⚫ 高級球", chance: 0.7, color: "black" },
        { name: "🟣 大師球", chance: 1.0, color: "purple" }
    ];

    const ROULETTE_VALUES = [10, 20, 35, 50, 5];

    let playerCollection = JSON.parse(localStorage.getItem('gaole_collection')) || [];

    let gameState = {
        enemy: null,
        playerHp: 120,
        enemyHp: 120,
        playerProgress: 0,
        enemyProgress: 0,
        timelineActive: false,
        phase: 'idle', // idle, racing, playerAttack, enemyAttack, catch
        rouletteInterval: null,
        currentRouletteIndex: 0,
        defendClicks: 0,
        defendTimer: null
    };

    // 切換畫面
    function showScreen(screenId) {
        $('.screen').removeClass('active');
        $('#' + screenId).addClass('active');
    }

    // 顯示訊息
    function showMessage(text) {
        $('#message-box').text(text);
    }

    function showTurnAnnouncement(text) {
        let msg = $('#turn-announcement');
        msg.text(text).show();
        setTimeout(() => msg.hide(), 2000);
    }

    // 更新血條
    function updateHP() {
        let pPercent = Math.max(0, (gameState.playerHp / POKEMON_DB.player.maxHp) * 100);
        let ePercent = Math.max(0, (gameState.enemyHp / gameState.enemy.maxHp) * 100);
        
        $('#player-hp').css('width', pPercent + '%');
        $('#enemy-hp').css('width', ePercent + '%');
        
        if(pPercent < 30) $('#player-hp').css('background', 'red');
        else if(pPercent < 60) $('#player-hp').css('background', 'orange');
        else $('#player-hp').css('background', '#4CAF50');

        if(ePercent < 30) $('#enemy-hp').css('background', 'red');
        else if(ePercent < 60) $('#enemy-hp').css('background', 'orange');
        else $('#enemy-hp').css('background', '#4CAF50');
    }

    // --- 標題與選路線 ---
    $('.coin-insert').click(function() {
        showScreen('screen-route');
    });

    $('.route-btn').click(function() {
        let route = $(this).data('route');
        startGame(route);
    });

    function startGame(route) {
        let pool = POKEMON_DB.enemies[route];
        let randomEnemy = pool[Math.floor(Math.random() * pool.length)];
        gameState.enemy = Object.assign({}, randomEnemy);
        
        gameState.playerHp = POKEMON_DB.player.maxHp;
        gameState.enemyHp = gameState.enemy.maxHp;
        gameState.playerProgress = 0;
        gameState.enemyProgress = 0;
        gameState.phase = 'racing';

        // 初始化 UI
        $('#enemy-name').text(gameState.enemy.name);
        $('#enemy-sprite').text(gameState.enemy.sprite);
        $('#player-name').text(POKEMON_DB.player.name);
        $('#player-sprite').text(POKEMON_DB.player.sprite);
        $('#player-marker').text(POKEMON_DB.player.sprite);
        $('#enemy-marker').text(gameState.enemy.sprite);
        
        updateHP();
        updateTimelineUI();
        showScreen('screen-battle');
        showMessage(`野生 ${gameState.enemy.name} 出現了！`);
        
        $('#roulette-container').hide();
        $('#turn-announcement').hide();

        // 延遲開始時間軸
        setTimeout(() => {
            gameState.timelineActive = true;
            showMessage("連打左右按鈕來加速！");
            requestAnimationFrame(timelineLoop);
        }, 1500);
    }

    // --- 時間軸系統 (Racing Phase) ---
    function timelineLoop() {
        if (!gameState.timelineActive || gameState.phase !== 'racing') return;

        // 敵方自動前進
        gameState.enemyProgress += gameState.enemy.speed;
        
        // 我方自動前進 (很慢，主要靠連打)
        gameState.playerProgress += 0.05;

        // 檢查誰先抵達 100%
        if (gameState.playerProgress >= 100 && gameState.playerProgress >= gameState.enemyProgress) {
            gameState.playerProgress = 100;
            updateTimelineUI();
            startPlayerAttack();
            return;
        } else if (gameState.enemyProgress >= 100) {
            gameState.enemyProgress = 100;
            updateTimelineUI();
            startEnemyAttack();
            return;
        }

        updateTimelineUI();
        requestAnimationFrame(timelineLoop);
    }

    function updateTimelineUI() {
        $('#player-marker').css('bottom', Math.min(100, gameState.playerProgress) + '%');
        $('#enemy-marker').css('bottom', Math.min(100, gameState.enemyProgress) + '%');
    }

    // --- 按鈕連擊處理 ---
    $('.hit-btn').on('mousedown touchstart', function(e) {
        if(e && e.preventDefault) e.preventDefault(); // 防止手機雙擊縮放
        $(this).addClass('pressed');
        
        if (gameState.phase === 'racing') {
            // 連打加速時間軸
            gameState.playerProgress += 2.5; // 每次打擊推進2.5%
        } else if (gameState.phase === 'playerAttack') {
            // 攻擊輪盤按下停止
            stopPlayerAttackRoulette();
        } else if (gameState.phase === 'enemyAttack') {
            // 防禦連打
            gameState.defendClicks++;
        }
    });

    $('.hit-btn').on('mouseup touchend mouseleave', function() {
        $(this).removeClass('pressed');
    });

    // --- 鍵盤連擊處理 (左Z 右X) ---
    let keysPressed = { 'z': false, 'x': false, ' ': false };
    
    $(document).on('keydown', function(e) {
        let key = e.key.toLowerCase();
        if (key === 'z' && !keysPressed['z']) {
            keysPressed['z'] = true;
            $('#btn-hit-left').trigger('mousedown');
        }
        if (key === 'x' && !keysPressed['x']) {
            keysPressed['x'] = true;
            $('#btn-hit-right').trigger('mousedown');
        }
        // 在捕獲階段允許用空白鍵丟球
        if (key === ' ' && !keysPressed[' ']) {
            keysPressed[' '] = true;
            if (gameState.phase === 'catch') $('#btn-throw-ball').trigger('click');
        }
    });

    $(document).on('keyup', function(e) {
        let key = e.key.toLowerCase();
        if (key === 'z') {
            keysPressed['z'] = false;
            $('#btn-hit-left').trigger('mouseup');
        }
        if (key === 'x') {
            keysPressed['x'] = false;
            $('#btn-hit-right').trigger('mouseup');
        }
        if (key === ' ') {
            keysPressed[' '] = false;
        }
    });

    // --- 我方攻擊階段 ---
    function startPlayerAttack() {
        gameState.phase = 'playerAttack';
        gameState.timelineActive = false;
        
        showTurnAnnouncement("YOUR TURN!");
        showMessage("我方攻擊！按下打擊按鈕停止輪盤！");
        
        setTimeout(() => {
            $('#roulette-container').fadeIn();
            gameState.rouletteInterval = setInterval(() => {
                gameState.currentRouletteIndex = (gameState.currentRouletteIndex + 1) % ROULETTE_VALUES.length;
                $('#roulette-value').text(ROULETTE_VALUES[gameState.currentRouletteIndex]);
            }, 80); // 輪盤速度
        }, 1500);
    }

    function stopPlayerAttackRoulette() {
        if (!gameState.rouletteInterval) return;
        
        clearInterval(gameState.rouletteInterval);
        gameState.rouletteInterval = null;
        
        let rValue = ROULETTE_VALUES[gameState.currentRouletteIndex];
        $('#roulette-container').fadeOut(500);
        
        let totalDamage = POKEMON_DB.player.attack + rValue;
        showMessage(`${POKEMON_DB.player.name} 的攻擊！`);
        
        // 演出攻擊動畫
        setTimeout(() => {
            $('#player-pokemon').addClass('anim-attack-up');
            
            setTimeout(() => {
                $('#player-pokemon').removeClass('anim-attack-up');
                $('#enemy-pokemon').addClass('anim-damage');
                
                gameState.enemyHp -= totalDamage;
                if(gameState.enemyHp < 0) gameState.enemyHp = 0;
                updateHP();
                
                showMessage(`造成了 ${totalDamage} 點傷害！ (輪盤+${rValue})`);
                
                setTimeout(() => {
                    $('#enemy-pokemon').removeClass('anim-damage');
                    checkBattleEnd('player');
                }, 1500);
            }, 300);
        }, 1000);
    }

    // --- 敵方攻擊階段 ---
    function startEnemyAttack() {
        gameState.phase = 'enemyAttack';
        gameState.timelineActive = false;
        
        showTurnAnnouncement("ENEMY TURN!");
        showMessage("敵方攻擊！瘋狂連打按鈕進行防禦！");
        gameState.defendClicks = 0;
        
        // 給玩家 2.5 秒的防禦時間
        setTimeout(() => {
            let dmg = gameState.enemy.attack + Math.floor(Math.random() * 15);
            // 每次連打減少 1 點傷害，最多減免 50%
            let reduced = Math.min(gameState.defendClicks, Math.floor(dmg / 2)); 
            let finalDmg = dmg - reduced;
            
            showMessage(`${gameState.enemy.name} 的攻擊！`);
            $('#enemy-pokemon').addClass('anim-attack-down');
            
            setTimeout(() => {
                $('#enemy-pokemon').removeClass('anim-attack-down');
                $('#player-pokemon').addClass('anim-damage');
                
                gameState.playerHp -= finalDmg;
                if(gameState.playerHp < 0) gameState.playerHp = 0;
                updateHP();
                
                if (reduced > 0) {
                    showMessage(`防禦成功！減少了 ${reduced} 點傷害，受到 ${finalDmg} 點傷害！`);
                } else {
                    showMessage(`受到了 ${finalDmg} 點傷害！`);
                }
                
                setTimeout(() => {
                    $('#player-pokemon').removeClass('anim-damage');
                    if (gameState.playerHp <= 0) {
                        showMessage("皮卡丘倒下了...");
                        setTimeout(() => showScreen('screen-title'), 3000);
                    } else {
                        checkBattleEnd('enemy'); // 如果還活著，重置時間軸繼續推展
                    }
                }, 2000);
            }, 300);
        }, 2500);
    }

    function checkBattleEnd(attacker) {
        if(gameState.enemyHp <= 0) {
            setTimeout(() => startCatchPhase(), 1500);
        } else if(gameState.playerHp > 0) {
            // 重置時間軸繼續戰鬥 (僅重置發動過攻擊的那一側)
            if (attacker === 'player') {
                gameState.playerProgress = 0;
            } else if (attacker === 'enemy') {
                gameState.enemyProgress = 0;
            }
            
            updateTimelineUI();
            gameState.phase = 'racing';
            gameState.timelineActive = true;
            showMessage("連打左右按鈕來加速！");
            requestAnimationFrame(timelineLoop);
        }
    }

    // --- 捕獲階段 ---
    let ballInterval;
    let currentBallIndex = 0;

    function startCatchPhase() {
        gameState.phase = 'catch';
        showScreen('screen-catch');
        $('#disk-result').hide();
        $('#btn-throw-ball').show();
        $('#catch-msg').text("");
        
        ballInterval = setInterval(() => {
            currentBallIndex = (currentBallIndex + 1) % BALLS.length;
            $('#current-ball').text(BALLS[currentBallIndex].name).css('color', BALLS[currentBallIndex].color);
        }, 120);
    }

    $('#btn-throw-ball').click(function() {
        if (gameState.phase !== 'catch' || !ballInterval) return;
        
        clearInterval(ballInterval);
        ballInterval = null;
        $(this).hide();
        
        let selectedBall = BALLS[currentBallIndex];
        $('#catch-msg').text(`丟出了 ${selectedBall.name}！...`).css('color', 'white');
        
        // 模擬搖晃
        setTimeout(() => { $('#catch-msg').text("搖晃中..."); }, 1000);
        setTimeout(() => { $('#catch-msg').text("搖晃中......"); }, 2000);
        setTimeout(() => { $('#catch-msg').text("搖晃中........."); }, 3000);
        
        setTimeout(() => {
            let roll = Math.random(); // 0.0 ~ 1.0
            if(roll <= selectedBall.chance) {
                // Caught!
                $('#catch-msg').text(`太棒了！捕獲了 ${gameState.enemy.name}！`).css('color', '#4CAF50');
                
                // 儲存進入收藏
                playerCollection.push({
                    name: gameState.enemy.name,
                    sprite: gameState.enemy.sprite,
                    star: gameState.enemy.star || "star4",
                    time: new Date().toISOString()
                });
                localStorage.setItem('gaole_collection', JSON.stringify(playerCollection));
                
                showDisk();
            } else {
                // Failed
                $('#catch-msg').text(`啊！${gameState.enemy.name} 逃跑了！`).css('color', '#F44336');
                setTimeout(() => showScreen('screen-title'), 4000);
            }
        }, 4000);
    });

    function showDisk() {
        $('#disk-result').fadeIn(1000);
        let disk = $('#caught-disk');
        
        disk.removeClass('star4 star5');
        if(gameState.enemy.star) {
            disk.addClass(gameState.enemy.star);
        }
        
        $('#disk-sprite').text(gameState.enemy.sprite);
        $('#disk-name').text(gameState.enemy.name + " ★★★★★".substring(0, parseInt(gameState.enemy.star.replace('star',''))));
    }

    // --- 收藏清單邏輯 ---
    $('#btn-view-collection').click(function() {
        renderCollection();
        showScreen('screen-collection');
    });

    $('#btn-close-collection').click(function() {
        showScreen('screen-title');
    });
    
    $('#btn-clear-collection').click(function() {
        if(confirm("確定要刪除所有收集到的卡匣嗎？這無法復原喔！")) {
            playerCollection = [];
            localStorage.setItem('gaole_collection', JSON.stringify(playerCollection));
            renderCollection();
        }
    });

    function renderCollection() {
        let grid = $('#collection-grid');
        grid.empty();
        
        if (playerCollection.length === 0) {
            grid.append('<div style="grid-column: span 3; color: #ccc; margin-top: 50px; font-size:1.5em; text-align:center;">目前還沒有任何收藏喔！快去挑戰對手吧！</div>');
            return;
        }

        // 照星數排序（高到低），同星數則按時間排序
        playerCollection.sort((a,b) => b.star.localeCompare(a.star) || new Date(b.time) - new Date(a.time));

        playerCollection.forEach(disk => {
            let starStr = disk.star === 'star5' ? '★★★★★' : '★★★★';
            let html = `
                <div class="mini-disk ${disk.star}">
                    <div class="sprite">${disk.sprite}</div>
                    <div class="name">${disk.name}</div>
                    <div style="font-size:0.8em; margin-top:5px; color:#c00; font-weight:bold; letter-spacing:2px;">${starStr}</div>
                </div>
            `;
            grid.append(html);
        });
    }

    $('#btn-restart').click(function() {
        showScreen('screen-title');
    });
});
