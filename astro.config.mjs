import { defineConfig } from 'astro/config';

export default defineConfig({
  // endereço publicado: é a base das imagens de compartilhamento (troque se mudar o domínio)
  site: process.env.SITE_URL || 'https://sptechschoolredesign.vercel.app/',
  // mantém o espaço entre elementos em linha, como no HTML comum
  compressHTML: true,
});
