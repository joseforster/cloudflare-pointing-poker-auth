export function getErrorPage(title: string, error: string, errorStatus: number): Response {
    return new Response(getErrorPageHtml(title, error), {
        headers: { "content-type": "text/html;charset=UTF-8" },
        status: errorStatus
    });
}

function getErrorPageHtml(title: string, error: string) {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="UTF-8" />
        <title>Auth</title>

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
                <span class="text-danger mb-3">${error}</span>

                <button type="submit" class="btn btn-primary w-100 mt-3">
                    Try Again
                </button>
            </form>
        </div>

        </body>
        </html>
    `;
} 