// The code stands behind the # of the address. Browsers never send that part, so it stays on this device, and this page sends nothing either.
const show = id => { for (const one of ['phone', 'screen', 'late', 'none']) document.getElementById(one).hidden = one !== id; };
const left = document.getElementById('left');
let timer;
function draw() {
  clearInterval(timer); left.hidden = true;
  const asked = new URLSearchParams(location.hash.slice(1).replace(/\+/g, '%2B')), ends = Number(asked.get('e')) * 1000;
  const whole = /^[A-Za-z0-9.:-]{1,253}$/.test(asked.get('h') ?? '') && /^[\w-]{43}$/.test(asked.get('f') ?? '') && /^[\w-]{80,270}$/.test(asked.get('k') ?? '') && /^\d{1,5}$/.test(asked.get('p') ?? '');
  if (!whole) return show('none');
  const code = `rockdive://computer?${['h', 'p', 'n', 'f', 'k'].filter(key => asked.get(key)).map(key => `${key}=${encodeURIComponent(asked.get(key))}`).join('&')}`;
  const phone = /Android/i.test(navigator.userAgent);
  if (phone) document.querySelector('[data-open]').href = code;
  else { const qr = qrcode(0, 'L'); qr.addData(code, 'Byte'); qr.make(); document.querySelector('.qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
  const tick = () => {
    const seconds = Math.round((ends - Date.now()) / 1000);
    if (ends && seconds <= 0) { clearInterval(timer); left.hidden = true; return show('late'); }
    show(phone ? 'phone' : 'screen'); left.hidden = !ends;
    if (ends) left.textContent = `Works for ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} more`;
  };
  tick(); timer = setInterval(tick, 1000);
}
addEventListener('hashchange', draw); draw();
