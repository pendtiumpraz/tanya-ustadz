import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const { title, content, categoryId, isAnonymous, visibility } = await req.json();

    // Check rate limiting for logged-in users
    if (session?.user?.id) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const rateLimit = await prisma.rateLimit.findUnique({
        where: {
          userId_date: {
            userId: session.user.id,
            date: today,
          },
        },
      });

      if (rateLimit && rateLimit.questionCount >= 1) {
        return NextResponse.json(
          { error: 'Anda hanya bisa bertanya 1 kali per hari' },
          { status: 429 }
        );
      }

      // Update or create rate limit record
      await prisma.rateLimit.upsert({
        where: {
          userId_date: {
            userId: session.user.id,
            date: today,
          },
        },
        update: { questionCount: { increment: 1 } },
        create: {
          userId: session.user.id,
          date: today,
          questionCount: 1,
        },
      });
    }

    const question = await prisma.question.create({
      data: {
        title,
        content,
        categoryId,
        authorId: session?.user?.id || null,
        isAnonymous: isAnonymous || !session,
        visibility: visibility || 'PRIVATE',
      },
    });

    return NextResponse.json(question, { status: 201 });
  } catch (error) {
    console.error('Error creating question:', error);
    return NextResponse.json(
      { error: 'Failed to create question' },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    let questions;

    if (session.user.role === 'SUPERADMIN') {
      questions = await prisma.question.findMany({
        include: {
          author: true,
          category: true,
          answer: {
            include: { ustadz: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    } else if (session.user.role === 'USTADZ') {
      questions = await prisma.question.findMany({
        where: { status: 'PENDING' },
        include: {
          author: true,
          category: true,
          answer: {
            include: { ustadz: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      questions = await prisma.question.findMany({
        where: { authorId: session.user.id },
        include: {
          category: true,
          answer: {
            include: { ustadz: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    return NextResponse.json(questions);
  } catch (error) {
    console.error('Error fetching questions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch questions' },
      { status: 500 }
    );
  }
}