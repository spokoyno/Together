/** Fixture data for the local demo mode. Dates are relative to the moment the process starts. */

type Row = Record<string, unknown>;

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";
export const DEMO_PARTNER_ID = "00000000-0000-4000-8000-000000000002";
export const DEMO_COUPLE_ID = "00000000-0000-4000-8000-0000000000c1";

const ME = DEMO_USER_ID;
const HER = DEMO_PARTNER_ID;
const COUPLE = DEMO_COUPLE_ID;

/** Storage paths are fake; map them to stable photos so screens look like real use. */
export function demoMediaUrl(path: string): string {
  if (path.startsWith("avatars/me")) return "https://i.pravatar.cc/320?img=12";
  if (path.startsWith("avatars/")) return "https://i.pravatar.cc/320?img=47";
  const seed = path.replace(/[^a-z0-9]/gi, "").slice(-24) || "together";
  return `https://picsum.photos/seed/${seed}/900/900`;
}

let counter = 0;
function id(prefix: string) {
  counter += 1;
  return `${prefix.padEnd(8, "0").slice(0, 8)}-0000-4000-8000-${String(counter).padStart(12, "0")}`;
}

function ago(days: number, hours = 0, minutes = 0) {
  return new Date(Date.now() - ((days * 24 + hours) * 60 + minutes) * 60_000).toISOString();
}

function ahead(days: number, hours = 0) {
  return new Date(Date.now() + (days * 24 + hours) * 3_600_000).toISOString();
}

function day(offset: number) {
  return new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
}

