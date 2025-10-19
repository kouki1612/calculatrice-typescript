// script.ts
var resultScreen = document.getElementById('screen');
var buttons = document.querySelectorAll('.btn');
var modeBox = document.getElementById('mode');
var expression = '';
var deg = true;
function updateScreen() {
    if (screen)
        resultScreen.value = expression;
}
function safeEval(expr) {
    var e = expr.replace(/×/g, '*').replace(/÷/g, '/');
    e = e.replace(/√\(/g, 'Math.sqrt(');
    e = e.replace(/√([0-9.]+)/g, 'Math.sqrt($1)');
    e = e.replace(/log\(/g, 'Math.log10(');
    e = e.replace(/ln\(/g, 'Math.log(');
    e = e.replace(/\^/g, '**');
    if (deg) {
        e = e.replace(/sin\(/g, 'Math.sin((Math.PI/180)*(');
        e = e.replace(/cos\(/g, 'Math.cos((Math.PI/180)*(');
        e = e.replace(/tan\(/g, 'Math.tan((Math.PI/180)*(');
    }
    else {
        e = e.replace(/sin\(/g, 'Math.sin(');
        e = e.replace(/cos\(/g, 'Math.cos(');
        e = e.replace(/tan\(/g, 'Math.tan(');
    }
    e = e.replace(/([0-9.]+)%/g, '($1/100)');
    try {
        // eslint-disable-next-line no-new-func
        var fn = new Function('return ' + e + ';');
        var val = fn();
        if (typeof val === 'number' && isFinite(val))
            return val;
        return 'Erreur';
    }
    catch (_a) {
        return 'Erreur';
    }
}
buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
        var v = btn.dataset.value;
        var action = btn.dataset.action;
        var fn = btn.dataset.fn;
        if (action === 'clear') {
            expression = '';
            updateScreen();
            return;
        }
        if (action === 'del') {
            expression = expression.slice(0, -1);
            updateScreen();
            return;
        }
        if (action === 'percent') {
            expression += '%';
            updateScreen();
            return;
        }
        if (action === 'equals') {
            var result = safeEval(expression);
            expression = (typeof result === 'number') ? String(result) : '';
            updateScreen();
            return;
        }
        if (fn) {
            if (fn === 'sqrt')
                expression += '√(';
            else if (fn === 'log')
                expression += 'log(';
            else if (fn === 'ln')
                expression += 'ln(';
            else
                expression += fn + '(';
            updateScreen();
            return;
        }
        if (v) {
            expression += v;
            updateScreen();
        }
    });
});
var toggle = document.getElementById('toggleDeg');
toggle.addEventListener('click', function () {
    deg = !deg;
    modeBox.textContent = deg ? 'DEG' : 'RAD';
    toggle.style.background = deg ? 'rgba(52,211,153,0.15)' : '';
});
window.addEventListener('keydown', function (e) {
    if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
        expression += e.key;
        updateScreen();
        e.preventDefault();
        return;
    }
    if (e.key === 'Backspace') {
        expression = expression.slice(0, -1);
        updateScreen();
        e.preventDefault();
        return;
    }
    if (e.key === 'Enter' || e.key === '=') {
        var result = safeEval(expression);
        expression = (typeof result === 'number') ? String(result) : '';
        updateScreen();
        e.preventDefault();
        return;
    }
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        var map = { '*': '×', '/': '÷' };
        expression += (map[e.key] || e.key);
        updateScreen();
        e.preventDefault();
        return;
    }
    if (e.key === '%') {
        expression += '%';
        updateScreen();
        e.preventDefault();
        return;
    }
});
updateScreen();
