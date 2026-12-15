import TransactionDetails from '@/components/TransactionDetails';
export default async function TransactionPage({ params }) {
    const { id } = await params;
    return (<section className="card">
      <h2>Операция №{id}</h2>
      <TransactionDetails id={Number(id)}/>
    </section>);
}
