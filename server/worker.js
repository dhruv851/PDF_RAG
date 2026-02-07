import { Worker } from "bullmq";
import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAIEmbeddings } from "@langchain/openai";
import { Document } from "@langchain/core/documents";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const openAiApiKey = process.env.OPENAI_API_KEY;

const worker = new Worker(
  "file-upload-queue",
  async (job) => {
    console.log("Processing job:", job.data);
    const data = JSON.parse(job.data);
    /*
    Path : data.path
    read the pdf from path, 
    chunk the pdf,
    call the openai embedding model for each chunk,
    store the chunk in qdrantDB
    */

    // Load the PDF
    const loader = new PDFLoader(data.path);
    const docs = await loader.load();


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
    await vectorStore.addDocuments(docs);
    console.log("All docs are added to vectore store");

  },
  { concurrency: 100, connection: { host: "localhost", port: 6379 } },
);
