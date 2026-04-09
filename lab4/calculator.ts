type BinaryOperation = (a: number, b: number) => number;
type UnaryOperation = (a: number) => number;
type Operator = '+' | '-' | '*' | '/' | '^' | 'sqrt';

interface CalculatorState {
    currentValue: number;
    previousValue: number;
    operator: Operator | null;
    waitingForOperand: boolean;
    expression: string;
}

type StateUpdater = (state: CalculatorState) => CalculatorState;

const add: BinaryOperation = (a, b) => a + b;
const subtract: BinaryOperation = (a, b) => a - b;
const multiply: BinaryOperation = (a, b) => a * b;
const divide: BinaryOperation = (a, b) => {
    if (b === 0) throw new Error('Деление на ноль невозможно');
    return a / b;
};
const power: BinaryOperation = (a, b) => Math.pow(a, b);
const squareRoot: UnaryOperation = (a) => {
    if (a < 0) throw new Error('Квадратный корень из отрицательного числа не определён');
    return Math.sqrt(a);
};

const withLogging = (operation: BinaryOperation, name: string): BinaryOperation => {
    return (a: number, b: number): number => {
        console.log(`[LOG] ${name}: ${a} и ${b}`);
        const result = operation(a, b);
        console.log(`[LOG] Результат: ${result}`);
        return result;
    };
};

const compose = <T>(f: (x: T) => T, g: (x: T) => T): (x: T) => T => {
    return (x: T) => f(g(x));
};

const curry = (operation: BinaryOperation): (a: number) => (b: number) => number => {
    return (a: number) => (b: number) => operation(a, b);
};

const curriedAdd = curry(add);
const curriedMultiply = curry(multiply);

const operations: Record<Operator, BinaryOperation | UnaryOperation> = {
    '+': add,
    '-': subtract,
    '*': multiply,
    '/': divide,
    '^': power,
    'sqrt': squareRoot
};

const calculate = (state: CalculatorState): number => {
    if (state.operator === null) return state.currentValue;
    
    const operation = operations[state.operator];
    
    if (state.operator === 'sqrt') {
        return (operation as UnaryOperation)(state.currentValue);
    }
    
    return (operation as BinaryOperation)(state.previousValue, state.currentValue);
};

const formatNumber = (num: number): string => {
    if (isNaN(num) || !isFinite(num)) return 'Ошибка';
    if (num % 1 !== 0) return num.toFixed(8).replace(/\.?0+$/, '');
    return num.toString();
};

const handleDigit = (state: CalculatorState, digit: string): CalculatorState => {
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

const handleDecimal = (state: CalculatorState): CalculatorState => {
    if (state.waitingForOperand) {
        return {
            ...state,
            currentValue: 0,
            waitingForOperand: false,
            expression: '0.'
        };
    }
    
    if (state.currentValue.toString().includes('.')) return state;
    
    return {
        ...state,
        currentValue: parseFloat(`${state.currentValue}.`),
        expression: state.expression + '.'
    };
};

const handleOperator = (state: CalculatorState, operator: Operator): CalculatorState => {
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
    } catch (error) {
        return {
            ...state,
            currentValue: NaN,
            waitingForOperand: true,
            expression: 'Ошибка'
        };
    }
};

const handleEquals = (state: CalculatorState): CalculatorState => {
    if (!state.operator) return state;
    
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
    } catch (error) {
        return {
            ...state,
            currentValue: NaN,
            waitingForOperand: true,
            expression: 'Ошибка'
        };
    }
};

const handleClear = (): CalculatorState => ({
    currentValue: 0,
    previousValue: 0,
    operator: null,
    waitingForOperand: true,
    expression: ''
});

const handleDelete = (state: CalculatorState): CalculatorState => {
    if (state.waitingForOperand || state.currentValue === 0) return state;
    
    const strValue = state.currentValue.toString();
    const newValue = strValue.length > 1 ? parseFloat(strValue.slice(0, -1)) : 0;
    
    return {
        ...state,
        currentValue: newValue,
        expression: state.expression.slice(0, -1) || ''
    };
};

const updateDisplay = (state: CalculatorState): void => {
    const expressionElement = document.getElementById('expression');
    const resultElement = document.getElementById('result');
    
    if (expressionElement) {
        expressionElement.textContent = state.expression || '';
    }
    
    if (resultElement) {
        if (isNaN(state.currentValue)) {
            resultElement.textContent = 'Ошибка';
        } else {
            resultElement.textContent = formatNumber(state.currentValue);
        }
    }
};

class CalculatorApp {
    private state: CalculatorState;
    private updaters: ((state: CalculatorState) => void)[] = [];
    
    constructor() {
        this.state = handleClear();
    }
    
    public subscribe(callback: (state: CalculatorState) => void): void {
        this.updaters.push(callback);
    }
    
    public dispatch(updater: StateUpdater): void {
        this.state = updater(this.state);
        
        for (const callback of this.updaters) {
            callback(this.state);
        }
    }
    
    public getState(): CalculatorState {
        return { ...this.state };
    }
}

console.log('=== Функциональный калькулятор ===');
console.log('Демонстрация каррирования:');
const add5 = curriedAdd(5);
console.log('add5(3) =', add5(3));

console.log('\nДемонстрация композиции:');
const double = (x: number) => x * 2;
const square = (x: number) => x * x;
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
            const op = btn.getAttribute('data-op') as Operator;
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
        } else if (key === '.') {
            app.dispatch(handleDecimal);
        } else if (key === '+' || key === '-' || key === '*' || key === '/') {
            app.dispatch((state) => handleOperator(state, key as Operator));
        } else if (key === '^' || key === '√') {
            const op = key === '^' ? '^' : 'sqrt';
            app.dispatch((state) => handleOperator(state, op as Operator));
        } else if (key === 'Enter' || key === '=') {
            app.dispatch(handleEquals);
        } else if (key === 'Escape') {
            app.dispatch(handleClear);
        } else if (key === 'Backspace') {
            app.dispatch(handleDelete);
        }
    });
    
    updateDisplay(app.getState());
});

const memoize = <T, R>(fn: (arg: T) => R): (arg: T) => R => {
    const cache = new Map<T, R>();
    return (arg: T): R => {
        if (cache.has(arg)) {
            console.log(`[MEMO] Возврат из кэша для ${arg}`);
            return cache.get(arg)!;
        }
        const result = fn(arg);
        cache.set(arg, result);
        return result;
    };
};

const expensiveCalculation = (x: number): number => {
    console.log(`Выполнение сложного вычисления для ${x}`);
    return x * x * x;
};

const memoizedCalculation = memoize(expensiveCalculation);
console.log('\nДемонстрация мемоизации:');
console.log(memoizedCalculation(5));
console.log(memoizedCalculation(5));