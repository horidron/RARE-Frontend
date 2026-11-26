const form = document.getElementById("signup-form");
const message = document.getElementById("signup-message");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = form.querySelector("input[type='submit']");
    submit.disabled = true;
    showMessage(message, "", false);
    try {
        await api("/api/auth/register", {
            method: "POST",
            body: {
                fullName: document.getElementById("name").value,
                email: document.getElementById("email").value,
                password: document.getElementById("password").value,
                rePassword: document.getElementById("rePassword").value,
                phoneNumber: document.getElementById("phoneNumber").value
            }
        });
        window.location.href = "index.html?registered=1";
    } catch (error) {
        showMessage(message, error.message || "Sign up failed", true);
        submit.disabled = false;
    }
});
