import type { Chapter, Lesson } from '@/types/content';

const lesson = (chapterId: string, n: number, data: Omit<Lesson, 'id' | 'chapterId'>): Lesson => ({
  id: `${chapterId}-l${n}`,
  chapterId,
  ...data,
});

export const CHAPTERS: Chapter[] = [
  {
    id: 'c1',
    number: 1,
    title: 'Diga olá',
    titleLines: ['Diga olá', 'sem medo'],
    description: 'Cumprimente, apresente-se e puxe papo.',
    character: 'lia',
    scene: 'hello',
    accent: 'green',
    lessons: [
      lesson('c1', 1, { title: 'Olá!', subtitle: 'Cumprimentos básicos', items: ['hello', 'hi', 'good_morning', 'good_night', 'p_hello_how'], grammarId: 'greetings' }),
      lesson('c1', 2, { title: 'Apresente-se', subtitle: 'Diga quem você é', items: ['name', 'friend', 'p_my_name', 'p_nice_meet'], review: ['hello'], grammarId: 'to_be' }),
      lesson('c1', 3, { title: 'Como vai?', subtitle: 'Responda com naturalidade', items: ['fine', 'thanks', 'p_im_fine', 'p_and_you'], review: ['p_hello_how'], grammarId: 'to_be' }),
      lesson('c1', 4, { title: 'De onde você é?', subtitle: 'Países e cidades', items: ['country', 'city', 'p_from_brazil', 'p_where_from'], review: ['name'], grammarId: 'questions' }),
      lesson('c1', 5, { title: 'Até logo', subtitle: 'Despedidas', items: ['goodbye', 'p_see_tomorrow', 'p_nice_day'], review: ['p_nice_meet', 'thanks'], grammarId: 'polite' }),
    ],
  },
  {
    id: 'c2',
    number: 2,
    title: 'Peça com confiança',
    titleLines: ['Peça com', 'confiança'],
    description: 'Faça pedidos em lanchonetes e cafés.',
    character: 'davi',
    scene: 'cafe',
    accent: 'orange',
    lessons: [
      lesson('c2', 1, { title: 'Na lanchonete', subtitle: 'Lanches e bebidas', items: ['burger', 'fries', 'soda', 'water', 'p_burger_please'], grammarId: 'articles' }),
      lesson('c2', 2, { title: 'Eu gostaria de...', subtitle: 'Pedidos educados', items: ['coffee', 'tea', 'juice', 'p_like_coffee', 'p_have_water'], review: ['water'], grammarId: 'would_like' }),
      lesson('c2', 3, { title: 'Para viagem', subtitle: 'Aqui ou para levar', items: ['to_go', 'here', 'p_here_or_go', 'p_to_go_please'], review: ['coffee'], grammarId: 'questions' }),
      lesson('c2', 4, { title: 'A conta', subtitle: 'Pagando com tranquilidade', items: ['bill', 'card', 'p_how_much', 'p_pay_card'], review: ['p_burger_please'], grammarId: 'would_like' }),
      lesson('c2', 5, { title: 'Hora do lanche', subtitle: 'Revisão do capítulo', items: ['p_delicious'], review: ['burger', 'juice', 'p_like_coffee', 'p_to_go_please', 'p_how_much'], grammarId: 'polite' }),
    ],
  },
  {
    id: 'c3',
    number: 3,
    title: 'Explore a cidade',
    titleLines: ['Explore', 'a cidade'],
    description: 'Peça direções e use o transporte.',
    character: 'noa',
    scene: 'city',
    accent: 'blue',
    lessons: [
      lesson('c3', 1, { title: 'Onde fica?', subtitle: 'Lugares da cidade', items: ['hotel', 'station', 'p_where_station'], review: ['city'], grammarId: 'questions' }),
      lesson('c3', 2, { title: 'Direções', subtitle: 'Esquerda, direita...', items: ['left', 'right', 'straight', 'p_turn_left'], grammarId: 'directions' }),
      lesson('c3', 3, { title: 'Transporte', subtitle: 'Ônibus, táxi e bilhetes', items: ['bus', 'taxi', 'ticket', 'p_one_ticket'], review: ['p_how_much'], grammarId: 'polite' }),
      lesson('c3', 4, { title: 'Pedindo ajuda', subtitle: 'Quando se perder', items: ['map', 'help', 'p_excuse_help', 'p_im_lost'], review: ['p_where_station'], grammarId: 'polite' }),
    ],
  },
];

export const ALL_LESSONS: Lesson[] = CHAPTERS.flatMap((c) => c.lessons);

export function getChapter(id: string): Chapter | undefined {
  return CHAPTERS.find((c) => c.id === id);
}

export function getLesson(id: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.id === id);
}
