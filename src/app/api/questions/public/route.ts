import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const questions = await prisma.question.findMany({
      where: {
        visibility: 'PUBLIC',
        status: 'ANSWERED',
      },
      include: {
        author: {
          select: { name: true },
        },
        category: true,
        answer: {
          include: {
            ustadz: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return NextResponse.json(questions);
  } catch (error) {
    console.error('Error fetching public questions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch questions' },
      { status: 500 }
    );
  }
}