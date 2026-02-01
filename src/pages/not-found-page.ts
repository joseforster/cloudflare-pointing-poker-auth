export function notFoundPage() {
    return new Response(htmlPage, {
        headers: { "content-type": "text/html;charset=UTF-8" },
        status: 404
    });
}


const htmlPage = `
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
                <span class="fs-3 fw-semibold">Not Found.</span>
            </span>
        </div>

        </body>
        </html>
    `;