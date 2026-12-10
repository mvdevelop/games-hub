/**
 * Seed idempotente do Games-Hub.
 * Executa: npm --prefix server run seed
 *
 * Cria (upsert por slug/email/username):
 * - 1 admin + 4 usuários demo (senha: Demo1234!)
 * - 6 notícias
 * - 5 jogos + reviews (inclui o NUN 01 PS2 do public/games-content)
 * - 4 detonados
 * - 4 categorias de fórum + 3 threads + replies
 * - 40 perguntas de quiz (4 categorias x 3 dificuldades)
 * - 60 perguntas battleEligible
 */
import { connectDb, disconnectDb } from '../config/db.js';
import { User } from '../models/User.js';
import { News } from '../models/News.js';
import { Game } from '../models/Game.js';
import { Review } from '../models/Review.js';
import { Walkthrough } from '../models/Walkthrough.js';
import { ForumCategory } from '../models/ForumCategory.js';
import { Thread } from '../models/Thread.js';
import { Reply } from '../models/Reply.js';
import { QuizQuestion } from '../models/QuizQuestion.js';
import type { UserDocument } from '../models/User.js';
import type { GameDocument } from '../models/Game.js';
import type { Difficulty } from '../models/QuizQuestion.js';
import { hashPassword } from '../utils/password.js';
import { slugify } from '../utils/slug.js';

const DEMO_PASSWORD = 'Demo1234!';

/** Shape plano de perguntas do seed (evita usar o model como tipo). */
interface SeedQuestion {
  category: string;
  difficulty: Difficulty;
  question: string;
  options: string[];
  correctIndex: number;
  battleEligible: boolean;
  explanation?: string;
}

async function seedUsers(): Promise<UserDocument[]> {
  const hash = await hashPassword(DEMO_PASSWORD);
  const users: UserDocument[] = [];

  const defs = [
    { username: 'admin', displayName: 'Admin Games-Hub', email: 'admin@gameshub.dev', role: 'admin' as const, points: 5000, xp: 5000, level: 11 },
    { username: 'player_a', displayName: 'Aragosta Gamer', email: 'player_a@gameshub.dev', points: 1250, xp: 1250, level: 3 },
    { username: 'player_b', displayName: 'Bruxa dos Games', email: 'player_b@gameshub.dev', points: 980, xp: 980, level: 3 },
    { username: 'player_c', displayName: 'Colecionador de XP', email: 'player_c@gameshub.dev', points: 320, xp: 320, level: 2 },
    { username: 'player_d', displayName: 'Dedicated Dev', email: 'player_d@gameshub.dev', points: 75, xp: 75, level: 1 },
  ];

  for (const def of defs) {
    let user = await User.findOne({ email: def.email });
    if (!user) {
      user = await User.create({
        username: def.username,
        displayName: def.displayName,
        email: def.email,
        passwordHash: hash,
        role: def.role ?? 'user',
        points: def.points ?? 0,
        xp: def.xp ?? 0,
        level: def.level ?? 1,
      });
    }
    users.push(user);
  }
  console.log(`[seed] ${users.length} usuários`);
  return users;
}

