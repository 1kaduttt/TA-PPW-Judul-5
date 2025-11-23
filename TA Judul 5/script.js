// --- VARIABEL GLOBAL ---
let displayValue = '0';
let fullExpression = ''; // Ekspresi yang terlihat di layar (e.g., '9 × 8 + 3')
let internalExpression = ''; // Ekspresi untuk perhitungan (e.g., '9 * 8 + 3')
let calculationHistory = []; // History perhitungan (5 terakhir)
let memoryValue = 0; // Memory functions
let lastInputIsOperator = false; // Untuk melacak apakah input terakhir adalah operator
let isResultDisplayed = false; // Untuk melacak apakah layar menampilkan hasil akhir

// Mapping simbol display ke operator JavaScript
const operatorMap = {
    '÷': '/',
    '×': '*',
    '+': '+',
    '-': '-',
};

// --- INTERFACE KALKULATOR (Display) ---
function updateDisplay() {
    const display = document.querySelector('.calculator-screen');
    // Tampilkan ekspresi penuh, atau displayValue jika kosong/error
    display.value = fullExpression || displayValue;
}

// --- FUNGSI ANGKA & DECIMAL POINT ---
function inputDigit(digit) {
    if (isResultDisplayed) {
        // Jika layar menampilkan hasil, mulai ekspresi baru
        clearAll();
        isResultDisplayed = false;
    }
    
    // Jika input terakhir adalah operator, mulai angka baru
    if (lastInputIsOperator) {
        displayValue = digit;
        fullExpression += digit;
        internalExpression += digit;
    } else {
        // Lanjutkan angka saat ini
        if (displayValue === '0' && digit !== '.') {
            // Ganti 0 awal
            displayValue = digit;
            fullExpression = fullExpression.substring(0, fullExpression.length - 1) + digit;
            internalExpression = internalExpression.substring(0, internalExpression.length - 1) + digit;
        } else {
            // Tambahkan digit
            displayValue += digit; 
            fullExpression += digit;
            internalExpression += digit;
        }
    }
    
    lastInputIsOperator = false;
    updateDisplay();
}

function inputDecimal(dot) {
    if (isResultDisplayed) {
        clearAll();
    }
    
    if (lastInputIsOperator) {
        // Setelah operator, mulai dengan '0.'
        inputDigit('0');
    }
    
    if (!displayValue.includes(dot)) {
        displayValue += dot;
        fullExpression += dot;
        internalExpression += dot;
    }
    
    lastInputIsOperator = false;
    isResultDisplayed = false;
    updateDisplay();
}

// --- OPERASI ARITMATIKA DASAR & PERHITUNGAN BERANTAI (MEMENUHI PRECEDENCE) ---
function handleOperator(nextOperator) {
    if (nextOperator === '=') {
        // --- LOGIKA UTAMA PRECEDENCE (PEMDAS) ---
        try {
            if (!internalExpression) {
                displayValue = '0';
                fullExpression = '0';
                return;
            }
            
            // Menggunakan Function() untuk mengevaluasi string ekspresi. 
            // Ini akan secara otomatis mengikuti urutan operasi matematika.
            // CATATAN: Pada aplikasi produksi, gunakan parser ekspresi yang aman, bukan Function().
            let result = Function('return ' + internalExpression)(); 
            
            // Penanganan Error (Pembagian dengan Nol)
            if (!isFinite(result)) {
                displayValue = 'Error: Dibagi 0';
                fullExpression = displayValue;
            } else {
                // Pembulatan/penyesuaian floating point
                result = parseFloat(result.toFixed(10));
                
                const historyEntry = `${fullExpression} = ${result}`;
                calculationHistory.unshift(historyEntry);
                if (calculationHistory.length > 5) { calculationHistory.pop(); }

                displayValue = String(result);
                fullExpression = displayValue; // Tampilkan hasil akhir
                internalExpression = displayValue; // Siapkan untuk perhitungan berantai berikutnya
            }

        } catch (e) {
            displayValue = 'Error: Syntax';
            fullExpression = displayValue;
        }

        lastInputIsOperator = false;
        isResultDisplayed = true;
        updateDisplay();
        return;
    }

    // --- Handle non-'=' operators (+, -, *, /) ---
    
    if (fullExpression.length === 0 && displayValue !== '0') {
        // Kasus: Langsung tekan operator setelah input awal (belum ada = )
        fullExpression = displayValue;
        internalExpression = displayValue;
    }

    if (lastInputIsOperator) {
        // Jika input terakhir adalah operator, ganti operatornya
        fullExpression = fullExpression.substring(0, fullExpression.length - 3) + ` ${nextOperator} `;
        internalExpression = internalExpression.substring(0, internalExpression.length - 1) + operatorMap[nextOperator];
    } else {
        // Tambahkan operator baru ke ekspresi
        fullExpression += ` ${nextOperator} `; 
        internalExpression += operatorMap[nextOperator];
    }
    
    // Set flag
    displayValue = ''; // Kosongkan displayValue, namun fullExpression menahan nilainya
    lastInputIsOperator = true;
    isResultDisplayed = false;
    updateDisplay();
}


