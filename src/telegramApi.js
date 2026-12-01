export async function sendMessage(token, chatId, text, replyMarkup = null) {
  const url = `https://api.telegram.org/bot${token}/sendMessage`;

  const body = { chat_id: chatId, text };
  if (replyMarkup) {
    body.reply_markup = replyMarkup;
  }

  // --- ЛОГ ---
  console.log('Отправляем в Telegram:', JSON.stringify(body));
  // -----------
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const resData = await response.json();

  // --- ЛОГ ---
  console.log('Ответ Telegram:', JSON.stringify(resData));
  // -----------
  
  return resData;
}