import express from "express";
import Replicate from "replicate";
import dotenv from "dotenv";
import cors from "cors";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();
const app = express();
const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;

// Verificar se o token existe
if (!REPLICATE_API_TOKEN) {
  console.error('❌ REPLICATE_API_TOKEN não encontrado no arquivo .env');
  process.exit(1);
}

app.use(cors());
app.use(express.json());

const replicate = new Replicate(REPLICATE_API_TOKEN);

// Obter o diretório atual
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

app.get('/criarImagem', async (req, res) => {
  try {
    console.log('🚀 Iniciando geração de imagem...');
    console.log('📝 Ingredientes:', req.query.imagem);
    
    // Verificar se o parâmetro imagem foi fornecido
    if (!req.query.imagem) {
      return res.status(400).json({ 
        error: 'Parâmetro "imagem" é obrigatório' 
      });
    }

    const prompt = `Faça uma imagem com os seguintes ingredientes: ${req.query.imagem}. Sobre esses ingredientes, faça uma imagem que seja capaz de mostrar todos os itens citados, criando uma imagem que ficaria em cardápios de restaurantes, atraindo os clientes.`;
    
    console.log('🎨 Prompt:', prompt);
    console.log('⏳ Gerando imagem com Replicate...');

    const output = await replicate.run(
      "black-forest-labs/flux-schnell",
      {
        input: {
          prompt: prompt,
          go_fast: true,
          num_outputs: 1,
          aspect_ratio: "1:1",
          output_format: "webp",
          output_quality: 80,
          num_inference_steps: 4
        },
      }
    );

    console.log('✅ Imagem gerada com sucesso!');
    console.log('📁 URL da imagem:', output[0]);

    // Caminho correto para salvar a imagem
    const imagePath = join(__dirname, '../frontend/img/output.png');
    
    // Fazer download da imagem
    const response = await fetch(output[0]);
    const buffer = await response.arrayBuffer();
    await writeFile(imagePath, Buffer.from(buffer));
    
    console.log('💾 Imagem salva em:', imagePath);

    // Retornar resposta para o cliente
    res.json({ 
      success: true, 
      message: 'Imagem gerada com sucesso!',
      imageUrl: output[0],
      localPath: imagePath
    });

  } catch (error) {
    console.error('❌ Erro ao gerar imagem:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      details: error.message 
    });
  }
});

app.listen(3000, () => {
  console.log('🚀 Servidor rodando na porta 3000');
  console.log('🔗 Teste: http://localhost:3000/criarImagem?imagem=Pão francês, Ovos');
});
