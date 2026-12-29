import { createServer, IncomingMessage, ServerResponse } from "node:http";

//it is sending responses to the json 
function sendJSON(
	res: ServerResponse,
	statusCode: number,
	data: object 
): void {
	res.statusCode = statusCode;
	res.setHeader("Content-Type", "application/json");
	res.end(JSON.stringify(data));
}

async function readBody(req: IncomingMessage): Promise<string> {
	const chunks: Buffer[] = [];
	let size =0;
	const MAX_BODY_SIZE = 100 * 1024; 

	for await (const chunk of req ) {
		const buffer = Buffer.isBuffer(chunk) 
			? chunk 
			: Buffer.from(chunk);

		size += buffer.length ;

		if ( size > MAX_BODY_SIZE) {
			throw new Error("REQUEST_TOO_LARGE");
		}

		chunks.push(buffer);
	}

	return Buffer.concat(chunks).toString("utf-8");
}

async function handleRequest( 
	 req: IncomingMessage,
	 res: ServerResponse 
			   ): Promise<void> {
			  const method = req.method ?? "GET";
	       const url = new URL(
     req.url ?? "/",
     `http://${req.headers.host ?? "localhost"}`
	       );

	  const path = url.pathname;

	console.log(`${method} ${path}`);

	if (method === "GET" && path === "/") {
      		sendJSON(res, 200, {
	message: "Welcome to our Node.js HTTP server!",
	version: "1.0.0"
		});
		return;
	}

	if (method === "GET" && path === "/health") {
		sendJSON(res, 200, {
			status: "healthy"
		});
		return;
	}

	if (method === "GET" && path === "/api/info") {
		sendJSON(res, 200, {
			name: "node-http",
			runtime: "NOde.js",
			language: "Typescript"
		});
		return;
	}

	        if (method === "POST" && path === "/api/echo") {
            try {
                const body = await readBody(req);
                const data: unknown = JSON.parse(body);

                sendJSON(res, 200, {
                    message: "Received your data",
                    received: data
                });
            } catch (error) {
                if (
                    error instanceof Error &&
                    error.message === "REQUEST_TOO_LARGE"
                ) {
                    sendJSON(res, 413, {
                        error: "Request body too large"
                    });
                    return;
                }

                sendJSON(res, 400, {
                    error: "Invalid JSON body"
                });
            }

            return;
        }

        sendJSON(res, 404, {
            error: "Route not found"
        });
    }
const server = createServer((req, res ) => {
	handleRequest(req, res).catch((error:unknown) => {
		console.error("request error:", error);

		if (!res.headersSent) {
			sendJSON(res, 500, {
				error: "Internal server error"
			});
		} else {
			res.destroy();
		}
	});
});


const PORT = 3000;

server.listen(PORT, () => {
	console.log(`Server running at http://localhost:${PORT}`);
});

