const pageMessage = document.getElementById("page-message");

function requestRows(items, withReturn) {
    if (!items.length) {
        return "<p class='empty'>None right now.</p>";
    }
    return `<div class="table-wrap"><table>
        <thead><tr><th>Resource</th><th>Qty</th><th>Status</th><th>Requested</th>${withReturn ? "<th></th>" : ""}</tr></thead>
        <tbody>${items.map((item) => `<tr>
            <td>${escapeHtml(item.resourceName)}</td>
            <td>${item.quantity}</td>
            <td>${statusMark(item.status)}</td>
            <td>${formatWhen(item.requestedAt)}</td>
            ${withReturn ? `<td><button type="button" data-return="${escapeHtml(item.id)}">Return</button></td>` : ""}
        </tr>`).join("")}</tbody>
    </table></div>`;
}

async function load() {
    const [resources, requests] = await Promise.all([
        api("/api/resources"),
        api("/api/loans/mine")
    ]);
    document.getElementById("resources").innerHTML = resources.length === 0
        ? "<p class='empty'>No resources are available.</p>"
        : `<div class="table-wrap"><table>
            <thead><tr><th>Name</th><th>Description</th><th>Available</th><th>Status</th><th>Request</th></tr></thead>
            <tbody>${resources.map((resource) => `<tr>
                <td>${escapeHtml(resource.name)}</td>
                <td>${escapeHtml(resource.description)}</td>
                <td>${resource.availableQuantity} <span class="qty-note">of ${resource.quantity}</span></td>
                <td>${statusMark(resource.status)}</td>
                <td>
                    <form class="request-form" data-resource="${escapeHtml(resource.id)}">
                        <input type="number" min="1" max="${resource.availableQuantity}" value="1" aria-label="Quantity for ${escapeHtml(resource.name)}" required>
                        <button type="submit">Request</button>
                    </form>
                </td>
            </tr>`).join("")}</tbody>
        </table></div>`;
    document.getElementById("requests").innerHTML = requestRows(requests, false);
    document.getElementById("outstanding").innerHTML = requestRows(
        requests.filter((item) => item.status === "APPROVED"),
        true
    );
}

document.getElementById("logout").addEventListener("click", logout);

document.getElementById("resources").addEventListener("submit", async (event) => {
    const form = event.target.closest(".request-form");
    if (!form) {
        return;
    }
    event.preventDefault();
    const button = form.querySelector("button");
    button.disabled = true;
    try {
        await api("/api/loans", {
            method: "POST",
            body: {
                resourceId: form.dataset.resource,
                quantity: Number(form.querySelector("input").value)
            }
        });
        showMessage(pageMessage, "Lending request submitted.", false);
        await load();
    } catch (error) {
        showMessage(pageMessage, error.message || "Could not submit the request", true);
        button.disabled = false;
    }
});

document.getElementById("outstanding").addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-return]");
    if (!button) {
        return;
    }
    button.disabled = true;
    try {
        await api(`/api/loans/${button.dataset.return}/return`, { method: "POST" });
        showMessage(pageMessage, "Resource returned.", false);
        await load();
    } catch (error) {
        showMessage(pageMessage, error.message || "Could not return the resource", true);
        button.disabled = false;
    }
});

requireRole("MEMBER").then(async (profile) => {
    if (!profile) {
        return;
    }
    document.getElementById("who").textContent = `${profile.fullName} · ${profile.email}`;
    try {
        await load();
    } catch (error) {
        showMessage(pageMessage, error.message || "Could not load your dashboard", true);
    }
});