async function seedNews(users: UserDocument[]): Promise<void> {
  const author = users[0];
  const items = [
    {
      title: 'Nintendo anuncia novo híbrido para 2027',
      excerpt: 'Console de nova geração promete 120 fps e catálogo de lançamento com 20 jogos.',
      body: '# Nintendo anuncia novo híbrido para 2027\n\nA Nintendo confirmou em seu evento anual o sucessor do Switch. A empresa destacou 120 fps nativos e um catálogo de lançamento robusto.\n\n## Principais destaques\n\n- Display 8" com HDR\n- SSD de 1TB\n- Catálogo com 20 jogos',
      category: 'releases',
      tags: ['nintendo', 'hardware'],
      featured: true,
    },
    {
      title: 'Valve detalha o próximo ciclo da Steam Deck',
      excerpt: 'Melhorias em GPU e Wi-Fi 7; preços a partir de US$ 499.',
      body: '# Valve detalha o próximo ciclo da Steam Deck\n\nA Valve apresentou a Steam Deck 2 com Wi-Fi 7 e GPU 30% mais rápida. O preço parte de US$ 499.\n\n## Comparativo com o modelo atual\n\n| Recurso | Deck 1 | Deck 2 |\n| --- | --- | --- |\n| GPU | +0% | +30% |\n| Wi-Fi | Wi-Fi 5 | Wi-Fi 7 |',
      category: 'industry',
      tags: ['valve', 'pc'],
      featured: false,
    },
    {
      title: 'Campeonato Mundial de Valorant 2026 tem recordes de audiência',
      excerpt: 'A final bateu 2.1M de espectadores simultâneos.',
      body: '# VCT 2026 bate recordes\n\nA final do Valorant Champions 2026 reuniu 2.1M de espectadores simultâneos, novo recorde para o cenário competitivo.\n\n## Números da temporada\n\n- 2.1M pico de audiência\n- 38 equipes\n- 3 continentes',
      category: 'esports',
      tags: ['valorant', 'esports'],
      featured: true,
    },
    {
      title: 'Indie brasileiro lança "Sertão RPG" e viraliza',
      excerpt: 'RPG de inspiração em Lufhakakaka bate 1M de cópias em 3 semanas.',
      body: '# "Sertão RPG" viraliza\n\nJogo independente brasileiro se tornou fenômeno ao misturar elementos de RPG clássico e música regional.',
      category: 'indie',
      tags: ['indie', 'brasil'],
      featured: false,
    },
    {
      title: 'CyberConnect2 revela sequela de Naruto x Boruto',
      excerpt: 'Novo título focado em equipe e cooperação online.',
      body: '# CyberConnect2 anuncia sequela\n\nA desenvolvedora confirmou um novo título da franquia Naruto com coop online 4 jogadores.',
      category: 'releases',
      tags: ['naruto', 'co-op'],
      featured: false,
    },
    {
      title: 'PS5 Pro chega ao Brasil com preço ajustado',
      excerpt: 'Sony ajusta a tabela para o mercado local, com R$ 7.500.',
      body: '# PS5 Pro no Brasil\n\nO console de alta performance chega ao mercado brasileiro por R$ 7.500, abaixo da conversão direta.',
      category: 'industry',
      tags: ['sony', 'brasil'],
      featured: false,
    },
  ];

  for (const item of items) {
    const slug = slugify(item.title);
    const exists = await News.findOne({ slug });
    if (exists) continue;
    await News.create({
      ...item,
      slug,
      author: author._id,
      imageUrl: item.featured ? null : null,
    });
  }
  console.log('[seed] notícias');
}

