# J.A Software — Demonstração 3D Realista + Google Drive Ao Vivo

Experiência **3D Scrollytelling** em tema escuro com **personagem 3D articulado** caminhando ao rolar o scroll, estúdio PBR realista com iluminação HDRI local, integração ao vivo com o Google Drive (`livros`, `musicas`, `roupas`), leitor flipbook de PDFs reais, player de música + Spotify/YouTube e showroom de roupas reais projetadas em 3D.

## Integração Automática com seu Google Drive

Pasta raiz configurada em `api/drive.js`:
`https://drive.google.com/drive/folders/1sfG-75qIYONXJ44a_BfQeLbONGjSihKa`

- **`livros/`**: envie seus arquivos `.pdf` (opcionalmente uma imagem com o mesmo nome para capa customizada). A estante 3D cresce automaticamente conforme a quantidade de livros; ao passar o mouse surge a prévia 3D à frente e ao clicar abre o leitor de página dupla para folhear o PDF real.
- **`musicas/`**: envie pastas de álbuns (com arquivos `.mp3`/`.wav`/`.m4a` + imagem de capa opcional) ou faixas soltas. Cada álbum aparece em formato de disco 3D iridescente/vinil e abre as faixas para tocar ao vivo — além da aba integrada para colar links do **Spotify** ou **YouTube**.
- **`roupas/`**: envie fotos reais de roupas (`.jpg`, `.png`, `.webp`). O sistema gera mapa de relevo 3D a partir da própria foto, projeta a peça curvada em 3D girando 360° no pedestal e exibe a coleção na arara ao fundo.

## Deploy na Vercel

Basta importar este repositório na Vercel — as rotas `/api/drive`, `/api/media` e `/api/stream` (Vercel Edge Functions) funcionam automaticamente sem exigir chave de API enquanto a pasta do Google Drive estiver compartilhada como *"Qualquer pessoa com o link (Leitor)"*.