// --- BUTTON CLEAR (C dan CE) ---
function clearAll() { // Tombol 'C'
    displayValue = '0';
    fullExpression = '';
    internalExpression = '';
    lastInputIsOperator = false;
    isResultDisplayed = false;
    updateDisplay();
}

function clearEntry() { // Bertindak seperti Backspace
    if (fullExpression === '0' || fullExpression.startsWith('Error')) {
        clearAll();
        return;
    }
    
    // Hapus karakter terakhir dari kedua ekspresi
    fullExpression = fullExpression.slice(0, -1);
    internalExpression = internalExpression.slice(0, -1);

    if (fullExpression.length === 0) {
        clearAll();
        return;
    }

    // Perbarui displayValue ke bagian terakhir dari ekspresi yang sedang diketik
    const parts = fullExpression.split(/[\+\-\×\÷]/);
    displayValue = parts[parts.length - 1].trim() || '0';
    
    // Cek apakah karakter terakhir yang tersisa adalah operator
    lastInputIsOperator = ['+', '-', '×', '÷'].some(op => fullExpression.endsWith(op));

    updateDisplay();
}

// --- HISTORY PERHITUNGAN ---
function showHistory() {
    const historyList = calculationHistory.length > 0 ? calculationHistory.join('\n') : 'Belum ada perhitungan.';
    alert('History Perhitungan (5 Terakhir):\n' + historyList);
}

// --- MEMORY FUNCTIONS (M+, M-, MR, MC) ---
function handleMemory(func) {
    // Ambil angka terakhir yang valid (angka di displayValue)
    const currentNumberParts = fullExpression.split(/[\+\-\×\÷\s]/).filter(n => n !== '').pop();
    const currentDisplayNumber = parseFloat(currentNumberParts) || 0; 
    
    switch (func) {
        case 'M+':
            memoryValue += currentDisplayNumber;
            break;
        case 'M-':
            memoryValue -= currentDisplayNumber;
            break;
        case 'MR':
            const memoryStr = String(memoryValue);
            
            if (lastInputIsOperator) {
                // Jika terakhir input operator, tambahkan memoryValue sebagai operand
                fullExpression += memoryStr;
                internalExpression += memoryStr;
            } else {
                // Jika sedang mengetik angka, ganti angka saat ini dengan memoryValue
                clearEntry(); // Hapus angka yang sedang diketik
                fullExpression += memoryStr;
                internalExpression += memoryStr;
            }
            
            displayValue = memoryStr;
            lastInputIsOperator = false;
            isResultDisplayed = false;
            updateDisplay();
            break;
        case 'MC':
            memoryValue = 0; // Clear Memory
            break;
    }
}

// --- EVENT LISTENER (Handling Tombol HTML dan Keyboard) ---
document.addEventListener('DOMContentLoaded', () => {
    const calculatorKeys = document.querySelector('.calculator-keys'); 
    
    // 1. Handling Tombol HTML
    calculatorKeys.addEventListener('click', (event) => {
        const { target } = event;
        if (!target.matches('button')) {
            return;
        }

        const value = target.value;

        if (target.classList.contains('operator')) {
            handleOperator(value);
            return;
        }

        if (target.classList.contains('decimal')) {
            inputDecimal(value);
            return;
        }

        if (target.classList.contains('clear')) {
            if (value === 'all-clear') { 
                clearAll();
            } else if (value === 'clear-entry') { 
                clearEntry(); // CE sekarang berfungsi seperti Backspace
            }
            return;
        }
        
        if (target.classList.contains('memory-func')) {
            handleMemory(value);
            return;
        }
        
        if (target.classList.contains('history')) {
            showHistory();
            return;
        }

        inputDigit(value);
    });
    
    // 2. Handling Keyboard Support
    window.addEventListener('keydown', (e) => {
        const key = e.key;
        
        // Pencegahan default browser untuk tombol yang mengganggu
        if (key === '/' || key === 'Enter') {
            e.preventDefault(); 
        }

        if (/[0-9]/.test(key)) {
            inputDigit(key);
        } else if (key === '.') {
            inputDecimal('.');
        } else if (key === '+' || key === '-') {
            handleOperator(key);
        } else if (key === '*') {
            handleOperator('×'); 
        } else if (key === '/') {
            handleOperator('÷'); 
        } else if (key === 'Enter' || key === '=') {
            handleOperator('=');
        } else if (key === 'c' || key === 'C' || key === 'Delete') {
            clearAll();
        } else if (key === 'Backspace') {
            clearEntry(); 
        }
    });
    
    updateDisplay(); // Inisialisasi display saat startup
});