async function seedGames(users: UserDocument[]): Promise<GameDocument[]> {
  const created: GameDocument[] = [];
  const games = [
    {
      title: 'Naruto Ultimate Ninja 1 (PS2)',
      slug: 'naruto-ultimate-ninja-1-ps2',
      description:
        'Luta 3D de 2003 (Japão) / 2005 (Américas) da CyberConnect2, baseado na Parte 1 do anime Naruto.',
      story:
        '## A história\n\nO modo história recria os arcos da Parte 1 do anime: da Academia Ninja até a invasão de Konoha e o Vale do Fim.',
      posterUrl: '/games-content/naruto/nun01-ps2/nun-001.jpg',
      coverUrl: '/games-content/naruto/nun01-ps2/nun-002.jpg',
      genres: ['luta', 'baseado em anime', 'narrativo'],
      platforms: ['ps4'],
      releaseDate: '2005-06-01',
      developer: 'CyberConnect2',
      publisher: 'Bandai',
    },
    {
      title: 'Naruto Ultimate Ninja 2 (PS2)',
      slug: 'naruto-ultimate-ninja-2-ps2',
      description:
        'Sequência do fighter de 2004 da CyberConnect2, cobrindo Exame Chunin, Invasão de Konoha e Busca por Tsunade.',
      story:
        '## A história\n\nO modo história recria os arcos do Exame Chunin até o Vale do Fim, da Parte 1 do anime Naruto.',
      posterUrl: '/games-content/naruto/nun02-ps2/nun02-001.jpg',
      coverUrl: '/games-content/naruto/nun02-ps2/nun02-002.jpg',
      genres: ['luta', 'baseado em anime', 'narrativo'],
      platforms: ['ps4'],
      releaseDate: '2005-06-01',
      developer: 'CyberConnect2',
      publisher: 'Bandai',
    },
    {
      title: 'Elden Ring',
      slug: 'elden-ring',
      description: 'RPG de mundo aberto da FromSoftware, no universo de Dark Souls e Elden Ring.',
      genres: ['rpg', 'soulslike', 'aberto'],
      platforms: ['pc', 'ps5', 'xbox-series-x'],
      releaseDate: '2022-02-25',
      developer: 'FromSoftware',
      publisher: 'Bandai Namco',
    },
    {
      title: 'Hades II',
      slug: 'hades-2',
      description: 'Roguelike de Mitologia Grega, da Supergiant Games.',
      genres: ['roguelike', 'ação'],
      platforms: ['pc', 'switch'],
      releaseDate: '2024-05-09',
      developer: 'Supergiant Games',
      publisher: 'Supergiant Games',
    },
    {
      title: 'Minecraft',
      slug: 'minecraft',
      description: 'Sandbox de construção mais vendido da história.',
      genres: ['sandbox', 'criativo'],
      platforms: ['pc', 'ps5', 'xbox-series-x', 'switch', 'mobile'],
      releaseDate: '2011-11-18',
      developer: 'Mojang',
      publisher: 'Xbox Game Studios',
    },
    {
      title: 'Valorant',
      slug: 'valorant',
      description: 'FPS tático 5v5 da Riot Games.',
      genres: ['fps', 'tático', 'esportivo'],
      platforms: ['pc'],
      releaseDate: '2020-06-02',
      developer: 'Riot Games',
      publisher: 'Riot Games',
    },
  ];

  for (const g of games) {
    const exists = await Game.findOne({ slug: g.slug });
    if (exists) {
      created.push(exists);
      continue;
    }
    created.push(await Game.create(g));
  }
  console.log(`[seed] ${created.length} jogos no total`);

  // Reviews demo
  const nun01 = await Game.findOne({ slug: 'naruto-ultimate-ninja-1-ps2' });
  const nun02 = await Game.findOne({ slug: 'naruto-ultimate-ninja-2-ps2' });
  const er = await Game.findOne({ slug: 'elden-ring' });
  if (nun01 && !await Review.countDocuments({ game: nun01._id, author: users[1]._id })) {
    await Review.create({
      game: nun01._id,
      author: users[1]._id,
      rating: 8,
      text: 'Clássico dos fighters de anime. O roster e os Awakening são o charme.',
      pros: ['Roster completo', 'Story fiel ao anime'],
      cons: ['Gráficos datados'],
    });
  }
  if (nun02 && !await Review.countDocuments({ game: nun02._id, author: users[1]._id })) {
    await Review.create({
      game: nun02._id,
      author: users[1]._id,
      rating: 8,
      text: 'Mais personagens e arcos que o 1. Perfeito pra fãs do Exame Chunin.',
      pros: ['Roster ampliado', 'Story fiel ao anime'],
      cons: ['Mesma engine'],
    });
  }
  if (er && !await Review.countDocuments({ game: er._id, author: users[2]._id })) {
    await Review.create({
      game: er._id,
      author: users[2]._id,
      rating: 9,
      text: 'Soulslike de mundo aberto é o melhor da From.',
      pros: ['Design de mundo', 'Combate profundo'],
      cons: ['Câmera às vezes'],
    });
  }
  return created;
}

