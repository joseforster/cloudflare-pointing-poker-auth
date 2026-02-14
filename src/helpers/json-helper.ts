export function createJsonResponse(data: any): Response {
    return new Response(JSON.stringify(data), { headers: { "content-type": "application/json" } });
}