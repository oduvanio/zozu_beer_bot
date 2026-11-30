// Функция для создания или обновления пользователя
export async function upsertUser(supabaseUrl, supabaseKey, user) {
  // Мы используем нативный fetch к REST API Supabase
  const url = `${supabaseUrl}/rest/v1/users`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      // 'resolution=merge-duplicates' означает "если такой id есть, обнови его"
      'Prefer': 'resolution=merge-duplicates' 
    },
    body: JSON.stringify({
      id: user.id,
      username: user.username || null,
      first_name: user.first_name || 'Аноним'
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Ошибка базы данных:', errorText);
  } else {
    console.log('Пользователь сохранен в БД:', user.id);
  }
}

// Сохраняем сообщение от пользователя
export async function saveUserMessage(supabaseUrl, supabaseKey, userId, text) {
  const url = `${supabaseUrl}/rest/v1/messages`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({
      user_id: userId,
      text: text,
      is_bot: false
    })
  });

  if (!response.ok) {
    console.error('Ошибка сохранения сообщения пользователя:', await response.text());
  }
}

// Сохраняем ответ бота
export async function saveBotMessage(supabaseUrl, supabaseKey, userId, text) {
  const url = `${supabaseUrl}/rest/v1/messages`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({
      user_id: userId,
      text: text,
      is_bot: true
    })
  });

  if (!response.ok) {
    console.error('Ошибка сохранения ответа бота:', await response.text());
  }
}

// Получить текущее состояние пользователя
export async function getUserState(supabaseUrl, supabaseKey, userId) {
  const url = `${supabaseUrl}/rest/v1/users?id=eq.${userId}&select=state`;
  const response = await fetch(url, {
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`
    }
  });
  const data = await response.json();
  return data[0]?.state || { step: 'idle' };
}

// Обновить состояние пользователя
export async function updateUserState(supabaseUrl, supabaseKey, userId, newState) {
  const url = `${supabaseUrl}/rest/v1/users?id=eq.${userId}`;
  await fetch(url, {
    method: 'PATCH',
    headers: {
      'apikey': supabaseKey,
      'Authorization': `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ state: newState })
  });
}