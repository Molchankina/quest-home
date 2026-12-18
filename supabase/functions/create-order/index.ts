import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "npm:@supabase/server";

type OrderItem = {
  quest_id: string;
  quantity: number;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
) {
  return Response.json(body, { status });
}

export default {
  fetch: withSupabase(
    { auth: "user" },
    async (req, ctx) => {
      if (req.method !== "POST") {
        return jsonResponse(
          { error: "Метод не поддерживается." },
          405,
        );
      }

      const userId = ctx.userClaims?.id;
      const email = ctx.userClaims?.email;

      if (!userId || !email) {
        return jsonResponse(
          { error: "Не удалось определить пользователя." },
          401,
        );
      }

      let body: {
        items?: unknown;
        customer_name?: unknown;
      };

      try {
        body = await req.json();
      } catch {
        return jsonResponse(
          { error: "Некорректный формат запроса." },
          400,
        );
      }

      if (!Array.isArray(body.items)) {
        return jsonResponse(
          { error: "Корзина пуста или имеет неверный формат." },
          400,
        );
      }

      if (body.items.length < 1 || body.items.length > 20) {
        return jsonResponse(
          { error: "В заказе должно быть от 1 до 20 позиций." },
          400,
        );
      }

      const items: OrderItem[] = [];

      for (const item of body.items) {
        if (
          !item ||
          typeof item !== "object" ||
          typeof item.quest_id !== "string" ||
          !UUID_REGEX.test(item.quest_id) ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 10
        ) {
          return jsonResponse(
            { error: "Одна из позиций корзины заполнена неверно." },
            400,
          );
        }

        items.push({
          quest_id: item.quest_id,
          quantity: item.quantity,
        });
      }

      const uniqueIds = new Set(items.map((item) => item.quest_id));

      if (uniqueIds.size !== items.length) {
        return jsonResponse(
          { error: "В корзине обнаружены повторяющиеся квесты." },
          400,
        );
      }

      let customerName =
        typeof body.customer_name === "string"
          ? body.customer_name.trim()
          : "";

      if (!customerName) {
        const { data: profile, error: profileError } =
          await ctx.supabase
            .from("profiles")
            .select("full_name")
            .eq("id", userId)
            .maybeSingle();

        if (profileError) {
          console.error("Profile lookup failed:", profileError);
          return jsonResponse(
            { error: "Не удалось получить данные покупателя." },
            500,
          );
        }

        customerName = profile?.full_name?.trim() ?? "";
      }

      if (!customerName || customerName.length > 200) {
        return jsonResponse(
          { error: "Укажите имя покупателя в профиле или при оформлении." },
          400,
        );
      }

      const { data, error } = await ctx.supabaseAdmin.rpc(
        "create_order_atomic",
        {
          p_user_id: userId,
          p_customer_email: email,
          p_customer_name: customerName,
          p_items: items,
        },
      );

      if (error) {
        console.error("Order creation failed:", error);

        if (error.code === "P0001") {
          return jsonResponse(
            { error: "Не удалось оформить заказ. Проверьте состав корзины." },
            400,
          );
        }

        return jsonResponse(
          { error: "Внутренняя ошибка при создании заказа." },
          500,
        );
      }

      return jsonResponse({
        success: true,
        order: data,
      });
    },
  ),
};