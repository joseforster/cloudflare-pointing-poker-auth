export function authorizePage(error: string = "") {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Auth</title>

<link
    href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"
    rel="stylesheet"
>
</head>

<body class="bg-light d-flex flex-column justify-content-center align-items-center vh-100">

<div class="card shadow rounded-4 p-4 mb-auto mt-auto" style="width: 400px;">
    <span class="text-primary mb-3">
        <span class="fs-3 fw-bold">Auth</span>
    </span>

    <form method="POST">
        <input
        type="text"
        name="username"
        class="form-control mb-3"
        placeholder="Username"
        required
        />

        <input
            type="text"
            name="secret"
            class="form-control mb-3"
            placeholder="Secret"
            required
        />

        <button type="submit" class="btn btn-primary w-100">
            Authenticate
        </button>
        
        <span class="text-danger m-2">${error}</span>
    </form>

</div>

<!-- Footer -->
<footer class="text-muted small opacity-75 mb-2">
    v3.0.0
</footer>

</body>
</html>`;
}
