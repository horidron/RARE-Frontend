const API_BASE = "http://localhost:8080";

async function api(path, options = {}) {
    const response = await fetch(API_BASE + path, {
        method: options.method || "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: options.body === undefined ? undefined : JSON.stringify(options.body)
    });

    const text = await response.text();
    let payload = null;
    if (text) {
        try {
            payload = JSON.parse(text);
        } catch (error) {
            payload = { message: text };
        }
    }

    if (!response.ok) {
        const failure = new Error((payload && payload.message) || "Request failed");
        failure.status = response.status;
        throw failure;
    }
    return payload;
}

function showMessage(element, text, isError) {
    if (!element) {
        return;
    }
    element.hidden = !text;
    element.textContent = text || "";
    element.className = isError ? "message error" : "message success";
}

async function requireRole(role) {
    try {
        const profile = await api("/api/auth/me");
        if (role && profile.role !== role) {
            window.location.href = profile.role === "ADMIN" ? "admin.html" : "member.html";
            return null;
        }
        return profile;
    } catch (error) {
        window.location.href = "index.html";
        return null;
    }
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    }[char]));
}

function statusMark(status) {
    const raw = String(status ?? "");
    const key = raw.toUpperCase();
    const labels = {
        PENDING: "Pending",
        APPROVED: "Approved",
        REJECTED: "Rejected",
        RETURNED: "Returned",
        AVAILABLE: "Available",
        UNAVAILABLE: "Unavailable"
    };
    const slug = key.toLowerCase().replace(/[^a-z]/g, "") || "unknown";
    return `<span class="status status-${slug}">${escapeHtml(labels[key] || raw)}</span>`;
}

function formatWhen(value) {
    if (!value) {
        return "—";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return value;
    }
    return date.toLocaleString();
}

async function logout() {
    try {
        await api("/api/auth/logout", { method: "POST" });
    } catch (error) {
        // The session is already gone. Send the user to the login page anyway.
    }
    window.location.href = "index.html";
}
