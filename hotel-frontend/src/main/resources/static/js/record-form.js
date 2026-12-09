document.addEventListener("DOMContentLoaded", async () => {
    const store = window.MemberStore;
    const form = document.getElementById("recordForm");
    const fields = document.getElementById("formFields");
    const error = document.getElementById("formError");
    const save = document.getElementById("saveButton");
    const id = window.FORM_MODE === "edit" ? window.RECORD_ID : null;
    const showError = problem => {
        error.textContent = problem.message;
        error.hidden = false;
    };
    save.disabled = true;
    try {
        const [config, options, record] = await Promise.all([
            store.config(), store.options(), id === null ? {} : store.detail(id).then(result => result.row)
        ]);
        store.createFields(fields, config.fields, options, record);
        save.disabled = false;
    } catch (problem) {
        showError(problem);
    }
    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (save.disabled) return;
        save.disabled = true;
        error.hidden = true;
        try {
            await store.save(id, Object.fromEntries(new FormData(form)));
            location.assign(store.memberPage);
        } catch (problem) {
            showError(problem);
            save.disabled = false;
        }
    });
});
