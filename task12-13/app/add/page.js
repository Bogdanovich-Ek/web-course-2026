import AddForm from '@/components/AddForm';
export default async function AddPage({ searchParams }) {
    const { id } = await searchParams;
    const editId = Number(id) || null;
    return (<section className="card">
      <h2>{editId ? `Редактирование операции №${editId}` : 'Новая операция'}</h2>
      <AddForm editId={editId}/>
    </section>);
}
