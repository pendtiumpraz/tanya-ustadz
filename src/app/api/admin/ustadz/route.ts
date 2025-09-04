import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'SUPERADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { email, password, name } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const ustadz = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'USTADZ',
      },
    });

    return NextResponse.json(
      { message: 'Ustadz created successfully', userId: ustadz.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating ustadz:', error);
    return NextResponse.json(
      { error: 'Failed to create ustadz' },
      { status: 500 }
    );
  }
}