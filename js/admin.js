const pageMessage = document.getElementById("page-message");

function requestTable(items, withActions) {
    if (!items || items.length === 0) {
        return "<p class='empty'>None right now.</p>";
    }
    const rows = items.map((item) => {
        const actions = withActions
            ? `<td><div class="row-actions">
                    <button type="button" data-action="approve" data-id="${escapeHtml(item.id)}">Approve</button>
                    <button type="button" class="danger" data-action="reject" data-id="${escapeHtml(item.id)}">Reject</button>
               </div></td>`
            : "";
        return `<tr>
            <td>${escapeHtml(item.userName)}</td>
            <td>${escapeHtml(item.resourceName)}</td>
            <td>${item.quantity}</td>
            <td>${statusMark(item.status)}</td>
            <td>${formatWhen(item.requestedAt)}</td>
            ${actions}
        </tr>`;
    }).join("");
    return `<div class="table-wrap"><table>
        <thead><tr><th>Member</th><th>Resource</th><th>Qty</th><th>Status</th><th>Requested</th>${withActions ? "<th></th>" : ""}</tr></thead>
        <tbody>${rows}</tbody>
    </table></div>`;
}

async function load() {
    const [dashboard, resources] = await Promise.all([
        api("/api/admin/dashboard"),
        api("/api/resources")
    ]);
    document.getElementById("stats").innerHTML = `
        <div class="stat"><span>Total resources</span><strong>${dashboard.totalResources}</strong></div>
        <div class="stat stat-available"><span>Available resources</span><strong>${dashboard.availableResources}</strong></div>
        <div class="stat stat-units"><span>Available units</span><strong>${dashboard.availableUnits}</strong></div>
        <div class="stat stat-pending"><span>Pending requests</span><strong>${dashboard.pendingRequests}</strong></div>
    `;
    document.getElementById("resources").innerHTML = resources.length === 0
        ? "<p class='empty'>No resources yet.</p>"
        : `<div class="table-wrap"><table>
            <thead><tr><th>Name</th><th>Description</th><th>Total</th><th>Available</th><th>Status</th></tr></thead>
            <tbody>${resources.map((resource) => `<tr>
                <td>${escapeHtml(resource.name)}</td>
                <td>${escapeHtml(resource.description)}</td>
                <td>${resource.quantity}</td>
                <td>${resource.availableQuantity}</td>
                <td>${statusMark(resource.status)}</td>
            </tr>`).join("")}</tbody>
        </table></div>`;
    document.getElementById("pending").innerHTML = requestTable(dashboard.pending, true);
    document.getElementById("recent").innerHTML = requestTable(dashboard.recentRequests, false);
}

document.getElementById("logout").addEventListener("click", logout);

document.getElementById("resource-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = event.target.querySelector("input[type='submit']");
    submit.disabled = true;
    try {
        await api("/api/resources", {
            method: "POST",
            body: {
                name: document.getElementById("name").value,
                description: document.getElementById("description").value,
                quantity: Number(document.getElementById("quantity").value)
            }
        });
        event.target.reset();
        document.getElementById("quantity").value = "1";
        showMessage(pageMessage, "Resource created.", false);
        await load();
    } catch (error) {
        showMessage(pageMessage, error.message || "Could not create the resource", true);
    } finally {
        submit.disabled = false;
    }
});

document.getElementById("pending").addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
        return;
    }
    button.disabled = true;
    try {
        await api(`/api/loans/${button.dataset.id}/${button.dataset.action}`, { method: "POST" });
        showMessage(pageMessage, button.dataset.action === "approve" ? "Request approved." : "Request rejected.", false);
        await load();
    } catch (error) {
        showMessage(pageMessage, error.message || "Could not update the request", true);
        button.disabled = false;
    }
});

requireRole("ADMIN").then(async (profile) => {
    if (!profile) {
        return;
    }
    document.getElementById("who").textContent = `${profile.fullName} · ${profile.email}`;
    try {
        await load();
    } catch (error) {
        showMessage(pageMessage, error.message || "Could not load the dashboard", true);
    }
});
