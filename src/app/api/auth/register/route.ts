import { hash } from "bcryptjs";
import { z } from "zod";
import { getDb } from "@/lib/db";

const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return Response.json(
        { error: result.error.issues[0].message },
        { status: 400 }
      );
    }

    const { name, email, password } = result.data;

    const db = getDb();

    const { data: existing } = await db
      .from("users")
      .select("id")
      .eq("email", email)
      .single();

    if (existing) {
      return Response.json(
        { error: "Email already registered" },
        { status: 409 }
      );
    }

    const hashedPassword = await hash(password, 12);

    const { error } = await db.from("users").insert({
      name,
      email,
      password: hashedPassword,
    });

    if (error) throw error;

    return Response.json(
      { message: "Account created successfully" },
      { status: 201 }
    );
  } catch {
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
