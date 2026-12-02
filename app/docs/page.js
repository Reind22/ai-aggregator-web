"use client";

/**
 * /docs — документация API: быстрый старт, эндпоинты, примеры, ошибки.
 * Формат ответов — OpenAI-совместимый, база: https://aicombiner.net/v1
 */
import { useEffect, useState } from "react";
import SiteHeader from "../../components/SiteHeader";

const BASE = "https://aicombiner.net/v1";

function Code({ children }) {
  return (
    <pre className="mt-2 overflow-x-auto rounded-lg border border-white/10 bg-black/40 p-4 text-[12.5px] leading-relaxed text-gray-300">
      <code>{children}</code>
    </pre>
  );
}

function H({ children }) {
  return <h2 className="mt-8 mb-3 text-lg font-bold text-white">{children}</h2>;
}

function P({ children }) {
  return <p className="text-sm leading-relaxed text-gray-400">{children}</p>;
}

export default function DocsPage() {
  const [loggedIn, setLoggedIn] = useState(false);
  useEffect(() => {
    setLoggedIn(!!localStorage.getItem("ai_token"));
  }, []);

  const cta = loggedIn ? "/apikeys" : "/login";

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-gray-200">
      <SiteHeader />

      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-bold text-white">Документация API</h1>
        <P>
          API совместим с OpenAI: если клиент умеет работать с OpenAI, ему достаточно подменить
          базовый адрес и ключ. Один ключ открывает все модели каталога.
        </P>

        <H>Быстрый старт</H>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-gray-400">
          <li>Создайте ключ на странице <a href="/apikeys" className="text-[#00CC00] hover:underline">API-ключей</a>.</li>
          <li>Пополните баланс на странице <a href="/billing" className="text-[#00CC00] hover:underline">пополнения</a> — минимум 5 $.</li>
          <li>Укажите базовый адрес <code className="text-[#33FF33]">{BASE}</code> и ключ в заголовке.</li>
        </ol>

        <H>Авторизация</H>
        <Code>{`Authorization: Bearer sk-...`}</Code>

        <H>Эндпоинты</H>
        <table className="mt-2 w-full border-collapse text-sm">
          <thead className="text-xs uppercase tracking-wide text-gray-500">
            <tr className="border-b border-white/10">
              <th className="py-2 text-left">Метод</th>
              <th className="py-2 text-left">Путь</th>
              <th className="py-2 text-left">Назначение</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {[
              ["POST", "/v1/chat/completions", "запрос к модели, потоковый и обычный ответ"],
              ["POST", "/v1/responses", "альтернативный формат запросов OpenAI"],
              ["GET", "/v1/models", "каталог моделей с ценами и модальностями, без ключа"],
              ["GET", "/v1/key", "лимиты и состояние ключа"],
              ["GET", "/v1/usage", "расход и число запросов по ключу"],
            ].map(([m, p, d]) => (
              <tr key={p}>
                <td className="py-2 pr-3 font-mono text-xs text-[#00FF00]">{m}</td>
                <td className="py-2 pr-3 font-mono text-xs text-gray-300">{p}</td>
                <td className="py-2 text-xs text-gray-400">{d}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <H>Первый запрос</H>
        <Code>{`curl ${BASE}/chat/completions \\
  -H "Authorization: Bearer sk-..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "deepseek-flash",
    "messages": [{"role": "user", "content": "Привет! Что ты умеешь?"}],
    "max_tokens": 200
  }'`}</Code>

        <P>То же через Python SDK:</P>
        <Code>{`from openai import OpenAI

client = OpenAI(base_url="${BASE}", api_key="sk-...")

r = client.chat.completions.create(
    model="deepseek-flash",
    messages=[{"role": "user", "content": "Привет!"}],
)
print(r.choices[0].message.content)`}</Code>

        <P>Стриминг — тот же запрос с <code className="text-[#33FF33]">"stream": true</code>, ответ приходит построчно в формате SSE.</P>

        <H>Параметры, которые поддерживаются</H>
        <table className="mt-2 w-full border-collapse text-sm">
          <tbody className="divide-y divide-white/5">
            {[
              ["model", "одна модель каталога"],
              ["models", "массив: если первая модель недоступна, запрос уходит следующей по списку"],
              ["messages", "массив сообщений; изображения передаются как image_url в content"],
              ["stream", "true — потоковый ответ"],
              ["max_tokens, temperature, top_p", "стандартные параметры OpenAI"],
            ].map(([k, v]) => (
              <tr key={k}>
                <td className="w-52 py-2 pr-3 font-mono text-xs text-gray-300">{k}</td>
                <td className="py-2 text-xs text-gray-400">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <H>Картинки и видео</H>
        <P>
          Модели с изображениями принимают <code className="text-[#33FF33]">image_url</code> во входных сообщениях.
          Модели генерации картинок и видео указываются тем же полем <code className="text-[#33FF33]">model</code>;
          в ответе приходит ссылка на результат. Перечень и цены — на странице{" "}
          <a href="/models" className="text-[#00CC00] hover:underline">моделей</a>.
        </P>

        <H>Ограничения и ошибки</H>
        <table className="mt-2 w-full border-collapse text-sm">
          <tbody className="divide-y divide-white/5">
            {[
              ["401", "ключ неверный, отключён или истёк его срок"],
              ["402", "недостаточно средств на балансе для этого запроса"],
              ["429", "слишком частые запросы или исчерпан лимит ключа в минуту"],
              ["400", "ошибка в теле запроса или запрос отклонён модерацией"],
              ["5xx", "сбой на стороне поставщика модели — повторите запрос"],
            ].map(([c, v]) => (
              <tr key={c}>
                <td className="w-16 py-2 pr-3 font-mono text-xs text-red-400">{c}</td>
                <td className="py-2 text-xs text-gray-400">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <P>
          В ответе заголовки <code className="text-[#33FF33]">X-RateLimit-Limit</code>,{" "}
          <code className="text-[#33FF33]">X-RateLimit-Remaining</code>,{" "}
          <code className="text-[#33FF33]">X-RateLimit-Reset</code> — остаток лимита по ключу (проверяется на странице{" "}
          <a href="/apikeys" className="text-[#00CC00] hover:underline">API-ключей</a>).
        </P>

        <H>Цены и учёт</H>
        <P>
          Списание идёт по фактически использованным токенам; повторная отправка того же контекста считается
          по сниженной ставке. Цены указаны за 1 миллион токенов на странице{" "}
          <a href="/models" className="text-[#00CC00] hover:underline">моделей</a>, там же калькулятор стоимости запроса.
          Баланс и история расходов — в <a href="/profile" className="text-[#00CC00] hover:underline">профиле</a>.
        </P>

        <H>Поддержка</H>
        <P>
          Вопросы по API — на странице{" "}
          <a href="/support" className="text-[#00CC00] hover:underline">поддержки</a> или в Telegram-боте{" "}
          <a href="https://t.me/aicombinernet_bot?start=website" className="text-[#00CC00] hover:underline">@aicombinernet_bot</a>.
        </P>

        <div className="mt-10 rounded-xl border border-white/10 bg-white/[0.02] p-5 text-center">
          <div className="text-sm text-gray-400">Готовы попробовать?</div>
          <a
            href={cta}
            className="mt-3 inline-block rounded-xl bg-[#00FF00] px-6 py-2.5 text-sm font-bold text-black transition-colors hover:bg-[#00CC00]"
          >
            {loggedIn ? "Создать ключ" : "Войти и создать ключ"}
          </a>
        </div>
      </main>
    </div>
  );
}
