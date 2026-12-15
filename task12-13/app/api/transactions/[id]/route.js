import { NextResponse } from 'next/server';
import { getTransactionById, updateTransaction, deleteTransaction, } from '@/lib/repository';
import { validateTransaction } from '@/lib/validation';
async function readId(params) {
    const { id } = await params;
    const numericId = Number(id);
    return Number.isInteger(numericId) ? numericId : null;
}
export async function GET(request, { params }) {
    try {
        const id = await readId(params);
        if (id === null) {
            return NextResponse.json({ error: 'id должен быть числом' }, { status: 400 });
        }
        const transaction = getTransactionById(id);
        if (!transaction) {
            return NextResponse.json({ error: `Операция с id=${id} не найдена` }, { status: 404 });
        }
        return NextResponse.json(transaction);
    }
    catch (err) {
        return NextResponse.json({ error: `Внутренняя ошибка сервера: ${err.message}` }, { status: 500 });
    }
}
export async function PUT(request, { params }) {
    try {
        const id = await readId(params);
        if (id === null) {
            return NextResponse.json({ error: 'id должен быть числом' }, { status: 400 });
        }
        if (!getTransactionById(id)) {
            return NextResponse.json({ error: `Операция с id=${id} не найдена` }, { status: 404 });
        }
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
        return NextResponse.json(updateTransaction(id, body));
    }
    catch (err) {
        return NextResponse.json({ error: `Внутренняя ошибка сервера: ${err.message}` }, { status: 500 });
    }
}
export async function DELETE(request, { params }) {
    try {
        const id = await readId(params);
        if (id === null) {
            return NextResponse.json({ error: 'id должен быть числом' }, { status: 400 });
        }
        const deleted = deleteTransaction(id);
        if (!deleted) {
            return NextResponse.json({ error: `Операция с id=${id} не найдена` }, { status: 404 });
        }
        return NextResponse.json({ ok: true, id });
    }
    catch (err) {
        return NextResponse.json({ error: `Внутренняя ошибка сервера: ${err.message}` }, { status: 500 });
    }
}
