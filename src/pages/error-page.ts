export function errorPage(title: string, error: string) {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="UTF-8" />
        <title>Auth Error</title>

        <link
            href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css"
            rel="stylesheet"
        >
        </head>
        <body class="bg-light d-flex justify-content-center align-items-center vh-100">

        <div class="card shadow rounded-4 p-4" style="width: 400px;">
            <span class="text-primary mb-3">
                <span class="fs-3 fw-semibold">${title}</span>
            </span>

            <form method="GET">
                <span class="text-danger fs-3">${error}</span>

                <button type="submit" class="btn btn-primary w-100">
                    Authenticate
                </button>
            </form>
        </div>

        </body>
        </html>
    `;
}