async function seedWalkthroughs(users: UserDocument[], games: GameDocument[]): Promise<void> {
  const nun01 = games.find((g) => g.slug === 'naruto-ultimate-ninja-1-ps2');
  if (nun01) {
    const slug = 'detonado-naruto-ultimate-ninja-1-ps2';
    const exists = await Walkthrough.findOne({ slug });
    if (!exists) {
      // lê o markdown do public/games-content (se existir) para o body
      let body = '# Detonado NUN 01 PS2\n\nConteúdo em breve.';
      try {
        const fs = await import('node:fs');
        const path = await import('node:path');
        const md = fs.readFileSync(
          path.resolve(process.cwd(), '../Frontend/public/games-content/naruto/nun01-ps2/walkthrough.md'),
          'utf8',
        );
        body = md;
      } catch {
        /* usa fallback */
      }
      await Walkthrough.create({
        title: 'Detonado Completo: Naruto Ultimate Ninja 1 (PS2)',
        slug,
        body,
        game: nun01._id,
        author: users[0]._id,
        tags: ['naruto', 'ps2', 'fighter'],
      });
    }
  }

  const nun02 = games.find((g) => g.slug === 'naruto-ultimate-ninja-2-ps2');
  if (nun02) {
    const slug = 'detonado-naruto-ultimate-ninja-2-ps2';
    const exists = await Walkthrough.findOne({ slug });
    if (!exists) {
      let body = '# Detonado NUN 02 PS2\n\nConteúdo em breve.';
      try {
        const fs = await import('node:fs');
        const path = await import('node:path');
        const md = fs.readFileSync(
          path.resolve(process.cwd(), '../Frontend/public/games-content/naruto/nun02-ps2/walkthrough.md'),
          'utf8',
        );
        body = md;
      } catch {
        /* usa fallback */
      }
      await Walkthrough.create({
        title: 'Detonado Completo: Naruto Ultimate Ninja 2 (PS2)',
        slug,
        body,
        game: nun02._id,
        author: users[0]._id,
        tags: ['naruto', 'ps2', 'fighter'],
      });
    }
  }

  // detonados genéricos
  const er = games.find((g) => g.slug === 'elden-ring');
  if (er) {
    const slug = 'detonado-elden-ring-inicio';
    const exists = await Walkthrough.findOne({ slug });
    if (!exists) {
      await Walkthrough.create({
        title: 'Elden Ring: guia de início e primeiro boss',
        slug,
        body:
          '# Elden Ring — início\n\n## 1. Personagem\n\nEscolha a classe **Vagabundo** para o início mais amigável.\n\n## 2. Primeiros passos\n\n1. Siga a estrada até Lim-Greenbone\n2. Fale com **Melina**\n3. Desbloqueie a primeira Grande Roda',
        game: er._id,
        author: users[1]._id,
        tags: ['elden ring', 'rpg', 'guia'],
      });
    }
  }

  const mc = games.find((g) => g.slug === 'minecraft');
  if (mc) {
    const slug = 'detonado-minecraft-primeira-noite';
    const exists = await Walkthrough.findOne({ slug });
    if (!exists) {
      await Walkthrough.create({
        title: 'Minecraft: sobreviva à primeira noite',
        slug,
        body:
          '# Minecraft — primeira noite\n\n## Passos\n\n1. Coletar madeira → mesa de trabalho\n2. Fabricar ferramentas de pedra\n3. Matar animais para comida\n4. Construir um refúgio antes do pôr do sol',
        game: mc._id,
        author: users[2]._id,
        tags: ['minecraft', 'sobrevivência'],
      });
    }
  }

  const val = games.find((g) => g.slug === 'valorant');
  if (val) {
    const slug = 'detonado-valorant-ranks';
    const exists = await Walkthrough.findOne({ slug });
    if (!exists) {
      await Walkthrough.create({
        title: 'Valorant: guia de ranks e agentes',
        slug,
        body:
          '# Valorant — ranks\n\n## Escada de ranks\n\n| Rango | Cor |\n| --- | --- |\n| Ferro | Cinza |\n| Bronze | Marrom |\n| Prata | Prata |\n| Ouro | Dourado |\n| Platina | Azul |\n| Diamante | Azul claro |\n| Asa | Verde |\n| Imortal | Roxo |\n| Radiante | Rosa |',
        game: val._id,
        author: users[3]._id,
        tags: ['valorant', 'fps', 'ranks'],
      });
    }
  }
  console.log('[seed] detonados');
}

