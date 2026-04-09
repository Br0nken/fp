"use strict";
const add = (a, b) => a + b;
const subtract = (a, b) => a - b;
const multiply = (a, b) => a * b;
const divide = (a, b) => {
    if (b === 0)
        throw new Error('Деление на ноль невозможно');
    return a / b;
};
const power = (a, b) => Math.pow(a, b);
const squareRoot = (a) => {
    if (a < 0)
        throw new Error('Квадратный корень из отрицательного числа не определён');
    return Math.sqrt(a);
};
const withLogging = (operation, name) => {
    return (a, b) => {
        console.log(`[LOG] ${name}: ${a} и ${b}`);
        const result = operation(a, b);
        console.log(`[LOG] Результат: ${result}`);
        return result;
    };
};
const compose = (f, g) => {
    return (x) => f(g(x));
};
const curry = (operation) => {
    return (a) => (b) => operation(a, b);
};
const curriedAdd = curry(add);
const curriedMultiply = curry(multiply);
const operations = {
    '+': add,
    '-': subtract,
    '*': multiply,
    '/': divide,
    '^': power,
    'sqrt': squareRoot
};
const calculate = (state) => {
    if (state.operator === null)
        return state.currentValue;
    const operation = operations[state.operator];
    if (state.operator === 'sqrt') {
        return operation(state.currentValue);
    }
    return operation(state.previousValue, state.currentValue);
};
const formatNumber = (num) => {
    if (isNaN(num) || !isFinite(num))
        return 'Ошибка';
    if (num % 1 !== 0)
        return num.toFixed(8).replace(/\.?0+$/, '');
    return num.toString();
};
const handleDigit = (state, digit) => {
    if (state.waitingForOperand) {
        return {
            ...state,
            currentValue: parseFloat(digit),
            waitingForOperand: false,
            expression: digit
        };
    }
    const newValue = parseFloat(`${state.currentValue}${digit}`);
    return {
        ...state,
        currentValue: newValue,
        expression: state.expression + digit
    };
};
const handleDecimal = (state) => {
    if (state.waitingForOperand) {
        return {
            ...state,
            currentValue: 0,
            waitingForOperand: false,
            expression: '0.'
        };
    }
    if (state.currentValue.toString().includes('.'))
        return state;
    return {
        ...state,
        currentValue: parseFloat(`${state.currentValue}.`),
        expression: state.expression + '.'
    };
};
const handleOperator = (state, operator) => {
    try {
        let computedValue = state.currentValue;
        if (state.operator && !state.waitingForOperand) {
            computedValue = calculate(state);
            if (isNaN(computedValue) || !isFinite(computedValue)) {
                throw new Error('Некорректная операция');
            }
        }
        return {
            ...state,
            previousValue: computedValue,
            currentValue: computedValue,
            operator: operator,
            waitingForOperand: true,
            expression: `${formatNumber(computedValue)} ${operator} `
        };
    }
    catch (error) {
        return {
            ...state,
            currentValue: NaN,
            waitingForOperand: true,
            expression: 'Ошибка'
        };
    }
};
const handleEquals = (state) => {
    if (!state.operator)
        return state;
    try {
        const result = calculate(state);
        if (isNaN(result) || !isFinite(result)) {
            throw new Error('Некорректная операция');
        }
        return {
            ...state,
            currentValue: result,
            previousValue: 0,
            operator: null,
            waitingForOperand: true,
            expression: `${formatNumber(result)}`
        };
    }
    catch (error) {
        return {
            ...state,
            currentValue: NaN,
            waitingForOperand: true,
            expression: 'Ошибка'
        };
    }
};
const handleClear = () => ({
    currentValue: 0,
    previousValue: 0,
    operator: null,
    waitingForOperand: true,
    expression: ''
});
const handleDelete = (state) => {
    if (state.waitingForOperand || state.currentValue === 0)
        return state;
    const strValue = state.currentValue.toString();
    const newValue = strValue.length > 1 ? parseFloat(strValue.slice(0, -1)) : 0;
    return {
        ...state,
        currentValue: newValue,
        expression: state.expression.slice(0, -1) || ''
    };
};
const updateDisplay = (state) => {
    const expressionElement = document.getElementById('expression');
    const resultElement = document.getElementById('result');
    if (expressionElement) {
        expressionElement.textContent = state.expression || '';
    }
    if (resultElement) {
        if (isNaN(state.currentValue)) {
            resultElement.textContent = 'Ошибка';
        }
        else {
            resultElement.textContent = formatNumber(state.currentValue);
        }
    }
};
class CalculatorApp {
    constructor() {
        this.updaters = [];
        this.state = handleClear();
    }
    subscribe(callback) {
        this.updaters.push(callback);
    }
    dispatch(updater) {
        this.state = updater(this.state);
        for (const callback of this.updaters) {
            callback(this.state);
        }
    }
    getState() {
        return { ...this.state };
    }
}
console.log('=== Функциональный калькулятор ===');
console.log('Демонстрация каррирования:');
const add5 = curriedAdd(5);
console.log('add5(3) =', add5(3));
console.log('\nДемонстрация композиции:');
const double = (x) => x * 2;
const square = (x) => x * x;
const doubleThenSquare = compose(square, double);
console.log('doubleThenSquare(3) =', doubleThenSquare(3));
console.log('\nДемонстрация логирования:');
const loggedAdd = withLogging(add, 'сложение');
console.log('loggedAdd(10, 20) =', loggedAdd(10, 20));
const app = new CalculatorApp();
app.subscribe((state) => {
    updateDisplay(state);
});
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.number').forEach(btn => {
        btn.addEventListener('click', () => {
            const digit = btn.getAttribute('data-num');
            if (digit) {
                app.dispatch((state) => handleDigit(state, digit));
            }
        });
    });
    document.querySelectorAll('.operator').forEach(btn => {
        btn.addEventListener('click', () => {
            const op = btn.getAttribute('data-op');
            if (op) {
                app.dispatch((state) => handleOperator(state, op));
            }
        });
    });
    const equalsBtn = document.querySelector('[data-action="equals"]');
    if (equalsBtn) {
        equalsBtn.addEventListener('click', () => {
            app.dispatch(handleEquals);
        });
    }
    const clearBtn = document.querySelector('[data-action="clear"]');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            app.dispatch(handleClear);
        });
    }
    const deleteBtn = document.querySelector('[data-action="delete"]');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
            app.dispatch(handleDelete);
        });
    }
    document.addEventListener('keydown', (e) => {
        const key = e.key;
        if (/[0-9]/.test(key)) {
            app.dispatch((state) => handleDigit(state, key));
        }
        else if (key === '.') {
            app.dispatch(handleDecimal);
        }
        else if (key === '+' || key === '-' || key === '*' || key === '/') {
            app.dispatch((state) => handleOperator(state, key));
        }
        else if (key === '^' || key === '√') {
            const op = key === '^' ? '^' : 'sqrt';
            app.dispatch((state) => handleOperator(state, op));
        }
        else if (key === 'Enter' || key === '=') {
            app.dispatch(handleEquals);
        }
        else if (key === 'Escape') {
            app.dispatch(handleClear);
        }
        else if (key === 'Backspace') {
            app.dispatch(handleDelete);
        }
    });
    updateDisplay(app.getState());
});
const memoize = (fn) => {
    const cache = new Map();
    return (arg) => {
        if (cache.has(arg)) {
            console.log(`[MEMO] Возврат из кэша для ${arg}`);
            return cache.get(arg);
        }
        const result = fn(arg);
        cache.set(arg, result);
        return result;
    };
};
const expensiveCalculation = (x) => {
    console.log(`Выполнение сложного вычисления для ${x}`);
    return x * x * x;
};
const memoizedCalculation = memoize(expensiveCalculation);
console.log('\nДемонстрация мемоизации:');
console.log(memoizedCalculation(5));
console.log(memoizedCalculation(5));
