import { NextResponse } from 'next/server';
import { getCategoryById } from '@/lib/repository';
export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const numericId = Number(id);
        if (!Number.isInteger(numericId)) {
            return NextResponse.json({ error: 'id должен быть числом' }, { status: 400 });
        }
        const category = getCategoryById(numericId);
        if (!category) {
            return NextResponse.json({ error: `Категория с id=${id} не найдена` }, { status: 404 });
        }
        return NextResponse.json(category);
    }
    catch (err) {
        return NextResponse.json({ error: `Внутренняя ошибка сервера: ${err.message}` }, { status: 500 });
    }
}
