import express from "express";
import Replicate from "replicate";
import dotenv from "dotenv";
import cors from "cors";
import { writeFile } from "node:fs/promises";

dotenv.config();
const app = express();
const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;
app.use(cors());

const replicate = new Replicate(REPLICATE_API_TOKEN);

app.get('/criarImagem',  async (req, res) => {
  const [output] = await replicate.run(
    "black-forest-labs/flux-schnell",
    {
      input: {
        prompt: `Faça uma imagem com os seguintes ingredientes: ${req.imagem}`
      },
    }
  );
  await writeFile("../frontend/img/output.png", output);
  res.send("output.png")
  console.log(req.imagem);
})

app.listen(3000);
