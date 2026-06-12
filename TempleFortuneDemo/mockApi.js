// 區域假資料
const MOCK_REGIONS = [
    { id: 'tw', name: '台灣 (Taiwan)' },
    { id: 'jp', name: '日本 (Japan)' }
];

// 廟宇假資料
const MOCK_TEMPLES = {
    'tw': [
        { id: 'tw-1', name: '艋舺龍山寺 (Lungshan Temple)' },
        { id: 'tw-2', name: '大甲鎮瀾宮 (Dajia Jenn Lann Temple)' },
        { id: 'tw-3', name: '台北行天宮 (Xingtian Temple)' }
    ],
    'jp': [
        { id: 'jp-1', name: '淺草寺 (Senso-ji)' },
        { id: 'jp-2', name: '清水寺 (Kiyomizu-dera)' },
        { id: 'jp-3', name: '伏見稻荷大社 (Fushimi Inari Taisha)' }
    ]
};

// 籤詩與改運假資料 (包含多國語言)
const MOCK_FORTUNES = {
    '1': {
        type: '大吉',
        poem: '福如東海壽如山\n萬事亨通喜破顏\n求名求利皆如意\n病癒災消保平安',
        explanations: {
            'zh': '這是一支非常幸運的籤！您所祈求的事物，無論是事業、愛情還是健康，都將順利達成。猶如初昇的旭日，充滿無限希望與活力。',
            'en': 'This is an extremely lucky fortune! Everything you are praying for, be it career, love, or health, will proceed smoothly and successfully. It is full of infinite hope and vitality like the rising sun.',
            'ja': '非常に幸運なおみくじです！仕事、恋愛、健康など、あなたが願っていることはすべてスムーズに進み、成功するでしょう。昇る朝日のような活力と希望に満ちています。'
        },
        remedy: {
            'zh': '【行動建議】雖然運勢極佳，但請保持謙虛，多做善事以延續好運。\n【幸運方位】東方\n【幸運色彩】紅色、金色',
            'en': '[Advice] Although your luck is excellent, please remain humble and do good deeds to prolong it.\n[Lucky Direction] East\n[Lucky Colors] Red, Gold',
            'ja': '【アドバイス】運勢は絶好調ですが、謙虚さを保ち、善行を積むことで幸運を長続きさせましょう。\n【ラッキー方位】東\n【ラッキーカラー】赤、金'
        }
    },
    '6': {
        type: '中吉',
        poem: '隨波逐流莫強求\n安分守己免擔憂\n靜待時機春風至\n枯木逢春再發抽',
        explanations: {
            'zh': '目前的狀況平穩，不宜強出頭或是做太大的改變。保持現在的步調，耐心等待適合的時機到來，情況自然會有轉機並迎來好結果。',
            'en': 'Your current situation is stable. It is not advisable to force things or make drastic changes. Wait patiently for the right opportunity, and things will blossom beautifully in time.',
            'ja': '現在の状況は安定しています。無理に物事を進めたり、大きな変化を起こしたりするのはお勧めしません。適切な機会を辛抱強く待てば、状況は自然と好転します。'
        },
        remedy: {
            'zh': '【行動建議】建議在家中或辦公桌上擺放一盆綠色植物，有助於平穩心情。\n【幸運方位】東南方\n【幸運色彩】大地色、綠色',
            'en': '[Advice] It is recommended to place a green potted plant at home or on your desk to calm your mind.\n[Lucky Direction] Southeast\n[Lucky Colors] Earth tones, Green',
            'ja': '【アドバイス】家やオフィスに観葉植物を置き、心を落ち着かせることをお勧めします。\n【ラッキー方位】南東\n【ラッキーカラー】アースカラー、緑'
        }
    },
    '44': {
        type: '下下',
        poem: '烏雲遮月暗無光\n前路茫茫費思量\n急流勇退保安全\n莫惹是非惹災殃',
        explanations: {
            'zh': '目前運勢呈現低迷狀態，前途充滿不確定性。切勿輕舉妄動，遇到衝突或爭議應及早退讓，凡事以保守與自身平安為最高原則。',
            'en': 'Your luck is currently poor, and the future feels uncertain. Do not act rashly. If you encounter conflicts or disputes, concede promptly. Prioritize conservatism and personal safety.',
            'ja': '現在運勢が低迷しており、先行きも不透明です。軽率な行動は避けてください。トラブルや対立に巻き込まれた場合は、早めに引き下がることで安全を確保してください。'
        },
        remedy: {
            'zh': '【行動建議】近期請盡量避免前往陰暗或磁場混亂的地方。建議到廟宇參拜點燈祈福，佩戴白水晶或玉石。\n【幸運方位】西方\n【幸運色彩】白色、淺藍色',
            'en': '[Advice] Try to avoid dark or negative areas. Visit a temple to light a candle and pray, or wear white crystal/jade.\n[Lucky Direction] West\n[Lucky Colors] White, Light Blue',
            'ja': '【アドバイス】最近は暗い場所や気の悪い場所には行かないようにしてください。お寺や神社でお参りをしてお札を受けることや、白い水晶を身につけることをお勧めします。\n【ラッキー方位】西\n【ラッキーカラー】白、水色'
        }
    }
};

// 模擬網路延遲 Helper
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const MockAPI = {
    // 取得所有區域
    getRegions: async () => {
        await delay(500);
        return MOCK_REGIONS;
    },
    // 根據區域名稱取得該區廟宇清單
    getTemples: async (regionId) => {
        await delay(500);
        return MOCK_TEMPLES[regionId] || [];
    },
    // 執行抽籤動作 (模擬後端隨機分配抽籤結果)
    drawFortune: async (templeId) => {
        // 模擬伺服器處理或搖籤的時間
        await delay(2000); 
        const fortunes = Object.keys(MOCK_FORTUNES);
        const randomLot = fortunes[Math.floor(Math.random() * fortunes.length)];
        return { lotNumber: randomLot };
    },
    // 根據籤號取得籤詩詳細資料 (包含多國語言)
    getFortuneDetail: async (lotNumber) => {
        await delay(600);
        return MOCK_FORTUNES[lotNumber] || null;
    }
};
