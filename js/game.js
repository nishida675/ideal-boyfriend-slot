(function () {
  "use strict";

  // 公開URL。空なら今開いているページのURLを使う。
  const SITE_URL = "";
  const HASHTAG = "理想の彼氏スロット";
  const ROUND_TIME = 7000;   // 1ラウンドの制限時間(ms)
  const SPEED = [1.9, 3.4];   // 求婚者が画面を通り過ぎる秒数の範囲（全員共通）
  const SPAWN_EVERY = 430;   // 求婚者が現れる間隔(ms)

  const D = window.GAME_DATA;
  const ART = window.ART;
  const SOUND = window.SOUND;
  const $ = (s) => document.querySelector(s);

  const ROUNDS = [
    { cat: "looks",  part: "look",  label: "見た目", call: "見た目を選べ！" },
    { cat: "jobs",   part: "job",   label: "職業",   call: "職業を選べ！" },
    { cat: "traits", part: "trait", label: "性格",   call: "性格を選べ！" },
  ];
  const SHOUTS = ["結婚して！", "結婚してください！", "僕を選んで！", "一生守る！", "指輪あります！", "君しかいない！", "付き合って！"];

  const S = {
    round: 0,
    picks: [null, null, null],
    suitors: [],
    running: false,
    raf: 0,
    roundStart: 0,
    lastSpawn: 0,
    lastWarn: 0,
    reelTimer: 0,
    result: null,
    shared: false,
    timers: [],
    stats: {},        // 選んだ人のスペック（1回目：age・height、2回目：income）
    kakutei: false,   // このラウンドが確定演出中か
    forceKakutei: false, // 確認用（URLに ?kakutei を付けると毎ラウンド確定演出）
    forcePromo: false,   // 確認用（URLに ?promo を付けると毎回ランクアップ）
    forceSteal: false,   // 確認用（URLに ?steal を付けると毎回横取り）
  };

  // ---------- 共通 ----------
  function later(fn, ms) { const id = setTimeout(fn, ms); S.timers.push(id); return id; }
  function clearTimers() { S.timers.forEach(clearTimeout); S.timers = []; }
  function show(id) {
    document.querySelectorAll(".screen").forEach((el) => el.classList.toggle("active", el.id === id));
  }
  function toast(msg, ms) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), ms || 1500);
  }
  const rand = (a, b) => a + Math.random() * (b - a);
  const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // スロットや求婚者に出てくる項目（横取り専用の「狡猾な漢」などは除く）
  const pool = (cat) => D[cat].filter((i) => !i.special);

  function drawItem(cat) {
    const items = pool(cat);
    const weightOf = (r) => (S.kakutei ? D.kakutei.weights[r] || 0 : D.rarities[r].weight);
    const present = Object.keys(D.rarities).filter((r) => weightOf(r) > 0 && items.some((i) => i.rarity === r));
    const total = present.reduce((s, r) => s + weightOf(r), 0);
    let x = Math.random() * total;
    let rar = present[0];
    for (const r of present) { x -= weightOf(r); if (x < 0) { rar = r; break; } }
    return pickOne(items.filter((i) => i.rarity === rar));
  }

  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  function drawAge(look) {
    if (!look.ageStep && Math.random() < D.ageSurprise.rate) return ri(D.ageSurprise.age[0], D.ageSurprise.age[1]);
    const step = look.ageStep || 1;
    return ri(Math.ceil(look.age[0] / step), Math.floor(look.age[1] / step)) * step;
  }
  // 年収（万円）。幅が広い職業は桁がばらけるように対数で選び、上2桁に丸める。
  function drawIncome(job) {
    const [lo, hi] = job.income;
    const v = lo > 0 && hi / lo > 5 ? Math.exp(rand(Math.log(lo), Math.log(hi))) : rand(lo, hi);
    if (v < 100) return Math.round(v);
    const unit = Math.pow(10, Math.floor(Math.log10(v)) - 1);
    return Math.min(hi, Math.max(lo, Math.round(v / unit) * unit));
  }
  function fmtIncome(man) {
    const t = (v) => String(v >= 10 ? Math.round(v) : Math.round(v * 10) / 10);
    if (man >= 1e8) return `${t(man / 1e8)}兆円`;
    if (man >= 1e4) return `${t(man / 1e4)}億円`;
    return man === 0 ? "0円" : `${man}万円`;
  }
  // ラウンドごとのスペック（1回目：年齢・身長、2回目：年収、3回目：なし）
  function drawStats(round, item) {
    if (round === 0) return { age: drawAge(item), height: ri(item.height[0], item.height[1]) };
    if (round === 1) return { income: drawIncome(item) };
    return {};
  }
  function statText(round, st) {
    if (round === 0) return `${st.age}歳・${st.height}cm`;
    if (round === 1) return `年収${fmtIncome(st.income)}`;
    return "";
  }
  const label = (round, item, st) => (round < 2 ? `${item.name}（${statText(round, st)}）` : item.name);

  // ---------- 判定 ----------
  function evaluate(look, job, trait, st) {
    st = st || {};
    const mid = (r) => Math.round((r[0] + r[1]) / 2);
    const age = st.age != null ? st.age : Math.round(mid(look.age) / (look.ageStep || 1)) * (look.ageStep || 1);
    const height = st.height != null ? st.height : mid(look.height);
    const income = st.income != null ? st.income : mid(job.income);
    const pts = [look, job, trait].reduce((s, i) => s + D.rarities[i.rarity].point, 0);
    const r = D.ranks.find((x) => pts >= x.min);
    let combo = D.combos.find((c) =>
      (!c.look || c.look === look.key) && (!c.job || c.job === job.key) && (!c.trait || c.trait === trait.key));
    if (!combo && [look, job, trait].every((i) => i.rarity === "N")) {
      combo = { name: "平凡の極み", effect: null, comment: "全部ノーマル。逆にレア。" };
    }
    return {
      look, job, trait, points: pts, rank: r.rank, title: r.title, combo: combo || null,
      age, height, income,
      name: `${trait.name}${job.name}の${look.name}`,
      spec: `${age}歳・${height}cm・年収${fmtIncome(income)}`,
      line: `${job.pitch}${trait.line}`,
      parts: { look: look.key, job: job.key, trait: trait.key },
      code: `${look.id}-${job.id}-${trait.id}-${age}-${height}-${income}`,
    };
  }

  function decode(code) {
    const m = /^(\d+)-(\d+)-(\d+)(?:-(\d{1,4}))?(?:-(\d{2,3}))?(?:-(\d{1,10}))?$/.exec(code || "");
    if (!m) return null;
    const look = D.looks.find((i) => i.id === +m[1]);
    const job = D.jobs.find((i) => i.id === +m[2]);
    const trait = D.traits.find((i) => i.id === +m[3]);
    return look && job && trait ? evaluate(look, job, trait, {
      age: m[4] ? +m[4] : null, height: m[5] ? +m[5] : null, income: m[6] ? +m[6] : null,
    }) : null;
  }

  // ---------- タイトル・オープニング ----------
  function toTitle() {
    clearTimers();
    stopRush();
    endFever();
    S.shared = false;
    show("title");
    SOUND.playBGM("title");
  }

  function startIntro() {
    clearTimers();
    show("intro");
    const text = $("#introText");
    const crowd = $("#introCrowd");
    const intro = $("#intro");
    crowd.innerHTML = "";
    intro.classList.remove("rush");
    $("#introGirl").innerHTML = ART.girlSVG();
    SOUND.stopBGM(0.8);
    const lines = [
      "ある朝、目が覚めると――",
      "世界で女の子は、<br>わたしひとりになっていた。",
      "スクランブル交差点に<br>出てみると…",
    ];
    lines.forEach((l, i) => later(() => {
      text.innerHTML = `<p>${l}</p>`;
      SOUND.play(i === 1 ? "surprise" : "line");
    }, i * 1500));
    later(() => {
      for (let i = 0; i < 12; i++) {
        const d = document.createElement("div");
        d.className = "crowd-man";
        d.style.left = `${rand(-5, 85)}%`;
        d.style.animationDelay = `${rand(0, 0.5)}s`;
        d.innerHTML = ART.boySVG({});
        crowd.appendChild(d);
      }
      intro.classList.add("rush");
      text.innerHTML = `<p class="shout">「「「結婚して<br>ください！！！」」」</p>`;
      SOUND.play("rush");
    }, lines.length * 1500);
    later(startGame, lines.length * 1500 + 2000);
  }

  // ---------- ゲーム ----------
  function startGame() {
    clearTimers();
    S.round = 0;
    S.picks = [null, null, null];
    S.stats = {};
    S.shared = false;
    endFever();
    document.querySelectorAll(".reel").forEach((r) => {
      r.className = "reel";
      r.querySelector("span").textContent = "？";
    });
    show("game");
    startRound();
  }

  function startRound() {
    clearField();
    $("#timerBar").style.width = "100%";
    $("#timerBar").classList.remove("warn");
    document.querySelectorAll(".reel").forEach((r, i) => r.classList.toggle("current", i === S.round));
    S.kakutei = S.forceKakutei || Math.random() < D.kakutei.rate;
    if (S.kakutei) kakuteiIntro();
    else { SOUND.playBGM("game"); roundBanner(); }
  }

  // パチンコ風の確定演出：暗転 → キュイン → 激アツ → 確定!! → フィーバー
  function kakuteiIntro() {
    const k = $("#kakutei");
    const txt = $("#kakuteiText");
    k.className = "kakutei dark";
    txt.innerHTML = "";
    SOUND.stopBGM(0.05);
    SOUND.play("blackout");
    if (navigator.vibrate) navigator.vibrate(200);
    later(() => { k.className = "kakutei dark flash"; txt.innerHTML = `<div class="k-q">！？</div>`; SOUND.play("kyuin"); }, 700);
    later(() => { k.className = "kakutei rainbow"; txt.innerHTML = `<div class="k-geki">激アツ</div>`; SOUND.play("gekiatsu"); }, 1600);
    later(() => {
      k.className = "kakutei rainbow boom";
      txt.innerHTML = `<div class="k-big">確定!!</div><div class="k-sub">高レア求婚者 大量接近中</div>`;
      SOUND.play("kakutei");
      if (navigator.vibrate) navigator.vibrate([80, 40, 80, 40, 200]);
      $("#game").classList.add("fever");
      SOUND.playBGM("fever");
    }, 2300);
    later(() => { k.className = "kakutei"; beginRush(); }, 3800);
  }

  function endFever() {
    S.kakutei = false;
    $("#game").classList.remove("fever");
    $("#kakutei").className = "kakutei";
    $("#promo").className = "promo";
  }

  function roundBanner() {
    const R = ROUNDS[S.round];
    const banner = $("#banner");
    banner.innerHTML = `<div class="b-round">ROUND ${S.round + 1}/3</div><div class="b-call">${R.call}</div>${S.round === 0 ? '<div class="b-hint">気になる人をタップ！</div>' : ""}`;
    banner.classList.add("show");
    SOUND.play("round");
    later(() => { banner.classList.remove("show"); SOUND.play("go"); beginRush(); }, 1400);
  }

  function beginRush() {
    spinReel(S.round);
    S.running = true;
    S.roundStart = performance.now();
    S.lastSpawn = 0;
    S.lastWarn = 0;
    // 最初から何人か見えるように
    [0.32, 0.18, 0.05].forEach((p) => spawn(p));
    S.raf = requestAnimationFrame(loop);
  }

  function spinReel(i) {
    const reel = document.querySelectorAll(".reel")[i];
    const span = reel.querySelector("span");
    const items = pool(ROUNDS[i].cat);
    reel.classList.add("spinning");
    clearInterval(S.reelTimer);
    S.reelTimer = setInterval(() => {
      span.textContent = pickOne(items).name;
      SOUND.play("tick");
    }, 80);
  }

  function stopReel(i, item, st) {
    clearInterval(S.reelTimer);
    const reel = document.querySelectorAll(".reel")[i];
    reel.classList.remove("spinning", "current", "stopped", "r-N", "r-R", "r-SR", "r-SSR");
    void reel.offsetWidth; // 止まったときのアニメーションをやり直す
    reel.classList.add("stopped", `r-${item.rarity}`);
    const sub = statText(i, st);
    reel.querySelector("span").innerHTML = sub ? `${item.name}<small>${sub}</small>` : item.name;
    SOUND.play("stop");
  }

  function partsFor(item) {
    const p = {
      look: S.picks[0] ? S.picks[0].key : null,
      job: S.picks[1] ? S.picks[1].key : null,
      trait: S.picks[2] ? S.picks[2].key : null,
    };
    p[ROUNDS[S.round].part] = item.key;
    return p;
  }

  function spawn(startP) {
    const field = $("#field");
    const item = drawItem(ROUNDS[S.round].cat);
    const el = document.createElement("div");
    el.className = "suitor"; // レア度のクラスは選んだときに付ける（それまでは見た目で区別できない）
    const shout = Math.random() < 0.45 ? `<div class="shout-b">${pickOne(SHOUTS)}</div>` : "";
    if (shout && startP == null) SOUND.play("shout");
    // 正体はタップするまで完全にシークレット（シルエット＋？？？）。光り方・速さ・音でもレア度はわからない。
    el.innerHTML = `<div class="tag"><b>？</b>？？？</div>${shout}<div class="body">${ART.boySVG({})}<div class="q">？</div></div>`;
    field.appendChild(el);
    const x0 = rand(0.22, 0.78);
    const s = {
      el, item,
      stats: drawStats(S.round, item),
      dur: rand(SPEED[0], SPEED[1]) * 1000, // 速さはレア度と関係なくランダム
      t0: performance.now(),
      p0: startP || 0, // startP があるのはラウンド開始時の最初の数人
      x0,
      x1: Math.min(0.92, Math.max(0.08, x0 + (x0 - 0.5) * 1.1 + rand(-0.15, 0.15))),
      wob: rand(0, Math.PI * 2),
      p: startP || 0,
    };
    el.addEventListener("pointerdown", (e) => { e.preventDefault(); choose(s, false); });
    S.suitors.push(s);
    place(s);
  }

  function place(s) {
    const field = $("#field");
    const W = field.clientWidth, H = field.clientHeight;
    const p = s.p;
    const base = Math.min(W * 0.4, H * 0.3);
    const sc = 0.3 + p * 1.05;
    const x = (s.x0 + (s.x1 - s.x0) * p) * W;
    const y = H * (0.2 + p * 0.95) + Math.sin(p * 38 + s.wob) * 4 * sc;
    const el = s.el;
    el.style.width = `${base}px`;
    el.style.height = `${base * 1.5}px`;
    el.style.transform = `translate(${x - base / 2}px, ${y - base * 1.5}px) scale(${sc})`;
    el.style.zIndex = String(Math.floor(p * 1000));
    el.style.opacity = String(Math.min(1, p * 12));
    const tagScale = Math.max(sc, 0.75) / sc;
    el.firstChild.style.transform = `translateX(-50%) scale(${tagScale})`;
  }

  function loop(now) {
    if (!S.running) return;
    const elapsed = now - S.roundStart;
    if (now - S.lastSpawn > (S.kakutei ? SPAWN_EVERY * 0.7 : SPAWN_EVERY)) { S.lastSpawn = now; spawn(); }
    S.suitors = S.suitors.filter((s) => {
      s.p = s.p0 + (now - s.t0) / s.dur;
      if (s.p >= 1) { s.el.remove(); return false; }
      place(s);
      return true;
    });
    const left = Math.max(0, 1 - elapsed / ROUND_TIME);
    const bar = $("#timerBar");
    bar.style.width = `${left * 100}%`;
    if (left < 0.3) {
      bar.classList.add("warn");
      if (now - S.lastWarn > 500) { S.lastWarn = now; SOUND.play("warn"); }
    }
    if (elapsed >= ROUND_TIME) { timeUp(); return; }
    S.raf = requestAnimationFrame(loop);
  }

  function timeUp() {
    // いちばん手前にいる人に勝手に決まる
    const front = S.suitors.slice().sort((a, b) => b.p - a.p)[0];
    SOUND.play("timeout");
    toast("時間切れ！ いちばん近くにいた人に決まりました", 1800);
    if (front) choose(front, true);
    else {
      stopRush();
      const item = drawItem(ROUNDS[S.round].cat);
      settle(item, drawStats(S.round, item), null);
    }
  }

  function choose(s, auto) {
    if (!S.running) return;
    stopRush();
    if (!auto) SOUND.play("pick");
    if (S.suitors.length > 1) SOUND.play("flee");
    S.suitors.forEach((o) => o.el.classList.add(o === s ? "chosen" : "flee"));
    s.el.classList.add(`r-${s.item.rarity}`);
    s.el.querySelector(".tag").innerHTML = `<b>${s.item.rarity}</b>${label(S.round, s.item, s.stats)}`;
    s.el.querySelector(".body").innerHTML = ART.boySVG(partsFor(s.item));
    settle(s.item, s.stats, s);
  }

  function settle(item, st, s) {
    S.picks[S.round] = item;
    Object.assign(S.stats, st);
    stopReel(S.round, item, st);
    setTimeout(() => SOUND.play(`rar${item.rarity}`), 250); // 正体が明かされた音（レア度別）
    const up = S.kakutei ? null : rollPromo(item);
    if (up) later(() => promote(item, up, s), 900);
    else afterSettle(item, st);
  }

  // ---------- 愛の力でランクアップ ----------
  const ORDER = ["N", "R", "SR", "SSR"];
  function rollPromo(item) {
    const i = ORDER.indexOf(item.rarity);
    if (i >= 3 || !(S.forcePromo || Math.random() < D.promo.rate)) return null;
    const j = D.promo.jump;
    let x = Math.random() * (j.one + j.two + j.ssr);
    const to = x < j.one ? i + 1 : x < j.one + j.two ? i + 2 : 3;
    return ORDER[Math.min(3, to)];
  }

  function promote(old, rar, s) {
    const round = S.round;
    const box = $("#promo"), txt = $("#promoText");
    box.querySelector(".p-hearts").textContent = "♥".repeat(160);
    box.className = "promo show";
    txt.innerHTML = `<div class="p-love">愛する君のために…！<small>${old.name}が限界を超えていく</small></div>`;
    if (s) s.el.classList.add("powerup");
    SOUND.play("promo");
    if (navigator.vibrate) navigator.vibrate([60, 300, 60, 200, 60]);
    later(() => {
      const nu = pickOne(pool(ROUNDS[round].cat).filter((i) => i.rarity === rar));
      const st = drawStats(round, nu);
      S.picks[round] = nu;
      Object.assign(S.stats, st);
      if (s) {
        s.el.className = `suitor chosen r-${rar}`;
        s.el.querySelector(".tag").innerHTML = `<b>${rar}</b>${label(round, nu, st)}`;
        s.el.querySelector(".body").innerHTML = ART.boySVG(partsFor(nu));
      }
      stopReel(round, nu, st);
      const big = ORDER.indexOf(rar) - ORDER.indexOf(old.rarity) >= 2;
      box.className = "promo show flash";
      txt.innerHTML = `<div class="p-up${rar === "SSR" ? " ssr" : ""}">${big ? "一気に" + rar + "!!" : "RANK UP!!"}</div>
        <div class="p-arrow"><b class="r-${old.rarity}">${old.rarity}</b> → <b class="r-${rar}">${rar}</b></div>
        <div class="p-name">${label(round, nu, st)}</div>`;
      SOUND.play("rankup");
      later(() => SOUND.play(`rar${rar}`), 350);
      if (navigator.vibrate) navigator.vibrate(big ? [80, 40, 80, 40, 200] : 120);
      later(() => { box.className = "promo"; afterSettle(nu, st); }, 2000);
    }, 1700);
  }

  // 決まったあと（確定演出ならカットイン）→ 次のラウンドへ
  function afterSettle(item, st) {
    let wait = 1500;
    if (S.kakutei) {
      const c = $("#cutin");
      c.className = `cutin show r-${item.rarity}`;
      c.innerHTML = `<div class="c-rar">${item.rarity}</div><div class="c-name">${label(S.round, item, st)}</div>`;
      SOUND.play("cutin");
      later(() => { c.className = "cutin"; endFever(); SOUND.stopBGM(0.8); }, 2200);
      wait = 2600;
    }
    later(() => {
      S.round++;
      if (S.round < 3) startRound();
      else {
        SOUND.stopBGM(0.4);
        S.result = evaluate(S.picks[0], S.picks[1], S.picks[2], S.stats);
        startReveal(S.result);
      }
    }, wait);
  }

  function stopRush() {
    S.running = false;
    cancelAnimationFrame(S.raf);
    clearInterval(S.reelTimer);
  }

  function clearField() {
    $("#field").innerHTML = "";
    S.suitors = [];
  }

  // ---------- 彼の登場 ----------
  function startReveal(res) {
    clearField();
    const rv = $("#reveal");
    rv.className = `screen fx-${res.combo && res.combo.effect ? res.combo.effect : "none"}`;
    show("reveal");
    $("#revealBoy").innerHTML = ART.boySVG(res.parts);
    $("#revealBubble").textContent = "";
    $("#revealStamp").className = "reveal-stamp";
    $("#revealStamp").innerHTML = "婚約成立<small>※拒否権はありません</small>";
    $("#revealBoy").className = "reveal-boy";
    $("#stealText").className = "steal-text";
    $(".reveal-label").textContent = "運命の彼が、現れた――";
    const steal = S.forceSteal || Math.random() < D.steal.rate;
    SOUND.play("drumroll");
    later(() => SOUND.play("fanfare"), 1100);
    let i = 0;
    const text = res.line;
    later(function type() {
      $("#revealBubble").textContent = text.slice(0, ++i);
      if (i % 2) SOUND.play("type");
      if (i < text.length) later(type, 55);
      else later(() => {
        $("#revealStamp").classList.add("show");
        SOUND.play("stamp");
        if (steal) later(() => stealScene(res), 1300);
        else later(() => showResult(res, false), 2200);
      }, 500);
    }, 2300);
  }

  // ---------- 横取り ----------
  // 前の彼とは見た目も職業も違う男を作る。レア度は steal.weights で決め直すので、上がることも下がることもある。
  function drawStealer(old) {
    const W = D.steal.weights;
    const rar = () => {
      let x = Math.random() * Object.values(W).reduce((a, b) => a + b, 0);
      for (const k of Object.keys(W)) { x -= W[k]; if (x < 0) return k; }
      return "N";
    };
    const pick = (cat, not) => {
      let it;
      do { const rr = rar(); it = pickOne(pool(cat).filter((i) => i.rarity === rr)); } while (it.key === not.key);
      return it;
    };
    const look = pick("looks", old.look);
    const job = pick("jobs", old.job);
    const trait = D.traits.find((t) => t.key === "koukatsu");
    return evaluate(look, job, trait, Object.assign({}, drawStats(0, look), drawStats(1, job)));
  }

  function stealScene(old) {
    const nu = drawStealer(old);
    S.result = nu;
    const rv = $("#reveal");
    SOUND.play("matta");
    if (navigator.vibrate) navigator.vibrate([100, 50, 200]);
    rv.classList.add("shake");
    $("#stealText").className = "steal-text show";
    $("#revealStamp").classList.add("drop");
    later(() => {
      // 前の彼が吹き飛び、横から別の男が彼女をさらっていく
      rv.classList.remove("shake");
      $("#revealBoy").classList.add("kicked");
      $("#revealBubble").textContent = "";
    }, 1100);
    later(() => {
      $("#stealText").className = "steal-text";
      rv.className = "screen active fx-dark";
      $(".reveal-label").textContent = "横から、別の男が現れた――";
      const boy = $("#revealBoy");
      boy.className = "reveal-boy steal-in";
      boy.innerHTML = ART.boySVG(nu.parts) + `<div class="steal-girl">${ART.girlSVG()}</div>`;
      SOUND.play("villain");
      $("#revealStamp").className = "reveal-stamp";
      $("#revealStamp").innerHTML = "略奪成立<small>※もちろん拒否権はありません</small>";
    }, 1900);
    let i = 0;
    const text = nu.line;
    later(function type() {
      $("#revealBubble").textContent = text.slice(0, ++i);
      if (i % 2) SOUND.play("type");
      if (i < text.length) later(type, 55);
      else later(() => {
        $("#revealStamp").classList.add("show");
        SOUND.play("stamp");
        later(() => showResult(nu, false), 2200);
      }, 500);
    }, 3300);
  }

  // ---------- 結果 ----------
  function showResult(res, shared) {
    clearTimers();
    S.result = res;
    S.shared = shared;
    const card = $("#card");
    const fx = res.combo && res.combo.effect ? res.combo.effect : "none";
    card.className = `card fx-${fx} rank-${res.rank === "伝説" ? "L" : res.rank}`;
    const chip = (label, it) => `<div class="chip r-${it.rarity}"><span>${label}</span><b>${it.rarity}</b>${it.name.replace(/な$/, "")}</div>`;
    card.innerHTML = `
      <div class="card-rank"><span>RANK</span>${res.rank}</div>
      <div class="card-boy">${ART.boySVG(res.parts)}</div>
      <div class="card-title">${res.title}</div>
      <div class="card-name">${res.name}</div>
      <div class="card-spec">${res.spec}</div>
      <div class="card-line">「${res.line}」</div>
      ${res.combo ? `<div class="card-combo"><b>役：${res.combo.name}</b><span>${res.combo.comment}</span></div>` : ""}
      <div class="chips">${chip("見た目", { rarity: res.look.rarity, name: `${res.look.name}<br>${res.age}歳・${res.height}cm` })}${chip("職業", { rarity: res.job.rarity, name: `${res.job.name}<br>年収${fmtIncome(res.income)}` })}${chip("性格", { rarity: res.trait.rarity, name: res.trait.label || res.trait.name })}</div>`;
    $("#resultHead").textContent = shared ? "シェアされた運命の彼" : "あなたの運命の彼";
    $("#againBtn").textContent = shared ? "わたしも運命の彼を探す" : "もう一度";
    $("#shareBtn").style.display = shared ? "none" : "";
    show("result");
    $("#result .result-scroll").scrollTop = 0;
    if (shared) { SOUND.playBGM("result"); return; }
    // ランク別のジングル → 役の音 → 結果BGM
    SOUND.play(`rank${res.rank === "伝説" ? "L" : res.rank}`);
    const jingle = res.rank === "伝説" ? 2600 : res.rank === "S" ? 2300 : 1500;
    if (res.combo) later(() => SOUND.play("combo"), jingle);
    later(() => SOUND.playBGM("result"), jingle + (res.combo ? 900 : 300));
  }

  function pageUrl() {
    return SITE_URL || `${location.origin}${location.pathname}`;
  }

  function shareText(res) {
    return `世界で女の子が私ひとりになった結果…\n\n運命の彼は【${res.name}】でした💍\n${res.spec}\nランク：${res.rank}「${res.title}」` +
      (res.combo ? `\n役：${res.combo.name}` : "") + `\n\n#${HASHTAG}\n`;
  }

  function shareToX() {
    const res = S.result;
    const url = `${pageUrl()}?r=${res.code}`;
    const intent = `https://x.com/intent/post?text=${encodeURIComponent(shareText(res))}&url=${encodeURIComponent(url)}`;
    window.open(intent, "_blank", "noopener");
  }

  // 結果カードを画像にする（1080x1350）
  async function makeImage(res) {
    const W = 1080, H = 1350;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    try { await document.fonts.load('60px "Mochiy Pop One"'); await document.fonts.load('800 40px "M PLUS Rounded 1c"'); } catch (e) { /* フォントが無くても描く */ }
    const POP = '"Mochiy Pop One", "M PLUS Rounded 1c", sans-serif';
    const RND = '"M PLUS Rounded 1c", sans-serif';

    const fx = res.combo && res.combo.effect;
    const bg = g.createLinearGradient(0, 0, 0, H);
    if (fx === "dark") { bg.addColorStop(0, "#14001f"); bg.addColorStop(1, "#5a0026"); }
    else if (fx === "space") { bg.addColorStop(0, "#020824"); bg.addColorStop(1, "#24307a"); }
    else if (fx === "gold") { bg.addColorStop(0, "#5a3b00"); bg.addColorStop(1, "#d4a017"); }
    else { bg.addColorStop(0, "#2a1257"); bg.addColorStop(1, "#ff5ea8"); }
    g.fillStyle = bg; g.fillRect(0, 0, W, H);

    // 背景のきらきら
    g.fillStyle = "rgba(255,255,255,.5)";
    for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(Math.random() * W, Math.random() * 700, Math.random() * 3 + 1, 0, 7); g.fill(); }

    g.textAlign = "center";
    g.fillStyle = "#fff";
    g.font = `40px ${POP}`;
    g.fillText("世界で女の子が私ひとりになった結果…", W / 2, 90);

    // 彼
    const img = new Image();
    const svg = ART.boySVG(res.parts, { size: 480 });
    await new Promise((ok) => { img.onload = ok; img.onerror = ok; img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });
    g.save();
    g.beginPath(); g.arc(W / 2, 440, 300, 0, 7); g.fillStyle = "rgba(255,255,255,.18)"; g.fill();
    g.beginPath(); g.arc(W / 2, 440, 300, 0, 7); g.clip();
    g.drawImage(img, W / 2 - 240, 170, 480, 720);
    g.restore();

    // ランク
    g.fillStyle = "#ffe14f";
    g.beginPath(); g.arc(W - 150, 220, 105, 0, 7); g.fill();
    g.fillStyle = "#2a1257";
    g.font = `28px ${POP}`; g.fillText("RANK", W - 150, 180);
    g.font = `${res.rank === "伝説" ? 64 : 96}px ${POP}`; g.fillText(res.rank, W - 150, res.rank === "伝説" ? 270 : 285);

    // 下のパネル
    const py = 780;
    g.fillStyle = "#fff";
    roundRect(g, 50, py, W - 100, H - py - 110, 40); g.fill();
    g.fillStyle = "#ff3d8b";
    g.font = `38px ${POP}`;
    g.fillText(res.title, W / 2, py + 70);
    g.fillStyle = "#2a1257";
    let y = wrap(g, res.name, W / 2, py + 145, W - 180, 62, `54px ${POP}`);
    g.fillStyle = "#ff3d8b";
    g.font = `800 36px ${RND}`;
    g.fillText(res.spec, W / 2, y - 6);
    y += 44;
    g.fillStyle = "#555";
    y = wrap(g, `「${res.line}」`, W / 2, y + 20, W - 200, 46, `800 34px ${RND}`);
    if (res.combo) {
      g.fillStyle = "#ff3d8b";
      g.font = `36px ${POP}`;
      g.fillText(`役：${res.combo.name}`, W / 2, Math.min(y + 40, H - 140));
    }
    g.fillStyle = "#fff";
    g.font = `40px ${POP}`;
    g.fillText(`#${HASHTAG}`, W / 2, H - 45);
    return c;
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  // 日本語は1文字ずつ折り返す（行の長さがそろうように）。次の行の y を返す。
  function wrap(g, text, x, y, maxW, lh, font) {
    g.font = font;
    const lines = Math.ceil(g.measureText(text).width / maxW);
    maxW = Math.min(maxW, g.measureText(text).width / lines + g.measureText("あ").width);
    let line = "";
    for (const ch of text) {
      if (g.measureText(line + ch).width > maxW && line) { g.fillText(line, x, y); y += lh; line = ch; }
      else line += ch;
    }
    if (line) g.fillText(line, x, y);
    return y + lh;
  }

  async function saveImage() {
    const btn = $("#saveBtn");
    btn.disabled = true;
    try {
      const c = await makeImage(S.result);
      const blob = await new Promise((ok) => c.toBlob(ok, "image/png"));
      const file = new File([blob], "unmei-no-kare.png", { type: "image/png" });
      const touch = matchMedia("(pointer: coarse)").matches;
      if (touch && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: shareText(S.result) });
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      }
      SOUND.play("saved");
    } catch (e) {
      if (e && e.name !== "AbortError") toast("画像を保存できませんでした");
    } finally {
      btn.disabled = false;
    }
  }

  // ---------- 起動 ----------
  function init() {
    $("#bg").innerHTML = ART.crossingSVG();
    $("#titleGirl").innerHTML = ART.girlSVG("happy");

    const sb = $("#soundBtn");
    sb.textContent = SOUND.on ? "🔊" : "🔇";
    sb.addEventListener("click", () => { sb.textContent = SOUND.toggle() ? "🔊" : "🔇"; SOUND.play("toggle"); });

    // ブラウザは最初のタップまで音を出せないので、最初のタップでBGMを始める
    document.addEventListener("pointerdown", () => {
      SOUND.init();
      if ($("#title").classList.contains("active")) SOUND.playBGM("title");
      else if ($("#result").classList.contains("active")) SOUND.playBGM("result");
    }, { once: true, capture: true });

    // 求婚者がいないところをタップしたら空振りの音
    $("#field").addEventListener("pointerdown", (e) => { if (S.running && e.target.id === "field") SOUND.play("miss"); });

    $("#startBtn").addEventListener("click", () => { SOUND.init(); SOUND.play("start"); startIntro(); });
    $("#intro").addEventListener("pointerdown", () => { SOUND.play("click"); startGame(); });
    $("#shareBtn").addEventListener("click", () => { SOUND.play("click"); shareToX(); });
    $("#saveBtn").addEventListener("click", () => { SOUND.play("click"); saveImage(); });
    $("#againBtn").addEventListener("click", () => {
      SOUND.init(); SOUND.play("click");
      if (S.shared) startIntro(); else startGame();
    });
    $("#toTitleBtn").addEventListener("click", () => { SOUND.play("click"); toTitle(); });
    $("#againBtn").addEventListener("pointerdown", () => SOUND.stopBGM(0.3));

    // シェアされたURLから来た人には、まずその結果を見せる
    const q = new URLSearchParams(location.search);
    S.forceKakutei = q.has("kakutei");
    S.forcePromo = q.has("promo");
    S.forceSteal = q.has("steal");
    const shared = decode(q.get("r"));
    if (shared) showResult(shared, true);
    if (q.has("r")) history.replaceState(null, "", location.pathname + (S.forceKakutei ? "?kakutei" : ""));
  }

  // 確認用に一部を公開
  window.__game = { evaluate, decode, makeImage, showResult, startReveal };

  init();
})();
