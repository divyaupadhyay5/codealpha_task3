const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const buttons = document.querySelectorAll('.btn');

let expression = '0';

const operators = ['+', '-', '*', '/', '%'];

const sanitize = (value) => value.replace(/[^0-9+\-*/%.()]/g, '');

const calculate = (expr) => {
  const sanitized = sanitize(expr);
  if (!sanitized) {
    return '';
  }

  const trimmed = sanitized.replace(/\s+/g, '');
  if (/^[+*/%]|[+\-*/%]$/.test(trimmed)) {
    return '';
  }

  try {
    const result = Function(`"use strict"; return (${trimmed})`)();
    return Number.isFinite(result) ? result : '';
  } catch {
    return '';
  }
};

const updateDisplay = () => {
  expressionEl.textContent = expression;
  const result = calculate(expression);
  resultEl.textContent = result === '' ? '0' : result;
};

const clearAll = () => {
  expression = '0';
  updateDisplay();
};

const deleteLast = () => {
  if (expression.length === 1) {
    expression = '0';
  } else {
    expression = expression.slice(0, -1);
    if (expression === '' || expression === '-') {
      expression = '0';
    }
  }
  updateDisplay();
};

const addOperator = (value) => {
  const lastChar = expression.slice(-1);
  if (operators.includes(lastChar) && operators.includes(value)) {
    if (value === '-' && lastChar !== '-') {
      expression += value;
    } else {
      expression = expression.slice(0, -1) + value;
    }
  } else {
    if (expression === '0') {
      expression = value;
    } else {
      expression += value;
    }
  }
};

const addNumber = (value) => {
  if (expression === '0') {
    expression = value;
  } else {
    expression += value;
  }
};

const addDecimal = () => {
  const parts = expression.split(/[*+\-/%]/);
  const current = parts[parts.length - 1];
  if (!current.includes('.')) {
    expression += '.';
  }
};

const handleEquals = () => {
  const result = calculate(expression);
  if (result !== '') {
    expression = String(result);
    updateDisplay();
  }
};

const handleInput = (value, action) => {
  switch (action) {
    case 'clear':
      clearAll();
      break;
    case 'delete':
      deleteLast();
      break;
    case 'equals':
      handleEquals();
      break;
    default:
      if (value === '.') {
        addDecimal();
      } else if (operators.includes(value)) {
        addOperator(value);
      } else {
        addNumber(value);
      }
      updateDisplay();
  }
};

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const value = button.dataset.value;
    const action = button.dataset.action;
    handleInput(value, action);
  });
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (/\d/.test(key)) {
    handleInput(key);
    return;
  }

  if (key === '.') {
    handleInput('.');
    return;
  }

  if (key === 'Enter' || key === '=') {
    event.preventDefault();
    handleInput(null, 'equals');
    return;
  }

  if (key === 'Backspace') {
    handleInput(null, 'delete');
    return;
  }

  if (key === 'Escape') {
    handleInput(null, 'clear');
    return;
  }

  const operatorMap = {
    '/': '/',
    '*': '*',
    'x': '*',
    'X': '*',
    '-': '-',
    '+': '+',
    '%': '%',
  };

  if (key in operatorMap) {
    handleInput(operatorMap[key]);
  }
});

updateDisplay();
