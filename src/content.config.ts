// Conteúdo que um CMS pode editar: cada pasta em src/content é uma coleção, um arquivo JSON por item.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const colecao = <T extends z.ZodType>(nome: string, schema: T) =>
  defineCollection({ loader: glob({ pattern: '*.json', base: `./src/content/${nome}` }), schema });

const ordem = z.number();
const imagem = z.string().startsWith('/img/');
const itemComIcone = z.object({ icone: z.string(), titulo: z.string(), texto: z.string() });

export const collections = {
  cursos: colecao('cursos', z.object({
    nome: z.string(), nomeCurto: z.string(), selo: z.string(), resumo: z.string(), inicioEstagio: z.string(),
    // um caractere por semestre: e = só estudo, s = com estágio, a = na área
    semestres: z.string().regex(/^[esa]+$/),
    cor: z.enum(['teal', 'yellow', 'rose']), imagem, imagemAlt: z.string(),
    diploma: z.string(), duracao: z.string(), quandoEstagio: z.string(), valorNoEstagio: z.string(), preparaPara: z.string(), ordem,
  })),
  mensalidades: colecao('mensalidades', z.object({
    aba: z.string(), ordem,
    linhas: z.array(z.object({ quando: z.string(), cheia: z.string(), vocePaga: z.string(), bolsa: z.string() })),
    flyer: z.object({ imagem, largura: z.number(), altura: z.number(), alt: z.string() }),
    avisos: z.array(z.string()),
  })),
  parceiras: colecao('parceiras', z.object({ nome: z.string(), logo: imagem, ordem, destaqueInicio: z.number().optional() })),
  perguntas: colecao('perguntas', z.object({ pergunta: z.string(), resposta: z.string(), ordem })),
  processo: colecao('processo', z.object({
    aviso: z.object({ titulo: z.string(), texto: z.string() }),
    requisitos: z.array(z.object({ icone: z.string(), texto: z.string() })),
    fases: z.array(z.object({ peso: z.number(), titulo: z.string(), texto: z.string() })),
    tituloDatas: z.string(), resumoDatas: z.string(),
    datas: z.array(z.object({ etapa: z.string(), quando: z.string() })),
    enderecoMatricula: z.string(), documentos: z.array(itemComIcone), prouni: z.string(),
  })),
  contatos: colecao('contatos', z.object({ icone: z.string(), titulo: z.string(), linhas: z.array(z.string()), ordem })),
  documentos: colecao('documentos', z.object({ titulo: z.string(), descricao: z.string(), url: z.url(), ordem })),
  'pos-graduacao': colecao('pos-graduacao', z.object({ titulo: z.string(), resumo: z.string(), itens: z.array(z.string()), botao: z.string(), ordem })),
  estagio: colecao('estagio', z.object({
    etapas: z.array(z.object({ titulo: z.string(), quando: z.string(), texto: z.string() })),
    horarios: z.array(z.object({ curso: z.string(), linhas: z.array(z.object({ periodo: z.string(), horario: z.string(), situacao: z.string() })) })),
  })),
  historia: colecao('historia', z.object({ ano: z.string(), texto: z.string() })),
  professores: colecao('professores', z.object({
    nome: z.string(), cargo: z.string(), grupo: z.enum(['direcao', 'equipe']), foto: imagem,
    // um item por parágrafo; vazio quando ainda não há biografia
    bio: z.array(z.string()), ordem,
  })),
};
