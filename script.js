
let accounts = JSON.parse(
    localStorage.getItem("accounts")
) || [
    { accountNumber: 1001, name: "Hemanth", balance: 6000 },
    { accountNumber: 1002, name: "Rahul", balance: 8000 },
    { accountNumber: 1003, name: "Kiran", balance: 4000 }
];

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

function saveData() {
    localStorage.setItem("accounts", JSON.stringify(accounts));
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function formatMoney(amount) {
    return "₹" + amount.toFixed(2);
}

function updateDashboard() {
    document.getElementById("totalAccounts").textContent =
        accounts.length;

    let total = accounts.reduce(
        (sum, account) => sum + account.balance, 0
    );

    document.getElementById("totalBalance").textContent =
        formatMoney(total);
}

function displayAccounts() {
    const list = document.getElementById("accountList");
    list.innerHTML = "";

    accounts.forEach(account => {
        const row = document.createElement("tr");

        const values = [
            account.accountNumber,
            account.name,
            formatMoney(account.balance)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.onclick = () =>
            deleteAccount(account.accountNumber);

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);
        list.appendChild(row);
    });

    updateDashboard();
}

function addTransaction(message) {
    transactions.unshift(message);
    saveData();
    displayHistory();
}

function displayHistory() {
    const history = document.getElementById("history");
    history.innerHTML = "";

    transactions.forEach(transaction => {
        const item = document.createElement("li");
        item.textContent = transaction;
        history.appendChild(item);
    });
}

// Create Account
document.getElementById("accountForm")
.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const accountNumber = Number(
        document.getElementById("accountNumber").value
    );
    const balance = Number(
        document.getElementById("balance").value
    );

    if (!name || !Number.isSafeInteger(accountNumber) ||
        accountNumber <= 0 || !Number.isFinite(balance) ||
        balance < 0) {
        alert("Please enter valid account details.");
        return;
    }

    if (accounts.some(a => a.accountNumber === accountNumber)) {
        alert("Account number already exists!");
        return;
    }

    accounts.push({ accountNumber, name, balance });

    addTransaction(
        `Account ${accountNumber} created for ${name}`
    );

    saveData();
    displayAccounts();

    this.reset();
    alert("Account created successfully!");
});

// Search Account
document.getElementById("searchButton")
.addEventListener("click", function() {
    const number = Number(
        document.getElementById("searchInput").value
    );

    const account = accounts.find(
        a => a.accountNumber === number
    );

    const result = document.getElementById("searchResult");

    if (account) {
        result.textContent =
            `Name: ${account.name} | Account: ${account.accountNumber} | Balance: ${formatMoney(account.balance)}`;
    } else {
        result.textContent = "Account not found!";
    }
});

// Delete Account
function deleteAccount(number) {
    if (!confirm("Are you sure you want to delete this account?")) {
        return;
    }

    accounts = accounts.filter(
        account => account.accountNumber !== number
    );

    addTransaction(`Account ${number} deleted`);
    saveData();
    displayAccounts();
}

// Deposit
document.getElementById("depositButton")
.addEventListener("click", function() {
    performTransaction("deposit");
});

// Withdraw
document.getElementById("withdrawButton")
.addEventListener("click", function() {
    performTransaction("withdraw");
});

function performTransaction(type) {
    const number = Number(
        document.getElementById("transactionAccount").value
    );

    const amount = Number(
        document.getElementById("transactionAmount").value
    );

    if (!Number.isSafeInteger(number) || number <= 0 ||
        !Number.isFinite(amount) || amount <= 0) {
        alert("Enter a valid account number and amount.");
        return;
    }

    const account = accounts.find(
        a => a.accountNumber === number
    );

    if (!account) {
        alert("Account not found!");
        return;
    }

    if (type === "deposit") {
        account.balance += amount;
        addTransaction(
            `${formatMoney(amount)} deposited into account ${number}`
        );
    } else {
        if (amount > account.balance) {
            alert("Insufficient balance!");
            return;
        }

        account.balance -= amount;
        addTransaction(
            `${formatMoney(amount)} withdrawn from account ${number}`
        );
    }

    saveData();
    displayAccounts();
    document.getElementById("transactionAmount").value = "";

    alert("Transaction successful!");
}

// Initial display
displayAccounts();
displayHistory();
