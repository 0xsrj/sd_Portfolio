'use strict';
// The sun wheel: an original line drawing inspired by the chariot wheels of the Konark Sun Temple
// (Suraj = sun). Every stroke uses pathLength="1" so CSS can draw it in with stroke-dashoffset.
// --d on each element staggers the drawing order from the hub outwards.

function wheel({ cls = 'wheel', title = '' } = {}) {
  const out = [];
  let d = 0;
  const f = (n) => Math.round(n * 100) / 100;
  const pol = (r, a) => [f(r * Math.cos((a - 90) * Math.PI / 180)), f(r * Math.sin((a - 90) * Math.PI / 180))];
  const circle = (r, c, delay) => out.push(`<circle pathLength="1" r="${r}" class="${c}" style="--d:${delay}"/>`);
  const line = (a, b, c, delay) => out.push(`<path pathLength="1" d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" class="${c}" style="--d:${delay}"/>`);

  circle(3.2, 'w-axle', d++);
  circle(10, 'w-hub', d++);
  // lotus hub: 8 petals
  for (let i = 0; i < 8; i++) {
    const a = i * 45;
    const p0 = pol(10, a - 14); const p1 = pol(19, a); const p2 = pol(10, a + 14); const c0 = pol(18, a - 16); const c1 = pol(18, a + 16);
    out.push(`<path pathLength="1" d="M${p0[0]} ${p0[1]}Q${c0[0]} ${c0[1]} ${p1[0]} ${p1[1]}Q${c1[0]} ${c1[1]} ${p2[0]} ${p2[1]}" class="w-petal" style="--d:${d + i * 0.3}"/>`);
  }
  d += 3;
  circle(21, 'w-hub2', d++);
  // 8 major spokes (pairs of lines) and 8 minor spokes
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5;
    if (i % 2 === 0) {
      line(pol(21, a - 4), pol(80, a - 2), 'w-spoke', d + i * 0.25);
      line(pol(21, a + 4), pol(80, a + 2), 'w-spoke', d + i * 0.25);
    } else {
      line(pol(21, a), pol(80, a), 'w-spoke w-minor', d + i * 0.25);
    }
  }
  d += 5;
  // medallions on the major spokes, beads on the minor ones
  for (let i = 0; i < 8; i++) {
    const [x, y] = pol(52, i * 45);
    out.push(`<circle pathLength="1" cx="${x}" cy="${y}" r="7.5" class="w-med" style="--d:${d + i * 0.3}"/>`);
    out.push(`<circle pathLength="1" cx="${x}" cy="${y}" r="3.4" class="w-med2" style="--d:${d + 1 + i * 0.3}"/>`);
    const [bx, by] = pol(56, i * 45 + 22.5);
    out.push(`<circle cx="${bx}" cy="${by}" r="1.6" class="w-dot" style="--d:${d + 2 + i * 0.3}"/>`);
  }
  d += 4;
  circle(80, 'w-rim', d++);
  circle(86, 'w-rim w-rim2', d++);
  circle(96, 'w-rim w-outer', d++);
  // 32 rim beads
  for (let i = 0; i < 32; i++) {
    const [x, y] = pol(91, i * 11.25);
    out.push(`<circle cx="${x}" cy="${y}" r="1.5" class="w-dot" style="--d:${d + i * 0.12}"/>`);
  }
  return `<svg class="${cls}" viewBox="-100 -100 200 200" ${title ? `role="img" aria-label="${title}"` : 'aria-hidden="true" focusable="false"'}>${out.join('')}</svg>`;
}

module.exports = { wheel };
