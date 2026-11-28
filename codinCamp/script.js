
/* =====================================
   1. MENGAMBIL ELEMEN HTML
===================================== */

// Input
const itemInput = document.querySelector("#item-input input");
const amountInput = document.querySelector("#amount-input input");
const categoryInput = document.getElementById("select-category");

// Button
const submitButton = document.querySelector(".button-input");
const themeButton = document.querySelector(".header-button");

// History
const historyContainer = document.getElementById("history-container");

// Overview
const totalBalance = document.querySelector(".balance h2");
const totalExpense = document.querySelector(".expense h2");

// Body
const body = document.getElementById("body");

// ==========================================
// STATISTICS: HTML ELEMENTS
// ==========================================

const monthFilter = document.getElementById("month-filter");

const monthlyTotal = document.getElementById("monthly-total");
const transactionCount = document.getElementById("transaction-count");
const averageExpense = document.getElementById("average-expense");

const categorySummary = document.getElementById("category-summary");

const categoryCanvas = document.getElementById("category-chart");
const monthlyCanvas = document.getElementById("monthly-chart");

let categoryChart = null;
let monthlyChart = null;

/* =====================================
   2. MENYIAPKAN DATA
===================================== */

let transactions = [];

const STORAGE_KEY = "expense-transactions";


/* =====================================
   3. FORMAT MATA UANG
===================================== */

function formatCurrency(amount) {

    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(amount);

}


/* =====================================
   4. MENYIMPAN DATA
===================================== */

function saveData() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(transactions)
    );

}


/* =====================================
   5. MEMUAT DATA
===================================== */

function loadData() {

    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {

        try {

            const parsedData = JSON.parse(savedData);

            transactions = Array.isArray(parsedData)
                ? parsedData
                : [];

        } catch (error) {

            console.error("Failed to load data:", error);

            transactions = [];

        }

    }

    renderTransactions();
    calculateTotal();

}


/* =====================================
   6. MENAMBAHKAN TRANSAKSI
===================================== */

function addTransaction() {


    const item = itemInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;

    // Validasi input

    if (
        item === "" ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        category === ""
    ) {

        alert("Please complete all fields correctly!");

        return;

    }

    // Membuat data transaksi

    const transaction = {

        id: crypto.randomUUID(),

        item: item,

        amount: amount,

        category: category,

        date: new Date().toISOString()

    };

    // Menambahkan transaksi ke array

    transactions.push(transaction);

    // Memperbarui data

    saveData();

    renderTransactions();

    calculateTotal();

    // Mengosongkan input

    itemInput.value = "";

    amountInput.value = "";

    categoryInput.selectedIndex = 0;

}


/* =====================================
   7. MENAMPILKAN HISTORY
===================================== */

function renderTransactions() {

    // Menghapus isi history sebelumnya

    historyContainer.innerHTML = "";

    // Jika belum ada transaksi

    if (transactions.length === 0) {

        historyContainer.textContent = "No transactions yet.";

        return;

    }

    // Membuat tampilan setiap transaksi

    transactions.forEach(transaction => {

        const historyItem = document.createElement("div");

        historyItem.className = "transaction-item";

        // Bagian informasi transaksi

        const historyInfo = document.createElement("div");

        historyInfo.id = "history-info";

        const itemName = document.createElement("h3");

        itemName.textContent = transaction.item;

        const categoryName = document.createElement("span");

        const categoryLabels = {
            fun: "Fun",
            food: "Food",
            transpot: "Transport"
        };

        categoryName.textContent =
            categoryLabels[transaction.category] || transaction.category;

        const transactionAmount = document.createElement("p");

        transactionAmount.textContent =
            formatCurrency(transaction.amount);

        // Tanggal transaksi

        const transactionDate = document.createElement("small");

        transactionDate.textContent =
            new Date(transaction.date).toLocaleDateString("id-ID");

        // Bagian tombol delete

        const historyAction = document.createElement("div");

        historyAction.id = "history-action";

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.type = "button";

        deleteButton.dataset.id = transaction.id;

        // Menggabungkan elemen

        historyInfo.append(
            itemName,
            categoryName,
            transactionAmount,
            transactionDate
        );

        historyAction.appendChild(deleteButton);

        historyItem.append(
            historyInfo,
            historyAction
        );

        historyContainer.appendChild(historyItem);

    });

}


/* =====================================
   8. MENGHAPUS TRANSAKSI
===================================== */

function deleteTransaction(id) {

    transactions = transactions.filter(transaction => {

        return transaction.id !== id;

    });

    saveData();

    renderTransactions();

    calculateTotal();

}


// Event listener untuk tombol Delete

historyContainer.addEventListener("click", function (event) {

    if (event.target.tagName === "BUTTON") {

        const id = event.target.dataset.id;

        if (id) {

            deleteTransaction(id);

        }

    }

});


/* =====================================
   9. MENGHITUNG TOTAL PENGELUARAN
===================================== */

function calculateTotal() {

    updateStatistics();

    const total = transactions.reduce((sum, transaction) => {

        return sum + transaction.amount;

    }, 0);

    const formattedTotal = formatCurrency(total);

    totalExpense.textContent = formattedTotal;

    totalBalance.textContent = formattedTotal;

}


/* =====================================
   10. DARK / LIGHT MODE
===================================== */

function toggleTheme() {

    body.classList.toggle("dark-mode");

    const isDark = body.classList.contains("dark-mode");

    localStorage.setItem(
        "expense-theme",
        isDark ? "dark" : "light"
    );

}


/* =====================================
   11. MEMUAT TEMA
===================================== */

