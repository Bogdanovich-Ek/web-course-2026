export function Stats({ stats }) {
    return (<p className="stats">
      Всего: {stats.total}, Осталось: {stats.active}, Выполнено: {stats.completed}
    </p>);
}
