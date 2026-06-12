// 遊戲系統常數與字典
const KANJI_Z = 'Ｚ';
const SCHOOLS = ['魔', '亀', '神', '界', '必', '惑'];
const STARS = ['1', '2', '3', '4', '5', '6', '7', KANJI_Z];
const DEFS = ['一', '二', '三', '四', '五', '六', '七', KANJI_Z];

// 星數向攻擊力的對應轉換
const STAR_VALUES = {'1':1, '2':2, '3':3, '4':4, '5':5, '6':6, '7':7, 'Ｚ':8};
const DEF_VALUES = {'一':1, '二':2, '三':3, '四':4, '五':5, '六':6, '七':7, 'Ｚ':8};

// 遊戲狀態機
let state = {
    playerHp: 999,
    enemyHp: 530000,
    turn: 'player', // 'player', 'enemy', 'acting', 'gameover'
    isSuperSaiyan: false
};

// ====== 新增：地圖系統 ======
let gameMode = 'map'; // 'map', 'battle', 'ending'
let playerPos = {x: 0, y: 3};
let enemyPos = {x: 11, y: 3};

// 渲染地圖
function renderMap() {
    const grid = document.getElementById('map-grid');
    grid.innerHTML = '';
    
    for (let y = 0; y < 6; y++) {
        for (let x = 0; x < 12; x++) {
            let cell = document.createElement('div');
            cell.className = 'map-cell';
            if (x === playerPos.x && y === playerPos.y) cell.innerHTML = '<div class="map-player">悟</div>';
            else if (x === enemyPos.x && y === enemyPos.y) cell.innerHTML = '<div class="map-enemy">惡</div>';
            grid.appendChild(cell);
        }
    }
}

// 觸發戰鬥
function startBattle() {
    gameMode = 'battle';
    document.getElementById('map-view').classList.replace('active-view', 'hidden-view');
    document.getElementById('battle-view').classList.replace('hidden-view', 'active-view');
    
    updateUI();
    typeMessage('フリーザ が あらわれた！<br>(弗力札 出現了！)', () => {
        state.turn = 'player';
        toggleHand(true);
    });
}

// 大地圖自動尋路移動
function movePlayer(steps, callback) {
    let currentSteps = 0;
    let interval = setInterval(() => {
        if(currentSteps >= steps) {
            clearInterval(interval);
            callback();
            return;
        }
        
        // 尋路先走 X 再走 Y
        if (playerPos.x < enemyPos.x) playerPos.x++;
        else if (playerPos.x > enemyPos.x) playerPos.x--;
        else if (playerPos.y < enemyPos.y) playerPos.y++;
        else if (playerPos.y > enemyPos.y) playerPos.y--;
        
        renderMap();
        currentSteps++;
        
        if (playerPos.x === enemyPos.x && playerPos.y === enemyPos.y) {
            clearInterval(interval);
            setTimeout(startBattle, 800);
            return;
        }
    }, 400);
}

// 超級賽亞人覺醒事件
function transformSSJ(callback) {
    state.isSuperSaiyan = true;
    state.playerHp = 999; // 覺醒順便大補血
    
    // 將卡片與事件鎖定，進入台詞演出
    state.turn = 'acting';
    toggleHand(false);
    
    typeMessage('「你居然...把克林..........」<br>悟空 覺醒成了超級賽亞人！！', () => {
        let pSprite = document.getElementById('player-sprite');
        pSprite.innerHTML = "超賽<br>悟空";
        pSprite.classList.add('ssj');
        
        let pName = document.querySelector('.player-status .char-name');
        pName.innerHTML = "超級賽亞人 悟空";
        pName.style.color = "yellow";
        
        updateUI();
        setTimeout(callback, 800);
    });
}

// 觸發結局畫面
function showEnding() {
    gameMode = 'ending';
    state.turn = 'gameover'; // 鎖定狀態
    
    document.querySelectorAll('#screen-top > div').forEach(div => {
        div.classList.remove('active-view');
        div.classList.add('hidden-view');
    });
    
    let endView = document.getElementById('ending-view');
    endView.classList.remove('hidden-view');
    endView.classList.add('active-view');
    
    document.getElementById('message-text').innerHTML = '遊戲通關！感謝您的遊玩！';
    toggleHand(false);
}

