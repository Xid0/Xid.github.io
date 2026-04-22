(function() {
    const convFromBase = document.getElementById('conv-from-base');
    const convToBase = document.getElementById('conv-to-base');
    const convInput = document.getElementById('conv-input');
    const convResult = document.getElementById('conv-result');
    const transferBtn = document.getElementById('transfer-btn');

    const calcInput = document.getElementById('calc-input');
    const calcAnswer = document.getElementById('calc-answer');
    const calcBase = document.getElementById('calc-base');
    const calcEquals = document.getElementById('calc-equals');
    const opBtns = document.querySelectorAll('.op-btn');
    const calcClear = document.getElementById('calc-clear');

    let calcFirstValue = null;
    let calcOperator = null;
    let calcWaitingForSecond = false;

    function populateBaseSelects() {
        const selects = [convFromBase, convToBase, calcBase];
        for (let i = 2; i <= 36; i++) {
            const option = document.createElement('option');
            option.value = i;
            option.textContent = `${i} Система счисления`;
            selects.forEach(select => {
                select.appendChild(option.cloneNode(true));
            });
        }
        convFromBase.value = 10;
        convToBase.value = 2;
        calcBase.value = 10;
    }
    populateBaseSelects();

    function isValidCharForBase(char, base) {
        const code = char.toUpperCase().charCodeAt(0);
        if (code >= 48 && code <= 57) { // цифры 0-9
            return parseInt(char, 10) < base;
        } else if (code >= 65 && code <= 90) { // буквы A-Z
            return (code - 55) < base;
        }
        return false;
    }

    function isValidNumberForBase(str, base) {
        if (str === '') return false;
        let start = 0;
        if (str[0] === '-') {
            if (str.length === 1) return false;
            start = 1;
        }
        for (let i = start; i < str.length; i++) {
            if (!isValidCharForBase(str[i], base)) {
                return false;
            }
        }
        return true;
    }

    function parseNumberFromBase(str, base) {
        str = str.trim().toUpperCase();

        if (!isValidNumberForBase(str.replace('.', ''), base)) {
            return NaN;
        }

        if (!str.includes('.')) {
            return parseInt(str, base);
        }

        const [intPart, fracPart] = str.split('.');

        let intVal = parseInt(intPart || '0', base);
        let fracVal = 0;

        for (let i = 0; i < fracPart.length; i++) {
            const digit = parseInt(fracPart[i], base);
            fracVal += digit / Math.pow(base, i + 1);
        }

        return intVal + fracVal;
    }

    function formatNumberToBase(num, base, precision = 10) {
        if (isNaN(num)) return 'Ошибка';

        const intPart = Math.floor(Math.abs(num));
        let fracPart = Math.abs(num) - intPart;

        let result = intPart.toString(base).toUpperCase();

        if (fracPart > 0) {
            result += '.';
            for (let i = 0; i < precision; i++) {
                fracPart *= base;
                const digit = Math.floor(fracPart);
                result += digit.toString(base).toUpperCase();
                fracPart -= digit;
                if (fracPart === 0) break;
            }
        }

        return num < 0 ? '-' + result : result;
    }

    function updateConverterResult() {
        const fromBase = parseInt(convFromBase.value, 10);
        const toBase = parseInt(convToBase.value, 10);
        const inputStr = convInput.value.trim();

        if (inputStr === '') {
            convResult.value = '';
            return;
        }

        if (!isValidNumberForBase(inputStr, fromBase)) {
            convResult.value = 'Недопустимое число';
            return;
        }

        const decimalValue = parseNumberFromBase(inputStr, fromBase);
        if (isNaN(decimalValue)) {
            convResult.value = 'Ошибка';
            return;
        }

        const resultStr = formatNumberToBase(decimalValue, toBase);
        convResult.value = resultStr;
    }

    convFromBase.addEventListener('change', updateConverterResult);
    convToBase.addEventListener('change', updateConverterResult);
    convInput.addEventListener('input', updateConverterResult);
    calcClear.addEventListener('click', function() {
    calcInput.value = '0';
    calcAnswer.value = '0';
    resetCalculatorState();
    });

    transferBtn.addEventListener('click', function() {
        const result = convResult.value;
        if (result && result !== 'Недопустимое число' && result !== 'Ошибка') {
            calcInput.value = result;
            resetCalculatorState();
        }
    });

    function resetCalculatorState() {
        calcFirstValue = null;
        calcOperator = null;
        calcWaitingForSecond = false;
    }

    // Выполнить операцию
    function performOperation() {
        if (calcFirstValue === null || calcOperator === null) return;

        const base = parseInt(calcBase.value, 10);
        const secondStr = calcInput.value.trim();
        
        if (!isValidNumberForBase(secondStr, base)) {
            calcAnswer.value = 'Ошибка ввода';
            return;
        }

        const secondValue = parseNumberFromBase(secondStr, base);
        if (isNaN(secondValue)) {
            calcAnswer.value = 'Ошибка';
            return;
        }

        let result;
        switch (calcOperator) {
            case '+': result = calcFirstValue + secondValue; break;
            case '-': result = calcFirstValue - secondValue; break;
            case '*': result = calcFirstValue * secondValue; break;
            case '/':
                if (secondValue === 0) {
                    calcAnswer.value = 'Деление на 0';
                    return;
                }
                result = calcFirstValue / secondValue;
                break;
            default: return;
        }

        const resultStr = formatNumberToBase(result, base);
        calcAnswer.value = resultStr;
        calcFirstValue = result;
        calcWaitingForSecond = false;
        calcInput.value = resultStr;
    }

    function handleOperator(op) {
        const base = parseInt(calcBase.value, 10);
        const inputStr = calcInput.value.trim();

        if (calcWaitingForSecond && calcFirstValue !== null && calcOperator !== null) {
            performOperation();
        }

        if (!isValidNumberForBase(inputStr, base)) {
            calcAnswer.value = 'Некорректное число';
            return;
        }

        const currentValue = parseNumberFromBase(inputStr, base);
        if (isNaN(currentValue)) {
            calcAnswer.value = 'Ошибка';
            return;
        }

        calcFirstValue = currentValue;
        calcOperator = op;
        calcWaitingForSecond = true;
        calcInput.value = '';
        calcAnswer.value = formatNumberToBase(currentValue, base); 
    }

    function handleEquals() {
        if (calcFirstValue === null || calcOperator === null) {
            // Просто показываем число из поля ввода в ответе
            const base = parseInt(calcBase.value, 10);
            const inputStr = calcInput.value.trim();
            if (isValidNumberForBase(inputStr, base)) {
                const val = parseNumberFromBase(inputStr, base);
                calcAnswer.value = formatNumberToBase(val, base);
            } else {
                calcAnswer.value = '0';
            }
            return;
        }
        performOperation();
        calcOperator = null;
        calcWaitingForSecond = false;
    }

    opBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const op = this.dataset.op;
            handleOperator(op);
        });
    });

    calcEquals.addEventListener('click', handleEquals);
    function filterInputByBase(input, base) {
        return input
        .toUpperCase()
        .split('')
        .filter(ch => isValidCharForBase(ch, base) || ch === '.' || ch === '-')
        .join('');
    }
    calcBase.addEventListener('change', function() {
        const base = parseInt(calcBase.value, 10);
        const inputStr = calcInput.value.trim();
        if (inputStr !== '' && isValidNumberForBase(inputStr, base)) {
            const val = parseNumberFromBase(inputStr, base);
            calcAnswer.value = formatNumberToBase(val, base);
        } else {
            calcAnswer.value = '0';
        }
        resetCalculatorState();
    });

    calcInput.addEventListener('input', function() {
        const base = parseInt(calcBase.value, 10);
        calcInput.addEventListener('input', function(e) {
            const base = parseInt(calcBase.value, 10);
            const cursorPos = calcInput.selectionStart;

            const filtered = filterInputByBase(calcInput.value, base);
            calcInput.value = filtered;

            calcInput.setSelectionRange(cursorPos, cursorPos);

            const val = parseNumberFromBase(filtered, base);
            calcAnswer.value = isNaN(val) ? 'Ошибка' : formatNumberToBase(val, base);
        });

        const val = parseNumberFromBase(calcInput.value, base);
        calcAnswer.value = isNaN(val) ? 'Ошибка' : formatNumberToBase(val, base);
    });

    calcInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleEquals();
        }
    });

    updateConverterResult();
    calcAnswer.value = '0';
    calcInput.value = '0';
})();
