const amountInput = document.getElementById('amount');
const fromCurrency = document.getElementById('from-currency');
const toCurrency = document.getElementById('to-currency');
const swapBtn = document.getElementById('swap-btn');
const resultDisplay = document.getElementById('result');
const exchangeRateDisplay = document.getElementById('exchange-rate');
const fromFlag = document.getElementById('from-flag');
const toFlag = document.getElementById('to-flag');
const lastUpdatedDisplay = document.getElementById('last-updated');

const API_URL = 'https://api.exchangerate-api.com/v4/latest/USD';

// Common currencies to prioritize
const POPULAR_CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'INR'];

let currencyRates = {};

// Initialize App
async function init() {
    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        currencyRates = data.rates;
        
        populateSelects(Object.keys(currencyRates));
        
        // Set defaults
        fromCurrency.value = 'USD';
        toCurrency.value = 'EUR';
        
        updateFlags();
        convertCurrency();
        
        // Event Listeners
        amountInput.addEventListener('input', convertCurrency);
        fromCurrency.addEventListener('change', () => {
            updateFlags();
            convertCurrency();
        });
        toCurrency.addEventListener('change', () => {
            updateFlags();
            convertCurrency();
        });
        swapBtn.addEventListener('click', swapCurrencies);
        
        // Update timestamp
        const date = new Date(data.date);
        lastUpdatedDisplay.textContent = date.toLocaleDateString();
        
    } catch (error) {
        console.error('Error fetching rates:', error);
        resultDisplay.textContent = "Error loading rates";
    }
}

function populateSelects(currencies) {
    // Sort currencies: popular first, then alphabetical
    const sortedCurrencies = currencies.sort((a, b) => {
        const aPop = POPULAR_CURRENCIES.includes(a);
        const bPop = POPULAR_CURRENCIES.includes(b);
        if (aPop && !bPop) return -1;
        if (!aPop && bPop) return 1;
        return a.localeCompare(b);
    });

    const options = sortedCurrencies.map(curr => `<option value="${curr}">${curr}</option>`).join('');
    
    fromCurrency.innerHTML = options;
    toCurrency.innerHTML = options;
}

function updateFlags() {
    const fromCode = fromCurrency.value.slice(0, 2);
    const toCode = toCurrency.value.slice(0, 2);
    
    fromFlag.src = `https://flagsapi.com/${fromCode}/flat/64.png`;
    toFlag.src = `https://flagsapi.com/${toCode}/flat/64.png`;
}

async function convertCurrency() {
    const amount = parseFloat(amountInput.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;
    
    if (isNaN(amount)) {
        resultDisplay.textContent = "0.00";
        return;
    }

    // If we need to fetch base rates for a different currency, we could do that,
    // but the free API gives us rates relative to USD. We can calculate cross rates.
    // Rate = (Target Rate / Source Rate)
    
    const fromRate = currencyRates[from];
    const toRate = currencyRates[to];
    
    if (!fromRate || !toRate) return;
    
    const rate = toRate / fromRate;
    const result = amount * rate;
    
    // Animate the result
    animateValue(resultDisplay, result);
    
    exchangeRateDisplay.textContent = rate.toFixed(4);
}

function swapCurrencies() {
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
    
    updateFlags();
    convertCurrency();
    
    // Add rotation animation class temporarily
    swapBtn.classList.add('rotate');
    setTimeout(() => swapBtn.classList.remove('rotate'), 300);
}

function animateValue(element, end) {
    const current = parseFloat(element.textContent.replace(/[^0-9.-]+/g,"")) || 0;
    const diff = end - current;
    const duration = 500;
    const startTimestamp = performance.now();
    
    function step(timestamp) {
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const value = current + (diff * progress);
        
        // Format currency based on locale
        element.textContent = value.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    }
    
    window.requestAnimationFrame(step);
}

init();
