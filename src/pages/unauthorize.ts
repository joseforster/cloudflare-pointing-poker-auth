export function unauthorizePage() {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="UTF-8" />
        <title>Unauthorized</title>

        <link
            href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"
            rel="stylesheet"
        >
        </head>
        <body class="bg-light d-flex justify-content-center align-items-center vh-100">

        <div class="card shadow rounded-4 p-4" style="width: 400px;">
            <span class="text-primary mb-3">
                <span class="fs-3 fw-bold">Unauthorized</span>
            </span>

            <p class="text-muted mb-4">
            The secret you entered is incorrect.
            </p>

            <a href="/authorize" class="btn btn-primary">
            Try again
            </a>
        </div>

        </body>
        </html>
    `
}