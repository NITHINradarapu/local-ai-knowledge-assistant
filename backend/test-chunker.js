
const { splitIntoChunks } = require("./chunker");

const sampleText = `
Retrieval-Augmented Generation is a technique
that improves AI responses using external documents.

It consists of document ingestion, information
retrieval, and answer generation.

Embeddings convert text into numerical vectors
that represent semantic meaning.
`;

const chunks = splitIntoChunks(sampleText, 100, 20);

console.log("Total chunks:", chunks.length);

chunks.forEach((chunk, index) => {
    console.log(`\nChunk ${index + 1}:`);
    console.log(chunk);
});
