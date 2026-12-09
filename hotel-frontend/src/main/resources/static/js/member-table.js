document.addEventListener("DOMContentLoaded", async () => {
    const store = window.MemberStore;
    const tableHead = document.getElementById("tableHead");
    const tableBody = document.getElementById("tableBody");
    const searchInput = document.getElementById("searchInput");
    const recordInfo = document.getElementById("recordInfo");
    const pagination = document.getElementById("pagination");
    const emptyState = document.getElementById("emptyState");
    const addRecordBtn = document.getElementById("addRecordBtn");
    const modal = document.getElementById("recordModal");
    const modalTitle = document.getElementById("modalTitle");
    const recordForm = document.getElementById("recordForm");
    const modalFields = document.getElementById("modalFields");
    const saveRecordBtn = document.getElementById("saveRecordBtn");
    const formError = document.getElementById("formError");
    let currentPage = 1;
    let editingId = null;
    let requestNumber = 0;
    let searchTimer;
    let config;
    let fieldsReady = false;

    const displayError = error => {
        formError.textContent = error.message;
        formError.hidden = false;
    };

    function closeModal() {
        if (saveRecordBtn.disabled) return;
        modal.hidden = true;
        modal.setAttribute("aria-hidden", "true");
        recordForm.reset();
        formError.hidden = true;
    }

    async function openModal(record) {
        editingId = record?.[config.id] ?? null;
        fieldsReady = false;
        modalTitle.textContent = editingId == null ? "Add New Record" : "Edit Record";
        saveRecordBtn.textContent = editingId == null ? "Save Record" : "Update Record";
        modalFields.replaceChildren();
        formError.hidden = true;
        modal.hidden = false;
        modal.setAttribute("aria-hidden", "false");
        saveRecordBtn.disabled = true;
        try {
            const options = await store.options();
            store.createFields(modalFields, config.fields, options, record);
            fieldsReady = true;
            saveRecordBtn.disabled = false;
            modalFields.querySelector("input, select, textarea")?.focus();
        } catch (error) {
            saveRecordBtn.disabled = false;
            displayError(error);
        }
    }

    function renderRow(record) {
        const row = document.createElement("tr");
        const address = store.memberPage + "/record/" + record[config.id];
        row.className = "linked-row";
        for (const field of config.fields) {
            const cell = row.insertCell();
            cell.textContent = record[field.name] ?? "";
        }
        const actions = row.insertCell();
        actions.className = "row-actions";
        const view = document.createElement("a");
        view.className = "small-action edit-action";
        view.href = address;
        view.textContent = "View";
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "small-action edit-action";
        edit.textContent = "Edit";
        edit.addEventListener("click", () => openModal(record));
        actions.append(view, " ", edit);
        row.addEventListener("click", event => {
            if (!event.target.closest("a, button") && !window.getSelection()?.toString()) location.assign(address);
        });
        return row;
    }

    function addPageButton(label, page, disabled, active = false) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.disabled = disabled;
        if (active) button.classList.add("active-page");
        button.addEventListener("click", () => {
            currentPage = page;
            render();
        });
        pagination.append(button);
    }

    async function render() {
        const request = ++requestNumber;
        recordInfo.textContent = "Loading records…";
        try {
            const result = await store.list(currentPage, searchInput.value.trim());
            if (request !== requestNumber) return;
            currentPage = result.page;
            tableBody.replaceChildren(...result.rows.map(renderRow));
            emptyState.hidden = result.count !== 0;
            recordInfo.textContent = `Page ${result.page} of ${result.pages} · ${result.count} records`;
            pagination.replaceChildren();
            addPageButton("Previous", currentPage - 1, currentPage <= 1);
            for (let page = Math.max(1, currentPage - 2); page <= Math.min(result.pages, currentPage + 2); page++) {
                addPageButton(String(page), page, false, page === currentPage);
            }
            addPageButton("Next", currentPage + 1, currentPage >= result.pages);
        } catch (error) {
            if (request !== requestNumber) return;
            tableBody.replaceChildren();
            pagination.replaceChildren();
            emptyState.hidden = true;
            recordInfo.textContent = error.message;
        }
    }

    recordForm.addEventListener("submit", async event => {
        event.preventDefault();
        if (saveRecordBtn.disabled || !fieldsReady) return;
        formError.hidden = true;
        saveRecordBtn.disabled = true;
        try {
            await store.save(editingId, Object.fromEntries(new FormData(recordForm)));
            saveRecordBtn.disabled = false;
            closeModal();
            await render();
        } catch (error) {
            displayError(error);
        } finally {
            saveRecordBtn.disabled = false;
        }
    });
    addRecordBtn.addEventListener("click", () => openModal());
    document.getElementById("closeModalBtn").addEventListener("click", closeModal);
    document.getElementById("cancelModalBtn").addEventListener("click", closeModal);
    modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
    document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) closeModal(); });
    searchInput.addEventListener("input", () => {
        currentPage = 1;
        requestNumber++;
        clearTimeout(searchTimer);
        searchTimer = setTimeout(render, 250);
    });
    addRecordBtn.disabled = true;
    searchInput.disabled = true;
    try {
        config = await store.config();
        const header = document.createElement("tr");
        for (const label of [...config.fields.map(field => field.label), "Actions"]) {
            const cell = document.createElement("th");
            cell.textContent = label;
            cell.scope = "col";
            header.append(cell);
        }
        tableHead.replaceChildren(header);
        addRecordBtn.disabled = false;
        searchInput.disabled = false;
        await render();
    } catch (error) {
        recordInfo.textContent = error.message;
    }
});
