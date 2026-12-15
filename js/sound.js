// 効果音とBGM（音声ファイルを使わず WebAudio で合成）
window.SOUND = (function () {
  "use strict";
  let ctx = null;
  let on = localStorage.getItem("sound") !== "off";
  let noiseBuf = null;
  let master = null;

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // 画面を離れたら音を止め、戻ったら再開
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) ctx.suspend(); else ctx.resume();
      });
    }
    if (ctx.state === "suspended") ctx.resume();
  }

  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const now = () => ctx.currentTime;

  // at を指定すると絶対時刻、when なら今からの秒数で鳴らす
  function tone(freq, dur, opt) {
    if (!on || !ctx) return;
    opt = opt || {};
    const t = opt.at != null ? opt.at : now() + (opt.when || 0);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = opt.type || "square";
    o.frequency.setValueAtTime(freq, t);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t + dur);
    if (opt.vib) { // ビブラート
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.frequency.value = opt.vib; lg.gain.value = freq * 0.03;
      l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur + 0.05);
    }
    const v = opt.vol || 0.06;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (opt.attack || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(opt.dest || master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function noise(dur, opt) {
    if (!on || !ctx) return;
    opt = opt || {};
    const t = opt.at != null ? opt.at : now() + (opt.when || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = opt.filter || "highpass";
    f.frequency.setValueAtTime(opt.freq || 7000, t);
    if (opt.freqTo) f.frequency.exponentialRampToValueAtTime(opt.freqTo, t + dur);
    const g = ctx.createGain();
    const v = opt.vol || 0.05;
    if (opt.swell) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.8); }
    else g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(opt.dest || master);
    src.start(t);
    src.stop(t + dur + 0.05);
  }

  const chord = (ns, dur, opt) => ns.forEach((n) => tone(midi(n), dur, opt));
  const arp = (ns, gap, dur, opt) => ns.forEach((n, i) => tone(midi(n), dur, Object.assign({}, opt, { when: (opt && opt.when || 0) + i * gap })));

  // ---------- 効果音 ----------
  let lastShout = 0;
  const SFX = {
    // 画面・ボタン
    click: () => tone(880, 0.08, { type: "triangle", vol: 0.08 }),
    toggle: () => arp([72, 79], 0.06, 0.1, { type: "triangle", vol: 0.08 }),
    start: () => { arp([72, 76, 79, 84], 0.07, 0.18, { type: "square", vol: 0.05 }); chord([72, 76, 79, 84], 0.5, { type: "triangle", vol: 0.04, when: 0.3 }); },
    saved: () => arp([84, 88, 91], 0.07, 0.25, { type: "triangle", vol: 0.07 }),

    // オープニング
    line: () => { tone(midi(88), 0.3, { type: "sine", vol: 0.08 }); tone(midi(95), 0.4, { type: "sine", vol: 0.03, when: 0.04 }); },
    surprise: () => tone(300, 0.35, { type: "sine", to: 1200, vol: 0.12, vib: 18 }),
    rush: () => {
      for (let i = 0; i < 14; i++) tone(180 + Math.random() * 320, 0.2, { type: "sawtooth", vol: 0.025, when: i * 0.05, vib: 9 });
      noise(1.2, { filter: "lowpass", freq: 600, vol: 0.12, swell: true });
    },

    // ラウンド
    round: () => { noise(0.35, { filter: "bandpass", freq: 600, freqTo: 5000, vol: 0.15 }); arp([79, 84], 0.12, 0.2, { type: "square", vol: 0.05, when: 0.2 }); },
    go: () => { tone(midi(84), 0.12, { type: "square", vol: 0.06 }); tone(midi(96), 0.3, { type: "square", vol: 0.05, when: 0.1 }); },
    tick: () => tone(1400, 0.03, { vol: 0.02 }),
    shout: () => { // 求婚者の「結婚して！」っぽい声
      if (!ctx || now() - lastShout < 0.25) return;
      lastShout = now();
      const f = 260 + Math.random() * 260;
      tone(f, 0.09, { type: "square", vol: 0.025, to: f * 1.3 });
      tone(f * 1.2, 0.14, { type: "square", vol: 0.025, when: 0.09, to: f * 0.9, vib: 25 });
    },
    spawn: () => tone(500, 0.08, { type: "triangle", to: 700, vol: 0.03 }),
    ssr: () => arp([84, 88, 91, 96], 0.06, 0.12, { type: "triangle", vol: 0.07 }),
    miss: () => noise(0.12, { filter: "bandpass", freq: 3000, freqTo: 800, vol: 0.08 }),
    warn: () => tone(440, 0.1, { type: "sawtooth", vol: 0.04 }),
    timeout: () => { tone(400, 0.5, { type: "sawtooth", to: 120, vol: 0.07 }); tone(300, 0.5, { type: "square", to: 90, vol: 0.03 }); },

    // 選んだとき
    pick: () => {
      tone(140, 0.25, { type: "sine", to: 50, vol: 0.3 });                 // ドン
      noise(0.15, { filter: "lowpass", freq: 1500, vol: 0.12 });
      arp([84, 88, 91, 96, 100], 0.035, 0.15, { type: "triangle", vol: 0.06, when: 0.05 }); // キラーン
    },
    flee: () => noise(0.4, { filter: "bandpass", freq: 2500, freqTo: 400, vol: 0.07 }),
    rarN: () => tone(midi(72), 0.2, { type: "triangle", vol: 0.08 }),
    rarR: () => arp([76, 81], 0.08, 0.22, { type: "triangle", vol: 0.08 }),
    rarSR: () => { arp([79, 84, 88, 91], 0.06, 0.3, { type: "triangle", vol: 0.08 }); chord([91, 96], 0.6, { type: "sine", vol: 0.04, when: 0.25 }); },
    rarSSR: () => {
      arp([72, 76, 79, 84, 88, 91, 96, 100], 0.04, 0.25, { type: "square", vol: 0.04 });
      chord([84, 88, 91, 96], 1.0, { type: "sawtooth", vol: 0.025, when: 0.35 });
      noise(0.6, { vol: 0.05, freq: 6000, when: 0.35 });
    },
    stop: () => tone(220, 0.12, { type: "square", vol: 0.06 }),

    // 彼の登場
    drumroll: () => {
      for (let i = 0; i < 22; i++) noise(0.05, { filter: "bandpass", freq: 1800, vol: 0.05 + i * 0.006, when: i * 0.05 });
      tone(140, 0.3, { type: "sine", to: 50, vol: 0.3, when: 1.1 });
      noise(0.6, { vol: 0.08, freq: 5000, when: 1.1 }); // シンバル
    },
    fanfare: () => {
      [72, 76, 79, 84, 79, 84].forEach((n, i) => tone(midi(n), i === 5 ? 0.7 : 0.14, { type: "square", vol: 0.05, when: i * 0.13 }));
      chord([60, 64, 67, 72], 0.9, { type: "triangle", vol: 0.05, when: 0.65 });
    },
    type: () => tone(1200 + Math.random() * 200, 0.03, { type: "square", vol: 0.015 }),
    stamp: () => { tone(120, 0.3, { type: "square", to: 50, vol: 0.14 }); noise(0.2, { filter: "lowpass", freq: 800, vol: 0.2 }); },

    // 結果のジングル（ランク別）
    rankC: () => [67, 66, 65, 64].forEach((n, i) => tone(midi(n - 12), i === 3 ? 0.8 : 0.3, { type: "sawtooth", vol: 0.05, when: i * 0.32, vib: i === 3 ? 6 : 0 })),
    rankB: () => { arp([72, 76, 79], 0.1, 0.2, { type: "triangle", vol: 0.07 }); chord([72, 76, 79], 0.5, { type: "triangle", vol: 0.04, when: 0.3 }); },
    rankA: () => { arp([72, 76, 79, 84], 0.09, 0.2, { type: "square", vol: 0.05 }); chord([72, 76, 79, 84], 0.8, { type: "triangle", vol: 0.05, when: 0.36 }); },
    rankS: () => {
      [72, 72, 72, 72, 68, 70, 72, 70, 72].forEach((n, i) => {
        const tt = [0, 0.12, 0.24, 0.36, 0.6, 0.84, 1.08, 1.26, 1.38][i];
        tone(midi(n + 12), i === 8 ? 0.9 : 0.12, { type: "square", vol: 0.05, when: tt });
      });
      chord([60, 64, 67, 72], 1.0, { type: "sawtooth", vol: 0.025, when: 1.38 });
    },
    rankL: () => {
      SFX.rankS();
      arp([84, 88, 91, 96, 100, 103, 108], 0.05, 0.3, { type: "triangle", vol: 0.05, when: 1.5 });
      noise(1.0, { vol: 0.06, freq: 6000, when: 1.4 });
    },
    combo: () => { tone(midi(96), 0.12, { type: "square", vol: 0.04 }); tone(midi(100), 0.12, { type: "square", vol: 0.04, when: 0.1 }); chord([96, 100, 103], 0.6, { type: "triangle", vol: 0.05, when: 0.2 }); },

    // 確定演出
    blackout: () => { tone(90, 0.6, { type: "sine", to: 40, vol: 0.25 }); noise(0.4, { filter: "lowpass", freq: 400, vol: 0.15 }); },
    kyuin: () => { // パチンコの「キュイーン」
      tone(400, 0.7, { type: "sawtooth", to: 2400, vol: 0.06 });
      tone(800, 0.7, { type: "square", to: 4800, vol: 0.03 });
      tone(2400, 0.5, { type: "sawtooth", vol: 0.05, when: 0.7 });
    },
    gekiatsu: () => { chord([72, 76, 79], 0.25, { type: "sawtooth", vol: 0.05 }); noise(0.3, { vol: 0.1, freq: 3000 }); },
    kakutei: () => {
      arp([72, 76, 79, 84, 88, 91, 96], 0.04, 0.1, { type: "square", vol: 0.04 });
      chord([72, 76, 79, 84], 0.9, { type: "sawtooth", vol: 0.035, when: 0.3 });
      noise(0.5, { vol: 0.1, freq: 2000, when: 0.3 });
    },
    // 横取り「ちょっと待ったー！」
    matta: () => {
      tone(900, 0.35, { type: "sawtooth", to: 80, vol: 0.06 }); // レコードを止めるキュッ
      noise(0.3, { filter: "bandpass", freq: 3000, freqTo: 300, vol: 0.15 });
      tone(90, 0.5, { type: "sine", to: 35, vol: 0.35, when: 0.35 }); // ドン
      noise(0.3, { filter: "lowpass", freq: 600, vol: 0.2, when: 0.35 });
    },
    villain: () => { // ジャジャジャーン（悪役のテーマ）
      [0, 0.22, 0.44].forEach((w) => chord([45, 52, 57], 0.18, { type: "sawtooth", vol: 0.05, when: w }));
      chord([44, 51, 56, 59], 1.1, { type: "sawtooth", vol: 0.05, when: 0.7 });
      tone(55, 1.1, { type: "sine", vol: 0.25, when: 0.7 });
    },
    // 愛の力でランクアップ
    promo: () => { // ドクン…ドクン…と鼓動が速くなり、キラキラ上昇
      [0, 0.45, 0.8, 1.05, 1.25].forEach((w) => { tone(70, 0.18, { type: "sine", to: 45, vol: 0.35, when: w }); tone(60, 0.16, { type: "sine", to: 40, vol: 0.25, when: w + 0.12 }); });
      tone(300, 1.3, { type: "triangle", to: 1800, vol: 0.04, when: 0.1 });
      arp([84, 88, 91, 96, 91, 96, 100], 0.12, 0.2, { type: "sine", vol: 0.04, when: 0.4 });
    },
    rankup: () => { // パキーン！＋上昇アルペジオ＋和音
      noise(0.5, { vol: 0.12, freq: 5000 });
      tone(1760, 0.4, { type: "square", vol: 0.04 });
      arp([72, 79, 84, 88, 91, 96, 100, 103], 0.035, 0.2, { type: "square", vol: 0.045, when: 0.05 });
      chord([76, 79, 84, 88], 1.1, { type: "sawtooth", vol: 0.03, when: 0.35 });
    },
    cutin: () => {
      noise(0.25, { filter: "lowpass", freq: 900, vol: 0.22 });
      tone(110, 0.3, { type: "sine", to: 40, vol: 0.3 });
      chord([79, 83, 86, 91], 0.7, { type: "square", vol: 0.03, when: 0.05 });
    },
  };

  // ---------- BGM ----------
  // 各曲は 16分音符単位の関数。i は何番目の16分音符か。
  const SONGS = {
    // タイトル：ほのぼのポップ
    title: {
      bpm: 116, vol: 0.55,
      chords: [[53, 57, 60], [55, 59, 62], [52, 55, 59], [57, 60, 64]],
      melody: [
        [77, 0, 76, 0, 74, 0, 72, 0, 74, 0, 0, 0, 72, 0, 0, 0],
        [71, 0, 72, 0, 74, 0, 79, 0, 77, 0, 76, 0, 74, 0, 0, 0],
        [76, 0, 74, 0, 72, 0, 71, 0, 72, 0, 0, 0, 76, 0, 0, 0],
        [74, 0, 72, 0, 69, 0, 71, 0, 72, 0, 0, 0, 0, 0, 0, 0],
      ],
      step(t, s, ch, m, d, len) {
        if (s % 8 === 0) tone(120, 0.15, { type: "sine", to: 50, vol: 0.25, at: t, dest: d });
        if (s % 4 === 2) noise(0.04, { vol: 0.03, at: t, dest: d });
        if (s % 4 === 0) tone(midi(ch[0] - 12), len * 3, { type: "triangle", vol: 0.13, at: t, dest: d });
        if (s % 4 === 2) ch.forEach((n) => tone(midi(n + 12), len * 2, { type: "triangle", vol: 0.025, at: t, dest: d }));
        if (m) { tone(midi(m), len * 3.5, { type: "sine", vol: 0.08, at: t, dest: d }); tone(midi(m + 12), len * 2, { type: "sine", vol: 0.015, at: t, dest: d }); }
      },
    },
    // ゲーム中：せかせか
    game: {
      bpm: 150, vol: 0.5,
      chords: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]],
      melody: [
        [81, 0, 79, 81, 0, 76, 0, 74, 76, 0, 0, 0, 72, 74, 76, 0],
        [77, 0, 76, 77, 0, 72, 0, 69, 72, 0, 0, 0, 74, 72, 69, 0],
        [79, 0, 77, 79, 0, 74, 0, 71, 74, 0, 0, 0, 76, 74, 71, 0],
        [80, 0, 0, 76, 0, 0, 80, 0, 83, 0, 0, 0, 80, 0, 76, 0],
      ],
      step(t, s, ch, m, d, len) {
        if (s % 4 === 0) tone(150, 0.16, { type: "sine", to: 45, vol: 0.4, at: t, dest: d });
        if (s === 4 || s === 12) noise(0.1, { filter: "bandpass", freq: 1800, vol: 0.18, at: t, dest: d });
        if (s % 2 === 0) noise(s % 4 === 2 ? 0.08 : 0.03, { vol: 0.05, at: t, dest: d });
        if (s % 2 === 0) tone(midi(ch[0] - 12 + (s % 4 === 2 ? 12 : 0)), len * 1.4, { type: "square", vol: 0.06, at: t, dest: d });
        if (s % 4 === 2) ch.forEach((n) => tone(midi(n + 12), len * 0.9, { type: "sawtooth", vol: 0.015, at: t, dest: d }));
        if (m) tone(midi(m), len * 1.5, { type: "square", vol: 0.035, at: t, dest: d });
      },
    },
    // 確定演出：派手
    fever: {
      bpm: 168, vol: 0.8,
      chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],
      melody: [[0, 0, 76, 0, 79, 0, 76, 72, 0, 76, 0, 79, 72, 0, 76, 0]],
      step(t, s, ch, m, d, len) {
        if (s % 4 === 0) tone(150, 0.18, { type: "sine", to: 45, vol: 0.5, at: t, dest: d });
        if (s % 4 === 2) noise(0.05, { vol: 0.12, at: t, dest: d });
        if (s === 4 || s === 12) noise(0.12, { filter: "bandpass", freq: 1800, vol: 0.25, at: t, dest: d });
        if (s % 2 === 0) tone(midi(ch[0] - 12), len * 1.6, { type: "square", vol: 0.09, at: t, dest: d });
        tone(midi(ch[s % 3] + 24), len * 0.8, { type: "square", vol: 0.025, at: t, dest: d });
        if (m) {
          const n = m + (ch[0] - 60); // コードに合わせて移調
          tone(midi(n + 12), len * 1.8, { type: "sawtooth", vol: 0.05, at: t, dest: d });
          tone(midi(n + 12) * 1.005, len * 1.8, { type: "sawtooth", vol: 0.03, at: t, dest: d });
        }
      },
    },
    // 結果：ウェディング風
    result: {
      bpm: 96, vol: 0.55,
      chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],
      melody: [
        [72, 0, 0, 0, 72, 0, 74, 0, 76, 0, 0, 0, 76, 0, 0, 0],
        [77, 0, 76, 0, 74, 0, 72, 0, 74, 0, 0, 0, 0, 0, 0, 0],
        [72, 0, 74, 0, 76, 0, 77, 0, 79, 0, 0, 0, 81, 0, 79, 0],
        [77, 0, 76, 0, 74, 0, 71, 0, 72, 0, 0, 0, 0, 0, 0, 0],
      ],
      step(t, s, ch, m, d, len) {
        if (s === 0) ch.forEach((n) => tone(midi(n), len * 15, { type: "sine", vol: 0.035, attack: 0.3, at: t, dest: d }));
        if (s % 8 === 0) { tone(midi(ch[0] - 12), len * 6, { type: "triangle", vol: 0.12, at: t, dest: d }); tone(110, 0.15, { type: "sine", to: 50, vol: 0.15, at: t, dest: d }); }
        if (s % 2 === 0) tone(midi(ch[(s / 2) % 3] + 24), len * 2, { type: "triangle", vol: 0.02, at: t, dest: d });
        if (m) { tone(midi(m), len * 3.5, { type: "sine", vol: 0.08, at: t, dest: d }); tone(midi(m + 24), len * 1.5, { type: "sine", vol: 0.012, at: t, dest: d }); }
      },
    },
  };

  const BGM = { name: null, want: null, timer: 0, next: 0, step: 0, gain: null };

  function startSong(name) {
    const song = SONGS[name];
    const len = 60 / song.bpm / 4;
    const g = ctx.createGain();
    g.gain.value = song.vol;
    g.connect(master);
    BGM.name = name;
    BGM.gain = g;
    BGM.next = now() + 0.08;
    BGM.step = 0;
    BGM.timer = setInterval(() => {
      while (BGM.next < now() + 0.15) {
        const i = BGM.step++;
        const bar = Math.floor(i / 16);
        const s = i % 16;
        const ch = song.chords[bar % song.chords.length];
        const m = song.melody[bar % song.melody.length][s];
        song.step(BGM.next, s, ch, m, g, len);
        BGM.next += len;
      }
    }, 30);
  }

  function stopSong(fade) {
    if (!BGM.timer) return;
    clearInterval(BGM.timer);
    BGM.timer = 0;
    BGM.name = null;
    const g = BGM.gain;
    const t = now();
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0.0001, t + (fade == null ? 0.5 : fade));
    setTimeout(() => g.disconnect(), 2500);
  }

  // 同じ曲が流れていれば何もしない
  function playBGM(name) {
    BGM.want = name;
    if (!on || !ctx) return;
    if (BGM.name === name && BGM.timer) return;
    stopSong(0.3);
    startSong(name);
  }

  function stopBGM(fade) {
    BGM.want = null;
    if (ctx) stopSong(fade);
  }

  return {
    init,
    play(name) { if (on && ctx && SFX[name]) SFX[name](); },
    playBGM,
    stopBGM,
    get on() { return on; },
    toggle() {
      on = !on;
      localStorage.setItem("sound", on ? "on" : "off");
      init();
      if (!on) { const w = BGM.want; stopSong(0.05); BGM.want = w; }
      else if (BGM.want) playBGM(BGM.want);
      return on;
    },
  };
})();
