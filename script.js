
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let editingId = null;

const form = document.getElementById("transactionForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transactionList");
const monthFilter = document.getElementById("monthFilter");
const typeFilter = document.getElementById("typeFilter");

dateInput.value = new Date().toISOString().slice(0, 10);

function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function formatMoney(amount) {
    return Number(amount).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

function addTransaction(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (!title || !date || !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details.");
        return;
    }

    if (editingId !== null) {
        transactions = transactions.map(transaction => {
            if (transaction.id === editingId) {
                return {
                    ...transaction,
                    title,
                    amount,
                    type,
                    category,
                    date
                };
            }
            return transaction;
        });
    } else {
        const transaction = {
            id: Date.now(),
            title,
            amount,
            type,
            category,
            date
        };

        transactions.push(transaction);
    }

    saveTransactions();
    resetForm();
    displayTransactions();
}

function resetForm() {
    form.reset();
    editingId = null;

    document.getElementById("formHeading").textContent =
        "Add New Transaction";

    document.getElementById("submitButton").textContent =
        "Add Transaction";

    document.getElementById("cancelEdit").hidden = true;

    dateInput.value = new Date().toISOString().slice(0, 10);
}

function editTransaction(id) {
    const transaction = transactions.find(item => item.id === id);

    if (!transaction) return;

    editingId = id;

    titleInput.value = transaction.title;
    amountInput.value = transaction.amount;
    typeInput.value = transaction.type;
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;

    document.getElementById("formHeading").textContent =
        "Edit Transaction";

    document.getElementById("submitButton").textContent =
        "Update Transaction";

    document.getElementById("cancelEdit").hidden = false;

    document.getElementById("formHeading").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteTransaction(id) {
    const confirmed = confirm("Are you sure you want to delete this transaction?");

    if (!confirmed) return;

    transactions = transactions.filter(item => item.id !== id);

    if (editingId === id) {
        resetForm();
    }

    saveTransactions();
    displayTransactions();
}

function displayTransactions() {
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(transaction => {
        if (transaction.type === "income") {
            totalIncome += Number(transaction.amount);
        } else {
            totalExpenses += Number(transaction.amount);
        }
    });

    document.getElementById("income").textContent =
        formatMoney(totalIncome);

    document.getElementById("expenses").textContent =
        formatMoney(totalExpenses);

    document.getElementById("balance").textContent =
        formatMoney(totalIncome - totalExpenses);

    displayTransactionList();
    displayCategorySummary();
}

function displayTransactionList() {
    transactionList.innerHTML = "";

    let filteredTransactions = [...transactions];

    const selectedMonth = monthFilter.value;
    const selectedType = typeFilter.value;

    if (selectedMonth) {
        filteredTransactions = filteredTransactions.filter(item =>
            item.date.startsWith(selectedMonth)
        );
    }

    if (selectedType !== "all") {
        filteredTransactions = filteredTransactions.filter(item =>
            item.type === selectedType
        );
    }

    filteredTransactions.sort((a, b) =>
        b.date.localeCompare(a.date) || b.id - a.id
    );

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            '<li class="empty-message">No transactions found.</li>';
        return;
    }

    filteredTransactions.forEach(transaction => {
        const li = document.createElement("li");

        const info = document.createElement("div");
        info.className = "transaction-info";

        const name = document.createElement("strong");
        name.textContent = transaction.title;

        const details = document.createElement("small");
        details.textContent =
            `${transaction.category} • ${transaction.date}`;

        info.appendChild(name);
        info.appendChild(details);

        const amount = document.createElement("span");
        amount.className = "transaction-amount " +
            (transaction.type === "income" ? "income-text" : "expense-text");

        amount.textContent =
            (transaction.type === "income" ? "+ " : "- ") +
            formatMoney(transaction.amount);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-button";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () =>
            editTransaction(transaction.id)
        );

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () =>
            deleteTransaction(transaction.id)
        );

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        li.appendChild(info);
        li.appendChild(amount);
        li.appendChild(actions);

        transactionList.appendChild(li);
    });
}

function displayCategorySummary() {
    const summary = document.getElementById("categorySummary");
    summary.innerHTML = "";

    const categoryTotals = {};

    transactions.forEach(transaction => {
        if (transaction.type === "expense") {
            categoryTotals[transaction.category] =
                (categoryTotals[transaction.category] || 0) +
                Number(transaction.amount);
        }
    });

    const categories = Object.entries(categoryTotals);

    if (categories.length === 0) {
        summary.innerHTML =
            '<p class="empty-message">No expenses recorded yet.</p>';
        return;
    }

    const highestAmount = Math.max(...categories.map(item => item[1]));

    categories.sort((a, b) => b[1] - a[1]);

    categories.forEach(([category, amount]) => {
        const percentage = (amount / highestAmount) * 100;

        const row = document.createElement("div");
        row.className = "category-row";

        const label = document.createElement("div");
        label.className = "category-label";

        const categoryName = document.createElement("span");
        categoryName.textContent = category;

        const categoryAmount = document.createElement("strong");
        categoryAmount.textContent = formatMoney(amount);

        label.appendChild(categoryName);
        label.appendChild(categoryAmount);

        const track = document.createElement("div");
        track.className = "progress-track";

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = percentage + "%";

        track.appendChild(fill);
        row.appendChild(label);
        row.appendChild(track);

        summary.appendChild(row);
    });
}

form.addEventListener("submit", addTransaction);

document.getElementById("cancelEdit").addEventListener("click", resetForm);

monthFilter.addEventListener("change", displayTransactionList);
typeFilter.addEventListener("change", displayTransactionList);

document.getElementById("clearFilters").addEventListener("click", () => {
    monthFilter.value = "";
    typeFilter.value = "all";
    displayTransactionList();
});

displayTransactions();