function loadTheme() {

    const savedTheme = localStorage.getItem("expense-theme");

    if (savedTheme === "dark") {

        body.classList.add("dark-mode");

    }

}


/* =====================================
   12. MENJALANKAN APLIKASI
===================================== */

// Tombol Submit

submitButton.addEventListener("click", addTransaction);

// Tombol Change Mode

themeButton.addEventListener("click", toggleTheme);

// Memuat data ketika halaman dibuka

loadData();

loadTheme();

// pengelompokkan bulan 

function getMonthKey(date) {

    const transactionDate = new Date(date);

    const year = transactionDate.getFullYear();

    const month = String(
        transactionDate.getMonth() + 1
    ).padStart(2, "0");

    return `${year}-${month}`;

}

// pilihan bulan 

function renderMonthFilter() {

    const currentValue = monthFilter.value;

    const months = [
        ...new Set(
            transactions.map(transaction =>
                getMonthKey(transaction.date)
            )
        )
    ].sort().reverse();

    monthFilter.innerHTML = "";

    const allOption = document.createElement("option");

    allOption.value = "all";
    allOption.textContent = "All Months";

    monthFilter.appendChild(allOption);

    months.forEach(month => {

        const [year, monthNumber] = month.split("-");

        const date = new Date(
            Number(year),
            Number(monthNumber) - 1
        );

        const option = document.createElement("option");

        option.value = month;

        option.textContent = date.toLocaleDateString(
            "en-US",
            {
                month: "long",
                year: "numeric"
            }
        );

        monthFilter.appendChild(option);

    });

    if (months.includes(currentValue)) {

        monthFilter.value = currentValue;

    } else {

        monthFilter.value = "all";

    }

}

// transaksi sesuai bulan
function getFilteredTransactions() {

    const selectedMonth = monthFilter.value;

    if (selectedMonth === "all") {

        return transactions;

    }

    return transactions.filter(transaction => {

        return getMonthKey(transaction.date) === selectedMonth;

    });

}

// ringkasan pengeluaran

function updateMonthlyOverview() {

    const filteredTransactions = getFilteredTransactions();

    // Total pengeluaran

    const total = filteredTransactions.reduce(
        (sum, transaction) => sum + transaction.amount,
        0
    );

    // Jumlah transaksi

    const count = filteredTransactions.length;

    // Rata-rata pengeluaran

    const average = count > 0 ? total / count : 0;

    // Menampilkan hasil

    monthlyTotal.textContent = formatCurrency(total);

    transactionCount.textContent = count;

    averageExpense.textContent = formatCurrency(average);

}

// douhnut char

function updateCategoryChart() {

    const filteredTransactions = getFilteredTransactions();

    const categories = ["food", "transport", "fun"];

    const labels = ["Food", "Transport", "Fun"];

    const colors = ["#22C55E", "#3B82F6", "#F59E0B"];

    const categoryTotals = categories.map(category => {

        return filteredTransactions

            .filter(transaction =>
                transaction.category === category
            )

            .reduce(
                (sum, transaction) => sum + transaction.amount,
                0
            );

    });

    // Membuat chart pertama kali

    if (!categoryChart) {

        categoryChart = new Chart(categoryCanvas, {

            type: "doughnut",

            data: {

                labels: labels,

                datasets: [{

                    data: categoryTotals,

                    backgroundColor: colors,

                    borderWidth: 2

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {

                        position: "bottom"

                    }

                }

            }

        });

    } else {

        // Memperbarui chart

        categoryChart.data.datasets[0].data = categoryTotals;

        categoryChart.update();

    }

    // Membuat ringkasan kategori

    categorySummary.innerHTML = "";

    categories.forEach((category, index) => {

        const item = document.createElement("div");

        item.className = "category-summary-item";

        const name = document.createElement("span");

        name.textContent = labels[index];

        const amount = document.createElement("span");

        amount.textContent = formatCurrency(categoryTotals[index]);

        item.append(name, amount);

        categorySummary.appendChild(item);

    });

}

// Mountly spending trend

function updateMonthlyChart() {

    const monthlyTotals = {};

    transactions.forEach(transaction => {

        const month = getMonthKey(transaction.date);

        if (!monthlyTotals[month]) {

            monthlyTotals[month] = 0;

        }

        monthlyTotals[month] += transaction.amount;

    });

    // Mengurutkan bulan dari yang paling lama

    const sortedMonths = Object.keys(monthlyTotals).sort();

    // Mengambil 6 bulan terakhir yang memiliki transaksi

    const recentMonths = sortedMonths.slice(-6);

    const labels = recentMonths.map(month => {

        const [year, monthNumber] = month.split("-");

        return new Date(
            Number(year),
            Number(monthNumber) - 1
        ).toLocaleDateString("en-US", {

            month: "short",
            year: "numeric"

        });

    });

    const values = recentMonths.map(month => {

        return monthlyTotals[month];

    });

    if (!monthlyChart) {

        monthlyChart = new Chart(monthlyCanvas, {

            type: "bar",

            data: {

                labels: labels,

                datasets: [{

                    label: "Monthly Expense",

                    data: values,

                    backgroundColor: "#3B82F6",

                    borderRadius: 6

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                scales: {

                    y: {

                        beginAtZero: true

                    }

                }

            }

        });

    } else {

        monthlyChart.data.labels = labels;

        monthlyChart.data.datasets[0].data = values;

        monthlyChart.update();

    }

}

function updateStatistics() {

    renderMonthFilter();

    updateMonthlyOverview();

    updateCategoryChart();

    updateMonthlyChart();

}

monthFilter.addEventListener("change", function () {

    updateMonthlyOverview();

    updateCategoryChart();

});