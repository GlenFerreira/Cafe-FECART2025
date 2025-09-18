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
        prompt: `Faça uma imagem com os seguintes ingredientes: ${req.query.imagem}. Sobre esses ingredientes, faça uma imagem que seja capaz de mostrar todos os itens citados, criando uma imagem que ficaria em cardápios de restaurantes, atraindo os clientes.`
      },
    }
  );
  await writeFile("../frontend/img/output.png", output);
})

app.listen(3000);