// 統一重置遊戲機制
window.resetGame = function() { // 掛載到 window 供 html 的 onclick 呼叫
    state.playerHp = 999;
    state.enemyHp = 530000;
    state.isSuperSaiyan = false;
    
    let pSprite = document.getElementById('player-sprite');
    pSprite.innerHTML = "悟<br>空";
    pSprite.classList.remove('ssj');
    let pName = document.querySelector('.player-status .char-name');
    pName.innerHTML = "悟 空";
    pName.style.color = "var(--nes-orange)";
    
    playerPos = {x: 0, y: 3};
    gameMode = 'map';
    state.turn = 'player';
    hand = generateDeck(5);
    
    document.querySelectorAll('#screen-top > div').forEach(div => {
        div.classList.remove('active-view');
        div.classList.add('hidden-view');
    });
    
    let mapView = document.getElementById('map-view');
    mapView.classList.remove('hidden-view');
    mapView.classList.add('active-view');
    
    document.getElementById('message-text').innerHTML = '再次出發！使用上方卡片來移動。';
    
    renderHand();
    renderMap();
    updateUI();
    toggleHand(true);
}

// 產生隨機手牌陣列
function generateDeck(count) {
    let deck = [];
    for(let i=0; i<count; i++) {
        deck.push({
            star: STARS[Math.floor(Math.random() * STARS.length)],
            school: SCHOOLS[Math.floor(Math.random() * SCHOOLS.length)],
            def: DEFS[Math.floor(Math.random() * DEFS.length)]
        });
    }
    return deck;
}

let hand = generateDeck(5);

// 渲染下方 5 張卡牌
function renderHand() {
    const container = document.getElementById('hand-window');
    container.innerHTML = '';
    
    hand.forEach((c, index) => {
        let cardDiv = document.createElement('div');
        cardDiv.className = 'db-card';
        cardDiv.innerHTML = `
            <div class="card-top">${c.star}</div>
            <div class="card-mid">${c.school}</div>
            <div class="card-bot">${c.def}</div>
        `;
        // 綁定點擊事件
        cardDiv.onclick = () => playCard(index);
        container.appendChild(cardDiv);
    });
}

// 懷舊打字機特效 (Typewriter)
function typeMessage(msg, callback) {
    const el = document.getElementById('message-text');
    el.innerHTML = '';
    let i = 0;
    
    // 鎖定操作
    state.turn = 'acting'; 
    toggleHand(false);
    
    // 每 50ms 印出一個字
    let interval = setInterval(() => {
        el.innerHTML += msg.charAt(i);
        i++;
        if (i >= msg.length) {
            clearInterval(interval);
            setTimeout(callback, 800); // 播報完畢後等待一下再執行下個動作
        }
    }, 50);
}

// 啟用或禁用手牌點擊
function toggleHand(enabled) {
    document.querySelectorAll('.db-card').forEach(c => {
         if(enabled) c.classList.remove('disabled');
         else c.classList.add('disabled');
    });
}

// 更新畫面上的血量數值
function updateUI() {
    document.getElementById('player-hp').innerText = state.playerHp;
    // 重現原作中打不倒的弗力札血量永遠顯示問號的絕望感，直到低於一定程度
    document.getElementById('enemy-hp').innerText = state.enemyHp <= 0 ? '0' : '???';
}

// ============== 戰鬥核心邏輯 ============== //

