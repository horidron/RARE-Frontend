const form = document.getElementById("login-form");
const message = document.getElementById("login-message");

const params = new URLSearchParams(window.location.search);
if (params.get("registered") === "1") {
    showMessage(message, "Account created. Sign in with your email and password.", false);
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = form.querySelector("input[type='submit']");
    submit.disabled = true;
    showMessage(message, "", false);
    try {
        const profile = await api("/api/auth/login", {
            method: "POST",
            body: {
                email: document.getElementById("email").value,
                password: document.getElementById("password").value
            }
        });
        window.location.href = profile.role === "ADMIN" ? "admin.html" : "member.html";
    } catch (error) {
        showMessage(message, error.message || "Sign in failed", true);
        submit.disabled = false;
    }
});
