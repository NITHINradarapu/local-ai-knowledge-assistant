
const { generateEmbedding } = require("./embedding");

async function testEmbedding() {
    try {
        const text = "Retrieval-Augmented Generation helps AI answer questions using external documents.";

        const embedding = await generateEmbedding(text);

        console.log("Original text:");
        console.log(text);

        console.log("\nEmbedding dimensions:");
        console.log(embedding.length);

        console.log("\nFirst 10 vector values:");
        console.log(embedding.slice(0, 10));

    } catch (error) {
        console.error("Embedding test failed:", error.message);
    }
}

testEmbedding();
