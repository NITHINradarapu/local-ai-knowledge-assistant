
const OLLAMA_EMBED_URL = "http://localhost:11434/api/embed";

const EMBEDDING_MODEL = "nomic-embed-text";

async function generateEmbedding(text) {
    const response = await fetch(OLLAMA_EMBED_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: EMBEDDING_MODEL,
            input: text
        })
    });

    if (!response.ok) {
        throw new Error(`Embedding error: ${response.status}`);
    }

    const data = await response.json();

    return data.embeddings[0];
}

module.exports = { generateEmbedding };