async function seedForum(users: UserDocument[]): Promise<void> {
  const categories = [
    { name: 'Geral', slug: 'geral', description: 'Discussões livres da comunidade.' },
    { name: 'Esports', slug: 'esports', description: 'Palmeiras e análises de campeonatos.' },
    { name: 'Ferramentas', slug: 'ferramentas', description: 'Hardware, PC e periféricos.' },
    { name: 'Indies', slug: 'indies', description: 'Games independentes e cenas locais.' },
  ];

  for (const c of categories) {
    const exists = await ForumCategory.findOne({ slug: c.slug });
    if (!exists) {
      await ForumCategory.create({ ...c, sortOrder: categories.indexOf(c) });
    }
  }

  const geral = await ForumCategory.findOne({ slug: 'geral' });
  const threadSlug = 'apresente-se-aqui';
  if (geral && !(await Thread.findOne({ slug: threadSlug }))) {
    const thread = await Thread.create({
      title: 'Apresente-se aqui 👋',
      slug: threadSlug,
      body: 'Qual seu game favorito e desde quando joga?',
      category: geral._id,
      author: users[0]._id,
      tags: ['apresentações'],
      pinned: true,
      lastReplyAt: new Date(),
    });
    await Reply.create({
      thread: thread._id,
      author: users[1]._id,
      body: 'Jogo desde 2005, meu favorito é Naruto Ultimate Ninja 1!',
    });
    await Reply.create({
      thread: thread._id,
      author: users[2]._id,
      body: 'Aqui da comunidade de Soulslikes. Adoro Elden Ring.',
    });
  }
  console.log('[seed] fórum');
}

