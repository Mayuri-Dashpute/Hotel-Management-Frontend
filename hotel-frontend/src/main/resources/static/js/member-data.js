window.MemberStore = (() => {
    const moduleSlug = window.MEMBER_MODULE?.slug;
    const base = "/records/" + moduleSlug;
    const memberPage = "/member/" + window.MEMBER_KEY;

    async function request(path, method = "GET", data) {
        const response = await fetch(path, {
            method,
            headers: { "X-Hotel-Request": "dashboard", ...(data && { "Content-Type": "application/json" }) },
            body: data ? JSON.stringify(data) : undefined
        });
        if (!response.ok) {
            const body = await response.json().catch(() => ({}));
            throw new Error(body.message || `Request failed (${response.status}).`);
        }
        return response.status === 204 || response.status === 201 ? null : response.json();
    }

    async function config() {
        const modules = await request("/records");
        const module = modules.find(item => item.slug === moduleSlug);
        if (!module) throw new Error("The backend did not return this module.");
        return module;
    }

    function createFields(container, fields, options, record = {}) {
        container.replaceChildren();
        for (const field of fields) {
            const group = document.createElement("div");
            group.className = "form-group";
            const label = document.createElement("label");
            label.textContent = field.label;
            label.htmlFor = "field-" + field.name;
            let input;
            if (field.type === "reference" || field.type === "boolean") {
                input = document.createElement("select");
                input.append(new Option("Choose a value", ""));
                const choices = field.type === "boolean"
                    ? [{ option_id: "true", option_label: "Yes" }, { option_id: "false", option_label: "No" }]
                    : (options[field.name] || []).map(item => ({
                        option_id: item.option_id, option_label: `${item.option_label} (#${item.option_id})`
                    }));
                choices.forEach(item => input.append(new Option(item.option_label, item.option_id)));
            } else if (field.type === "textarea") {
                input = document.createElement("textarea");
            } else {
                input = document.createElement("input");
                input.type = field.type === "decimal" ? "number" : field.type;
                if (field.type === "number") input.min = 1;
                if (field.type === "decimal") {
                    input.min = 0;
                    input.step = "0.01";
                }
            }
            input.id = label.htmlFor;
            input.name = field.name;
            input.required = field.required;
            if (field.maxLength) input.maxLength = field.maxLength;
            const value = record[field.name];
            input.value = field.type === "boolean" && typeof value === "number" ? String(value !== 0) : (value ?? "");
            group.append(label, input);
            container.append(group);
        }
    }

    return {
        memberPage,
        config,
        list: (page, q) => {
            const query = new URLSearchParams({ page, q });
            return request(base + "?" + query);
        },
        detail: id => request(base + "/" + id),
        options: () => request(base + "/options"),
        save: (id, data) => request(id == null ? base : base + "/" + id, id == null ? "POST" : "PUT", data),
        remove: id => request(base + "/" + id, "DELETE"),
        createFields
    };
})();
