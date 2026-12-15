// イラスト（すべてSVGをコードで生成）。
// 彼は「見た目（顔・髪・体型）」「職業（服・小物）」「性格（表情・まわりのエフェクト）」を重ねて作る。
(function () {
  "use strict";

  const SKIN = "#ffd9b8";
  const SKIN_SHADE = "#f2b994";
  const INK = "#2b1d16";
  let uid = 0;

  // ---------- 小さな部品 ----------
  function heart(x, y, s, fill) {
    return `<path d="M${x},${y + s * 0.3} C${x},${y - s * 0.3} ${x - s},${y - s * 0.3} ${x - s},${y + s * 0.2} C${x - s},${y + s * 0.6} ${x},${y + s * 0.9} ${x},${y + s * 1.1} C${x},${y + s * 0.9} ${x + s},${y + s * 0.6} ${x + s},${y + s * 0.2} C${x + s},${y - s * 0.3} ${x},${y - s * 0.3} ${x},${y + s * 0.3}Z" fill="${fill}"/>`;
  }
  function sparkle(x, y, s, fill) {
    return `<path d="M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s}Z" fill="${fill}"/>`;
  }
  function torsoPath(w) {
    return `M${100 - w},300 L${100 - w},178 Q${100 - w},146 ${125 - w},142 L${75 + w},142 Q${100 + w},146 ${100 + w},178 L${100 + w},300 Z`;
  }

  // ---------- 見た目 ----------
  const LOOKS = {
    glasses: { w: 58, hair: "#4a2f1f",
      front: "M56,92 C52,48 86,36 108,40 C138,44 150,66 144,92 C140,74 128,62 112,60 C100,70 80,72 62,70 C58,78 57,85 56,92Z" },
    shio: { w: 56, hair: "#1f1f24",
      front: "M57,90 C54,50 80,40 100,40 C122,40 148,50 143,90 C138,72 132,66 126,64 L120,72 L112,63 L102,73 L94,63 L84,72 L76,63 C66,68 60,78 57,90Z" },
    chubby: { w: 72, hair: "#6b4226", headRx: 48,
      front: "M50,94 C46,46 80,38 100,38 C122,38 154,46 150,94 C150,78 146,70 140,68 L60,68 C54,70 50,78 50,94Z" },
    gorilla: { w: 78, hair: "#2a2a2a", neck: 30,
      front: "M60,80 C60,48 80,44 100,44 C120,44 140,48 140,80 C134,62 120,57 100,57 C80,57 66,62 60,80Z" },
    yankee: { w: 58, hair: "#f5c518",
      front: "M58,90 C54,60 66,46 84,42 C68,30 76,12 112,12 C152,14 164,30 150,44 C146,50 144,56 144,90 C140,70 134,60 120,58 C100,60 82,62 64,66 C60,74 58,82 58,90Z",
      extra: `<path d="M86,40 C96,24 124,20 146,30" stroke="#d9a400" stroke-width="3" fill="none"/>` },
    prince: { w: 58, hair: "#ffd75e",
      front: "M56,92 C46,70 58,44 80,40 C90,30 112,30 122,40 C146,44 156,70 144,92 C140,80 136,72 128,70 C124,78 116,78 112,70 C106,78 96,78 92,70 C86,78 76,78 72,70 C64,74 58,82 56,92Z",
      extra: sparkle(150, 40, 9, "#fff6a8") + sparkle(46, 120, 6, "#fff6a8") },
    ojisama: { w: 60, hair: "#a3a3a8",
      front: "M57,88 C54,52 78,40 102,40 C128,40 148,54 143,88 C140,70 132,60 118,56 C100,52 78,56 64,66 C60,72 58,80 57,88Z",
      face: `<path d="M68,108 C70,132 88,136 100,136 C112,136 130,132 132,108 C126,124 112,128 100,128 C88,128 74,124 68,108Z" fill="#8a8a8f"/><path d="M90,118 Q100,113 110,118" stroke="#8a8a8f" stroke-width="4" fill="none" stroke-linecap="round"/>` },
    elf: { w: 54, hair: "#e9e6ff", skin: "#fbf1ff", elfEars: true,
      back: "M54,90 C44,50 70,34 100,34 C130,34 156,50 146,90 L154,206 C142,216 132,206 128,186 L72,186 C68,206 58,216 46,206 Z",
      front: "M58,90 C56,56 78,40 100,40 C124,40 146,56 142,90 C134,70 118,58 106,56 C108,66 100,74 90,76 C80,70 70,74 58,90Z",
      extra: sparkle(156, 36, 8, "#c9b8ff") + sparkle(42, 60, 6, "#c9b8ff") + sparkle(160, 130, 5, "#c9b8ff") },
    bouzu: { w: 56, hair: "#4a4a50",
      front: "M58,88 C56,52 78,44 100,44 C122,44 144,52 142,88 C138,70 124,62 100,62 C76,62 62,70 58,88Z" },
    mash: { w: 56, hair: "#7a5230",
      front: "M54,96 C48,48 78,36 100,36 C122,36 152,48 146,96 C146,86 142,80 134,80 L66,80 C58,80 54,86 54,96Z" },
    shichisan: { w: 58, hair: "#1a1a1a",
      front: "M56,92 C52,50 80,40 104,40 C130,40 150,54 144,92 C142,76 138,68 132,64 C112,64 90,60 76,52 C66,62 58,74 56,92Z",
      extra: `<path d="M98,44 Q118,46 136,58" stroke="#5a5a5a" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    idol: { w: 56, hair: "#b9a2e0",
      front: "M56,96 C50,52 76,38 100,38 C124,38 150,52 144,96 C140,80 130,72 112,68 L100,54 L88,68 C70,72 60,80 56,96Z",
      extra: `<circle cx="58" cy="110" r="3.5" fill="#e0e0e0"/>` + sparkle(150, 46, 7, "#e9dcff") + sparkle(44, 70, 5, "#e9dcff") },
    longhair: { w: 58, hair: "#5a3a22",
      back: "M56,90 C48,46 76,34 100,34 C124,34 152,46 144,90 L150,168 C140,176 132,170 130,160 L70,160 C68,170 60,176 50,168 Z",
      front: "M58,90 C56,56 78,40 100,40 C122,40 144,56 142,90 C138,70 124,56 102,50 C98,56 84,66 62,72 C60,78 58,84 58,90Z" },
    surfer: { w: 60, hair: "#e8c27a", skin: "#c98a5a", shade: "#a96f45",
      front: "M56,90 C50,54 72,38 100,38 C130,38 152,52 144,90 C140,74 134,64 126,62 L120,70 L114,60 L104,68 L96,58 L86,68 L78,58 C66,64 60,76 56,90Z",
      extra: `<path d="M84,48 Q100,40 118,46" stroke="#fff3c4" stroke-width="3" fill="none" stroke-linecap="round"/>` },
    model: { w: 52, hair: "#d9dde6",
      front: "M56,94 C50,50 80,36 104,36 C132,36 150,54 144,90 C136,66 116,56 92,58 C80,64 66,76 56,94Z",
      extra: sparkle(152, 50, 8, "#fff") + sparkle(46, 116, 5, "#fff") },
    kokuho: { w: 56, hair: "#141414",
      aura: (() => { let a = ""; for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2, t2 = t + 0.14; a += `<path d="M100,90 L${100 + Math.cos(t) * 140},${90 + Math.sin(t) * 140} L${100 + Math.cos(t2) * 140},${90 + Math.sin(t2) * 140}Z" fill="#ffe680" opacity=".55"/>`; } return a + `<circle cx="100" cy="90" r="70" fill="#fff6c4" opacity=".7"/>`; })(),
      front: "M56,92 C50,52 78,38 100,38 C126,38 150,52 144,92 C140,76 130,66 116,64 C108,72 92,74 80,70 C68,74 60,82 56,92Z",
      extra: sparkle(156, 40, 9, "#ffd54a") + sparkle(40, 56, 7, "#ffd54a") + sparkle(164, 120, 5, "#ffd54a") },
  };

  // スーツ（上着の色・ネクタイの色。tie=null ならノーネクタイ）
  function suit(t, coat, tie, shirt) {
    return `<path d="${t}" fill="${coat}"/>
      <path d="M84,142 L100,196 L116,142Z" fill="${shirt || "#fff"}"/>
      ${tie ? `<path d="M96,150 L104,150 L107,186 L100,196 L93,186Z" fill="${tie}"/>` : `<path d="M90,142 L100,156 L110,142Z" fill="${SKIN_SHADE}"/>`}
      <path d="M84,142 L96,200 M116,142 L104,200" stroke="rgba(0,0,0,.35)" stroke-width="3"/>`;
  }
  // 白衣（勤務医・開業医）
  function labCoat(t, w, inner) {
    return `<path d="${t}" fill="${inner}"/>
      <path d="M${100 - w},300 L${100 - w},178 Q${100 - w},146 ${125 - w},142 L88,142 L96,300Z" fill="#fafafa"/>
      <path d="M${100 + w},300 L${100 + w},178 Q${100 + w},146 ${75 + w},142 L112,142 L104,300Z" fill="#fafafa"/>
      <path d="M82,146 Q80,196 100,204 Q120,196 118,146" stroke="#555" stroke-width="3" fill="none"/>
      <circle cx="100" cy="206" r="7" fill="#999" stroke="#555" stroke-width="2"/>`;
  }
  // 野球のユニフォーム
  function uniform(t, w, base, line, num) {
    let stripes = "";
    for (let x = 100 - w + 10; x < 100 + w; x += 14) stripes += `<path d="M${x},150 L${x},300" stroke="${line}" stroke-width="1.5" opacity=".5"/>`;
    return `<path d="${t}" fill="${base}"/>${stripes}
      <path d="M86,142 L100,164 L114,142" stroke="${line}" stroke-width="4" fill="none"/>
      <path d="M100,164 L100,300" stroke="${line}" stroke-width="2"/>
      <text x="${100 + w * 0.5}" y="200" font-size="22" text-anchor="middle" fill="${line}" font-weight="900">${num}</text>`;
  }

  // ---------- 職業 ----------
  function outfit(jobKey, w, skin, gid) {
    const t = torsoPath(w);
    const neckline = `<path d="M86,142 Q100,160 114,142Z" fill="${skin}"/>`;
    switch (jobKey) {
      case "salaryman":
        return `<path d="${t}" fill="#2c3e66"/>
          <path d="M84,142 L100,196 L116,142Z" fill="#fff"/>
          <path d="M96,150 L104,150 L107,186 L100,196 L93,186Z" fill="#e53950"/>
          <path d="M84,142 L96,200 M116,142 L104,200" stroke="#1d2a47" stroke-width="3"/>`;
      case "neet":
        return `<path d="${t}" fill="#8d8d94"/>
          <path d="M74,148 Q100,176 126,148 Q124,136 100,138 Q76,136 74,148Z" fill="#74747b"/>
          <path d="M94,160 L92,186 M106,160 L108,186" stroke="#eee" stroke-width="2.5"/>
          <circle cx="${100 + w * 0.45}" cy="210" r="7" fill="#7a6a4f" opacity=".6"/>`;
      case "ramen":
        return `<path d="${t}" fill="#26262b"/>${neckline}
          <text x="100" y="212" font-size="30" text-anchor="middle" fill="#fff" font-weight="900">麺</text>`;
      case "doctor":
        return `<path d="${t}" fill="#4fb3c8"/>
          <path d="M88,142 L100,166 L112,142Z" fill="${skin}"/>
          <path d="M${100 - w},300 L${100 - w},178 Q${100 - w},146 ${125 - w},142 L88,142 L96,300Z" fill="#fafafa"/>
          <path d="M${100 + w},300 L${100 + w},178 Q${100 + w},146 ${75 + w},142 L112,142 L104,300Z" fill="#fafafa"/>
          <path d="M82,146 Q80,196 100,204 Q120,196 118,146" stroke="#555" stroke-width="3" fill="none"/>
          <circle cx="100" cy="206" r="7" fill="#999" stroke="#555" stroke-width="2"/>`;
      case "youtuber":
        return `<path d="${t}" fill="#e53935"/>
          <path d="M72,150 Q100,180 128,150 Q126,136 100,138 Q74,136 72,150Z" fill="#c62828"/>
          <path d="M92,162 L90,192 M108,162 L110,192" stroke="#fff" stroke-width="2.5"/>`;
      case "fireman":
        return `<path d="${t}" fill="#c9a15a"/>
          <path d="M80,142 L100,170 L120,142Z" fill="#3a3a3a"/>
          <rect x="${100 - w}" y="224" width="${w * 2}" height="9" fill="#f3ff4a"/>
          <rect x="${100 - w}" y="256" width="${w * 2}" height="9" fill="#f3ff4a"/>
          <line x1="100" y1="170" x2="100" y2="300" stroke="#8c6d33" stroke-width="3"/>`;
      case "oilking":
        return `<path d="${t}" fill="url(#${gid})"/>
          <path d="M86,142 L100,190 L114,142Z" fill="#fff"/>
          <path d="M82,146 Q100,196 118,146" stroke="#fff3a0" stroke-width="5" fill="none"/>
          <circle cx="100" cy="182" r="6" fill="#ff3d6e" stroke="#fff3a0" stroke-width="2"/>
          ${sparkle(100 - w * 0.6, 200, 6, "#fff")}${sparkle(100 + w * 0.6, 230, 5, "#fff")}`;
      case "astronaut":
        return `<path d="${t}" fill="#f1f3f7"/>
          <path d="M70,146 Q100,164 130,146 L130,156 Q100,174 70,156Z" fill="#c8ccd6"/>
          <rect x="82" y="192" width="36" height="26" rx="4" fill="#dfe3ea" stroke="#aab" stroke-width="2"/>
          <circle cx="92" cy="205" r="4" fill="#e53935"/><circle cx="108" cy="205" r="4" fill="#2979ff"/>
          <rect x="${100 - w + 6}" y="170" width="16" height="10" fill="#2979ff"/>`;
      case "ceo": // 黒タートルネック
        return `<path d="${t}" fill="#1c1c22"/>
          <path d="M82,132 Q100,138 118,132 L120,152 Q100,160 80,152Z" fill="#2a2a32"/>
          <path d="M82,140 Q100,146 118,140 M82,146 Q100,152 118,146" stroke="#141418" stroke-width="2" fill="none"/>
          <path d="M${100 - w + 8},190 Q${100 - w + 14},250 ${100 - w + 10},300" stroke="#2c2c35" stroke-width="3" fill="none"/>
          <path d="M${100 + w - 8},190 Q${100 + w - 14},250 ${100 + w - 10},300" stroke="#2c2c35" stroke-width="3" fill="none"/>`;
      case "kenshui": // スクラブ
        return `<path d="${t}" fill="#3fb6a8"/>
          <path d="M86,142 L100,170 L114,142Z" fill="${skin}"/>
          <rect x="${100 + w * 0.3}" y="188" width="18" height="14" rx="2" fill="#35a093"/>
          <path d="M${100 + w * 0.3 + 4},186 L${100 + w * 0.3 + 4},196" stroke="#333" stroke-width="2"/>
          <path d="M82,146 Q78,190 94,200" stroke="#555" stroke-width="3" fill="none"/>`;
      case "hoikushi": // エプロン
        return `<path d="${t}" fill="#ffd54f"/>${neckline}
          <path d="M${100 - w + 10},188 L${100 + w - 10},188 L${100 + w - 4},300 L${100 - w + 4},300Z" fill="#ff8fb3"/>
          <path d="M82,144 L86,190 M118,144 L114,190" stroke="#ff8fb3" stroke-width="7"/>
          <rect x="84" y="214" width="32" height="24" rx="5" fill="#ff6f9f"/>
          <circle cx="100" cy="224" r="5" fill="#fff59d"/><path d="M100,229 L100,236" stroke="#66bb6a" stroke-width="2"/>`;
      case "bandman":
        return `<path d="${t}" fill="#222"/>${neckline}
          <path d="M${100 - w + 6},150 L${100 - w + 6},300 M${100 + w - 6},150 L${100 + w - 6},300" stroke="#555" stroke-width="2" stroke-dasharray="3 3"/>
          <text x="100" y="186" font-size="16" text-anchor="middle" fill="#fff" font-weight="900">ROCK</text>`;
      case "komuin": // ワイシャツと名札
        return `<path d="${t}" fill="#f4f6f8"/>
          <path d="M86,142 L100,158 L114,142" stroke="#cfd6dd" stroke-width="3" fill="none"/>
          <path d="M96,152 L104,152 L106,184 L100,192 L94,184Z" fill="#3949ab"/>
          <rect x="${100 - w}" y="250" width="22" height="50" fill="#37474f"/><rect x="${100 + w - 22}" y="250" width="22" height="50" fill="#37474f"/>
          <path d="M88,146 L82,196 M112,146 L118,196" stroke="#1e88e5" stroke-width="2"/>
          <rect x="72" y="194" width="20" height="26" rx="2" fill="#fff" stroke="#1e88e5" stroke-width="2"/><rect x="72" y="194" width="20" height="7" fill="#1e88e5"/>`;
      case "geinin": // ラメのジャケットと蝶ネクタイ
        return `<path d="${t}" fill="#e53935"/>
          <path d="M84,142 L100,196 L116,142Z" fill="#fff"/>
          <path d="M88,150 L100,156 L112,150 L112,162 L100,156 L88,162Z" fill="#111"/>
          ${sparkle(100 - w * 0.55, 210, 5, "#ffeb3b")}${sparkle(100 + w * 0.6, 240, 6, "#ffeb3b")}${sparkle(100 - w * 0.3, 270, 4, "#fff")}${sparkle(100 + w * 0.3, 185, 4, "#fff")}`;
      case "delivery": // ポロシャツの制服
        return `<path d="${t}" fill="#2f6fd6"/>
          <path d="M84,142 L100,160 L116,142 L112,152 L100,168 L88,152Z" fill="#fff"/>
          <path d="M${100 - w},210 L${100 + w},210" stroke="#ffeb3b" stroke-width="6"/>`;
      case "shosha":
        return suit(t, "#3b4250", "#1e88e5", "#eaf2ff");
      case "pilot":
        return `${suit(t, "#1b2a4a", "#111")}
          <path d="M${100 - w * 0.75},176 l10,-4 l10,4 l10,-4 l10,4" stroke="#e0b84a" stroke-width="3" fill="none"/>
          <rect x="${100 - w}" y="276" width="${w * 2}" height="5" fill="#e0b84a"/><rect x="${100 - w}" y="286" width="${w * 2}" height="5" fill="#e0b84a"/>`;
      case "bengoshi": // 胸にひまわりのバッジ
        return `${suit(t, "#2b2b33", "#8e244d")}
          <circle cx="${100 - w * 0.55}" cy="172" r="6" fill="#e6c34a" stroke="#a8862a" stroke-width="2"/>`;
      case "consul":
        return suit(t, "#4a5a66", null, "#d9ecff");
      case "bank":
        return `${suit(t, "#22303a", "#2e7d32")}
          <rect x="${100 - w * 0.65}" y="168" width="14" height="8" rx="2" fill="#e6c34a"/>`;
      case "kaigyoui":
        return `${labCoat(t, w, "#2c3e66")}
          <path d="M96,150 L104,150 L106,178 L100,186 L94,178Z" fill="#e6c34a"/>
          <rect x="${100 - w * 0.8}" y="176" width="26" height="14" rx="2" fill="#fff" stroke="#c9a33a" stroke-width="2"/>
          <text x="${100 - w * 0.8 + 13}" y="187" font-size="10" text-anchor="middle" fill="#a8862a" font-weight="900">院長</text>`;
      case "baseball":
        return uniform(t, w, "#f7f7f7", "#1b2a6b", "18");
      case "mlb":
        return uniform(t, w, "#e9e9ee", "#c62828", "17");
      case "actor": // タキシード
        return `<path d="${t}" fill="#121216"/>
          <path d="M84,142 L100,196 L116,142Z" fill="#fff"/>
          <path d="M88,150 L100,156 L112,150 L112,162 L100,156 L88,162Z" fill="#111"/>
          <path d="M84,142 L96,200 L90,200 Z M116,142 L104,200 L110,200Z" fill="#2c2c34"/>`;
      case "hollywood": // 白いタキシード
        return `<path d="${t}" fill="#f3ecdc"/>
          <path d="M84,142 L100,196 L116,142Z" fill="#fff"/>
          <path d="M88,150 L100,156 L112,150 L112,162 L100,156 L88,162Z" fill="#111"/>
          <path d="M84,142 L96,200 M116,142 L104,200" stroke="#cbbf9f" stroke-width="3"/>
          <path d="M${100 - w * 0.6},170 l4,8 l-4,6 l-4,-6Z" fill="#d32f2f"/>`;
      case "president": // スリーピース
        return `<path d="${t}" fill="#3a3a44"/>
          <path d="M84,142 L100,196 L116,142Z" fill="#fff"/>
          <path d="M88,160 L100,214 L112,160 L112,236 L88,236Z" fill="#55555f"/>
          <path d="M96,150 L104,150 L107,186 L100,196 L93,186Z" fill="#c62828"/>
          <circle cx="100" cy="206" r="2" fill="#222"/><circle cx="100" cy="220" r="2" fill="#222"/>
          <path d="M84,142 L96,200 M116,142 L104,200" stroke="rgba(0,0,0,.35)" stroke-width="3"/>
          <circle cx="${100 - w * 0.6}" cy="172" r="5" fill="#e6c34a"/>`;
      default:
        return `<path d="${t}" fill="#7fb2ff"/>${neckline}`;
    }
  }

  function jobBack(jobKey, w) {
    return "";
  }

  function jobHead(jobKey) {
    switch (jobKey) {
      case "ramen":
        return `<path d="M54,72 Q100,58 146,72 L146,84 Q100,70 54,84Z" fill="#fff" stroke="#ddd" stroke-width="1"/>
          <path d="M140,72 L156,62 L152,76 L160,86 L144,82Z" fill="#fff" stroke="#ddd" stroke-width="1"/>`;
      case "fireman":
        return `<path d="M54,84 C52,36 148,36 146,84 L160,92 L40,92Z" fill="#d62828"/>
          <path d="M100,42 L100,84" stroke="#a51d1d" stroke-width="5"/>
          <path d="M88,54 L100,46 L112,54 L108,68 L92,68Z" fill="#ffd54a"/>`;
      case "delivery":
        return `<path d="M56,74 Q100,36 144,74 L144,80 L56,80Z" fill="#2f6fd6"/>
          <path d="M56,78 L30,86 Q40,92 60,84Z" fill="#1f4fa6"/>`;
      case "pilot":
        return `<path d="M52,70 Q100,34 148,70 L142,80 L58,80Z" fill="#1b2a4a"/>
          <rect x="58" y="76" width="84" height="7" fill="#111"/>
          <path d="M62,83 Q100,98 138,83Z" fill="#111"/>
          <path d="M88,60 l12,-6 l12,6 l-12,6Z" fill="#e0b84a"/>`;
      case "baseball":
      case "mlb": {
        const c = jobKey === "mlb" ? "#c62828" : "#1b2a6b";
        return `<path d="M56,76 Q56,34 100,34 Q144,34 144,76Z" fill="${c}"/>
          <path d="M56,76 Q100,70 150,80 Q160,88 140,88 Q100,82 56,82Z" fill="${c}" opacity=".85"/>
          <text x="100" y="66" font-size="16" text-anchor="middle" fill="#fff" font-weight="900">${jobKey === "mlb" ? "★" : "B"}</text>`;
      }
      case "actor":
      case "hollywood": // サングラスを頭にのせる
        return `<path d="M64,56 Q100,46 136,56" stroke="#222" stroke-width="3" fill="none"/>
          <rect x="68" y="50" width="26" height="14" rx="6" fill="#222"/><rect x="106" y="50" width="26" height="14" rx="6" fill="#222"/>`;
      case "kenshui": // 寝ぐせ
        return `<path d="M120,42 Q132,22 124,14 M110,40 Q114,24 106,20" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`;
      default:
        return "";
    }
  }

  function jobFront(jobKey, skin) {
    const hands = `<circle cx="74" cy="252" r="10" fill="${skin}"/><circle cx="126" cy="252" r="10" fill="${skin}"/>`;
    switch (jobKey) {
      case "salaryman":
        return `<rect x="72" y="238" width="56" height="40" rx="5" fill="#7b4a26"/>
          <path d="M90,238 L90,230 L110,230 L110,238" stroke="#5a341a" stroke-width="4" fill="none"/>
          <rect x="96" y="252" width="8" height="6" fill="#e6c34a"/>${hands}`;
      case "neet":
        return `<path d="M70,246 Q70,234 84,234 L116,234 Q130,234 130,246 L132,262 Q132,272 122,270 L110,262 L90,262 L78,270 Q68,272 68,262Z" fill="#3a3a44"/>
          <circle cx="116" cy="246" r="3.5" fill="#ff5252"/><circle cx="122" cy="252" r="3.5" fill="#40c4ff"/>
          <path d="M80,250 h10 M85,245 v10" stroke="#bbb" stroke-width="3"/>${hands}`;
      case "ramen":
        return `<path d="M84,226 C80,216 90,212 86,202 M100,224 C96,214 106,210 102,200 M116,226 C112,216 122,212 118,202" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/>
          <ellipse cx="100" cy="238" rx="32" ry="7" fill="#f4d27a"/>
          <path d="M68,238 L132,238 Q130,274 100,276 Q70,274 68,238Z" fill="#d83a2e"/>
          <path d="M76,250 h48 M80,262 h40" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 4"/>${hands}`;
      case "youtuber":
        return `<rect x="84" y="214" width="32" height="56" rx="6" fill="#111"/>
          <rect x="88" y="220" width="24" height="42" rx="2" fill="#fff"/>
          <path d="M95,233 L108,241 L95,249Z" fill="#ff0033"/>${hands}`;
      case "oilking":
        return `<rect x="76" y="224" width="48" height="54" rx="4" fill="#1d1d1d"/>
          <path d="M76,236 h48 M76,266 h48" stroke="#444" stroke-width="3"/>
          <text x="100" y="257" font-size="15" text-anchor="middle" fill="#ffd400" font-weight="900">OIL</text>${hands}`;
      case "ceo": // 株価が爆上がりのスマホ
        return `<g transform="rotate(-8 100 236)">
            <rect x="80" y="204" width="40" height="64" rx="7" fill="#111" stroke="#c9ccd6" stroke-width="2.5"/>
            <rect x="84" y="212" width="32" height="48" rx="3" fill="#0d2b1e"/>
            <path d="M87,252 L94,244 L100,248 L107,232 L113,222" stroke="#3dff8a" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
            <path d="M106,221 L114,220 L113,228Z" fill="#3dff8a"/>
          </g>
          <circle cx="84" cy="250" r="10" fill="${skin}"/><circle cx="118" cy="244" r="10" fill="${skin}"/>
          ${sparkle(140, 206, 7, "#3dff8a")}`;
      case "kenshui": // エナジードリンク
        return `<rect x="90" y="226" width="20" height="36" rx="3" fill="#212121"/>
          <path d="M94,236 L104,240 L96,246 L106,252" stroke="#76ff03" stroke-width="3" fill="none"/>${hands}`;
      case "hoikushi": // うさぎのパペット
        return `<ellipse cx="126" cy="236" rx="13" ry="12" fill="#fff" stroke="#ddd"/>
          <ellipse cx="120" cy="216" rx="4" ry="11" fill="#fff" stroke="#ddd"/><ellipse cx="132" cy="216" rx="4" ry="11" fill="#fff" stroke="#ddd"/>
          <circle cx="122" cy="234" r="1.8" fill="#333"/><circle cx="130" cy="234" r="1.8" fill="#333"/><ellipse cx="126" cy="240" rx="2" ry="1.4" fill="#ff8fa3"/>${hands}`;
      case "bandman": // ギター
        return `<g transform="rotate(-35 100 246)">
            <rect x="96" y="150" width="8" height="80" fill="#6d4c2f"/><rect x="93" y="144" width="14" height="12" rx="2" fill="#333"/>
            <path d="M100,226 C78,224 72,240 80,250 C70,262 80,280 100,278 C120,280 130,262 120,250 C128,240 122,224 100,226Z" fill="#d32f2f"/>
            <circle cx="100" cy="250" r="6" fill="#222"/><rect x="92" y="262" width="16" height="4" fill="#222"/>
          </g>${hands}`;
      case "komuin": // 婚姻届
        return `<rect x="72" y="222" width="56" height="44" fill="#fff" stroke="#8d6e63" stroke-width="2"/>
          <text x="100" y="242" font-size="11" text-anchor="middle" fill="#6d4c41" font-weight="900">婚姻届</text>
          <path d="M80,250 h40 M80,257 h40" stroke="#bcaaa4" stroke-width="1.5"/>${hands}`;
      case "geinin": // マイク
        return `<rect x="96" y="222" width="8" height="34" rx="3" fill="#333"/>
          <circle cx="100" cy="216" r="10" fill="#9e9e9e"/><path d="M92,212 h16 M91,218 h18" stroke="#757575" stroke-width="1.5"/>
          <circle cx="100" cy="252" r="10" fill="${skin}"/>`;
      case "delivery": // 段ボール
        return `<rect x="70" y="222" width="60" height="46" fill="#c8925a"/>
          <path d="M70,234 h60" stroke="#a87440" stroke-width="2"/><rect x="94" y="222" width="12" height="46" fill="#e0c08a" opacity=".8"/>
          <path d="M80,252 L84,256 L92,248" stroke="#d32f2f" stroke-width="2" fill="none"/>${hands}`;
      case "shosha": // パスポート
        return `<rect x="88" y="226" width="26" height="34" rx="2" fill="#8e1b2c"/>
          <circle cx="101" cy="240" r="6" fill="none" stroke="#e6c34a" stroke-width="1.5"/>
          <path d="M136,200 l14,4 l-14,4 l2,-4Z" fill="#90caf9"/>${hands}`;
      case "bengoshi": // 契約書
        return `<rect x="74" y="220" width="52" height="46" fill="#fff" stroke="#9e9e9e" stroke-width="2"/>
          <text x="100" y="238" font-size="10" text-anchor="middle" fill="#333" font-weight="900">婚約契約書</text>
          <path d="M80,246 h40 M80,252 h40" stroke="#ccc" stroke-width="1.5"/><circle cx="114" cy="258" r="5" fill="none" stroke="#d32f2f" stroke-width="1.8"/>${hands}`;
      case "consul": // グラフ付きのタブレット
        return `<rect x="72" y="214" width="56" height="42" rx="4" fill="#263238"/>
          <rect x="76" y="218" width="48" height="34" fill="#eceff1"/>
          <rect x="82" y="238" width="7" height="10" fill="#42a5f5"/><rect x="94" y="232" width="7" height="16" fill="#42a5f5"/><rect x="106" y="224" width="7" height="24" fill="#ef5350"/>
          <circle cx="74" cy="252" r="10" fill="${skin}"/><circle cx="126" cy="252" r="10" fill="${skin}"/>`;
      case "bank": // 札束
        return `<g transform="rotate(-10 100 240)"><rect x="76" y="226" width="48" height="24" fill="#d8c99a" stroke="#9b8a55" stroke-width="1.5"/></g>
          <rect x="76" y="230" width="48" height="24" fill="#e6d9ad" stroke="#9b8a55" stroke-width="1.5"/>
          <rect x="94" y="230" width="12" height="24" fill="#fff" opacity=".8"/>
          <text x="86" y="247" font-size="10" text-anchor="middle" fill="#6b5b2a" font-weight="900">¥</text>${hands}`;
      case "kaigyoui": // 金の腕時計
        return `${hands}<rect x="116" y="238" width="20" height="8" rx="3" fill="#e6c34a"/><circle cx="126" cy="242" r="5" fill="#fff8dc" stroke="#c9a33a" stroke-width="2"/>`;
      case "baseball": // バット
        return `<path d="M126,252 L152,142" stroke="#b07a3c" stroke-width="9" stroke-linecap="round"/>
          <circle cx="74" cy="252" r="9" fill="#fff" stroke="#d32f2f" stroke-width="1.5"/>
          <circle cx="126" cy="252" r="10" fill="${skin}"/>`;
      case "mlb": // 優勝トロフィー
        return `<path d="M82,212 L118,212 L114,236 Q100,248 86,236Z" fill="#e6c34a" stroke="#a8862a" stroke-width="2"/>
          <rect x="96" y="244" width="8" height="12" fill="#c9a33a"/><rect x="86" y="256" width="28" height="8" rx="2" fill="#8d6e3a"/>
          ${sparkle(132, 206, 7, "#ffe680")}${hands}`;
      case "actor": // バラ
        return `<path d="M100,256 L106,220" stroke="#2e7d32" stroke-width="3"/>
          <circle cx="106" cy="216" r="9" fill="#d32f2f"/><path d="M101,214 Q106,208 111,214 Q106,220 101,214" fill="#9a1b1b"/>
          ${hands}`;
      case "hollywood": // 金の星のトロフィー
        return `<rect x="97" y="226" width="6" height="30" fill="#c9a33a"/>
          <path d="M100,196 L106,210 L121,211 L109,220 L113,235 L100,227 L87,235 L91,220 L79,211 L94,210Z" fill="#ffd54a" stroke="#c9a33a" stroke-width="1.5"/>
          ${sparkle(136, 200, 6, "#fff59d")}${sparkle(66, 214, 5, "#fff59d")}${hands}`;
      case "president": // 社長の名札（卓上プレート）
        return `<path d="M72,236 L128,236 L132,264 L68,264Z" fill="#5d4037"/>
          <rect x="76" y="240" width="48" height="18" fill="#e6c34a"/>
          <text x="100" y="254" font-size="12" text-anchor="middle" fill="#4e342e" font-weight="900">社長</text>${hands}`;
      case "astronaut":
        return `<circle cx="100" cy="88" r="60" fill="rgba(170,215,255,.22)" stroke="#d6dbe4" stroke-width="6"/>
          <path d="M62,64 Q72,44 96,38" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`;
      default:
        return "";
    }
  }

  // ---------- 性格（表情） ----------
  function face(traitKey, elf) {
    const L = 84, R = 116, Y = 96;
    const blush = (o) => `<ellipse cx="74" cy="108" rx="8" ry="4.5" fill="#ff8fa3" opacity="${o}"/><ellipse cx="126" cy="108" rx="8" ry="4.5" fill="#ff8fa3" opacity="${o}"/>`;
    const dotEyes = (c) => `<ellipse cx="${L}" cy="${Y}" rx="4.5" ry="6" fill="${c}"/><ellipse cx="${R}" cy="${Y}" rx="4.5" ry="6" fill="${c}"/><circle cx="${L + 1.5}" cy="${Y - 2}" r="1.6" fill="#fff"/><circle cx="${R + 1.5}" cy="${Y - 2}" r="1.6" fill="#fff"/>`;
    const brows = `<path d="M76,84 Q84,80 92,84 M108,84 Q116,80 124,84" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    const eyeColor = elf ? "#6a4cff" : INK;
    switch (traitKey) {
      case "mama":
        return `<path d="M76,82 Q84,86 92,84 M108,84 Q116,86 124,82" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <path d="M78,98 Q84,102 90,98 M110,98 Q116,102 122,98" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M92,114 Q96,111 100,114 Q104,117 108,114" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${blush(0.9)}`;
      case "poem":
        return `${brows}<ellipse cx="${L}" cy="${Y}" rx="6" ry="8" fill="${eyeColor}"/><ellipse cx="${R}" cy="${Y}" rx="6" ry="8" fill="${eyeColor}"/>
          ${sparkle(L + 2, Y - 3, 3.5, "#fff")}${sparkle(R + 2, Y - 3, 3.5, "#fff")}
          <ellipse cx="100" cy="114" rx="4" ry="5" fill="#c2185b"/>${blush(0.5)}`;
      case "lazy":
        return `<path d="M77,96 L91,96 M109,96 L123,96" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M77,92 Q84,90 91,93 M109,93 Q116,90 123,92" stroke="${INK}" stroke-width="2" fill="none"/>
          <path d="M93,114 L107,114" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M108,116 Q110,122 108,124" stroke="#7ec8ff" stroke-width="2" fill="none"/>`;
      case "curry":
        return `${brows}<path d="M78,99 Q84,90 90,99 M110,99 Q116,90 122,99" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M90,108 Q100,108 110,108 Q108,122 100,122 Q92,122 90,108Z" fill="#c2185b"/>${blush(0.6)}`;
      case "kind":
        return `<path d="M76,84 Q84,82 92,85 M108,85 Q116,82 124,84" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M78,98 Q84,93 90,98 M110,98 Q116,93 122,98" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <path d="M92,111 Q100,118 108,111" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${blush(0.7)}`;
      case "muscle":
        return `<path d="M76,80 L92,87 M124,80 L108,87" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          ${dotEyes(eyeColor)}
          <path d="M86,108 L114,108 Q112,121 100,121 Q88,121 86,108Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
          <path d="M93,108 v10 M100,108 v12 M107,108 v10" stroke="#bbb" stroke-width="1.5"/>`;
      case "ichizu":
        return `${brows}${heart(L, Y - 6, 7, "#ff2d6f")}${heart(R, Y - 6, 7, "#ff2d6f")}
          <path d="M90,110 Q100,119 110,110" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${blush(0.9)}`;
      case "world":
        return `<path d="M76,82 Q84,78 92,83 M108,83 Q116,78 124,82" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          ${sparkle(L, Y, 8, "#ffc400")}${sparkle(R, Y, 8, "#ffc400")}
          <path d="M90,112 Q102,118 112,108" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
      case "kidoku": // 目をそらす
        return `<path d="M76,86 L92,86 M108,86 L124,86" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
          <ellipse cx="${L + 4}" cy="${Y}" rx="4" ry="5" fill="${eyeColor}"/><ellipse cx="${R + 4}" cy="${Y}" rx="4" ry="5" fill="${eyeColor}"/>
          <path d="M77,92 L91,92 M109,92 L123,92" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
          <path d="M94,114 L106,113" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;
      case "gamble": // 目が「￥」
        return `${brows}<text x="${L}" y="${Y + 7}" font-size="18" text-anchor="middle" fill="#e6a800" font-weight="900">¥</text><text x="${R}" y="${Y + 7}" font-size="18" text-anchor="middle" fill="#e6a800" font-weight="900">¥</text>
          <path d="M86,108 Q100,126 114,108Z" fill="#c2185b"/><path d="M88,109 L112,109" stroke="#fff" stroke-width="3"/>`;
      case "hoko": // ぐるぐる目
        return `<path d="M76,82 Q84,86 92,84 M108,84 Q116,86 124,82" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          ${[L, R].map((x) => `<path d="M${x},${Y} m-1,0 a1.5,1.5 0 1,1 3,0 a3,3 0 1,1 -6,0 a4.5,4.5 0 1,1 9,0 a6,6 0 1,1 -12,0" stroke="${eyeColor}" stroke-width="2" fill="none"/>`).join("")}
          <path d="M90,114 Q95,110 100,114 Q105,118 110,114" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${blush(0.4)}`;
      case "sauna": // ととのった顔
        return `<path d="M76,86 Q84,84 92,86 M108,86 Q116,84 124,86" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path d="M78,96 Q84,100 90,96 M110,96 Q116,100 122,96" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M92,112 Q100,117 108,112" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <ellipse cx="74" cy="108" rx="11" ry="6" fill="#ff6b6b" opacity=".6"/><ellipse cx="126" cy="108" rx="11" ry="6" fill="#ff6b6b" opacity=".6"/>`;
      case "neko": // ω口
        return `${brows}${dotEyes(eyeColor)}
          <path d="M90,111 Q95,117 100,111 Q105,117 110,111" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <path d="M66,104 L54,102 M66,110 L54,112 M134,104 L146,102 M134,110 L146,112" stroke="${INK}" stroke-width="1.5" opacity=".6"/>${blush(0.6)}`;
      case "kinenbi":
        return `${brows}<ellipse cx="${L}" cy="${Y}" rx="5" ry="6.5" fill="${eyeColor}"/><ellipse cx="${R}" cy="${Y}" rx="5" ry="6.5" fill="${eyeColor}"/>
          <circle cx="${L + 1.5}" cy="${Y - 2}" r="2" fill="#fff"/><circle cx="${R + 1.5}" cy="${Y - 2}" r="2" fill="#fff"/>
          <path d="M88,108 Q100,124 112,108Z" fill="#c2185b"/>${blush(0.7)}`;
      case "mamoru": // きりっ
        return `<path d="M74,82 L92,88 M126,82 L108,88" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
          ${dotEyes(eyeColor)}
          <path d="M92,114 L108,114" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
      case "zense": // うるんだ目と涙
        return `<path d="M76,84 Q84,80 92,84 M108,84 Q116,80 124,84" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
          <ellipse cx="${L}" cy="${Y}" rx="6.5" ry="8" fill="#7a3cc8"/><ellipse cx="${R}" cy="${Y}" rx="6.5" ry="8" fill="#7a3cc8"/>
          <circle cx="${L + 2}" cy="${Y - 3}" r="2.6" fill="#fff"/><circle cx="${R + 2}" cy="${Y - 3}" r="2.6" fill="#fff"/><circle cx="${L - 2}" cy="${Y + 3}" r="1.3" fill="#fff"/><circle cx="${R - 2}" cy="${Y + 3}" r="1.3" fill="#fff"/>
          <path d="M${R + 5},${Y + 8} Q${R + 8},${Y + 16} ${R + 5},${Y + 20} Q${R + 2},${Y + 16} ${R + 5},${Y + 8}Z" fill="#8fd3ff"/>
          <path d="M92,112 Q100,118 108,112" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${blush(0.6)}`;
      case "koukatsu": // 片眉を上げてニヤリ
        return `<path d="M74,86 L92,88 M108,84 Q116,76 126,80" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M78,97 Q84,93 91,96 L78,98Z M109,96 Q116,92 122,96 L109,98Z" fill="${eyeColor}" stroke="${eyeColor}" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M88,112 Q104,118 114,106" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
          <path d="M112,108 L116,104" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
      default:
        return `${brows}${dotEyes(eyeColor)}<path d="M92,111 Q100,116 108,111" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${blush(0.35)}`;
    }
  }

  function traitFx(traitKey) {
    switch (traitKey) {
      case "mama":
        return `<rect x="132" y="18" width="62" height="30" rx="14" fill="#fff" stroke="#ff8fb1" stroke-width="2.5"/>
          <path d="M146,46 L140,58 L156,46Z" fill="#fff" stroke="#ff8fb1" stroke-width="2.5" stroke-linejoin="round"/>
          <rect x="143" y="44" width="16" height="4" fill="#fff"/>
          <text x="163" y="39" font-size="15" text-anchor="middle" fill="#e91e63" font-weight="900">ママ…</text>`;
      case "poem":
        return `<path d="M30,92 Q34,70 34,56" stroke="#2e7d32" stroke-width="3" fill="none"/>
          <path d="M34,74 Q22,70 24,62 Q32,66 34,74Z" fill="#43a047"/>
          <circle cx="34" cy="50" r="11" fill="#e53950"/><path d="M28,48 Q34,42 40,48 Q34,56 28,48Z" fill="#b71c3c"/>
          <text x="160" y="46" font-size="22" fill="#c2185b" font-weight="900">♪</text>
          <text x="172" y="70" font-size="16" fill="#c2185b" font-weight="900">♪</text>`;
      case "lazy":
        return `<text x="146" y="58" font-size="20" fill="#5c7cfa" font-weight="900">Z</text>
          <text x="162" y="42" font-size="16" fill="#5c7cfa" font-weight="900">z</text>
          <text x="174" y="28" font-size="12" fill="#5c7cfa" font-weight="900">z</text>`;
      case "curry":
        return `<ellipse cx="34" cy="62" rx="26" ry="11" fill="#fff" stroke="#ccc" stroke-width="2"/>
          <path d="M12,60 Q34,48 56,60 Q34,70 12,60Z" fill="#fbfbf3"/>
          <path d="M34,52 Q50,52 56,60 Q40,68 30,64 Q32,58 34,52Z" fill="#b5651d"/>
          <circle cx="44" cy="58" r="3" fill="#ff9800"/><circle cx="50" cy="62" r="2.5" fill="#ff9800"/>
          <path d="M28,44 C26,38 32,36 30,30 M38,42 C36,36 42,34 40,28" stroke="#bbb" stroke-width="2" fill="none"/>`;
      case "kind":
        return `<ellipse cx="100" cy="26" rx="30" ry="7" fill="none" stroke="#ffd54a" stroke-width="5"/>
          <g fill="#ffb3c7">${[[30, 70], [170, 64], [178, 110]].map(([x, y]) =>
            `<circle cx="${x - 5}" cy="${y}" r="4.5"/><circle cx="${x + 5}" cy="${y}" r="4.5"/><circle cx="${x}" cy="${y - 5}" r="4.5"/><circle cx="${x}" cy="${y + 5}" r="4.5"/>`).join("")}</g>
          ${[[30, 70], [170, 64], [178, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff59d"/>`).join("")}`;
      case "muscle":
        return `<g transform="rotate(-20 166 56)">
          <rect x="146" y="52" width="40" height="8" rx="3" fill="#777"/>
          <rect x="140" y="40" width="10" height="32" rx="3" fill="#333"/><rect x="182" y="40" width="10" height="32" rx="3" fill="#333"/></g>
          <text x="20" y="64" font-size="15" fill="#e65100" font-weight="900">💪</text>`;
      case "ichizu":
        return heart(30, 46, 11, "#ff2d6f") + heart(170, 30, 9, "#ff5c8d") + heart(178, 82, 7, "#ff8fab") + heart(22, 96, 6, "#ff8fab");
      case "kidoku": // 既読
        return `<rect x="136" y="20" width="56" height="30" rx="14" fill="#e8f5e9" stroke="#66bb6a" stroke-width="2.5"/>
          <text x="164" y="41" font-size="14" text-anchor="middle" fill="#2e7d32" font-weight="900">既読</text>
          <text x="20" y="70" font-size="18" fill="#9e9e9e" font-weight="900">…</text>`;
      case "gamble": // サイコロと777
        return `<g transform="rotate(-15 32 54)"><rect x="18" y="40" width="28" height="28" rx="5" fill="#fff" stroke="#999" stroke-width="2"/>
            <circle cx="25" cy="47" r="2.6" fill="#d32f2f"/><circle cx="32" cy="54" r="2.6" fill="#d32f2f"/><circle cx="39" cy="61" r="2.6" fill="#d32f2f"/></g>
          <rect x="138" y="26" width="54" height="26" rx="5" fill="#311b92" stroke="#ffd54a" stroke-width="2"/>
          <text x="165" y="46" font-size="17" text-anchor="middle" fill="#ffd54a" font-weight="900">777</text>`;
      case "hoko": // ？マーク
        return `<text x="152" y="50" font-size="30" fill="#29b6f6" font-weight="900">?</text>
          <text x="172" y="78" font-size="20" fill="#29b6f6" font-weight="900">?</text>
          <text x="22" y="62" font-size="24" fill="#29b6f6" font-weight="900">?</text>`;
      case "sauna": // 頭にタオルと湯気
        return `<path d="M56,62 Q58,30 100,30 Q142,30 144,62 Q100,52 56,62Z" fill="#fff" stroke="#e0e0e0" stroke-width="2"/>
          <path d="M70,40 Q100,34 130,40" stroke="#90caf9" stroke-width="3" fill="none"/>
          <path d="M30,60 C24,50 36,44 30,34 M42,52 C36,42 48,36 42,26 M164,60 C158,50 170,44 164,34" stroke="#ccc" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      case "neko": // ネコ耳と肉球
        return `<path d="M64,62 L60,26 L90,46Z M136,62 L140,26 L110,46Z" fill="#555"/>
          <path d="M68,54 L66,36 L82,47Z M132,54 L134,36 L118,47Z" fill="#ff9eb5"/>
          ${[[28, 90], [172, 100]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="6" fill="#ff9eb5"/><circle cx="${x - 7}" cy="${y - 8}" r="3" fill="#ff9eb5"/><circle cx="${x}" cy="${y - 11}" r="3" fill="#ff9eb5"/><circle cx="${x + 7}" cy="${y - 8}" r="3" fill="#ff9eb5"/>`).join("")}`;
      case "kinenbi": // カレンダー
        return `<rect x="14" y="30" width="40" height="40" rx="4" fill="#fff" stroke="#bbb" stroke-width="2"/>
          <rect x="14" y="30" width="40" height="11" rx="3" fill="#e53950"/>
          ${heart(34, 48, 8, "#ff2d6f")}
          <text x="166" y="48" font-size="14" text-anchor="middle" fill="#e91e63" font-weight="900">祝</text>
          ${sparkle(150, 64, 6, "#ffd54a")}${sparkle(182, 36, 5, "#ffd54a")}`;
      case "mamoru": // 盾
        return `<path d="M24,40 L48,32 L72,40 Q72,70 48,84 Q24,70 24,40Z" fill="#90a4ae" stroke="#eceff1" stroke-width="3"/>
          ${heart(48, 52, 9, "#e53950")}${sparkle(170, 44, 9, "#fff59d")}`;
      case "zense": // 桜と赤い糸
        return `${[[26, 40], [168, 34], [182, 92], [18, 104], [150, 70]].map(([x, y], i) =>
            `<g transform="rotate(${i * 50} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="7" ry="4.5" fill="#ffb7c9"/><ellipse cx="${x + 5}" cy="${y}" rx="2" ry="2" fill="#fff0f4"/></g>`).join("")}
          <path d="M126,252 C150,262 170,230 196,244" stroke="#e53950" stroke-width="2.5" fill="none"/>`;
      case "koukatsu": // 黒いオーラと「ニヤリ」
        return `<path d="M20,150 Q10,110 30,90 Q24,60 50,46 M180,150 Q190,110 170,90 Q176,60 150,46" stroke="#7b1fa2" stroke-width="6" fill="none" opacity=".45" stroke-linecap="round"/>
          <text x="166" y="40" font-size="17" text-anchor="middle" fill="#7b1fa2" font-weight="900">ニヤリ</text>`;
      case "world":
        return `<circle cx="168" cy="52" r="22" fill="#2f80ed"/>
          <path d="M152,44 Q160,36 168,42 Q172,52 162,56 Q154,54 152,44Z M170,60 Q180,54 186,62 Q180,72 172,70Z M166,32 Q176,32 180,40 Q172,42 166,32Z" fill="#43c463"/>
          <ellipse cx="168" cy="52" rx="32" ry="8" fill="none" stroke="#ffd54a" stroke-width="2.5" transform="rotate(-20 168 52)"/>
          ${sparkle(30, 46, 9, "#ffd54a")}${sparkle(40, 80, 6, "#fff59d")}`;
      default:
        return "";
    }
  }

  // ---------- 彼 ----------
  // parts: { look, job, trait }（いずれも key。null なら「未決定」の見た目）
  function boySVG(parts, opts) {
    opts = opts || {};
    const lk = LOOKS[parts.look] || LOOKS.shio;
    const skin = lk.skin || SKIN;
    const w = lk.w;
    const rx = lk.headRx || 42;
    const neckW = lk.neck || 24;
    const silhouette = !parts.look;
    const gid = "gold" + (++uid);
    const ears = lk.elfEars
      ? `<path d="M62,92 L28,64 L60,108Z M138,92 L172,64 L140,108Z" fill="${skin}" stroke="${SKIN_SHADE}" stroke-width="1.5"/>`
      : `<ellipse cx="${100 - rx}" cy="98" rx="7" ry="10" fill="${skin}"/><ellipse cx="${100 + rx}" cy="98" rx="7" ry="10" fill="${skin}"/>`;

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"${opts.size ? ` width="${opts.size}" height="${opts.size * 1.5}"` : ""}>
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset=".5" stop-color="#d4a017"/><stop offset="1" stop-color="#ffcf40"/></linearGradient></defs>`;
    if (lk.aura) svg += lk.aura;
    svg += jobBack(parts.job, w);
    if (lk.back) svg += `<path d="${lk.back}" fill="${lk.hair}"/>`;
    svg += `<rect x="${100 - neckW / 2}" y="116" width="${neckW}" height="34" fill="${lk.shade || SKIN_SHADE}"/>`;
    svg += outfit(parts.job, w, skin, gid);
    if (parts.look === "gorilla" && (!parts.job || parts.job === "ramen")) {
      svg += `<path d="M66,186 Q82,198 98,186 M102,186 Q118,198 134,186" stroke="rgba(0,0,0,.25)" stroke-width="3" fill="none"/>`;
    }
    svg += ears;
    svg += `<ellipse cx="100" cy="90" rx="${rx}" ry="${(lk.headRx ? 44 : 42)}" fill="${skin}"/>`;
    svg += face(parts.trait, lk.elfEars);
    if (lk.face) svg += lk.face;
    svg += `<path d="${lk.front}" fill="${lk.hair}"/>`;
    if (parts.look === "glasses") {
      svg += `<g fill="rgba(255,255,255,.15)" stroke="#2b2b2b" stroke-width="3"><rect x="72" y="86" width="24" height="20" rx="7"/><rect x="104" y="86" width="24" height="20" rx="7"/></g><path d="M96,94 L104,94" stroke="#2b2b2b" stroke-width="3"/>`;
    }
    if (lk.extra) svg += lk.extra;
    svg += jobHead(parts.job);
    svg += jobFront(parts.job, skin);
    svg += traitFx(parts.trait);
    svg += `</svg>`;

    if (silhouette) {
      // 何も決まっていない人はシルエット
      svg = svg.replace(/fill="(?!none)[^"]*"/g, 'fill="#3a2f55"').replace(/stroke="(?!none)[^"]*"/g, 'stroke="#3a2f55"');
    }
    return svg;
  }

  // ---------- 主人公の女の子 ----------
  function girlSVG(mood) {
    const mouth = mood === "happy"
      ? `<path d="M90,110 Q100,122 110,110Z" fill="#e0405f"/>`
      : `<ellipse cx="100" cy="114" rx="5" ry="6" fill="#e0405f"/>`;
    const sweat = mood === "happy" ? "" : `<path d="M140,66 Q146,76 140,80 Q134,76 140,66Z" fill="#8fd3ff"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300">
      <path d="M52,92 C40,40 74,30 100,30 C126,30 160,40 148,92 L160,236 Q100,256 40,236Z" fill="#7a4a2e"/>
      <rect x="90" y="118" width="20" height="30" fill="${SKIN_SHADE}"/>
      <path d="M58,300 L66,176 Q70,146 92,142 L108,142 Q130,146 134,176 L142,300Z" fill="#ff8fb8"/>
      <path d="M86,142 L100,160 L114,142Z" fill="#fff"/>
      <path d="M58,300 L64,240 L136,240 L142,300Z" fill="#ff6fa3"/>
      <ellipse cx="100" cy="90" rx="42" ry="42" fill="${SKIN}"/>
      <ellipse cx="84" cy="96" rx="6" ry="8.5" fill="${INK}"/><ellipse cx="116" cy="96" rx="6" ry="8.5" fill="${INK}"/>
      <circle cx="86" cy="92" r="2.4" fill="#fff"/><circle cx="118" cy="92" r="2.4" fill="#fff"/>
      <path d="M76,88 L72,84 M124,88 L128,84" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="74" cy="108" rx="8" ry="4.5" fill="#ff8fa3" opacity=".8"/><ellipse cx="126" cy="108" rx="8" ry="4.5" fill="#ff8fa3" opacity=".8"/>
      ${mouth}
      <path d="M56,92 C50,50 80,40 100,42 C124,40 152,52 144,92 C140,72 130,64 120,62 C112,72 92,74 80,64 C68,70 60,80 56,92Z" fill="#7a4a2e"/>
      <path d="M124,46 L146,32 L148,58Z M124,46 L118,22 L140,30Z" fill="#ff4f8b"/><circle cx="128" cy="44" r="5" fill="#ff2d6f"/>
      ${sweat}
    </svg>`;
  }

  // ---------- 背景：スクランブル交差点 ----------
  function crossingSVG() {
    let rnd = 7;
    const r = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647);
    const H = 270; // 地平線
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140b33"/><stop offset="1" stop-color="#6a2c8f"/></linearGradient>
        <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3350"/><stop offset="1" stop-color="#22202e"/></linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="400" height="700" fill="url(#sky)"/>`;
    // ビル
    const blds = [[-10, 120, 70], [55, 90, 60], [110, 150, 50], [155, 60, 90], [240, 110, 55], [290, 80, 70], [355, 130, 60]];
    blds.forEach(([x, top, w], i) => {
      s += `<rect x="${x}" y="${top}" width="${w}" height="${H - top}" fill="${i % 2 ? "#221a3d" : "#2b2150"}"/>`;
      for (let yy = top + 10; yy < H - 10; yy += 14) {
        for (let xx = x + 6; xx < x + w - 6; xx += 12) {
          if (r() < 0.45) s += `<rect x="${xx}" y="${yy}" width="6" height="7" fill="${r() < 0.7 ? "#ffe9a8" : "#9be7ff"}" opacity="${0.5 + r() * 0.5}"/>`;
        }
      }
    });
    // 大型ビジョン
    s += `<rect x="163" y="80" width="74" height="46" rx="3" fill="#0c0820" stroke="#ff4fa0" stroke-width="2.5" filter="url(#glow)"/>
      <text x="200" y="100" font-size="11" text-anchor="middle" fill="#ff7ab8" font-weight="900">求婚警報</text>
      <text x="200" y="116" font-size="11" text-anchor="middle" fill="#fff" font-weight="900">発令中</text>`;
    // ネオン
    s += `<text x="30" y="150" font-size="20" fill="#ff4fa0" filter="url(#glow)" font-weight="900">LOVE</text>
      <text x="300" y="120" font-size="22" fill="#4ff0ff" filter="url(#glow)" font-weight="900">結婚</text>
      <text x="120" y="190" font-size="18" fill="#ffe14f" filter="url(#glow)" font-weight="900">♡</text>
      <text x="355" y="175" font-size="16" fill="#ff4fa0" filter="url(#glow)" font-weight="900">♡</text>`;
    // 道路
    s += `<rect y="${H}" width="400" height="${700 - H}" fill="url(#road)"/>`;
    const vx = 200, vy = 200;
    // 手前と奥の横断歩道（遠近法で放射状に）
    function band(y0, y1, n) {
      let out = "";
      for (let i = -n; i <= n; i++) {
        const xb0 = vx + i * 34 * ((y1 - vy) / 100);
        const xb1 = vx + (i + 0.55) * 34 * ((y1 - vy) / 100);
        const xt0 = vx + i * 34 * ((y0 - vy) / 100);
        const xt1 = vx + (i + 0.55) * 34 * ((y0 - vy) / 100);
        out += `<path d="M${xt0},${y0} L${xt1},${y0} L${xb1},${y1} L${xb0},${y1}Z" fill="#f4f1ff" opacity=".85"/>`;
      }
      return out;
    }
    s += band(282, 300, 14) + band(500, 600, 8);
    // 斜めの横断歩道
    for (let i = 0; i < 9; i++) {
      const t = 330 + i * 18;
      s += `<path d="M${40 + i * 6},${t} L${70 + i * 6},${t - 8} L${340 - i * 6},${t + 40} L${310 - i * 6},${t + 48}Z" fill="#f4f1ff" opacity=".18"/>`;
    }
    // 歩行者信号
    s += `<rect x="18" y="210" width="6" height="80" fill="#555"/><rect x="8" y="196" width="26" height="22" rx="3" fill="#111"/><circle cx="21" cy="207" r="7" fill="#33ff99" filter="url(#glow)"/>
      <rect x="376" y="210" width="6" height="80" fill="#555"/><rect x="366" y="196" width="26" height="22" rx="3" fill="#111"/><circle cx="379" cy="207" r="7" fill="#33ff99" filter="url(#glow)"/>`;
    s += `</svg>`;
    return s;
  }

  window.ART = { boySVG, girlSVG, crossingSVG, heart };
})();