// 玩家打出卡片
function playCard(index) {
    // 戰敗重啟機制
    if (state.turn === 'gameover') {
         resetGame();
         return;
    }

    if (state.turn !== 'player') return;
    
    let card = hand[index];
    
    // 如果在地圖模式，卡牌作為步數
    if (gameMode === 'map') {
        state.turn = 'acting';
        toggleHand(false);
        let steps = STAR_VALUES[card.star];
        typeMessage(`前往接觸敵人！<br>移動 ${steps} 步...`, () => {
            movePlayer(steps, () => {
                hand[index] = generateDeck(1)[0];
                renderHand();
                state.turn = 'player';
                toggleHand(true);
                document.getElementById('message-text').innerHTML = '繼續移動...';
            });
        });
        return;
    }

    // 1. 玩家防禦與戰鬥攻擊階段
    
    // 1. 玩家攻擊階段
    typeMessage(`悟 空 の 攻擊！<br>`, () => {
        
        // 播放撞擊動畫
        const pSprite = document.getElementById('player-sprite');
        const eSprite = document.getElementById('enemy-sprite');
        
        pSprite.classList.add('anim-attack');
        
        setTimeout(() => {
            pSprite.classList.remove('anim-attack');
            eSprite.classList.add('anim-hurt');
            
            // 傷害公式（單純模擬）
            let pwr = STAR_VALUES[card.star];
            let rawDamage = Math.floor((pwr * 1500) + Math.random() * 500);
            
            // 必殺技流派加成
            if (card.school === "必") rawDamage *= 3;
            if (card.school === "亀") rawDamage *= 1.5;

            // 如果打出 Z 星可以造成極大傷害
            if (card.star === KANJI_Z) rawDamage += 10000;
            
            // 超級賽亞人傷害加成
            if (state.isSuperSaiyan) rawDamage *= 15;

            typeMessage(`悟 空 の 攻擊！<br>弗力札 受到了 ${rawDamage} 點傷害！`, () => {
                state.enemyHp -= rawDamage;
                updateUI();
                eSprite.classList.remove('anim-hurt');
                
                // 判定是否勝利
                if (state.enemyHp <= 0) {
                    typeMessage('打倒 弗力札 了！！<br>這宇宙的和平恢復了！', () => {
                        showEnding();
                    });
                    return;
                }
                
                // 抽出一張新卡替換剛才打出的卡
                hand[index] = generateDeck(1)[0];
                renderHand();
                toggleHand(false); // 敵方回合鎖定手牌
                
                // 2. 輪到敵方攻擊
                enemyTurn(card.def);
            });
        }, 300); // 動畫時間
    });
}

// 敵方隨機反擊
function enemyTurn(playerDefStr) {
    typeMessage('弗力札 の 攻擊！<br>', () => {
        
        const pSprite = document.getElementById('player-sprite');
        const eSprite = document.getElementById('enemy-sprite');
        
        eSprite.classList.add('anim-enemy-attack');
        
        setTimeout(() => {
            eSprite.classList.remove('anim-enemy-attack');
            pSprite.classList.add('anim-hurt');
            
            // 敵方基礎攻擊下調平衡 (原3000 -> 800)
            let enemyRawDamage = 800 + Math.random() * 800;
            
            // 我方防禦系統 (打出的卡片下方的防禦漢字)
            let defVal = DEF_VALUES[playerDefStr];
            let finalDamage = Math.floor(enemyRawDamage / defVal);

            // 超級賽亞人防禦加成 (減傷至 1/10)
            if (state.isSuperSaiyan) {
                finalDamage = Math.floor(finalDamage / 10);
                if (finalDamage < 1) finalDamage = 1;
            }

            // 弗力札的嘲諷
            let taunt = defVal < 5 && !state.isSuperSaiyan ? '「戰鬥力只有這樣嗎？」<br>' : '';
            
            typeMessage(`${taunt}弗力札 の 攻擊！<br>悟空 受到了 ${finalDamage} 點傷害！`, () => {
                
                state.playerHp -= finalDamage;
                if(state.playerHp < 0) state.playerHp = 0;
                
                updateUI();
                pSprite.classList.remove('anim-hurt');
                
                // 判定是否戰敗
                if(state.playerHp <= 0) {
                    typeMessage('悟空 倒下了...<br>宇宙滅亡了...<br><span style="color:yellow">(點擊任意卡牌重新開始)</span>', () => {
                        state.turn = 'gameover';
                        toggleHand(true);
                    });
                    return;
                }
                
                // 檢查是否滿足超級賽亞人覺醒條件 (殘血未變身)
                if (state.playerHp <= 300 && state.playerHp > 0 && !state.isSuperSaiyan && gameMode === 'battle') {
                    transformSSJ(() => {
                        state.turn = 'player';
                        renderHand(); 
                        toggleHand(true);
                        document.getElementById('message-text').innerHTML = '卡片選擇... (Select a card)';
                    });
                    return; // 提早中斷，交由覺醒函式來收尾回合
                }
                
                // 3. 回合結束，回到玩家
                state.turn = 'player';
                renderHand(); // 重新綁定事件
                toggleHand(true);
                document.getElementById('message-text').innerHTML = '卡片選擇... (Select a card)';
            });
        }, 300);
    });
}

// ============== 遊戲初始化 ============== //
renderHand();
renderMap();
updateUI();
document.getElementById('message-text').innerHTML = '使用上方卡片的[星數]來決定移動步數，<br>前往尋找弗力札吧！';
