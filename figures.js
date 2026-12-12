// All marks are drawn in the site's ink colour. These figures can appear more
// than once on the same page without shared SVG identifiers.
(() => {
  function frame(label, artwork) {
    return `<svg viewBox="0 0 560 340" xmlns="http://www.w3.org/2000/svg"
      role="img" aria-label="${label}" fill="currentColor"
      style="font-family:Inter,system-ui,sans-serif;letter-spacing:normal;font-weight:450;font-variant-numeric:tabular-nums">
      ${artwork}
    </svg>`;
  }

  // A seeded random walk illustrates the method, independent of the market
  // sample in the study. Reuse the same paths in both language versions.
  function pathFan() {
    let seed = 237;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const paths = Array.from({ length: 70 }, () => {
      let y = 154;
      let d = 'M40 154';
      for (let x = 44; x <= 520; x += 4) {
        const step = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
        y -= 3.1 * step;
        d += ` ${x} ${y.toFixed(1)}`;
      }
      return { d, y: y.toFixed(1) };
    });
    const highlights = [paths[16], paths[56], paths[64]];
    return `<g fill="none" stroke="currentColor" stroke-linejoin="round">
      <path opacity=".18" stroke-dasharray="3 5" d="M40 154H520"/>
      <g stroke-opacity=".19">${paths.map(p => `<path d="${p.d}"/>`).join('')}</g>
      <g class="ghost" stroke-width="2" stroke-opacity=".91">${highlights.map(p => `<path d="${p.d}"/>`).join('')}</g>
      <g class="paths" stroke-width="2" stroke-opacity=".91">${highlights.map(p => `<path pathLength="1" d="${p.d}"/>`).join('')}</g>
    </g>
    <circle cx="40" cy="154" r="4"/>
    ${highlights.map(p => `<circle class="path-end" cx="520" cy="${p.y}" r="4"/>`).join('')}`;
  }

  const fan = pathFan();
  function bonds(zh) {
    const label = zh ? '蒙特卡洛模拟示意' : 'Illustrative Monte Carlo simulation';
    return frame(label, fan + `<text x="280" y="298" font-size="22" text-anchor="middle">${label}</text>`);
  }

  // Kingsley Liu, AP Research, pages 14–15. Both series begin at zero
  // and share the same scale. The second series uses a fine striped fill.
  function sentiment(zh) {
    const series = [
      { company: zh ? '苹果' : 'Apple', news: 0.78, social: 0.71 },
      { company: zh ? '小米' : 'Xiaomi', news: 0.69, social: 0.84 }
    ];
    const news = zh ? '新闻' : 'News';
    const social = zh ? '社交媒体' : 'Social media';
    const metric = zh ? '皮尔逊相关系数' : 'Pearson r';
    const label = [metric, ...series.map(s => `${s.company} · ${news} ${s.news}, ${social} ${s.social}`)].join('. ');
    function mark(x, y, width, height, striped) {
      if (!striped) return `<rect x="${x}" y="${y}" width="${width}" height="${height}"/>`;
      return `<path stroke="currentColor" stroke-width="${height}" stroke-dasharray="1.65 2.35"
        d="M${x} ${y + height / 2}h${width}"/>`;
    }
    function bar(value, y, striped) {
      const width = Math.round(value * 356);
      const shape = mark(154, y, width, 34, striped);
      return `<g class="ghost">${shape}</g><g class="data-bar" style="--delay:${(y-104)*1.7}ms">${shape}</g>` +
        `<text class="data-value" x="${168 + width}" y="${y + 25}" font-size="23">${value.toFixed(2)}</text>`;
    }
    return frame(label, `<g font-size="21">
      ${mark(40, 39, 24, 18, false)}<text x="74" y="56">${news}</text>
      ${mark(156, 39, 24, 18, true)}<text x="190" y="56">${social}</text>
      <text text-anchor="end" x="520" y="56" opacity=".8">${metric}</text>
    </g>
    ${series.map((s, i) => {
      const y = 104 + i * 116;
      return `<text x="40" y="${y + 47}" font-size="25" font-weight="550">${s.company}</text>
        ${bar(s.news, y, false)}${bar(s.social, y + 44, true)}`;
    }).join('')}`);
  }

  window.figure = (id, lang) => {
    if (id === 'bonds') return bonds(lang === 'zh');
    if (id === 'sentiment') return sentiment(lang === 'zh');
    return '';
  };
})();
