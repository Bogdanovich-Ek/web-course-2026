import { NextResponse } from 'next/server';
import { getCategories, createCategory } from '@/lib/repository';
import { validateCategory } from '@/lib/validation';
export async function GET() {
    try {
        return NextResponse.json(getCategories());
    }
    catch (err) {
        return NextResponse.json({ error: `Внутренняя ошибка сервера: ${err.message}` }, { status: 500 });
    }
}
export async function POST(request) {
    try {
        let body;
        try {
            body = await request.json();
        }
        catch {
            return NextResponse.json({ error: 'Некорректный JSON в теле запроса' }, { status: 400 });
        }
        const validationError = validateCategory(body);
        if (validationError) {
            return NextResponse.json({ error: validationError }, { status: 400 });
        }
        const created = createCategory({ name: body.name.trim(), type: body.type });
        return NextResponse.json(created, { status: 201 });
    }
    catch (err) {
        return NextResponse.json({ error: `Внутренняя ошибка сервера: ${err.message}` }, { status: 500 });
    }
}
