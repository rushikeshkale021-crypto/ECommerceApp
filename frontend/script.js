async function login() {

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const response = await fetch("http://localhost:5001/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email: email,
            password: password
        })
    });

    const result = await response.text();

    if (result === "Login Successful") {
        window.location.href = "home.html";
    } else {
        document.getElementById("message").innerText = result;
    }

}