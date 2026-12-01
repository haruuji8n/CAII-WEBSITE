/* Learnzy polish: swaps emoji for hand-drawn SVG icons (same ink-outline style as the UI)
   and adds a 3D tilt on cards. Works on top of script.js without changing it.
   To add or change a picture, edit the def('emoji', svg) lines below. */
(() => {
  const K = '#1d2340', I = {};
  const g = b => `<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="${K}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" fill="none">${b}</g></svg>`;
  const hl = (x, y, r = 2.2) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .5}" transform="rotate(-38 ${x} ${y})" fill="#fff" opacity=".6" stroke="none"/>`;
  const dot = (x, y, r = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}" stroke="none"/>`;
  const def = (keys, svg) => keys.split(' ').forEach(k => I[k.replace(/\uFE0F/g, '')] = svg);

  /* ---- colours & shapes ---- */
  const ball = c => g(`<circle cx="12" cy="12" r="9" fill="${c}"/>${hl(8.3, 8.2, 2.8)}`);
  const sq = c => g(`<rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="${c}"/>${hl(8, 7.5, 2.6)}`);
  const poly = (d, c) => g(`<path d="${d}" fill="${c}"/>${hl(9, 8.5, 2)}`);
  def('🔴', ball('#ff5a43')); def('🔵', ball('#4aa8ff')); def('🟡', ball('#ffd23f')); def('🟢', ball('#35b779'));
  def('🟣', ball('#8a5cf6')); def('🟠', ball('#ff9a3d')); def('🟤', ball('#9a6a45')); def('⚫', ball('#2b2f4a')); def('⚪', ball('#ffffff'));
  def('🟥', sq('#ff5a43')); def('🟦', sq('#4aa8ff')); def('🟨', sq('#ffd23f')); def('🟩', sq('#35b779')); def('🟧', sq('#ff9a3d'));
  def('🔺', poly('M12 3l9.5 17.5h-19z', '#ff5a43'));
  def('🔶', poly('M12 2.5l9.5 9.5-9.5 9.5L2.5 12z', '#ff9a3d'));
  def('🔷', poly('M12 2.5l9.5 9.5-9.5 9.5L2.5 12z', '#4aa8ff'));
  def('⬟', poly('M12 2.5l9 6.5-3.5 11h-11L3 9z', '#35b779'));
  def('⬢', poly('M12 2.5l8.5 5v9l-8.5 5-8.5-5v-9z', '#8a5cf6'));
  def('🛑', g('<path d="M8.5 2.5h7l6 6v7l-6 6h-7l-6-6v-7z" fill="#ff5a43"/><rect x="6.5" y="10.5" width="11" height="3" fill="#fff" stroke="none"/>'));
  const star = 'M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.2l1.1-6.3L2.9 9.5l6.3-.9z';
  def('⭐ 🌟', g(`<path d="${star}" fill="#ffc928"/>${hl(9.5, 8.5, 1.8)}`));
  def('☆', g(`<path d="${star}" fill="#fff" opacity=".7"/>`));
  const heart = 'M12 20.5S3.5 15 3.5 8.8A4.6 4.6 0 0112 6.6a4.6 4.6 0 018.5 2.2C20.5 15 12 20.5 12 20.5z';
  def('❤ 💖', g(`<path d="${heart}" fill="#ff5a6a"/>${hl(7.5, 9, 1.8)}`)); def('🖤', g(`<path d="${heart}" fill="#4a4f6e"/>`));
  def('🌙', g('<path d="M19 14.5A8 8 0 019.5 5 8 8 0 1019 14.5z" fill="#ffe14d"/>'));
  def('☀', g('<circle cx="12" cy="12" r="5" fill="#ffc928"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2 2M16.700 16.700l2 2M18.700 5.300l-2 2M7.300 16.700l-2 2"/>'));
  def('☁', g('<path d="M7 18a4 4 0 01-.5-8 5.500 5.500 0 0110.500-1A4.500 4.500 0 0117 18z" fill="#fff"/>'));
  def('🌈', `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none"><path d="M2.500 19a9.500 9.500 0 0119 0" stroke="#ff5a43" stroke-width="2.600"/><path d="M5.500 19a6.500 6.500 0 0113 0" stroke="#ffc928" stroke-width="2.600"/><path d="M8.500 19a3.500 3.500 0 017 0" stroke="#4aa8ff" stroke-width="2.600"/></svg>`);

  /* ---- faces: animals, people, moods ---- */
  const eyes = (y = 12.5) => dot(9, y, 1.1) + dot(15, y, 1.1);
  const smile = '<path d="M10 16q2 1.8 4 0"/>';
  const F = (c, back = '', front = smile) => g(`${back}<circle cx="12" cy="13" r="8.5" fill="${c}"/>${hl(8, 8.5, 2.4)}${eyes()}${front}`);
  const nose = c => `<ellipse cx="12" cy="15" rx="1.6" ry="1.1" fill="${c}"/>`;
  const pt = c => `<path d="M4.3 10.5L4.8 3l5.4 3.8zM19.7 10.5L19.2 3l-5.4 3.8z" fill="${c}"/>`;
  const rd = c => `<circle cx="5.8" cy="6.2" r="3" fill="${c}"/><circle cx="18.2" cy="6.2" r="3" fill="${c}"/>`;
  const lg = c => `<ellipse cx="8.5" cy="5" rx="2.2" ry="5" fill="${c}"/><ellipse cx="15.5" cy="5" rx="2.2" ry="5" fill="${c}"/>`;
  const fl = c => `<ellipse cx="4.2" cy="11" rx="2.8" ry="5.2" fill="${c}"/><ellipse cx="19.8" cy="11" rx="2.8" ry="5.2" fill="${c}"/>`;
  def('🐱', F('#ffb347', pt('#ffb347'), nose('#ff7a8a') + '<path d="M12 16q-1.500 1.800-3 .6M12 16q1.500 1.800 3 .6"/>'));
  def('🐶', F('#f0d3a8', fl('#a8713f'), nose(K) + smile));
  def('🐰', F('#ffffff', lg('#ffffff'), nose('#ff7a8a') + smile));
  def('🐻 🐵', F('#b9824f', rd('#b9824f'), `<ellipse cx="12" cy="16" rx="3.200" ry="2.400" fill="#e8c9a0"/>${nose(K)}`));
  def('🐼', F('#ffffff', rd(K), `<ellipse cx="8.600" cy="12.500" rx="2" ry="2.600" fill="${K}"/><ellipse cx="15.400" cy="12.500" rx="2" ry="2.600" fill="${K}"/><circle cx="9" cy="12.300" r=".7" fill="#fff" stroke="none"/><circle cx="15" cy="12.300" r=".7" fill="#fff" stroke="none"/>${nose(K)}`));
  def('🐸', F('#6fd36f', '<circle cx="7.500" cy="5.500" r="3.200" fill="#6fd36f"/><circle cx="16.500" cy="5.500" r="3.200" fill="#6fd36f"/>', '<path d="M8.500 16.500q3.500 2.200 7 0"/>'));
  def('🦁', F('#f5b84a', '<circle cx="12" cy="13" r="11" fill="#c9772e"/>', nose('#8a4b22') + smile));
  def('🐯', F('#ff9a3d', rd('#ff9a3d'), '<path d="M12 6v3M8.500 7l1 2M15.500 7l-1 2"/>' + nose(K) + smile));
  def('🐷', F('#ffb6c8', pt('#ffb6c8'), `<ellipse cx="12" cy="16" rx="3.600" ry="2.600" fill="#ff8fa8"/>${dot(11, 16, .6)}${dot(13, 16, .6)}`));
  def('🐮', F('#ffffff', '<ellipse cx="4.500" cy="9" rx="2.600" ry="1.800" fill="#fff"/><ellipse cx="19.500" cy="9" rx="2.600" ry="1.800" fill="#fff"/>', `<ellipse cx="16" cy="9" rx="3" ry="2.200" fill="${K}" stroke="none"/><ellipse cx="12" cy="16.300" rx="4" ry="2.600" fill="#ffb6c8"/>`));
  def('🦊', F('#ff8a3d', pt('#ff8a3d'), `<path d="M5 14q7 7 14 0-3 5-7 5t-7-5z" fill="#fff"/>${nose(K)}`));
  def('🦄', F('#ffffff', '<path d="M12 1l-2 5h4z" fill="#ffc928"/>', `<path d="M5 9q3-3 7-2-1 4-7 2z" fill="#ff9ad0"/>${smile}`));
  def('🦓', F('#ffffff', rd(K), `<path d="M6 9l2 3M18 9l-2 3M12 5v3"/>${nose(K)}`));
  const S = (x, m) => g(`<circle cx="12" cy="12" r="9" fill="#ffd84a"/>${hl(8, 8, 2.4)}${x}${m}`);
  const star5 = tx => `<path transform="translate(${tx} 0)" d="M9 8.5l.8 1.700 1.900.3-1.400 1.300.3 1.900L9 12.800l-1.700.9.3-1.900-1.400-1.300 1.900-.3z" fill="#ff5a43" stroke-width="1"/>`;
  def('🙂', S(eyes(10.5), '<path d="M8.500 14.500q3.500 3.500 7 0"/>'));
  def('😄 😸', S('<path d="M7.500 10.500q1.500-2 3 0M13.500 10.500q1.500-2 3 0"/>', `<path d="M7.500 13.500h9q-.5 5-4.500 5t-4.500-5z" fill="#fff"/>`));
  def('🤩', S(star5(0) + star5(6.5), '<path d="M8 15q4 4.500 8 0"/>'));
  def('🥳', S(eyes(10.5), '<path d="M8.500 14.500q3.500 3.500 7 0"/><path d="M12 .5l4 6h-8z" fill="#ff5a43"/>'));
  def('🤗', S(eyes(10.5), '<path d="M8.500 14.500q3.500 3.500 7 0"/><circle cx="6.500" cy="14" r="1.600" fill="#ff8fa8" stroke="none"/><circle cx="17.500" cy="14" r="1.600" fill="#ff8fa8" stroke="none"/>'));
  def('🧒', g(`<circle cx="12" cy="13" r="8.500" fill="#ffd7b0"/>${hl(8, 9.500, 2.200)}<path d="M3.600 12.500Q3.500 3.500 12 3.500t8.400 9q-4-5-8.400-4.500T3.600 12.500z" fill="#5a3a22"/>${eyes(13.500)}<path d="M10 16.500q2 1.800 4 0"/>`));
  def('👩‍🏫', g(`<circle cx="12" cy="4.500" r="2.800" fill="#5a3a22"/><circle cx="12" cy="13" r="8.500" fill="#ffd7b0"/><path d="M3.600 12.500Q3.500 4.500 12 4.500t8.400 8q-4-4-8.400-3.500T3.600 12.500z" fill="#5a3a22"/><circle cx="9" cy="13" r="2.300"/><circle cx="15" cy="13" r="2.300"/><path d="M11.300 13h1.400"/>${dot(9, 13, .8)}${dot(15, 13, .8)}<path d="M10 17q2 1.800 4 0"/>`));

  /* ---- animals without faces ---- */
  def('🐥 🐦', g(`<circle cx="12" cy="13" r="8" fill="#ffd84a"/>${hl(8, 9, 2.200)}${eyes(12)}<path d="M10.300 14.500h3.400L12 16.800z" fill="#ff8a3d"/><path d="M12 5q-1-2 1-2.500"/>`));
  def('🐟', g(`<path d="M3 12q5-7 12-3l5-3v12l-5-3q-7 4-12-3z" fill="#4aa8ff"/>${hl(9, 10, 2)}${dot(7, 11.500, .9)}`));
  def('🐙', g(`<circle cx="12" cy="9" r="6.500" fill="#b58cff"/>${hl(9, 6, 2)}${eyes(9.500)}<path d="M6 13q-2 6 1 8M10 15q-1 5 0 6M14 15q1 5 0 6M18 13q2 6-1 8"/>`));
  def('🐧', g(`<ellipse cx="12" cy="13" rx="7" ry="8.500" fill="#2b2f4a"/><ellipse cx="12" cy="14.500" rx="4.500" ry="6" fill="#fff"/>${dot(9.500, 9.500, 1)}${dot(14.500, 9.500, 1)}<path d="M10.500 11.500h3L12 13z" fill="#ff9a3d"/>`));
  def('🐢', g(`<path d="M4 15a8 7 0 0116 0z" fill="#35b779"/>${hl(9, 10.500, 2)}<circle cx="21" cy="13.500" r="2.200" fill="#8bdc6f"/><path d="M6 15v3M17 15v3"/>`));
  def('🐝', g(`<ellipse cx="12" cy="14" rx="7" ry="5.500" fill="#ffd23f"/><path d="M10 9v10M14 9.500v9.500"/><ellipse cx="9" cy="7" rx="3" ry="2.500" fill="#cfe9ff"/><ellipse cx="15" cy="7" rx="3" ry="2.500" fill="#cfe9ff"/>${dot(7.500, 13, .8)}`));
  def('🦋', g(`<path d="M12 11Q4 2 3 9t9 3zM12 11q8-9 9-2t-9 3z" fill="#ff8fc2"/><path d="M12 12q-7 1-6 6t6-3zM12 12q7 1 6 6t-6-3z" fill="#4aa8ff"/><path d="M12 8v12M11 6l-1-2M13 6l1-2"/>`));
  def('🐳 🐋', g(`<path d="M2.500 13q1-7 9-7 6 0 8 5l2.500-3v8l-2.500-2q-2 5-8 5-7 0-9-6z" fill="#4aa8ff"/>${hl(8, 10, 2.200)}${dot(7, 12, .9)}`));

  /* ---- food ---- */
  def('🍎', g(`<path d="M12 7.500C9 5.500 4 6.500 4 12.500c0 5 3.500 9 6 9 1 0 1.400-.6 2-.6s1 .6 2 .6c2.500 0 6-4 6-9 0-6-5-7-8-5z" fill="#ff5a43"/>${hl(8, 11, 2.400)}<path d="M12 7.500Q12.500 4 14.500 2.600"/><path d="M13 5.200q3-2 5.200 0-2.200 2.200-5.200 0z" fill="#35b779"/>`));
  def('🍌', g(`<path d="M4 7q1.500 11.500 15 11 2.200-.1 2.400-2.200-8 .9-11.600-5.400-1-2.600-3.300-3.800-1.600-.6-2.500.4z" fill="#ffd84a"/>${hl(8, 10, 2)}`));
  def('🍇', g(`<path d="M12 6V2.500q2 0 3 1.500"/>${[[8.500, 9], [12, 9], [15.500, 9], [10.200, 12.800], [13.800, 12.800], [12, 16.600]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.700" fill="#8a5cf6"/>`).join('')}${hl(7.500, 8, 1)}`));
  def('🍓', g(`<path d="M12 21C6 17 4 12 4.500 8.500 9 6.500 15 6.500 19.500 8.500 20 12 18 17 12 21z" fill="#ff5a6a"/>${hl(8.500, 10, 2)}<path d="M7.500 7.500l2-3 2.500 1.500 2.500-1.500 2 3z" fill="#35b779"/>${dot(9, 12, .6)}${dot(12, 14, .6)}${dot(15, 12, .6)}${dot(11, 17, .6)}`));
  def('🍊', g(`<circle cx="12" cy="13" r="8" fill="#ff9a3d"/>${hl(8.500, 9, 2.600)}<path d="M12 5q0-2 2-2.500.5 2-2 2.500z" fill="#35b779"/>`));
  def('🍉', g(`<path d="M2.500 8.500a9.500 9.500 0 0019 0z" fill="#35b779"/><path d="M4.800 8.500a7.200 7.200 0 0014.400 0z" fill="#ff5a6a"/>${dot(9, 12, .7)}${dot(12, 14, .7)}${dot(15, 12, .7)}`));
  def('🍋', g(`<path d="M3 12q4-8 9-6.500 3-1 5.500 1 3.500 3 3.500 5.500t-3.500 5.500Q15 19 12 18.500 7 20 3 12z" fill="#ffe14d"/>${hl(9, 9.500, 2.200)}`));
  def('🍒', g(`<path d="M8 15q1-8 6-12M16 16q0-7-2-13"/><circle cx="8" cy="17" r="3.600" fill="#ff5a43"/><circle cx="16.500" cy="17" r="3.600" fill="#ff5a43"/>${hl(7, 15.800, 1.200)}`));
  def('🥕', g('<path d="M15.500 7.500C8 9 4 16.500 3.500 20.500c4-.5 11.500-4.500 13-12z" fill="#ff8a3d"/><path d="M15.500 7.500Q16 3 19.500 3M16 8q4-.5 5 3M15.500 7.500Q12 4.500 13 2"/>'));
  def('🥚', g(`<path d="M12 3C8 3 5 10 5 14a7 7 0 0014 0c0-4-3-11-7-11z" fill="#fff6e0"/>${hl(9, 9, 1.800)}`));
  def('🍦', g(`<path d="M7 11l5 11 5-11z" fill="#e9b872"/><circle cx="12" cy="8.500" r="5" fill="#ff9ad0"/>${hl(9.500, 6.500, 1.600)}`));
  def('🥜', g(`<ellipse cx="12" cy="12" rx="6" ry="8.500" transform="rotate(30 12 12)" fill="#d9a066"/>${hl(9.500, 8, 1.800)}`));
  def('🧃', g('<rect x="6" y="7" width="12" height="14" rx="2" fill="#ffc928"/><path d="M13 7l3-4h2"/><circle cx="12" cy="14" r="2.800" fill="#ff9a3d"/>'));
  def('🍕', g(`<path d="M3 5q9-3 18 0L12 22z" fill="#ffc928"/>${dot(10, 9, 1.400)}${dot(14.500, 10, 1.400)}${dot(12, 14, 1.400)}`));
  def('🍩', g(`<circle cx="12" cy="12" r="9" fill="#ff9ad0"/><circle cx="12" cy="12" r="3" fill="#f6f9ff"/>${hl(8, 7.500, 2)}`));
  def('🍪', g(`<circle cx="12" cy="12" r="9" fill="#d9a066"/>${dot(9, 9, 1.200)}${dot(15, 11, 1.200)}${dot(10.500, 15, 1.200)}`));

  /* ---- things ---- */
  def('⚽', g(`<circle cx="12" cy="12" r="9" fill="#fff"/><path d="M12 8l3 2.200-1.200 3.500h-3.600L9 10.200z" fill="${K}"/><path d="M12 8V3.500M15 10.200l4-1.500M13.800 13.700l2.500 3.500M10.200 13.700l-2.500 3.500M9 10.200L5 8.700"/>`));
  def('🏀', g('<circle cx="12" cy="12" r="9" fill="#ff9a3d"/><path d="M3 12h18M12 3v18M5.500 5.500q4 6.500 0 13M18.500 5.500q-4 6.500 0 13"/>'));
  def('🎲', g(`<rect x="3.500" y="3.500" width="17" height="17" rx="3.500" fill="#fff"/>${[[8, 8], [16, 8], [12, 12], [8, 16], [16, 16]].map(([x, y]) => dot(x, y, 1.300)).join('')}`));
  def('🏠', g('<path d="M4.500 11v9.500h15V11" fill="#ffe2a8"/><path d="M2.500 12L12 3.500 21.500 12z" fill="#ff5a43"/><rect x="10" y="14.500" width="4" height="6" fill="#4aa8ff"/>'));
  def('🚗', g('<path d="M3 16v-3.500l2.500-4.500h9l3.500 4 3 .8V16z" fill="#ff5a43"/><path d="M7 12.500l1.300-3h4.700v3z" fill="#bfe3ff"/><circle cx="7.500" cy="16.500" r="2.400" fill="#2b2f4a"/><circle cx="17" cy="16.500" r="2.400" fill="#2b2f4a"/>'));
  def('🚌', g('<rect x="3" y="4.500" width="18" height="13.500" rx="3" fill="#ffc928"/><rect x="5.500" y="7.500" width="13" height="4.500" rx="1" fill="#bfe3ff"/><circle cx="7.500" cy="18.500" r="2" fill="#2b2f4a"/><circle cx="16.500" cy="18.500" r="2" fill="#2b2f4a"/>'));
  def('✈', g('<path d="M21 3L3 10.500l6 2.500 2 6 3-4 5 3z" fill="#fff"/><path d="M9 13L21 3"/>'));
  def('🚀', g('<path d="M12 2.500c4 2.500 5 7 4 12H8c-1-5 0-9.500 4-12z" fill="#fff"/><circle cx="12" cy="9.500" r="2" fill="#4aa8ff"/><path d="M8 11l-3.500 4.500L8 15zM16 11l3.500 4.500L16 15z" fill="#ff5a43"/><path d="M10 17.500q2 5 4 0z" fill="#ffc928"/>'));
  def('🎈', g(`<ellipse cx="12" cy="9.500" rx="6.200" ry="7" fill="#ff5a43"/>${hl(9, 6.500, 2)}<path d="M11 16.500h2l-1 1.800zM12 18.500q-2 2 0 3.500"/>`));
  def('🎁', g('<rect x="3.500" y="9" width="17" height="11.500" rx="1.500" fill="#8a5cf6"/><rect x="2.500" y="6.500" width="19" height="4" rx="1" fill="#a78bfa"/><path d="M12 6.500v14M12 6.500C9 2 6 4.500 9 6.500M12 6.500c3-4.500 6-2 3 0"/>'));
  def('📚', g('<rect x="3" y="14" width="18" height="6" rx="1" fill="#4aa8ff"/><rect x="4.500" y="8.500" width="16" height="5.500" rx="1" fill="#ff5a43"/><rect x="3.500" y="3.500" width="15" height="5" rx="1" fill="#ffc928"/>'));
  def('📖', g('<path d="M12 6q-4-2-9-1v14q5-1 9 1 4-2 9-1V5q-5-1-9 1z" fill="#fff"/><path d="M12 6v14M6 9q2-.5 4 0M6 12q2-.5 4 0M14 9q2-.5 4 0M14 12q2-.5 4 0"/>'));
  def('✏', g('<path d="M4 20l1-5L16.500 3.500l4 4L9 19z" fill="#ffc928"/><path d="M4 20l1-5 4 4z" fill="#ffd9b0"/><path d="M14 6l4 4"/>'));
  def('🎨', g('<path d="M12 3C6.500 3 3 7 3 11.500S7 20 11 20c2 0 2-2 1-3s0-2 2-2h3c2.500 0 4-1.500 4-4C21 6.500 17 3 12 3z" fill="#ffe2a8"/><circle cx="8" cy="10" r="1.500" fill="#ff5a43"/><circle cx="12" cy="7.500" r="1.500" fill="#4aa8ff"/><circle cx="16.500" cy="9.500" r="1.500" fill="#35b779"/>'));
  def('🧩', g('<path d="M4 8h4a2.500 2.500 0 015 0h5v4.500a2.500 2.500 0 010 5V21H4z" fill="#8a5cf6"/>' + hl(8, 12.500, 2)));
  def('🎮', g('<rect x="2.500" y="7.500" width="19" height="10" rx="5" fill="#4aa8ff"/><path d="M7.500 10v5M5 12.500h5"/><circle cx="15.500" cy="11.500" r="1.100" fill="#ffc928"/><circle cx="18" cy="14" r="1.100" fill="#ff5a43"/>'));
  def('💡', g('<path d="M12 2.500a6.500 6.500 0 00-3.500 12v2.500h7v-2.500A6.500 6.500 0 0012 2.500z" fill="#ffe14d"/><path d="M9.500 20h5M10.500 22.500h3"/>'));
  def('🏆', g('<path d="M7 3.500h10v5q0 5-5 6.500-5-1.500-5-6.500z" fill="#ffc928"/><path d="M7 5H3.500q0 5 3.800 5.500M17 5h3.500q0 5-3.800 5.500M12 15v3.500M8 21h8M9 18.500h6"/>' + hl(9.500, 7, 1.500)));
  def('🏅', g('<path d="M8 2l4 7 4-7" fill="#ff5a43"/><circle cx="12" cy="15" r="6" fill="#ffc928"/>' + hl(9.500, 12.500, 2)));
  def('👑', g(`<path d="M3 8l4.500 4L12 5l4.500 7L21 8l-1.500 11h-15z" fill="#ffc928"/>${hl(9, 14, 2)}`));
  def('🧢', g('<path d="M4 15q0-9 9-9t8 9z" fill="#ff5a43"/><path d="M3 15h18q0 2-3 2H6q-3 0-3-2z" fill="#c93a2a"/>'));
  def('🔑', g('<circle cx="7.500" cy="12" r="4.500" fill="#ffc928"/><circle cx="7.500" cy="12" r="1.400" fill="#fff"/><path d="M12 12h9v3M17.500 12v3"/>'));
  def('🔒', g(`<rect x="5" y="10.500" width="14" height="10.500" rx="2.500" fill="#ffc928"/><path d="M8 10.500V8a4 4 0 018 0v2.500"/>${dot(12, 15.500, 1.300)}`));
  def('🔓', g(`<rect x="5" y="10.500" width="14" height="10.500" rx="2.500" fill="#ffc928"/><path d="M8 10.500V8a4 4 0 017.500-2"/>${dot(12, 15.500, 1.300)}`));
  def('🔊', g('<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="#ffc928"/><path d="M15 9q2.500 3 0 6M17.500 6.500q5 5.500 0 11"/>'));
  def('🔇', g('<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="#ffc928"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'));
  def('🎤', g('<rect x="9" y="2.500" width="6" height="11" rx="3" fill="#ff8fc2"/><path d="M5.500 11a6.500 6.500 0 0013 0M12 17.500v3.500M8.500 21h7"/>'));
  def('🗺', g('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#a9ecc7"/><path d="M9 4v14M15 6v14"/>'));
  def('📊', g('<rect x="3.500" y="12" width="4.500" height="8" fill="#4aa8ff"/><rect x="9.800" y="5" width="4.500" height="15" fill="#ff5a43"/><rect x="16" y="9" width="4.500" height="11" fill="#35b779"/>'));
  def('✅ ✔', g('<circle cx="12" cy="12" r="9.500" fill="#35b779"/><path d="M7.500 12.500l3 3 6-6.500" stroke="#fff" stroke-width="2.600"/>'));
  def('⏱ ⏰', g('<circle cx="12" cy="13.500" r="8" fill="#fff"/><path d="M12 9v4.500l3 1.500M9.500 2.500h5M12 2.500v3"/>'));
  def('🔁', g('<path stroke-width="2.200" d="M4 11a8 8 0 0113.500-4.500L20 9M20 4v5h-5M20 13a8 8 0 01-13.500 4.500L4 15M4 20v-5h5"/>'));
  def('➡', g('<path stroke-width="2.800" d="M3.500 12h15M13 6l6 6-6 6"/>'));
  def('⬅', g('<path stroke-width="2.800" d="M20.500 12h-15M11 6l-6 6 6 6"/>'));
  def('👁', g(`<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" fill="#fff"/><circle cx="12" cy="12" r="3.200" fill="#4aa8ff"/>${dot(12, 12, 1.300)}`));
  def('🙈', g(`<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" fill="#fff"/><circle cx="12" cy="12" r="3.200" fill="#4aa8ff"/><path stroke-width="2" d="M4 20L20 4"/>`));
  def('👀', g(`<ellipse cx="7.500" cy="12" rx="4.500" ry="6" fill="#fff"/><ellipse cx="16.500" cy="12" rx="4.500" ry="6" fill="#fff"/>${dot(8.500, 13, 2)}${dot(15.500, 13, 2)}`));
  def('✨', g('<path d="M12 3q1 7 8 9-7 2-8 9-1-7-8-9 7-2 8-9z" fill="#ffc928"/>'));
  def('🎉', g('<path d="M3 21l4-12 8 8z" fill="#ffc928"/><path d="M12 5l1-2.500M17 8l2.500-1M14 11l4-.5"/><circle cx="19" cy="14" r="1" fill="#ff5a43"/><circle cx="9" cy="4.500" r="1" fill="#4aa8ff"/>'));
  def('🔥', g('<path d="M12 2.500c1 4 6 6 6 11.500a6 6 0 01-12 0c0-3 1.500-4.500 2.500-6 .5 1.500 1.500 2.500 2.500 2.500 0-3-.5-5 1-8z" fill="#ff8a3d"/><path d="M12 20a3 3 0 01-3-3c0-2 2-3 3-5 1 2 3 3 3 5a3 3 0 01-3 3z" fill="#ffd84a"/>'));
  def('💪 ⚡', g('<path d="M13.500 2L5 13.500h6L10 22l9-12h-6z" fill="#ffc928"/>'));
  def('🌳', g(`<rect x="10.500" y="14" width="3" height="7" fill="#9a6a45"/><circle cx="12" cy="9" r="6.500" fill="#35b779"/>${hl(9.500, 6, 2.200)}`));
  def('🌸 🌷 🌻 🌼', g(`${[0, 72, 144, 216, 288].map(a => `<circle cx="12" cy="6.500" r="3.200" fill="#ff9ad0" transform="rotate(${a} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="2.800" fill="#ffd23f"/>`));
  def('☂', g('<path d="M2.500 12a9.500 9.500 0 0119 0z" fill="#ff5a43"/><path d="M12 12v6a2 2 0 01-4 0"/>'));
  def('🪁', g('<path d="M12 2l6 7-6 9-6-9z" fill="#4aa8ff"/><path d="M12 2v16M6 9h12M12 18q-2 2 0 3t-1 2"/>'));
  def('🔤', g(`<rect x="2.500" y="5" width="19" height="14" rx="3" fill="#4aa8ff"/><text x="12" y="15.500" text-anchor="middle" font-family="Grandstander,sans-serif" font-weight="800" font-size="8.500" fill="#fff" stroke="none">Abc</text>`));
  def('🔢', g(`<rect x="2.500" y="5" width="19" height="14" rx="3" fill="#35b779"/><text x="12" y="15.500" text-anchor="middle" font-family="Grandstander,sans-serif" font-weight="800" font-size="8.500" fill="#fff" stroke="none">123</text>`));
  def('🅰', g(`<rect x="3.500" y="3.500" width="17" height="17" rx="3.500" fill="#ff5a43"/><text x="12" y="17" text-anchor="middle" font-family="Grandstander,sans-serif" font-weight="800" font-size="13" fill="#fff" stroke="none">A</text>`));

  /* ---------- the swapper ---------- */
  const RE = /(?:\p{Extended_Pictographic}|\u2606)(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?|[\u{1F3FB}-\u{1F3FF}])*/gu;
  const fix = t => {
    /* safety net: show the new name even if script.js still says the old one */
    if (t.nodeValue && t.nodeValue.includes('Little' + 'Steps')) t.nodeValue = t.nodeValue.replace(/Little[ ]?Steps/g, 'Learnzy');
    const p = t.parentNode; if (!p || (p.closest && p.closest('x-i,option,select,textarea,script,style,title'))) return;
    const v = t.nodeValue; let m, last = 0, f = null; RE.lastIndex = 0;
    while ((m = RE.exec(v))) {
      const s = I[m[0].replace(/\uFE0F/g, '')]; if (!s) continue;
      f = f || document.createDocumentFragment(); if (m.index > last) f.append(v.slice(last, m.index));
      const i = document.createElement('x-i'); i.innerHTML = s + '<x-s>' + m[0] + '</x-s>'; f.append(i); last = m.index + m[0].length;
    }
    if (f) { if (last < v.length) f.append(v.slice(last)); t.replaceWith(f); }
  };
  const scan = r => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), a = []; while (w.nextNode()) a.push(w.currentNode); a.forEach(fix); };
  scan(document.body);
  new MutationObserver(ms => ms.forEach(m => {
    if (m.type == 'characterData') fix(m.target);
    else m.addedNodes.forEach(n => n.nodeType == 3 ? fix(n) : n.nodeType == 1 && n.nodeName != 'X-I' && scan(n));
  })).observe(document.body, { childList: true, subtree: true, characterData: true });

  /* ---------- 3D tilt: cards lean toward the pointer ---------- */
  const T3 = '.topic,.lv:not(:disabled),.big-card,.opt:not(:disabled)';
  document.addEventListener('pointermove', e => {
    if (e.pointerType == 'touch') return;
    const t = e.target.closest && e.target.closest(T3); if (!t) return;
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    t.style.setProperty('--rx', (-y * 12).toFixed(1) + 'deg'); t.style.setProperty('--ry', (x * 14).toFixed(1) + 'deg');
  }, { passive: true });
  document.addEventListener('pointerout', e => {
    const t = e.target.closest && e.target.closest(T3);
    if (t && !t.contains(e.relatedTarget)) { t.style.removeProperty('--rx'); t.style.removeProperty('--ry'); }
  });
})();