
import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    // Memeriksa data
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Semua data wajib diisi" },
        { status: 400 }
      );
    }

    // Memeriksa email yang sudah terdaftar
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email sudah terdaftar" },
        { status: 409 }
      );
    }

    // Mengenkripsi password
    const hashedPassword = await hash(password, 10);

    // Menyimpan pengguna ke database
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    return NextResponse.json(
      {
        message: "Registrasi berhasil!",
        userId: user.id,
      },
      { status: 201 }
    );

  } catch (err) {
    console.error("Register error:", err);

    return NextResponse.json(
      { error: "Gagal memproses pendaftaran" },
      { status: 500 }
    );
  }
}
