
let records = JSON.parse(localStorage.getItem("records")) || [];

let editIndex = -1;

// Add New Record
function addRecord() {

    let name = document.getElementById("name").value.trim();
    let plan = document.getElementById("plan").value;
    let received = document.getElementById("received").value;
    let pending = document.getElementById("pending").value;

    if (name === "" || plan === "" || received === "" || pending === "") {
        alert("Please fill all fields!");
        return;
    }

    let record = {
        name: name,
        plan: plan,
        received: Number(received),
        pending: Number(pending),
        date: editIndex === -1
            ? new Date().toLocaleDateString("en-IN")
            : records[editIndex].date || "Not Available"
    };

    if (editIndex === -1) {
        records.push(record);
    } else {
        records[editIndex] = record;
        editIndex = -1;
    }

    localStorage.setItem("records", JSON.stringify(records));

    displayRecords();

    document.getElementById("name").value = "";
    document.getElementById("plan").value = "";
    document.getElementById("received").value = "";
    document.getElementById("pending").value = "";
}

// Display Records
function displayRecords(data = records) {

    let list = document.getElementById("recordList");

    list.innerHTML = "";

    data.forEach((record) => {

        let index = records.indexOf(record);

        let row = `
        <tr>
            <td>${escapeHTML(record.name)}</td>
            <td>${escapeHTML(record.plan || "Not Selected")}</td>
            <td>${record.received}</td>
            <td>${record.pending}</td>
            <td>${escapeHTML(record.date || "Not Available")}</td>
            <td>
                <button class="edit" onclick="editRecord(${index})">
                    Edit
                </button>

                <button class="delete" onclick="deleteRecord(${index})">
                    Delete
                </button>
            </td>
        </tr>
        `;

        list.innerHTML += row;
    });
}

// Edit Record
function editRecord(index) {

    let record = records[index];

    document.getElementById("name").value = record.name;
    document.getElementById("plan").value = record.plan || "";
    document.getElementById("received").value = record.received;
    document.getElementById("pending").value = record.pending;

    editIndex = index;
}

// Delete Record
function deleteRecord(index) {

    if (confirm("Are you sure you want to delete this record?")) {

        records.splice(index, 1);

        localStorage.setItem("records", JSON.stringify(records));

        displayRecords();
    }
}

// Search Record
function searchRecord() {

    let search = document.getElementById("search").value.toLowerCase();

    let filteredRecords = records.filter(record =>
        record.name.toLowerCase().includes(search)
    );

    displayRecords(filteredRecords);
}

// Prevent HTML from being interpreted as markup in names
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// Load Records When Website Opens
displayRecords();
