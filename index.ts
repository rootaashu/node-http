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
	const chunks: BUffer[] = [];
	let size =0;
	const MAX_BODY_SIZE = 100 * 1024; 

	for await (cont chunk of req ) {
		const buffer = Buffer.isBuffer(chunk) 
		? chunk 
		: Buffer.from(chunk);

		size += buffer.length ;

		if ( size > MAX_BODY_SIZE) {
			throw new Error("REQUEST TOO LARGE");
		}

		chunks.push(buffer);
	}

	return Buffer.concat(chunks).toString("utf-8");
}


const server = createServer((Req, res) => { 
	res.statusCode = 200;
	res.setHeader("Content-Type", "text/plain");

	res.end("Hello from our Node.js server!");
});

const PORT = 3000;

server.listen(PORT, () => {
	console.log('Server running at http://localhost:${PORT}');
});
