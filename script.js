import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://lshnnoludhssqlrlstee.supabase.co";
const SUPABASE_KEY = "sb_publishable_cPTqKJinEx4IpKKywVUPIA_0-fSeTlW";
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

let records = [];
let editId = null;

const saveBtn = document.getElementById("saveBtn");
const searchInput = document.getElementById("search");
const recordList = document.getElementById("recordList");

saveBtn.addEventListener("click", saveRecord);
searchInput.addEventListener("keyup", searchRecord);

function formatDisplayDate(dateValue) {
    if (!dateValue) return "Not Available";
    const [year, month, day] = String(dateValue).split("-");
    return year && month && day ? `${day}/${month}/${year}` : dateValue;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

async function fetchRecords() {
    const { data, error } = await supabase
        .from("gym_memberships")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        console.error(error);
        alert("Failed to load records from Supabase.");
        return;
    }

    records = data || [];
    displayRecords(records);
}

async function saveRecord() {
    const name = document.getElementById("name").value.trim();
    const plan = document.getElementById("plan").value;
    const date = document.getElementById("date").value;
    const received = document.getElementById("received").value;
    const pending = document.getElementById("pending").value;

    if (!name || !plan || !date || received === "" || pending === "") {
        alert("Please fill all fields!");
        return;
    }

    const payload = {
        member_name: name,
        plan,
        joining_date: date,
        amount_received: Number(received),
        amount_pending: Number(pending)
    };

    let error;
    if (editId === null) {
        ({ error } = await supabase.from("gym_memberships").insert([payload]));
    } else {
        ({ error } = await supabase
            .from("gym_memberships")
            .update(payload)
            .eq("id", editId));
    }

    if (error) {
        console.error(error);
        alert("Could not save record.");
        return;
    }

    editId = null;
    saveBtn.textContent = "Add Record";
    document.getElementById("name").value = "";
    document.getElementById("plan").value = "";
    document.getElementById("date").value = "";
    document.getElementById("received").value = "";
    document.getElementById("pending").value = "";

    await fetchRecords();
}

function displayRecords(data) {
    recordList.innerHTML = "";

    data.forEach((record) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${escapeHTML(record.member_name)}</td>
            <td>${escapeHTML(record.plan || "Not Selected")}</td>
            <td>${Number(record.amount_received)}</td>
            <td>${Number(record.amount_pending)}</td>
            <td>${escapeHTML(formatDisplayDate(record.joining_date))}</td>
            <td>
                <button class="edit" data-action="edit" data-id="${record.id}">Edit</button>
                <button class="delete" data-action="delete" data-id="${record.id}">Delete</button>
            </td>
        `;
        recordList.appendChild(row);
    });
}

recordList.addEventListener("click", async (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;

    const id = btn.dataset.id;
    const action = btn.dataset.action;
    const record = records.find((r) => r.id === id);
    if (!record) return;

    if (action === "edit") {
        document.getElementById("name").value = record.member_name;
        document.getElementById("plan").value = record.plan || "";
        document.getElementById("date").value = record.joining_date || "";
        document.getElementById("received").value = record.amount_received;
        document.getElementById("pending").value = record.amount_pending;
        editId = id;
        saveBtn.textContent = "Update Record";
    }

    if (action === "delete") {
        if (!confirm("Are you sure you want to delete this record?")) return;
        const { error } = await supabase.from("gym_memberships").delete().eq("id", id);
        if (error) {
            console.error(error);
            alert("Could not delete record.");
            return;
        }
        await fetchRecords();
    }
});

function searchRecord() {
    const query = searchInput.value.toLowerCase();
    const filtered = records.filter((r) =>
        r.member_name.toLowerCase().includes(query)
    );
    displayRecords(filtered);
}

fetchRecords();
