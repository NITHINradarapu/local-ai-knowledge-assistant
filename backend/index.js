const express = require("express");
const cors = require("cors");
require("dotenv").config();
const multer = require("multer");
const pdfParse = require("pdf-parse");

const { splitIntoChunks } = require("./chunker");

const app = express();
const PORT = 5000;

const OLLAMA_URL = "http://localhost:11434/api/chat";
const MODEL = "qwen3:4b";

app.use(cors());
app.use(express.json());

// GET -> health route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Local AI Knowledge Assistant backend is running!",
        status: "healthy"
    });
});

// Ollama chat endpoint
app.post("/api/chat", async (req, res) => {
    try{
        const {question} = req.body;
        if(!question || !question.trim()){
            return res.status(400).json({
                success: false,
                message: "Question is required."
            })
        }

        const ollamaResponse = await fetch(OLLAMA_URL, {
            method : "POST",
            headers : {
                "Content-Type" : "application/json"
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [
                    {
                        role: "user",
                        content: question
                    }
                ],
                stream: false
            }) 
        });

        if (!ollamaResponse.ok) {
            throw new Error(`Ollama returned status ${ollamaResponse.status}`);
        }

        const data = await ollamaResponse.json();

        return res.status(200).json({
            success: true,
            question,
            answer: data.message.content
        });
    } catch(error) {
        console.error("Chat error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to generate a response from Ollama."
        });
    }
});

// File upload configuration
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});

// Extract text from pdf
async function extractPdfText(buffer) {
    if(typeof pdfParse === "function"){
        const result = await pdfParse(buffer);
        return result.text;
    }

    if (pdfParse.PDFParse) {
        const parser = new pdfParse.PDFParse({ data: buffer });

        try {
            const result = await parser.getText();
            return result.text;
        } finally {
            await parser.destroy();
        }
    }

    throw new Error("Unsupported pdf-parse version.");
}

// POST -> Document upload endpoint
app.post("/api/documents/upload", upload.single("document"), async(req, res) => {
    try{
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a file."
            });
        }

        const fileName = req.file.originalname;
        const extension = fileName.split(".").pop().toLowerCase();

        let extractedText = "";

        if (extension === "txt") {
            extractedText = req.file.buffer.toString("utf-8");
        } else if (extension === "pdf") {
            extractedText = await extractPdfText(req.file.buffer);
        } else {
            return res.status(400).json({
                success: false,
                message: "Only PDF and TXT files are supported."
            });
        }


        if (!extractedText.trim()) {
            return res.status(400).json({
                success: false,
                message: "No readable text found in the document."
            });
        }

        const chunks = splitIntoChunks(extractedText, 500, 100);

        return res.status(200).json({
            success: true,
            fileName,
            fileType: extension,
            characterCount: extractedText.length,
            totalChunks: chunks.length,
            extractedText
        });
    } catch (error) {
        console.error("Document extraction error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to extract document text."
        });
    }
})

app.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
})