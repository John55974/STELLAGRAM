// ⭐⭐⭐ FETCH TON PRICE + AUTO UPDATE ⭐⭐⭐

// جلب سعر TON من السوق (Coinbase API)
async function fetchTonPrice() {
    try {
        let res = await fetch("https://api.coinbase.com/v2/exchange-rates?currency=TON");
        let data = await res.json();

        // سعر 1 TON بالدولار
        let usdPerTon = 1 / data.data.rates.USD;

        // تخزينه عالمياً
        window.tonPrice = usdPerTon;

        // تحديث أسعار الباكدجات
        updatePackageUSD();
        calculateCustomAmount();

    } catch (err) {
        console.error("⚠️ Error fetching TON price:", err);
    }
}

// إعادة حساب أسعار الباكدجات حسب السوق
function updatePackageUSD() {
    let usdPerTon = window.tonPrice;
    if (!usdPerTon) return;

    document.querySelectorAll(".package").forEach(pkg => {
        let tonElement = pkg.querySelector(".pack-ton");
        let usdElement = pkg.querySelector(".pack-usd");

        let tonValue = parseFloat(tonElement.getAttribute("data-ton"));
        let usdPrice = tonValue * usdPerTon;

        // إضافة 0.20 دولار ثابتة
        let finalPrice = usdPrice + 0.20;

        usdElement.innerText = "~ $" + finalPrice.toFixed(2);
    });
}

// تحديث السعر أول ما الصفحة تفتح
fetchTonPrice();

// تحديث السعر كل 10 ثواني
setInterval(fetchTonPrice, 10000);




// ⭐⭐⭐ STAR PACKAGES DISPLAY ⭐⭐⭐

// Star Packages Data
const starPackages = [
    { amount: 50, price: 0.99, currency: '$' },
    { amount: 100, price: 1.99, currency: '$' },
    { amount: 500, price: 9.99, currency: '$' },
    { amount: 1000, price: 19.99, currency: '$' },
    { amount: 5000, price: 99.99, currency: '$' },
    { amount: 10000, price: 199.99, currency: '$' }
];

// Initialize packages on page load
document.addEventListener('DOMContentLoaded', function() {
    renderPackages();
    setupEventListeners();
});

function renderPackages() {
    const packagesContainer = document.getElementById('packages');
    if (!packagesContainer) return;

    packagesContainer.innerHTML = '';

    starPackages.forEach((pkg, index) => {
        const packageDiv = document.createElement('div');
        packageDiv.className = 'package-card';
        packageDiv.innerHTML = `
            <div class="package-amount">${pkg.amount}⭐</div>
            <div class="package-price">${pkg.currency}${pkg.price}</div>
            <button class="package-btn" data-index="${index}">Buy</button>
        `;
        packagesContainer.appendChild(packageDiv);
    });
}

function setupEventListeners() {
    const packagesContainer = document.getElementById('packages');
    if (packagesContainer) {
        packagesContainer.addEventListener('click', function(e) {
            if (e.target.classList.contains('package-btn')) {
                handlePackageClick(e.target);
            }
        });
    }
}

function handlePackageClick(button) {
    const index = button.getAttribute('data-index');
    const pkg = starPackages[index];
    const username = document.getElementById('username').value;

    if (!username) {
        alert('Please enter a Telegram username');
        return;
    }

    proceedToPayment(username, pkg.amount, pkg.price);
}

function proceedToPayment(username, amount, price) {
    console.log(`Processing payment for @${username}: ${amount} stars - $${price}`);
    window.location.href = `payment.html?username=${username}&amount=${amount}&price=${price}`;
}



// ⭐⭐⭐ CUSTOM STARS CALCULATOR ⭐⭐⭐

// حساب سعر أي عدد ستارز
function calculateCustomAmount() {
    let amountField = document.querySelectorAll(".stars-input")[1];
    if (!amountField) return;

    let amount = Number(amountField.value);
    let usdPerTon = window.tonPrice;

    if (!amount || !usdPerTon) {
        document.getElementById("calc-result").innerHTML = "";
        return;
    }

    if (amount < 50) {
        document.getElementById("calc-result").innerHTML =
            "<span style='color:#ff5555'>❗ الحد الأدنى هو 50 ستار</span>";
        return;
    }

    // كل 1 ستار = 0.0099273 TON حسب تلغرام
    let tonPerStar = 0.0099273;

    let tonNeeded = amount * tonPerStar;
    let usdPrice = tonNeeded * usdPerTon;
    let finalUSD = usdPrice + 0.50;

    document.getElementById("calc-result").innerHTML = `
        <div>🔷 TON Needed: <b>${tonNeeded.toFixed(4)}</b></div>
        <div>💵 Market Price: <b>$${usdPrice.toFixed(2)}</b></div>
        <div>➕ Fees +0.50$: <b>$0.50</b></div>
        <div style="margin-top:5px;">💰 Final Price:
            <b style="color:#4dd0ff; font-size:20px;">
                $${finalUSD.toFixed(2)}
            </b>
        </div>
    `;
}

// الحساب عند الكتابة
document.querySelectorAll(".stars-input")[1].addEventListener("input", calculateCustomAmount);

// تحديث الحساب لو السعر اتغير
setInterval(calculateCustomAmount, 10000);



// ⭐⭐⭐ ACTIVE SELECTION ANIMATION ⭐⭐⭐

const items = document.querySelectorAll(".star-option");
items.forEach(item => {
    item.addEventListener("click", () => {
        items.forEach(i => i.classList.remove("active"));
        item.classList.add("active");
    });
});

function toggleMenu() {
    const menu = document.getElementById("dropdown-menu");
    menu.style.display = (menu.style.display === "block") ? "none" : "block";
}

// إخفاء القائمة عند الضغط خارجها
document.addEventListener("click", function(e) {
    const menu = document.getElementById("dropdown-menu");
    const ham = document.querySelector(".hamburger");

    if (!menu.contains(e.target) && !ham.contains(e.target)) {
        menu.style.display = "none";
    }
});

