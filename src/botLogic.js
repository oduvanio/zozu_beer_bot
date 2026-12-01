import { getDistillationLogic } from './distillation.js';

export function getBotReply(inputData, userState) {
  const text = typeof inputData === 'string' ? inputData.toLowerCase() : '';

  console.log('input data', inputData);
  console.log('text', text);

  if (inputData === '/start' || (typeof inputData === 'object' && inputData.action === 'start')) {
    return {
      replyText: 'Привет! Я бот, который поможет тебе в варке пива или приготовлении самогона. Выбирай свой путь и мы по шагам пройдем с тобой и всё рассчитаем.',
      dbText: 'Приветствие',
      keyboard: {
        keyboard: [
          [{text: 'Самогон'}, {text: 'Пиво'}]
        ],
        resize_keyboard: true,
        one_time_keyboard: false
      },
      newState: { step: 'idle' }
    };
  }

  if (text === 'самогон') {
    return {
      replyText: 'Хорошо, ты выбрал самогон. Вот что я пока могу тебе предложить по этой теме.',
      dbText: 'Выбрано меню самогон',
      keyboard: {
        inline_keyboard: [
          [
            { text: 'Разбавить сырец до нужного градуса', callback_data: JSON.stringify({ action: 'start_dilution', label: 'Разбавить сырец' }) },
            { text: 'Рассчитать объем голов при второй перегонке', callback_data: JSON.stringify({ action: 'heads_calc', label: 'Расчёт голов' }) },
            { text: 'Узнать объемную долю спирта по показаниям рефрактометра', callback_data: JSON.stringify({ action: 'refractometer', label: 'Рефрактометр' }) },
            { text: 'Вернутся в начало', callback_data: JSON.stringify({ action: '/start', label: 'В начало' }) }
          ]
        ],
      },
      newState: userState,
    };
  }

  if (text === 'пиво') {
    return {
      replyText: 'Хорошо, ты выбрал пиво. Вот что я пока могу тебе предложить по этой теме.',
      dbText: 'Выбрано меню пиво',
      keyboard: {
        inline_keyboard: [
          [
            { text: 'Вернутся в начало', callback_data: JSON.stringify({ action: '/start', label: 'В начало' }) },
            { text: 'Посмотреть основные температурные паузы и их время', callback_data: JSON.stringify({ action: 'view_pauses_temp', label: 'Температурные паузы' }) },
            { text: 'Посмотреть рецепты уже сваренного ранее пива', callback_data: JSON.stringify({ action: 'view_receptions', label: 'Рецепты пива' }) }
          ]
        ],
      },
      newState: userState,
    };
  }
  
  // 2. Проверяем логику разбавления
  const distLogic = getDistillationLogic(inputData, userState);
  if (distLogic) return distLogic;

  // 3. Эхо для всего остального
  return {
    replyText: `Я не знаю такой команды. Введи /start`,
    dbText: inputData.toString(),
    keyboard: null,
    newState: userState
  };
}