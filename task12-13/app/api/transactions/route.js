import { NextResponse } from 'next/server';
import { getTransactions, createTransaction } from '@/lib/repository';
import { validateTransaction } from '@/lib/validation';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const filters = {};
        if (searchParams.has('category_id')) {
            const categoryId = Number(searchParams.get('category_id'));
            if (!Number.isInteger(categoryId)) {
                return NextResponse.json({ error: 'Параметр "category_id" должен быть числом' }, { status: 400 });
            }
            filters.category_id = categoryId;
        }
        if (searchParams.has('type')) {
            const type = searchParams.get('type');
            if (type !== 'income' && type !== 'expense') {
                return NextResponse.json({ error: 'Параметр "type" должен быть "income" или "expense"' }, { status: 400 });
            }
            filters.type = type;
        }
        if (searchParams.has('from')) {
            const from = searchParams.get('from');
            if (!DATE_RE.test(from)) {
                return NextResponse.json({ error: 'Параметр "from" должен быть датой YYYY-MM-DD' }, { status: 400 });
            }
            filters.from = from;
        }
        if (searchParams.has('to')) {
            const to = searchParams.get('to');
            if (!DATE_RE.test(to)) {
                return NextResponse.json({ error: 'Параметр "to" должен быть датой YYYY-MM-DD' }, { status: 400 });
            }
            filters.to = to;
        }
        return NextResponse.json(getTransactions(filters));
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
        const validationError = validateTransaction(body);
        if (validationError) {
            return NextResponse.json({ error: validationError }, { status: 400 });
        }
        const created = createTransaction(body);
        return NextResponse.json(created, { status: 201 });
    }
    catch (err) {
        return NextResponse.json({ error: `Внутренняя ошибка сервера: ${err.message}` }, { status: 500 });
    }
}
