import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user.role !== 'USTADZ' && session.user.role !== 'SUPERADMIN')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { content, references } = await req.json();
    const questionId = params.id;

    // Check if question exists and is not answered
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { answer: true },
    });

    if (!question) {
      return NextResponse.json(
        { error: 'Question not found' },
        { status: 404 }
      );
    }

    if (question.answer) {
      return NextResponse.json(
        { error: 'Question already answered' },
        { status: 400 }
      );
    }

    // Create answer and update question status
    const answer = await prisma.answer.create({
      data: {
        content,
        references,
        questionId,
        ustadzId: session.user.id,
      },
    });

    await prisma.question.update({
      where: { id: questionId },
      data: { status: 'ANSWERED' },
    });

    return NextResponse.json(answer, { status: 201 });
  } catch (error) {
    console.error('Error creating answer:', error);
    return NextResponse.json(
      { error: 'Failed to create answer' },
      { status: 500 }
    );
  }
}