export function createDemoSeed(): Record<string, Row[]> {
  counter = 0;

  const profiles: Row[] = [
    {
      id: ME,
      display_name: "Саша",
      avatar_path: "avatars/me.jpg",
      birthday: "1997-05-21",
      timezone: "Europe/Sofia",
      theme_preference: null,
      notifications_enabled: true,
      dashboard_panels: null,
      partner_distance: "together",
      onboarding_step: "done",
      gender: "male",
      partner_nickname: "Солнце",
      locale: null,
      created_at: ago(400),
      updated_at: ago(2),
    },
    {
      id: HER,
      display_name: "Мила",
      avatar_path: "avatars/her.jpg",
      birthday: day(19).replace(/^\d{4}/, "1998"),
      timezone: "Europe/Sofia",
      theme_preference: "pink",
      notifications_enabled: true,
      dashboard_panels: null,
      partner_distance: "together",
      onboarding_step: "done",
      gender: "female",
      partner_nickname: "Котик",
      locale: "ru",
      created_at: ago(399),
      updated_at: ago(1),
    },
  ];

  const couples: Row[] = [
    { id: COUPLE, relationship_started_on: day(-612), created_by: ME, created_at: ago(400) },
  ];
  const couple_members: Row[] = [
    { couple_id: COUPLE, user_id: ME, joined_at: ago(400) },
    { couple_id: COUPLE, user_id: HER, joined_at: ago(399) },
  ];

  const chatLines: Array<[string, string, number, string?]> = [
    [HER, "Доброе утро ☀️ ты уже встал?", 26 * 60],
    [ME, "Почти. Кофе уже варится", 26 * 60 - 4],
    [HER, "Сегодня после работы зайдём за продуктами? Хочу попробовать ту пасту с лимоном", 25 * 60],
    [ME, "Давай! Я добавил в список", 25 * 60 - 3],
    [HER, "", 9 * 60, "chat/lunch.jpg"],
    [HER, "Смотри, какой обед мне сделали коллеги 😍", 9 * 60 - 1],
    [ME, "Выглядит очень вкусно. Завидую", 8 * 60 + 40],
    [ME, "Кстати, в пятницу выходит новый фильм Вильнёва. Сходим?", 3 * 60],
    [HER, "Конечно! Возьми места посередине", 2 * 60 + 50],
    [HER, "И попкорн солёный, не сладкий 😌", 2 * 60 + 49],
    [ME, "Знаю-знаю 🙂", 2 * 60 + 30],
    [HER, "Я уже еду домой. Буду минут через 20", 14],
  ];
  const messages: Row[] = chatLines.map(([sender, body, minutesAgo, image]) => ({
    id: id("m"),
    couple_id: COUPLE,
    sender_id: sender,
    body,
    image_path: image ?? null,
    audio_path: null,
    reply_to_id: null,
    created_at: ago(0, 0, minutesAgo),
  }));

  const memories: Row[] = [
    {
      id: id("mem"),
      couple_id: COUPLE,
      created_by: HER,
      title: "Рассвет на море",
      body: "Встали в пять утра ради этого вида — и ни секунды не пожалели.",
      happened_on: day(-21),
      media_path: "memories/sunrise.jpg",
      tags: [],
      moment_type: "photo",
      meta: {},
      created_at: ago(21),
      updated_at: ago(21),
    },
    {
      id: id("mem"),
      couple_id: COUPLE,
      created_by: ME,
      title: "Первая годовщина",
      body: "Тот самый ресторан, где мы познакомились. Столик у окна.",
      happened_on: day(-247),
      media_path: "memories/anniversary.jpg",
      tags: [],
      moment_type: "memory",
      meta: {},
      created_at: ago(247),
      updated_at: ago(247),
    },
    {
      id: id("mem"),
      couple_id: COUPLE,
      created_by: HER,
      title: "Прогулка по старому городу",
      body: "Нашли кофейню с котом на подоконнике.",
      happened_on: day(-6),
      media_path: "memories/oldtown.jpg",
      tags: [],
      moment_type: "memory",
      meta: {},
      created_at: ago(6),
      updated_at: ago(6),
    },
  ];

  const moment_comments: Row[] = [
    { id: id("mc"), memory_id: memories[0].id, author_id: ME, body: "Лучшее утро лета", created_at: ago(20) },
    { id: id("mc"), memory_id: memories[2].id, author_id: ME, body: "Надо вернуться туда зимой", created_at: ago(5) },
  ];

  const moods: Row[] = [
    { id: id("mood"), couple_id: COUPLE, user_id: ME, level: "good", energy: 4, note: "Выспался", created_at: ago(0, 5) },
    { id: id("mood"), couple_id: COUPLE, user_id: HER, level: "great", energy: 5, note: "Пятница скоро!", created_at: ago(0, 3) },
    { id: id("mood"), couple_id: COUPLE, user_id: ME, level: "neutral", energy: 3, note: null, created_at: ago(1, 4) },
    { id: id("mood"), couple_id: COUPLE, user_id: HER, level: "low", energy: 2, note: "Много работы", created_at: ago(1, 6) },
    { id: id("mood"), couple_id: COUPLE, user_id: ME, level: "great", energy: 5, note: null, created_at: ago(2, 2) },
    { id: id("mood"), couple_id: COUPLE, user_id: HER, level: "good", energy: 4, note: null, created_at: ago(2, 5) },
  ];

  const plans: Row[] = [
    {
      id: id("plan"),
      couple_id: COUPLE,
      created_by: ME,
      title: "Кино в пятницу",
      details: "Зал 4, места в центре",
      category: "date",
      due_at: ahead(3, 19),
      status: "active",
      completed_at: null,
      remind_enabled: true,
      is_surprise: false,
      created_at: ago(1),
      updated_at: ago(1),
    },
    {
      id: id("plan"),
      couple_id: COUPLE,
      created_by: HER,
      title: "Ужин у родителей",
      details: null,
      category: "family",
      due_at: ahead(9, 18),
      status: "active",
      completed_at: null,
      remind_enabled: false,
      is_surprise: false,
      created_at: ago(3),
      updated_at: ago(3),
    },
    {
      id: id("plan"),
      couple_id: COUPLE,
      created_by: ME,
      title: "Записаться на гончарный мастер-класс",
      details: null,
      category: "other",
      due_at: null,
      status: "completed",
      completed_at: ago(4),
      remind_enabled: false,
      is_surprise: false,
      created_at: ago(12),
      updated_at: ago(4),
    },
  ];

  const events: Row[] = [
    { id: id("ev"), couple_id: COUPLE, created_by: HER, title: "День рождения Милы", starts_at: ahead(19), recurrence_rule: null, created_at: ago(30) },
  ];

  const questions: Row[] = [
    { id: id("q"), prompt: "Какой момент этой недели тебе запомнился больше всего?", category: "general", is_active: true, created_at: ago(500) },
    { id: id("q"), prompt: "Куда бы ты поехал(а) со мной прямо завтра?", category: "general", is_active: true, created_at: ago(500) },
  ];
  const daily_questions: Row[] = [
    { id: id("dq"), couple_id: COUPLE, question_id: questions[0].id, question_date: day(0), created_at: ago(0, 6) },
  ];
  const answers: Row[] = [
    {
      id: id("ans"),
      daily_question_id: daily_questions[0].id,
      user_id: HER,
      answer: "Как мы готовили пасту и залили всю плиту соусом 😂",
      created_at: ago(0, 2),
      updated_at: ago(0, 2),
    },
  ];

  const movie = (title: string, poster: string | null, status: string, by: string, daysAgo: number, ratings: Row = {}) => ({
    id: id("mov"),
    couple_id: COUPLE,
    added_by: by,
    tmdb_id: null,
    title,
    poster_path: poster,
    ratings,
    reviews: {},
    status,
    source_message_id: null,
    watched_at: status === "watched" ? ago(daysAgo) : null,
    created_at: ago(daysAgo + 3),
  });
  const movie_entries: Row[] = [
    movie("Интерстеллар", "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg", "watched", ME, 10, { [ME]: 10, [HER]: 9 }),
    movie("Ла-Ла Ленд", "/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg", "watched", HER, 30, { [ME]: 8, [HER]: 10 }),
    movie("Унесённые призраками", "/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg", "watched", HER, 55, { [ME]: 9, [HER]: 9 }),
    movie("Прошлые жизни", "/k3waqVXSnvCZWfJYNtdamTgTtTA.jpg", "want", HER, 2),
    movie("Амели", "/nSxDa3M9aMvGVLoItzWTepQ5h5d.jpg", "want", ME, 4),
    movie("Твоё имя", "/q719jXXEzOoYaps6babgKnONONX.jpg", "want", HER, 7),
  ];

  const catalog = (kind: string, title: string, seed: string, status: string, by: string, daysAgo: number) => ({
    id: id("cat"),
    couple_id: COUPLE,
    added_by: by,
    kind,
    external_id: null,
    title,
    poster_url: `https://picsum.photos/seed/${seed}/400/600`,
    status,
    ratings: status === "completed" ? { [ME]: 8, [HER]: 9 } : {},
    reviews: {},
    completed_at: status === "completed" ? ago(daysAgo) : null,
    created_at: ago(daysAgo + 2),
  });
  const catalog_entries: Row[] = [
    catalog("game", "It Takes Two", "ittakestwo", "completed", ME, 40),
    catalog("game", "Stardew Valley", "stardew", "want", HER, 3),
    catalog("tv_series", "Шоу Фиби", "fleabag", "completed", HER, 70),
    catalog("tv_series", "Медведь", "thebear", "want", ME, 5),
    catalog("anime", "Фрирен", "frieren", "want", HER, 8),
    catalog("cartoon_series", "Время приключений", "advtime", "completed", ME, 90),
  ];

  const book_entries: Row[] = [
    { id: id("book"), couple_id: COUPLE, added_by: HER, title: "Маленький принц", author: "Антуан де Сент-Экзюпери", rating: null, review: null, finished_on: null, status: "read", read_at: ago(15), ratings: { [ME]: 9, [HER]: 10 }, reviews: {}, created_at: ago(40) },
    { id: id("book"), couple_id: COUPLE, added_by: ME, title: "Норвежский лес", author: "Харуки Мураками", rating: null, review: null, finished_on: null, status: "want", read_at: null, ratings: {}, reviews: {}, created_at: ago(6) },
  ];

  const cooking_dishes: Row[] = [
    { id: id("dish"), couple_id: COUPLE, created_by: HER, title: "Паста с лимоном и пармезаном", recipe: "Спагетти, лимон, сливочное масло, пармезан, чёрный перец.", media_path: "cooking/pasta.jpg", status: "cooked", cooked_at: ago(1), created_at: ago(5) },
    { id: id("dish"), couple_id: COUPLE, created_by: ME, title: "Шакшука", recipe: null, media_path: "cooking/shakshuka.jpg", status: "cooked", cooked_at: ago(9), created_at: ago(14) },
    { id: id("dish"), couple_id: COUPLE, created_by: HER, title: "Домашние пельмени", recipe: null, media_path: null, status: "planned", cooked_at: null, created_at: ago(2) },
  ];
  const cooking_logs: Row[] = [
    { id: id("clog"), dish_id: cooking_dishes[0].id, author_id: ME, body: "В следующий раз больше лимонной цедры", media_path: null, created_at: ago(1) },
  ];

  const compliments: Row[] = [
    { id: id("cmp"), couple_id: COUPLE, author_id: HER, target_user_id: ME, body: "Ты всегда знаешь, как меня рассмешить", created_at: ago(12) },
    { id: id("cmp"), couple_id: COUPLE, author_id: HER, target_user_id: ME, body: "Обожаю, как ты варишь кофе по утрам", created_at: ago(7) },
    { id: id("cmp"), couple_id: COUPLE, author_id: ME, target_user_id: HER, body: "С тобой даже очередь в магазине — приключение", created_at: ago(5) },
  ];

  const shopping_notes: Row[] = [
    { id: id("shop"), couple_id: COUPLE, created_by: HER, body: "Лимоны", status: "open", closed_by: null, closed_at: null, created_at: ago(0, 20) },
    { id: id("shop"), couple_id: COUPLE, created_by: ME, body: "Пармезан", status: "open", closed_by: null, closed_at: null, created_at: ago(0, 19) },
    { id: id("shop"), couple_id: COUPLE, created_by: HER, body: "Цветы для мамы", status: "open", closed_by: null, closed_at: null, created_at: ago(0, 10) },
    { id: id("shop"), couple_id: COUPLE, created_by: ME, body: "Молоко", status: "closed", closed_by: HER, closed_at: ago(1), created_at: ago(2) },
  ];

  const wishlist_items: Row[] = [
    { id: id("wish"), couple_id: COUPLE, created_by: HER, title: "Плёночный фотоаппарат", description: "Чтобы снимать наши поездки", media_path: "wishlist/camera.jpg", status: "open", fulfilled_by: null, fulfilled_at: null, created_at: ago(9) },
    { id: id("wish"), couple_id: COUPLE, created_by: ME, title: "Настольная игра «Каркассон»", description: null, media_path: null, status: "open", fulfilled_by: null, fulfilled_at: null, created_at: ago(4) },
    { id: id("wish"), couple_id: COUPLE, created_by: HER, title: "Тёплый плед", description: null, media_path: null, status: "fulfilled", fulfilled_by: ME, fulfilled_at: ago(20), created_at: ago(60) },
  ];

  const couple_gallery: Row[] = [
    { id: id("gal"), couple_id: COUPLE, created_by: HER, media_path: "gallery/one.jpg", caption: "Наш балкон весной", created_at: ago(30) },
    { id: id("gal"), couple_id: COUPLE, created_by: ME, media_path: "gallery/two.jpg", caption: "Горы", created_at: ago(45) },
    { id: id("gal"), couple_id: COUPLE, created_by: HER, media_path: "gallery/three.jpg", caption: null, created_at: ago(60) },
    { id: id("gal"), couple_id: COUPLE, created_by: ME, media_path: "gallery/four.jpg", caption: "Пикник", created_at: ago(80) },
  ];

  const travel_plans: Row[] = [
    { id: id("trip"), couple_id: COUPLE, created_by: HER, country: "Япония", description: "Сакура в Киото", planned_date: day(130), status: "planned", completed_at: null, created_at: ago(50) },
    { id: id("trip"), couple_id: COUPLE, created_by: ME, country: "Италия", description: "Неделя в Тоскане", planned_date: null, status: "planned", completed_at: null, created_at: ago(20) },
    { id: id("trip"), couple_id: COUPLE, created_by: ME, country: "Грузия", description: null, planned_date: day(-200), status: "completed", completed_at: ago(200), created_at: ago(300) },
  ];

  const household_chores: Row[] = [
    { id: id("chore"), couple_id: COUPLE, created_by: HER, title: "Полить цветы", due_date: day(0), assigned_to: ME, status: "pending", completed_by: null, completed_at: null, created_at: ago(1) },
    { id: id("chore"), couple_id: COUPLE, created_by: ME, title: "Пропылесосить", due_date: day(1), assigned_to: HER, status: "pending", completed_by: null, completed_at: null, created_at: ago(1) },
    { id: id("chore"), couple_id: COUPLE, created_by: ME, title: "Вынести мусор", due_date: day(-1), assigned_to: ME, status: "done", completed_by: ME, completed_at: ago(1), created_at: ago(2) },
  ];

  const countdown_events: Row[] = [
    { id: id("cd"), couple_id: COUPLE, created_by: ME, title: "Отпуск в Японии", target_date: day(130), show_on_dashboard: true, created_at: ago(40) },
    { id: id("cd"), couple_id: COUPLE, created_by: HER, title: "Концерт", target_date: day(12), show_on_dashboard: true, created_at: ago(10) },
  ];

  const habits: Row[] = [
    { id: id("hab"), couple_id: COUPLE, created_by: HER, title: "Прогулка 30 минут", description: "Каждый вечер", motivation: "Больше времени вместе без телефонов", planned_date: null, status: "active", created_at: ago(14) },
    { id: id("hab"), couple_id: COUPLE, created_by: ME, title: "Читать перед сном", description: null, motivation: null, planned_date: null, status: "active", created_at: ago(7) },
  ];

  const partner_polls: Row[] = [
    { id: id("poll"), couple_id: COUPLE, creator_id: HER, target_user_id: ME, title: "Насколько хорошо ты меня знаешь?", status: "pending", completed_at: null, score_correct: null, score_total: null, created_at: ago(1) },
    { id: id("poll"), couple_id: COUPLE, creator_id: ME, target_user_id: HER, title: "Мои любимые вещи", status: "completed", completed_at: ago(10), score_correct: 4, score_total: 5, created_at: ago(12) },
  ];
  const poll_questions: Row[] = [
    { id: id("pq"), poll_id: partner_polls[0].id, prompt: "Мой любимый цветок?", allows_text: false, sort_order: 0 },
    { id: id("pq"), poll_id: partner_polls[0].id, prompt: "Где я мечтаю побывать?", allows_text: false, sort_order: 1 },
  ];
  const poll_options: Row[] = [
    { id: id("po"), question_id: poll_questions[0].id, label: "Пионы", sort_order: 0, is_correct: true },
    { id: id("po"), question_id: poll_questions[0].id, label: "Розы", sort_order: 1, is_correct: false },
    { id: id("po"), question_id: poll_questions[0].id, label: "Тюльпаны", sort_order: 2, is_correct: false },
    { id: id("po"), question_id: poll_questions[1].id, label: "Япония", sort_order: 0, is_correct: true },
    { id: id("po"), question_id: poll_questions[1].id, label: "Исландия", sort_order: 1, is_correct: false },
  ];

  const tier_list_challenges: Row[] = [
    { id: id("tier"), couple_id: COUPLE, challenger_id: HER, target_user_id: ME, tier_list_url: "https://tiermaker.com/", tier_list_title: "Лучшие мультфильмы Pixar", status: "pending", result_image_path: null, result_url: null, created_at: ago(2), completed_at: null },
  ];

  const in_app_notifications: Row[] = [
    { id: id("ntf"), couple_id: COUPLE, user_id: ME, type: "poll", title: "Мила создала опрос", body: "Насколько хорошо ты меня знаешь?", link_path: "/memories/polls", reference_id: null, read_at: null, created_at: ago(1) },
  ];

  const menstrual_cycles: Row[] = [
    { couple_id: COUPLE, tracked_by: HER, last_period_start: day(-11), cycle_length_days: 28, period_length_days: 5, updated_at: ago(11) },
  ];

  return {
    profiles,
    couples,
    couple_members,
    messages,
    memories,
    moment_comments,
    moods,
    plans,
    events,
    questions,
    daily_questions,
    answers,
    movie_entries,
    catalog_entries,
    book_entries,
    cooking_dishes,
    cooking_logs,
    compliments,
    compliment_draw_state: [],
    shopping_notes,
    wishlist_items,
    couple_gallery,
    gallery_comments: [],
    travel_plans,
    household_chores,
    countdown_events,
    habits,
    partner_polls,
    poll_questions,
    poll_options,
    poll_answers: [],
    tier_list_challenges,
    tier_list_comments: [],
    in_app_notifications,
    menstrual_cycles,
    chat_read_state: [{ user_id: ME, couple_id: COUPLE, last_read_at: ago(0, 1) }],
    chat_saved_messages: [],
    chat_notes: [],
    message_likes: [],
    partner_nicknames: [],
    partner_facts: [],
    movie_collections: [],
    movie_collection_items: [],
    shared_collections: [],
    shared_collection_items: [],
    shared_collection_likes: [],
    push_subscriptions: [],
    app_admins: [],
    invitations: [],
  };
}
