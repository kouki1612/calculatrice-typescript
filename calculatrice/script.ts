// script.ts
const resultScreen = document.getElementById('screen') as HTMLInputElement;
const buttons = document.querySelectorAll('.btn');
const modeBox = document.getElementById('mode')!;
let expression = '';
let deg = true;

function updateScreen() {
  if (screen) resultScreen.value = expression;
}

function safeEval(expr: string): number | 'Erreur' {
  let e = expr.replace(/×/g,'*').replace(/÷/g,'/');
  e = e.replace(/√\(/g,'Math.sqrt(');
  e = e.replace(/√([0-9.]+)/g,'Math.sqrt($1)');
  e = e.replace(/log\(/g,'Math.log10(');
  e = e.replace(/ln\(/g,'Math.log(');
  e = e.replace(/\^/g,'**');

  if (deg) {
    e = e.replace(/sin\(/g,'Math.sin((Math.PI/180)*(');
    e = e.replace(/cos\(/g,'Math.cos((Math.PI/180)*(');
    e = e.replace(/tan\(/g,'Math.tan((Math.PI/180)*(');
  } else {
    e = e.replace(/sin\(/g,'Math.sin(');
    e = e.replace(/cos\(/g,'Math.cos(');
    e = e.replace(/tan\(/g,'Math.tan(');
  }

  e = e.replace(/([0-9.]+)%/g,'($1/100)');

  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function('return ' + e + ';');
    const val = fn();
    if (typeof val === 'number' && isFinite(val)) return val;
    return 'Erreur';
  } catch {
    return 'Erreur';
  }
}

buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    const v = (btn as HTMLElement).dataset.value;
    const action = (btn as HTMLElement).dataset.action;
    const fn = (btn as HTMLElement).dataset.fn;

    if (action === 'clear') { expression = ''; updateScreen(); return; }
    if (action === 'del') { expression = expression.slice(0,-1); updateScreen(); return; }
    if (action === 'percent') { expression += '%'; updateScreen(); return; }
    if (action === 'equals') {
      const result = safeEval(expression);
      expression = (typeof result === 'number') ? String(result) : '';
      updateScreen();
      return;
    }
    if (fn) {
      if (fn === 'sqrt') expression += '√(';
      else if (fn === 'log') expression += 'log(';
      else if (fn === 'ln') expression += 'ln(';
      else expression += fn + '(';
      updateScreen();
      return;
    }
    if (v) { expression += v; updateScreen(); }
  });
});

const toggle = document.getElementById('toggleDeg')!;
toggle.addEventListener('click', () => {
  deg = !deg;
  modeBox.textContent = deg ? 'DEG' : 'RAD';
  (toggle as HTMLButtonElement).style.background = deg ? 'rgba(52,211,153,0.15)' : '';
});

window.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || e.key === '.') { expression += e.key; updateScreen(); e.preventDefault(); return; }
  if (e.key === 'Backspace') { expression = expression.slice(0,-1); updateScreen(); e.preventDefault(); return; }
  if (e.key === 'Enter' || e.key === '=') { const result = safeEval(expression); expression = (typeof result === 'number') ? String(result) : ''; updateScreen(); e.preventDefault(); return; }
  if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') { const map: Record<string,string> = {'*':'×','/':'÷'}; expression += (map[e.key] || e.key); updateScreen(); e.preventDefault(); return; }
  if (e.key === '%') { expression += '%'; updateScreen(); e.preventDefault(); return; }
});

updateScreen();
