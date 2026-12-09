document.addEventListener("DOMContentLoaded", async () => {
    const store = window.MemberStore;
    const id = window.RECORD_ID;
    const groups = document.getElementById("linkedRecords");
    const status = document.getElementById("detailsStatus");
    const remove = document.getElementById("deleteRecord");
    const showError = error => { status.textContent = error.message; };
    try {
        const [config, detail] = await Promise.all([store.config(), store.detail(id)]);
        const record = document.getElementById("selectedRecord");
        for (const field of config.fields) {
            const term = document.createElement("dt");
            const value = document.createElement("dd");
            term.textContent = field.label;
            value.textContent = detail.row[field.name] ?? "—";
            record.append(term, value);
        }
        for (const group of detail.groups) {
            const section = document.createElement("section");
            section.className = "panel linked-panel";
            const title = document.createElement("h2");
            title.textContent = group.title;
            section.append(title);
            if (group.rows.length === 0) {
                const empty = document.createElement("p");
                empty.textContent = "No linked records.";
                section.append(empty);
            } else {
                const wrapper = document.createElement("div");
                wrapper.className = "table-scroll";
                const table = document.createElement("table");
                const columns = Object.keys(group.rows[0]);
                const heading = table.createTHead().insertRow();
                for (const column of columns) {
                    const th = document.createElement("th");
                    th.scope = "col";
                    th.textContent = column.replaceAll("_", " ");
                    heading.append(th);
                }
                const body = table.createTBody();
                for (const row of group.rows) {
                    const output = body.insertRow();
                    for (const column of columns) output.insertCell().textContent = row[column] ?? "—";
                }
                wrapper.append(table);
                section.append(wrapper);
            }
            groups.append(section);
        }
        status.textContent = "";
        remove.hidden = false;
    } catch (error) {
        showError(error);
    }
    remove.addEventListener("click", async () => {
        if (!confirm("Delete this record?")) return;
        remove.disabled = true;
        try {
            await store.remove(id);
            location.assign(store.memberPage);
        } catch (error) {
            showError(error);
            remove.disabled = false;
        }
    });
});