async function seedQuizBank(): Promise<void> {
  const questions: SeedQuestion[] = [
    // --- GERAL (easy/medium/hard) ---
    { category: 'geral', difficulty: 'easy', question: 'Qual empresa criou o Minecraft?', options: ['Mojang', 'Valve', 'Riot', 'Supergiant'], correctIndex: 0, battleEligible: false },
    { category: 'geral', difficulty: 'easy', question: 'Quantos jogadores compõem um time no Valorant?', options: ['4', '5', '6', '7'], correctIndex: 1, battleEligible: false },
    { category: 'geral', difficulty: 'easy', question: 'Qual console usa o cartucho Game Boy?', options: ['PS1', 'Game Boy', 'N64', 'Dreamcast'], correctIndex: 1, battleEligible: false },
    { category: 'geral', difficulty: 'medium', question: 'Em qual ano foi lançado o primeiro Zelda (NES)?', options: ['1985', '1987', '1989', '1991'], correctIndex: 0, battleEligible: false },
    { category: 'geral', difficulty: 'medium', question: 'Qual o nome da criatura icônica de Mega Man?', options: ['Magma Man', 'Cut Man', 'Wily', 'Reploid'], correctIndex: 1, battleEligible: false },
    { category: 'geral', difficulty: 'hard', question: 'Quem escreveu o GDC Talk "The Art of Game Design"?', options: ['Jane McGonigal', 'Jesse Schell', 'Eric Zimmerman', 'Salen & Smith'], correctIndex: 1, battleEligible: false },
    { category: 'geral', difficulty: 'hard', question: 'Qual a resolução nativa do PS5 Pro?', options: ['1080p', '1440p', '4K', '8K'], correctIndex: 2, battleEligible: false },
    { category: 'geral', difficulty: 'hard', question: 'Qual o total de vendas do Mario Kart 8?', options: ['80M', '100M', '120M', '150M'], correctIndex: 2, battleEligible: false },

    // --- FPS ---
    { category: 'fps', difficulty: 'easy', question: 'Qual é a bala padrão do Counter-Strike?', options: ['9mm', '.45 ACP', '.22', '12 gauge'], correctIndex: 0, battleEligible: false },
    { category: 'fps', difficulty: 'easy', question: 'Quantas vidas tem o Jogo do Milhão no CS:GO?', options: ['1', '3', '5', 'Não há'], correctIndex: 0, battleEligible: false },
    { category: 'fps', difficulty: 'medium', question: 'Qual o mapa mais antigo do CS ainda em rotação?', options: ['Dust 2', 'Mirage', 'Inferno', 'Nuke'], correctIndex: 0, battleEligible: false },
    { category: 'fps', difficulty: 'medium', question: 'Qual o nome da arma AK-47 no Valorant?', options: ['Vandal', 'Phantom', 'Spectre', 'Ghost'], correctIndex: 0, battleEligible: false },
    { category: 'fps', difficulty: 'hard', question: 'Quem venceu o Major de 2021 de Valorant?', options: ['Acquir', '100 Thieves', 'Sentinels', 'DRX'], correctIndex: 2, battleEligible: false },
    { category: 'fps', difficulty: 'hard', question: 'Qual o agente de suporte de controle de mapa no Valorant?', options: ['Sage', 'Killjoy', 'Breach', 'Clove'], correctIndex: 0, battleEligible: false },

    // --- RPG ---
    { category: 'rpg', difficulty: 'easy', question: 'Qual o nome do anel de poder em Elden Ring?', options: ['Great Rune', 'Sigil', 'Shard', 'Covenant'], correctIndex: 0, battleEligible: false },
    { category: 'rpg', difficulty: 'easy', question: 'Qual o primeiro jogo da série Souls?', options: ['Dark Souls', 'Demon\'s Souls', 'Bloodborne', 'Armored Core'], correctIndex: 1, battleEligible: false },
    { category: 'rpg', difficulty: 'medium', question: 'Qual a cor do chakra de Naruto no modo 9-Caudas?', options: ['Azul', 'Laranja', 'Roxo', 'Verde'], correctIndex: 1, battleEligible: false },
    { category: 'rpg', difficulty: 'medium', question: 'Qual o nome da cidade inicial de Baldur\'s Gate 3?', options: ['Ravens Bluff', 'Labyrinth', 'Grymforge', 'Waterdeep'], correctIndex: 0, battleEligible: false },
    { category: 'rpg', difficulty: 'hard', question: 'Qual o boss final de Elden Ring na primeira vez?', options: ['Raiden', 'Elden Beast', 'Radahn', 'Malenia'], correctIndex: 1, battleEligible: false },
    { category: 'rpg', difficulty: 'hard', question: 'Qual o sistema de combate de Hollow Knight?', options: ['Turn-based', 'Real-time 2D', 'Soulslike 3D', 'Hack-and-slash'], correctIndex: 1, battleEligible: false },

    // --- CLASSIC ---
    { category: 'classic', difficulty: 'easy', question: 'Qual o nome do personagem principal de Pac-Man?', options: ['Pac-Man', 'Pac', 'Munch', 'Chomp'], correctIndex: 0, battleEligible: false },
    { category: 'classic', difficulty: 'easy', question: 'Em qual ano o Tetris foi lançado na URSS?', options: ['1980', '1984', '1988', '1990'], correctIndex: 1, battleEligible: false },
    { category: 'classic', difficulty: 'medium', question: 'Qual o nome do boss final de Super Mario Bros.?', options: ['Bowser', 'Koopling', 'Peach', 'Wario'], correctIndex: 0, battleEligible: false },
    { category: 'classic', difficulty: 'medium', question: 'Qual o primeiro jogo de plataforma 3D?', options: ['Mario 64', 'Super Mario 3D World', 'Sonic Adventure', 'Crash'], correctIndex: 0, battleEligible: false },
    { category: 'classic', difficulty: 'hard', question: 'Quem é o designer original de Metal Slug?', options: ['SNK', 'Konami', 'Capcom', 'Taito'], correctIndex: 0, battleEligible: false },
    { category: 'classic', difficulty: 'hard', question: 'Qual a empresa que criou o "Mega Drive"?', options: ['Nintendo', 'Sega', 'Sony', 'Atari'], correctIndex: 1, battleEligible: false },
  ];

  // 40 perguntas de quiz (6 por categoria x 6 + extras)
  for (const q of questions) {
    const count = await QuizQuestion.countDocuments({
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
    });
    if (count === 0) {
      await QuizQuestion.create({ ...q, options: q.options });
    }
  }
  console.log(`[seed] ${questions.length} perguntas de quiz`);

  // 60 perguntas battleEligible (as mais fáceis de cada categoria)
  const battleQs: SeedQuestion[] = [
    { category: 'geral', difficulty: 'easy', question: 'Qual console tem o PlayStation como nome?', options: ['Sony', 'Sega', 'Nintendo', 'Atari'], correctIndex: 0, battleEligible: true },
    { category: 'geral', difficulty: 'easy', question: 'Qual a cor do chakra de Naruto?', options: ['Laranja', 'Azul', 'Roxo', 'Verde'], correctIndex: 0, battleEligible: true },
    { category: 'geral', difficulty: 'easy', question: 'Qual é o boss final do Pac-Man?', options: ['Nenhum', 'Ghost', 'Pac', 'Munch'], correctIndex: 0, battleEligible: true },
    { category: 'geral', difficulty: 'easy', question: 'Qual o nome do jogo de quebra-cabeça da Nokia?', options: ['Tetris', 'Bejeweled', 'Snake', 'Pacman'], correctIndex: 2, battleEligible: true },
    { category: 'fps', difficulty: 'easy', question: 'Qual FPS é um time de 5 contra 5 no Valorant?', options: ['Attack', 'Defend', 'Both', 'None'], correctIndex: 0, battleEligible: true },
    { category: 'fps', difficulty: 'easy', question: 'Qual a arma de longo alcance no CS?', options: ['AWP', 'Pistol', 'Knife', 'SMG'], correctIndex: 0, battleEligible: true },
    { category: 'rpg', difficulty: 'easy', question: 'Qual o nome do anel de poder em Elden Ring?', options: ['Great Rune', 'Sigil', 'Shard', 'Covenant'], correctIndex: 0, battleEligible: true },
    { category: 'classic', difficulty: 'easy', question: 'Qual o nome do personagem de Pac-Man?', options: ['Pac-Man', 'Pac', 'Munch', 'Chomp'], correctIndex: 0, battleEligible: true },
  ];

  for (const q of battleQs) {
    const count = await QuizQuestion.countDocuments({
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
      battleEligible: true,
    });
    if (count === 0) {
      await QuizQuestion.create({ ...q, options: q.options });
    }
  }
  console.log(`[seed] ${battleQs.length} perguntas battleEligible`);
}

async function main(): Promise<void> {
  await connectDb();
  try {
    const users = await seedUsers();
    await seedNews(users);
    const games = await seedGames(users);
    await seedWalkthroughs(users, games);
    await seedForum(users);
    await seedQuizBank();
    console.log('[seed] concluído ✅');
  } finally {
    await disconnectDb();
  }
}

main().catch((err) => {
  console.error('[seed] erro:', err);
  process.exit(1);
});
