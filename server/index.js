import express from "express";
import cors from "cors";
import multer from "multer";
import { Queue } from "bullmq";
import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAIEmbeddings } from "@langchain/openai";
import OpenAI from "openai";

const openAiApiKey = process.env.OPENAI_API_KEY;
const client = new OpenAI({
  apiKey: openAiApiKey,
});

const queue = new Queue("file-upload-queue", {
  connection: { host: "localhost", port: 6379 },
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const upload = multer({ storage: storage });
const app = express();
app.use(cors());

app.get("/", (req, res) => {
  return res.json({ status: "all good here" });
});

app.post("/upload/pdf", upload.single("pdf"), async (req, res) => {
  await queue.add(
    "file-ready",
    JSON.stringify({
      filename: req.file.originalname,
      destination: req.file.destination,
      path: req.file.path,
    }),
  );
  return res.json({ message: "uploaded successfully" });
});

app.get("/chat", async (req, res) => {
  const userQuery = req.query.message;

  const embeddings = new OpenAIEmbeddings({
    model: "text-embedding-3-small",
    apiKey: openAiApiKey,
  });
  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    {
      url: "http://localhost:6333",
      collectionName: "langchainjs-testing",
    },
  );
  const ret = vectorStore.asRetriever({
    k: 2,
  });
  const result = await ret.invoke(userQuery);

  const SYSTEM_PROMPT = `You are a helpful assistant for question-answering tasks. Use the following retrieved documents to answer the question. If you don't know the answer, say you don't know. Always use all the retrieved documents to answer the question. Never ignore any retrieved document. Always use all the retrieved documents to answer the question. Always use all the retrieved documents to answer the question. Always use all the retrieved documents to answer the question.
  Context:
  ${JSON.stringify(result)}`;

  const chatResult = await client.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      {
        role: "user",
        content: userQuery,
      },
    ],
  });

  return res.json({
    message: chatResult.choices[0].message.content,
    docs: result,
  });
});
app.listen(8000, () => {
  console.log("Server is running on port 8000");
});
