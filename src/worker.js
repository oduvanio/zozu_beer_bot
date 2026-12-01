// worker.js

import { sendMessage } from './telegramApi.js';
import { getBotReply } from './botLogic.js';
import { 
  upsertUser, 
  saveUserMessage, 
  saveBotMessage, 
  getUserState, 
  updateUserState 
} from './database.js';

export default {
  async fetch(request, env) {
    // Telegram присылает только POST запросы
    if (request.method !== 'POST') {
      return new Response('OK', { status: 200 });
    }

    try {
      const update = await request.json();
      
      let chatId, user, inputForLogic, textForDb, callbackQueryId = null;

      // 1. Разбираем, что именно пришло от Telegram
      if (update.message) {
        // Обычное текстовое сообщение
        chatId = update.message.chat.id;
        user = update.message.from;
        inputForLogic = update.message.text;
        textForDb = update.message.text;
      } 
      else if (update.callback_query) {
        // Нажатие на Inline-кнопку
        const callbackQuery = update.callback_query;
        chatId = callbackQuery.message.chat.id;
        user = callbackQuery.from;
        callbackQueryId = callbackQuery.id;
        
        // Пытаемся распарсить JSON, если не получается — оставляем как строку
        try {
          inputForLogic = JSON.parse(callbackQuery.data);
        } catch (e) {
          inputForLogic = callbackQuery.data; // Это строка, например '/start'
        }
        
        // В историю БД пишем человеческий текст из label
        if (typeof inputForLogic === 'object' && inputForLogic !== null) {
          textForDb = `[Кнопка] ${inputForLogic.label || inputForLogic.action}`;
        } else {
          textForDb = `[Кнопка] ${inputForLogic}`;
        }
      } 
      else {
        // Игнорируем другие типы обновлений (например, редактирование сообщений)
        return new Response('OK', { status: 200 });
      }

      // Если нет юзера или текста, прерываемся
      if (!user || !chatId) {
        return new Response('OK', { status: 200 });
      }

      // 2. Сохраняем/обновляем пользователя в БД
      await upsertUser(env.SUPABASE_URL, env.SUPABASE_KEY, user);

      // 3. Сохраняем входящее сообщение в историю (что сделал пользователь)
      await saveUserMessage(env.SUPABASE_URL, env.SUPABASE_KEY, user.id, textForDb);

      // 4. Получаем текущее состояние пользователя (на каком он шаге)
      const userState = await getUserState(env.SUPABASE_URL, env.SUPABASE_KEY, user.id);

      // 5. Отвечаем Telegram, что кнопка нажата (убирает "часики" на кнопке)
      if (callbackQueryId) {
        await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/answerCallbackQuery`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ callback_query_id: callbackQueryId })
        });
      }

      // --- ОТЛАДКА ---
      console.log('=== ВХОД В ЛОГИКУ ===');
      console.log('inputForLogic:', JSON.stringify(inputForLogic));
      console.log('userState:', JSON.stringify(userState));

      // 6. Вызываем бизнес-логику, передавая ей ввод пользователя и его состояние
      const reply = getBotReply(inputForLogic, userState);

      // --- ОТЛАДКА ---
      console.log('=== ОТВЕТ ОТ ЛОГИКИ ===');
      console.log('replyText:', reply.replyText);
      console.log('keyboard:', JSON.stringify(reply.keyboard));

      // 7. Обновляем состояние в БД, если логика вернула новый шаг (newState)
      if (reply.newState) {
        await updateUserState(env.SUPABASE_URL, env.SUPABASE_KEY, user.id, reply.newState);
      }

      // 8. Сохраняем ответ бота в историю
      await saveBotMessage(env.SUPABASE_URL, env.SUPABASE_KEY, user.id, reply.dbText);

      // 9. Отправляем ответ пользователю в Telegram (с кнопками, если они есть)
      await sendMessage(env.BOT_TOKEN, chatId, reply.replyText, reply.keyboard);

      // 10. Возвращаем 200 OK для Telegram
      return new Response('OK', { status: 200 });

    } catch (e) {
      console.error('=== ОШИБКА В WORKER:', e.message);
      // Возвращаем 200, чтобы Telegram не спамил повторными запросами при ошибке в коде
      return new Response('OK', { status: 200 }); 
    }
  }
};